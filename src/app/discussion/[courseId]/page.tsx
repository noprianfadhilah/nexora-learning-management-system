
"use client";

import { Suspense, useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Message = {
  id: number;
  course_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: "teacher" | "student";
  message: string;
  created_at: string;
};

type Profile = {
  full_name: string;
  role: "teacher" | "student";
};

function DiscussionContent() {
  const params = useParams();
  const courseId = String(params.courseId);

  const [messages, setMessages] = useState<Message[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userId, setUserId] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    async function initializeDiscussion() {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        setError("Silakan login terlebih dahulu.");
        setLoading(false);
        return;
      }

      setUserId(user.id);

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", user.id)
        .single();

      if (!active) return;

      if (profileError || !profileData) {
        setError("Profil akun tidak ditemukan.");
        setLoading(false);
        return;
      }

      setProfile(profileData as Profile);

      const { data, error: messagesError } = await supabase
        .from("discussion_messages")
        .select("*")
        .eq("course_id", courseId)
        .order("created_at", { ascending: true });

      if (!active) return;

      if (messagesError) {
        setError("Pesan diskusi gagal dimuat: " + messagesError.message);
      } else {
        setMessages((data || []) as Message[]);
      }

      setLoading(false);
    }

    initializeDiscussion();

    const channel = supabase
      .channel(`discussion-${courseId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "discussion_messages",
          filter: `course_id=eq.${courseId}`,
        },
        (payload) => {
          const incoming = payload.new as Message;

          setMessages((current) => {
            if (current.some((item) => item.id === incoming.id)) {
              return current;
            }

            return [...current, incoming];
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [courseId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    const cleanMessage = message.trim();

    if (!cleanMessage || !profile || !userId || sending) return;

    setSending(true);
    setError("");

    const { data, error: sendError } = await supabase
      .from("discussion_messages")
      .insert({
        course_id: courseId,
        sender_id: userId,
        sender_name: profile.full_name,
        sender_role: profile.role,
        message: cleanMessage,
      })
      .select()
      .single();

    if (sendError) {
      setError("Pesan gagal dikirim: " + sendError.message);
    } else if (data) {
      setMessages((current) => {
        if (current.some((item) => item.id === data.id)) {
          return current;
        }

        return [...current, data as Message];
      });
      setMessage("");
    }

    setSending(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  function formatTime(date: string) {
    return new Date(date).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const backLink = profile?.role === "teacher" ? "/teacher" : "/courses";

  return (
    <main className="min-h-screen bg-[#F8F6FF] p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Link
              href={backLink}
              className="text-sm font-medium text-[#7955C8] hover:underline"
            >
              ← Kembali ke Dashboard
            </Link>

            <h1 className="mt-3 text-2xl font-bold text-[#292442] md:text-3xl">
              Ruang Diskusi
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Tempat bertanya, berbagi ide, dan berdiskusi bersama kelas.
            </p>
          </div>

          <div className="hidden rounded-2xl bg-white px-4 py-3 shadow-sm sm:block">
            <p className="text-xs text-gray-400">Ruang kelas</p>
            <p className="font-bold text-[#7955C8]">Fisika</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#E9E2F8] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#EEEAF5] bg-gradient-to-r from-[#7955C8] to-[#A78BDF] px-5 py-4 text-white">
            <div>
              <h2 className="font-bold">Diskusi Kelas Fisika</h2>
              <p className="text-xs text-purple-100">
                Guru dan siswa dapat berdiskusi di sini
              </p>
            </div>

            <span className="rounded-full bg-white/20 px-3 py-1 text-xs">
              ● Ruang aktif
            </span>
          </div>

          <div className="flex h-[58vh] min-h-[350px] flex-col overflow-y-auto bg-[#FCFBFF] p-4 md:p-6">
            {loading ? (
              <div className="m-auto text-sm text-gray-400">
                Memuat percakapan...
              </div>
            ) : messages.length === 0 ? (
              <div className="m-auto max-w-sm text-center">
                <div className="mb-3 text-5xl">💬</div>
                <h3 className="font-bold text-[#292442]">
                  Belum ada percakapan
                </h3>
                <p className="mt-2 text-sm text-gray-400">
                  Jadilah yang pertama memulai diskusi di kelas ini!
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {messages.map((item) => {
                  const isMine = item.sender_id === userId;

                  return (
                    <div
                      key={item.id}
                      className={`flex ${
                        isMine ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div className="max-w-[85%] md:max-w-[70%]">
                        <div
                          className={`mb-1 flex items-center gap-2 text-xs ${
                            isMine ? "justify-end" : "justify-start"
                          }`}
                        >
                          <span className="font-semibold text-[#51466F]">
                            {isMine ? "Kamu" : item.sender_name}
                          </span>
                          <span className="rounded-full bg-[#EEE8FF] px-2 py-0.5 text-[10px] text-[#7955C8]">
                            {item.sender_role === "teacher" ? "Guru" : "Siswa"}
                          </span>
                          <span className="text-gray-400">
                            {formatTime(item.created_at)}
                          </span>
                        </div>

                        <div
                          className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                            isMine
                              ? "rounded-tr-sm bg-[#7955C8] text-white"
                              : "rounded-tl-sm border border-[#EEEAF5] bg-white text-[#292442]"
                          }`}
                        >
                          {item.message}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          {error && (
            <div className="mx-4 mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="border-t border-[#EEEAF5] bg-white p-4 md:p-5">
            <div className="flex items-end gap-3 rounded-2xl border border-[#E5DDF5] bg-[#FCFBFF] p-2 focus-within:border-[#A78BDF]">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Tulis pesan atau pertanyaanmu..."
                rows={2}
                className="max-h-32 min-h-[48px] flex-1 resize-y bg-transparent px-3 py-2 text-sm text-[#292442] outline-none placeholder:text-gray-400"
              />

              <button
                onClick={sendMessage}
                disabled={!message.trim() || sending || !profile}
                className="mb-1 rounded-xl bg-[#7955C8] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6844B5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {sending ? "..." : "Kirim ➤"}
              </button>
            </div>

            <p className="mt-2 text-xs text-gray-400">
              Tekan Enter untuk mengirim pesan. Shift + Enter untuk baris baru.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function DiscussionPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F8F6FF]">
          <div className="rounded-2xl bg-white px-6 py-4 text-sm text-[#7955C8] shadow-sm">
            Memuat ruang diskusi...
          </div>
        </main>
      }
    >
      <DiscussionContent />
    </Suspense>
  );
}
