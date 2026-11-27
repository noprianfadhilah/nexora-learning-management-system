
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import TeacherSidebar from "@/components/TeacherSidebar";
import ModeSwitcher from "@/components/ModeSwitcher";

type Message = {
  id: number;
  course_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: "teacher" | "student";
  message: string;
  created_at: string;
  attachment_url?: string | null;
  attachment_name?: string | null;
  attachment_type?: string | null;
  attachment_path?: string | null;
  attachment_size?: number | null;
  reply_to_id?: number | null;
};

type DiscussionRoomProps = {
  courseId: string;
  role: "teacher" | "student";
};

const emojis = [
  "😀", "😂", "🥰", "😊", "😍", "🤔",
  "😎", "😭", "👍", "👏", "🙏", "❤️",
  "🔥", "🎉", "💯", "✨", "📚", "💡",
  "⚡", "🧪", "🔬", "🙌", "😅", "😉",
];

const MAX_FILE_SIZE = 20 * 1024 * 1024;

export default function DiscussionRoom({
  courseId,
  role,
}: DiscussionRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showEmojis, setShowEmojis] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messageRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const backLink = role === "teacher" ? "/teacher" : "/courses";

  const loadMessages = useCallback(async () => {
    const { data, error } = await supabase
      .from("discussion_messages")
      .select("*")
      .eq("course_id", courseId)
      .order("created_at", { ascending: true });

    if (error) {
      setError("Pesan gagal dimuat: " + error.message);
      return;
    }

    setMessages((data || []) as Message[]);
  }, [courseId]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      setLoading(true);
      setError("");

      const { data, error: authError } = await supabase.auth.getUser();

      if (authError || !data.user) {
        window.location.href = "/login";
        return;
      }

      if (active) setUserId(data.user.id);

      await loadMessages();

      if (active) setLoading(false);
    }

    initialize();

    const channel = supabase
      .channel(`discussion-${courseId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "discussion_messages",
          filter: `course_id=eq.${courseId}`,
        },
        () => {
          loadMessages();
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [courseId, loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  function addEmoji(emoji: string) {
    setMessage((previous) => previous + emoji);
    setShowEmojis(false);
  }

  function handleFileChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setError("Ukuran file maksimal 20 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setSelectedFile(file);
  }

  function getReplyMessage(item: Message) {
    if (item.attachment_name) {
      return `📎 ${item.attachment_name}`;
    }

    return item.message || "Pesan";
  }

  function jumpToMessage(id: number) {
    messageRefs.current[id]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  async function sendMessage(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const cleanMessage = message.trim();

    if (
      (!cleanMessage && !selectedFile) ||
      !userId ||
      sending
    ) {
      return;
    }

    setSending(true);
    setError("");

    let uploadedPath: string | null = null;

    try {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", userId)
        .single();

      if (profileError) throw profileError;

      if (profile.role !== role) {
        throw new Error(
          "Role akun tidak sesuai. Silakan login kembali."
        );
      }

      let attachmentUrl: string | null = null;
      let attachmentName: string | null = null;
      let attachmentType: string | null = null;
      let attachmentSize: number | null = null;

      if (selectedFile) {
        const safeName = selectedFile.name.replace(
          /[^a-zA-Z0-9._-]/g,
          "_"
        );

        const filePath = `${courseId}/${userId}/${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("discussion-files")
          .upload(filePath, selectedFile, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) throw uploadError;

        uploadedPath = filePath;

        const { data: publicUrlData } = supabase.storage
          .from("discussion-files")
          .getPublicUrl(filePath);

        attachmentUrl = publicUrlData.publicUrl;
        attachmentName = selectedFile.name;
        attachmentType =
          selectedFile.type || "application/octet-stream";
        attachmentSize = selectedFile.size;
      }

      const { error: insertError } = await supabase
        .from("discussion_messages")
        .insert({
          course_id: courseId,
          sender_id: userId,
          sender_name:
            profile.full_name ||
            (role === "teacher" ? "Guru" : "Siswa"),
          sender_role: role,
          message: cleanMessage || "📎 Mengirim lampiran",
          attachment_url: attachmentUrl,
          attachment_name: attachmentName,
          attachment_type: attachmentType,
          attachment_path: uploadedPath,
          attachment_size: attachmentSize,
          reply_to_id: replyTo?.id || null,
        });

      if (insertError) throw insertError;

      setMessage("");
      setSelectedFile(null);
      setReplyTo(null);
      setShowEmojis(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await loadMessages();
    } catch (err) {
      console.error("Gagal mengirim pesan:", err);

      if (uploadedPath) {
        await supabase.storage
          .from("discussion-files")
          .remove([uploadedPath]);
      }

      setError(
        "Pesan gagal dikirim: " +
          (err instanceof Error
            ? err.message
            : "Terjadi kesalahan.")
      );
    } finally {
      setSending(false);
    }
  }

  async function deleteMessage(item: Message) {
    if (!window.confirm("Hapus pesan ini?")) return;

    setError("");

    const { error: deleteError } = await supabase
      .from("discussion_messages")
      .delete()
      .eq("id", item.id)
      .eq("sender_id", userId);

    if (deleteError) {
      setError("Pesan gagal dihapus: " + deleteError.message);
      return;
    }

    if (item.attachment_path) {
      const { error: storageError } = await supabase.storage
        .from("discussion-files")
        .remove([item.attachment_path]);

      if (storageError) {
        console.error("Lampiran gagal dihapus:", storageError);
      }
    }

    setMessages((previous) =>
      previous.filter((msg) => msg.id !== item.id)
    );
  }

  function formatTime(date: string) {
    return new Date(date).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatFileSize(size?: number | null) {
    if (!size) return "";

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }

  function isImage(type?: string | null) {
    return Boolean(type?.startsWith("image/"));
  }

  function renderAttachment(item: Message, isMine: boolean) {
    if (!item.attachment_url) return null;

    if (isImage(item.attachment_type)) {
      return (
        <a
          href={item.attachment_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 block"
        >
          <img
            src={item.attachment_url}
            alt={item.attachment_name || "Lampiran"}
            className="max-h-64 max-w-full rounded-xl object-contain"
          />
        </a>
      );
    }

    return (
      <a
        href={item.attachment_url}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-3 flex items-center gap-3 rounded-xl p-3 transition ${
          isMine
            ? "bg-white/15 hover:bg-white/25"
            : "bg-[#F5F0FF] hover:bg-[#EEE7FF]"
        }`}
      >
        <span className="text-2xl">📄</span>

        <span className="min-w-0 flex-1">
          <span className="block break-all text-xs font-bold">
            {item.attachment_name || "File lampiran"}
          </span>
          <span
            className={`mt-1 block text-[10px] ${
              isMine ? "text-purple-100" : "text-gray-400"
            }`}
          >
            {formatFileSize(item.attachment_size)}
          </span>
        </span>

        <span>↗</span>
      </a>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-slate-800">
      {role === "teacher" && (
        <TeacherSidebar onLogout={handleLogout} />
      )}

      <section
        className={`min-h-screen min-w-0 p-4 sm:p-6 xl:p-9 ${
          role === "teacher" ? "md:ml-64" : ""
        }`}
      >
        <div className="mx-auto max-w-[1500px]">
          {/* HEADER */}
          <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[2px] text-purple-600">
                ✦ NEXORA CLASSROOM
              </p>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
                Ruang Diskusi
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Tempat bertukar pikiran, bertanya, dan belajar bersama.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {role === "teacher" ? (
                <ModeSwitcher />
              ) : (
                <Link
                  href={backLink}
                  className="rounded-xl border border-purple-100 bg-white px-4 py-2.5 text-sm font-bold text-purple-700 shadow-sm transition hover:bg-purple-50"
                >
                  ← Kembali ke Kelas
                </Link>
              )}
            </div>
          </header>

          {/* WELCOME BANNER */}
          <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl shadow-purple-200/40 sm:p-9">
            <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-28 right-1/3 h-64 w-64 rounded-full bg-pink-300/20" />
            <div className="pointer-events-none absolute right-16 top-10 h-20 w-20 rounded-full border border-white/20" />

            <div className="relative z-10 max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-xs font-bold tracking-wide text-white">
                💬 CLASSROOM DISCUSSION
              </span>

              <h2 className="mt-5 text-2xl font-extrabold leading-tight sm:text-3xl">
                Belajar Lebih Seru dengan Berdiskusi!
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-purple-50 sm:text-base">
                Sampaikan pertanyaan, bagikan pemikiran, dan diskusikan
                materi Listrik Dinamis bersama guru dan teman-temanmu.
              </p>

              <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold">
                <span className="rounded-full bg-white/15 px-4 py-2">
                  📚 Berbagi pengetahuan
                </span>
                <span className="rounded-full bg-white/15 px-4 py-2">
                  💡 Bertukar ide
                </span>
                <span className="rounded-full bg-white/15 px-4 py-2">
                  🤝 Kolaborasi kelas
                </span>
              </div>
            </div>
          </section>

          {/* DISCUSSION INFORMATION */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="relative overflow-hidden rounded-2xl border border-purple-100 bg-gradient-to-br from-white to-purple-50 p-5 shadow-sm">
              <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-purple-100/60" />
              <div className="relative">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-xl">
                  💬
                </div>
                <p className="text-xs font-semibold text-slate-500">
                  Total Pesan
                </p>
                <p className="mt-1 text-2xl font-extrabold text-purple-700">
                  {loading ? "..." : messages.length}
                </p>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-pink-100 bg-gradient-to-br from-white to-pink-50 p-5 shadow-sm">
              <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-pink-100/60" />
              <div className="relative">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-pink-100 text-xl">
                  👥
                </div>
                <p className="text-xs font-semibold text-slate-500">
                  Ruang Kolaborasi
                </p>
                <p className="mt-1 text-lg font-extrabold text-pink-600">
                  Guru & Siswa
                </p>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br from-white to-emerald-50 p-5 shadow-sm">
              <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-emerald-100/60" />
              <div className="relative">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-xl">
                  <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_0_5px_rgba(16,185,129,0.12)]" />
                </div>
                <p className="text-xs font-semibold text-slate-500">
                  Status Ruang
                </p>
                <p className="mt-1 text-lg font-extrabold text-emerald-600">
                  Aktif
                </p>
              </div>
            </div>
          </div>

          {/* DISCUSSION SECTION */}
          <section>
            <div className="mb-4">
              <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                CLASSROOM SPACE
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-slate-800">
                Percakapan Kelas
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Diskusi berlangsung secara langsung bersama anggota kelas.
              </p>
            </div>

            <div className="overflow-hidden rounded-[28px] border border-purple-100 bg-white shadow-lg shadow-purple-100/50">
              {/* CHAT HEADER */}
              <div className="flex flex-col gap-3 border-b border-purple-100 bg-gradient-to-r from-[#f5f0ff] via-[#fff4fa] to-[#eef8ff] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-pink-400 text-2xl text-white shadow-md shadow-purple-200">
                    💬
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800">
                      Diskusi Kelas Listrik Dinamis
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Ruang diskusi bersama guru dan siswa
                    </p>
                  </div>
                </div>

                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Ruang Aktif
                </span>
              </div>

              {/* CHAT MESSAGES */}
              <div className="h-[480px] space-y-5 overflow-y-auto bg-gradient-to-b from-[#fcfbff] to-[#f8f7ff] p-4 sm:p-6">
                {loading ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-purple-100 border-t-purple-500" />
                    <p className="text-sm font-medium text-slate-500">
                      Memuat percakapan...
                    </p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-[28px] bg-gradient-to-br from-purple-100 to-pink-100 text-4xl">
                      💬
                    </div>
                    <h3 className="mt-5 font-extrabold text-slate-800">
                      Belum Ada Percakapan
                    </h3>
                    <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
                      Jadilah orang pertama yang memulai diskusi.
                      Bagikan pertanyaan atau pendapatmu di sini!
                    </p>
                  </div>
                ) : (
                  messages.map((item) => {
                    const isMine = item.sender_id === userId;
                    const repliedMessage = item.reply_to_id
                      ? messages.find(
                          (msg) => msg.id === item.reply_to_id
                        )
                      : null;

                    return (
                      <div
                        key={item.id}
                        ref={(element) => {
                          messageRefs.current[item.id] = element;
                        }}
                        className={`flex ${
                          isMine ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[75%] ${
                            isMine
                              ? "rounded-br-sm bg-gradient-to-br from-[#7955C8] to-[#9468dc] text-white"
                              : "rounded-bl-sm border border-purple-100 bg-white text-slate-800"
                          }`}
                        >
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            <span className="text-xs font-extrabold">
                              {isMine
                                ? "Kamu"
                                : item.sender_name || "Pengguna"}
                            </span>

                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                item.sender_role === "teacher"
                                  ? isMine
                                    ? "bg-white/20 text-white"
                                    : "bg-purple-100 text-purple-700"
                                  : isMine
                                    ? "bg-white/20 text-white"
                                    : "bg-pink-100 text-pink-700"
                              }`}
                            >
                              {item.sender_role === "teacher"
                                ? "Guru"
                                : "Siswa"}
                            </span>
                          </div>

                          {repliedMessage && (
                            <button
                              type="button"
                              onClick={() =>
                                jumpToMessage(repliedMessage.id)
                              }
                              className={`mb-3 block w-full rounded-xl border-l-4 p-3 text-left ${
                                isMine
                                  ? "border-purple-200 bg-white/15"
                                  : "border-purple-400 bg-purple-50"
                              }`}
                            >
                              <span className="block text-[10px] font-extrabold">
                                Membalas{" "}
                                {repliedMessage.sender_id === userId
                                  ? "Kamu"
                                  : repliedMessage.sender_name}
                              </span>
                              <span className="mt-1 block truncate text-xs opacity-80">
                                {getReplyMessage(repliedMessage)}
                              </span>
                            </button>
                          )}

                          {item.message !== "📎 Mengirim lampiran" && (
                            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                              {item.message}
                            </p>
                          )}

                          {renderAttachment(item, isMine)}

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                            <span
                              className={`text-[10px] ${
                                isMine
                                  ? "text-purple-100"
                                  : "text-slate-400"
                              }`}
                            >
                              {formatTime(item.created_at)}
                            </span>

                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyTo(item);
                                  setShowEmojis(false);
                                }}
                                className={`text-[10px] font-bold transition ${
                                  isMine
                                    ? "text-purple-100 hover:text-white"
                                    : "text-purple-600 hover:text-purple-800"
                                }`}
                              >
                                ↩ Balas
                              </button>

                              {isMine && (
                                <button
                                  type="button"
                                  onClick={() => deleteMessage(item)}
                                  className="text-[10px] font-bold text-purple-100 transition hover:text-white"
                                >
                                  Hapus
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <div className="mx-4 mt-3 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600 sm:mx-6">
                  ⚠️ {error}
                </div>
              )}

              {/* REPLY PREVIEW */}
              {replyTo && (
                <div className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-xl border border-purple-100 border-l-4 border-l-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 p-3 sm:mx-6">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-purple-700">
                      Membalas{" "}
                      {replyTo.sender_id === userId
                        ? "pesan sendiri"
                        : replyTo.sender_name}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-600">
                      {getReplyMessage(replyTo)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyTo(null)}
                    className="rounded-lg px-3 py-2 text-xs font-bold text-red-500 transition hover:bg-red-50"
                  >
                    Batal
                  </button>
                </div>
              )}

              {/* FILE PREVIEW */}
              {selectedFile && (
                <div className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-xl border border-purple-100 bg-purple-50 p-3 sm:mx-6">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-purple-700">
                      📎 {selectedFile.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    className="rounded-lg px-3 py-2 text-xs font-bold text-red-500 transition hover:bg-red-50"
                  >
                    Hapus
                  </button>
                </div>
              )}

              {/* MESSAGE INPUT */}
              <form
                onSubmit={sendMessage}
                className="border-t border-purple-100 bg-white p-4 sm:p-6"
              >
                <div className="rounded-2xl border border-purple-100 bg-[#fcfbff] p-3 transition focus-within:border-purple-300 focus-within:ring-4 focus-within:ring-purple-50">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        e.currentTarget.form?.requestSubmit();
                      }
                    }}
                    placeholder="Tulis pesan atau pertanyaan..."
                    rows={2}
                    className="min-h-[55px] w-full resize-none bg-transparent px-2 py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-purple-100 pt-3">
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setShowEmojis(!showEmojis)}
                          className="rounded-xl border border-purple-100 bg-white px-3 py-2 text-lg transition hover:bg-purple-50"
                          title="Pilih emoji"
                        >
                          😊
                        </button>

                        {showEmojis && (
                          <div className="absolute bottom-12 left-0 z-50 grid w-64 grid-cols-6 gap-1 rounded-2xl border border-purple-100 bg-white p-3 shadow-xl shadow-purple-100/60">
                            {emojis.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => addEmoji(emoji)}
                                className="rounded-lg p-2 text-xl transition hover:bg-purple-50"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip"
                        onChange={handleFileChange}
                        className="hidden"
                      />

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-xl border border-purple-100 bg-white px-3 py-2 text-lg transition hover:bg-purple-50"
                        title="Lampirkan file"
                      >
                        📎
                      </button>

                      <span className="hidden text-[11px] text-slate-400 sm:inline">
                        Maks. 20 MB
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={
                        (!message.trim() && !selectedFile) ||
                        sending ||
                        !userId
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7955C8] to-[#a06cdb] px-6 py-3 text-sm font-bold text-white shadow-md shadow-purple-200 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {sending ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                          Mengirim...
                        </>
                      ) : (
                        <>
                          Kirim Pesan
                          <span>➤</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-[11px] text-slate-400">
                  Tekan Enter untuk mengirim pesan. Shift + Enter untuk
                  membuat baris baru.
                </p>
              </form>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="mt-10">
            <div className="h-[3px] w-full rounded-full bg-gradient-to-r from-purple-400 via-pink-300 to-cyan-300" />
            <div className="flex flex-col items-center justify-between gap-2 py-5 text-center sm:flex-row sm:text-left">
              <p className="text-xs font-semibold text-slate-400">
                © {new Date().getFullYear()} NEXORA. Learning beyond boundaries.
              </p>
              <p className="text-xs text-slate-400">
                Ruang Diskusi · Listrik Dinamis
              </p>
            </div>
          </footer>
        </div>
      </section>
    </main>
  );
}
