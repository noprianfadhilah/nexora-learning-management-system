
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type FeedbackStatus = "pending" | "read" | "replied";

type FeedbackItem = {
  id: string;
  student_id: string;
  teacher_id: string | null;
  category: string;
  subject: string | null;
  message: string;
  is_anonymous: boolean;
  status: FeedbackStatus;
  teacher_reply: string | null;
  replied_at: string | null;
  created_at: string;
  updated_at: string;
  senderName: string;
};

const statusOptions: {
  value: FeedbackStatus;
  label: string;
  color: string;
  dot: string;
}[] = [
  {
    value: "pending",
    label: "Baru",
    color: "bg-rose-100 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
  },
  {
    value: "read",
    label: "Diproses",
    color: "bg-amber-100 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  {
    value: "replied",
    label: "Selesai",
    color: "bg-emerald-100 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
];

const categoryStyles: Record<string, string> = {
  Kritik: "bg-rose-100 text-rose-700",
  Saran: "bg-sky-100 text-sky-700",
  "Laporan Kendala": "bg-amber-100 text-amber-700",
  Apresiasi: "bg-violet-100 text-violet-700",
};

function formatDate(value: string | null) {
  if (!value) return "-";

  return new Date(value).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getErrorMessage(error: unknown): string {
  if (error && typeof error === "object") {
    const err = error as {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
    };

    return [
      err.message || "Terjadi kesalahan.",
      err.details,
      err.hint,
      err.code ? `Kode: ${err.code}` : "",
    ]
      .filter(Boolean)
      .join(" | ");
  }

  return String(error);
}

function StatusBadge({ status }: { status: string }) {
  const option =
    statusOptions.find((item) => item.value === status) ?? statusOptions[0];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${option.color}`}
    >
      <span className={`h-2 w-2 rounded-full ${option.dot}`} />
      {option.label}
    </span>
  );
}

export default function TeacherFeedbackPage() {
  const router = useRouter();

  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [categoryFilter, setCategoryFilter] = useState("semua");
  const [selectedFeedback, setSelectedFeedback] =
    useState<FeedbackItem | null>(null);
  const [replyText, setReplyText] = useState("");

  const loadFeedbacks = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        router.push("/login");
        return;
      }

      const { data: teacherProfile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        throw new Error(
          `Gagal memeriksa profil guru: ${getErrorMessage(profileError)}`
        );
      }

      if (teacherProfile?.role !== "teacher") {
        throw new Error("Akun ini tidak memiliki akses sebagai guru.");
      }

      const { data, error: feedbackError } = await supabase
        .from("feedback")
        .select(
          "id, student_id, teacher_id, category, subject, message, is_anonymous, status, teacher_reply, replied_at, created_at, updated_at"
        )
        .eq("teacher_id", user.id)
        .order("created_at", { ascending: false });

      if (feedbackError) {
        throw new Error(
          `Gagal mengambil data feedback: ${getErrorMessage(feedbackError)}`
        );
      }

      const rows = data ?? [];

      const studentIds = [
        ...new Set(
          rows
            .filter((item) => !item.is_anonymous && item.student_id)
            .map((item) => item.student_id)
        ),
      ];

      let nameMap: Record<string, string> = {};

      if (studentIds.length > 0) {
        const { data: profiles, error: namesError } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", studentIds);

        if (namesError) {
          console.error("Gagal mengambil nama siswa:", namesError);
        } else if (profiles) {
          nameMap = Object.fromEntries(
            profiles.map((profile) => [
              profile.id,
              profile.full_name || "Siswa",
            ])
          );
        }
      }

      const mapped: FeedbackItem[] = rows.map((item) => ({
        ...item,
        status: item.status as FeedbackStatus,
        senderName: item.is_anonymous
          ? "Pengirim Anonim"
          : nameMap[item.student_id] || "Siswa",
      }));

      setFeedbacks(mapped);

      setSelectedFeedback((current) => {
        if (!current) return null;
        return mapped.find((item) => item.id === current.id) ?? null;
      });
    } catch (err: unknown) {
      console.error("DETAIL ERROR FEEDBACK:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadFeedbacks();
  }, [loadFeedbacks]);

  const updateStatus = async (
    feedback: FeedbackItem,
    newStatus: FeedbackStatus
  ) => {
    if (feedback.status === newStatus) return;

    setUpdatingId(feedback.id);
    setError("");
    setSuccess("");

    try {
      const now = new Date().toISOString();

      const updatePayload: {
        status: FeedbackStatus;
        updated_at: string;
        replied_at?: string;
      } = {
        status: newStatus,
        updated_at: now,
      };

      if (newStatus === "replied") {
        updatePayload.replied_at = now;
      }

      const { data, error: updateError } = await supabase
        .from("feedback")
        .update(updatePayload)
        .eq("id", feedback.id)
        .select("id");

      if (updateError) throw updateError;

      if (!data || data.length === 0) {
        throw new Error(
          "Status tidak berubah. Periksa izin UPDATE pada tabel feedback."
        );
      }

      const updated = {
        ...feedback,
        status: newStatus,
        updated_at: now,
        ...(newStatus === "replied" ? { replied_at: now } : {}),
      };

      setFeedbacks((current) =>
        current.map((item) => (item.id === feedback.id ? updated : item))
      );

      setSelectedFeedback((current) =>
        current?.id === feedback.id ? updated : current
      );

      setSuccess("Status masukan berhasil diperbarui.");
    } catch (err: unknown) {
      console.error("UPDATE STATUS ERROR:", err);
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const saveReply = async () => {
    if (!selectedFeedback || !replyText.trim()) {
      setError("Tuliskan balasan terlebih dahulu.");
      return;
    }

    setUpdatingId(selectedFeedback.id);
    setError("");
    setSuccess("");

    try {
      const now = new Date().toISOString();

      const { data, error: replyError } = await supabase
        .from("feedback")
        .update({
          teacher_reply: replyText.trim(),
          replied_at: now,
          status: "replied",
          updated_at: now,
        })
        .eq("id", selectedFeedback.id)
        .select("id");

      if (replyError) throw replyError;

      if (!data || data.length === 0) {
        throw new Error(
          "Balasan tidak tersimpan. Periksa izin UPDATE pada tabel feedback."
        );
      }

      const updated: FeedbackItem = {
        ...selectedFeedback,
        teacher_reply: replyText.trim(),
        replied_at: now,
        status: "replied",
        updated_at: now,
      };

      setFeedbacks((current) =>
        current.map((item) =>
          item.id === selectedFeedback.id ? updated : item
        )
      );

      setSelectedFeedback(updated);
      setSuccess("Balasan berhasil disimpan dan status berubah menjadi Selesai.");
    } catch (err: unknown) {
      console.error("SAVE REPLY ERROR:", err);
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredFeedbacks = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return feedbacks.filter((item) => {
      const matchesSearch =
        !keyword ||
        item.senderName.toLowerCase().includes(keyword) ||
        (item.subject || "").toLowerCase().includes(keyword) ||
        item.message.toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "semua" || item.status === statusFilter;

      const matchesCategory =
        categoryFilter === "semua" || item.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [feedbacks, search, statusFilter, categoryFilter]);

  const counts = useMemo(
    () => ({
      total: feedbacks.length,
      baru: feedbacks.filter((item) => item.status === "pending").length,
      diproses: feedbacks.filter((item) => item.status === "read").length,
      selesai: feedbacks.filter((item) => item.status === "replied").length,
    }),
    [feedbacks]
  );

  const categories = useMemo(
    () => [...new Set(feedbacks.map((item) => item.category))],
    [feedbacks]
  );

  return (
    <main className="min-h-screen overflow-hidden bg-gradient-to-br from-[#f8f5ff] via-[#f4f9ff] to-[#fff5f8] text-slate-800">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-purple-200/30 blur-3xl" />
        <div className="absolute -right-20 top-52 h-80 w-80 rounded-full bg-pink-200/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-cyan-200/20 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* HEADER */}
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/teacher"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white bg-white/90 text-xl shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              ←
            </Link>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-500">
                NEXORA • AREA GURU
              </p>
              <h1 className="text-xl font-extrabold text-slate-800 sm:text-2xl">
                Kritik dan Saran
              </h1>
            </div>
          </div>

          <button
            onClick={loadFeedbacks}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-2xl border border-violet-100 bg-white px-4 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50 disabled:opacity-60"
          >
            <span className={loading ? "animate-spin" : ""}>↻</span>
            Muat ulang
          </button>
        </header>

        {/* HERO */}
        <section className="relative mb-7 overflow-hidden rounded-[2rem] bg-gradient-to-r from-violet-600 via-purple-500 to-pink-500 p-6 text-white shadow-xl shadow-violet-200/50 sm:p-8">
          <div className="pointer-events-none absolute -right-8 -top-16 h-56 w-56 rounded-full border-[28px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-20 right-1/4 h-52 w-52 rounded-full bg-pink-300/20 blur-2xl" />

          <div className="relative max-w-2xl">
            <span className="mb-3 inline-flex rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-semibold text-white">
              💌 Suara Pengguna NEXORA
            </span>
            <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">
              Dengarkan masukan, ciptakan pembelajaran yang lebih baik!
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              Pantau kritik, saran, laporan kendala, dan apresiasi yang
              disampaikan pengguna. Setiap masukan dapat menjadi langkah untuk
              mengembangkan NEXORA.
            </p>
          </div>
        </section>

        {/* STATISTIK */}
        <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              label: "Total Masukan",
              value: counts.total,
              icon: "💌",
              style: "border-violet-100 from-violet-50 text-violet-700",
              iconStyle: "bg-violet-100",
            },
            {
              label: "Masukan Baru",
              value: counts.baru,
              icon: "🆕",
              style: "border-rose-100 from-rose-50 text-rose-600",
              iconStyle: "bg-rose-100",
            },
            {
              label: "Sedang Diproses",
              value: counts.diproses,
              icon: "⏳",
              style: "border-amber-100 from-amber-50 text-amber-600",
              iconStyle: "bg-amber-100",
            },
            {
              label: "Selesai",
              value: counts.selesai,
              icon: "✓",
              style: "border-emerald-100 from-emerald-50 text-emerald-600",
              iconStyle: "bg-emerald-100",
            },
          ].map((item) => (
            <div
              key={item.label}
              className={`rounded-3xl border bg-gradient-to-br ${item.style} to-white p-5 shadow-sm`}
            >
              <div
                className={`mb-3 flex h-10 w-10 items-center justify-center rounded-2xl text-xl ${item.iconStyle}`}
              >
                {item.icon}
              </div>
              <p className="text-sm font-medium text-slate-500">
                {item.label}
              </p>
              <p className={`mt-1 text-3xl font-extrabold ${item.style.split(" ").at(-1)}`}>
                {item.value}
              </p>
            </div>
          ))}
        </section>

        {/* NOTIFIKASI */}
        {error && (
          <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            <p className="font-bold">Ada kendala</p>
            <p className="mt-1 break-words">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-700">
            {success}
          </div>
        )}

        {/* DAFTAR MASUKAN */}
        <section className="overflow-hidden rounded-[2rem] border border-white bg-white/90 shadow-xl shadow-slate-200/50 backdrop-blur">
          <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-800">
                  Daftar Masukan
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Masukan yang ditujukan kepada akun guru ini
                </p>
              </div>
              <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">
                {filteredFeedbacks.length} ditampilkan
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-[1fr_190px_190px]">
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  ⌕
                </span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari nama, judul, atau isi masukan..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-violet-300 focus:bg-white focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
              >
                <option value="semua">Semua Status</option>
                <option value="pending">Baru</option>
                <option value="read">Diproses</option>
                <option value="replied">Selesai</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
              >
                <option value="semua">Semua Kategori</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center px-6 py-20">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Memuat kritik dan saran...
              </p>
            </div>
          ) : filteredFeedbacks.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-[2rem] bg-gradient-to-br from-violet-100 to-pink-100 text-4xl">
                💬
              </div>
              <h4 className="text-lg font-extrabold text-slate-700">
                {feedbacks.length === 0
                  ? "Belum ada masukan"
                  : "Masukan tidak ditemukan"}
              </h4>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                {feedbacks.length === 0
                  ? "Kritik dan saran yang ditujukan kepada akun guru ini akan muncul di sini setelah dikirim."
                  : "Coba ubah kata kunci atau filter yang digunakan."}
              </p>
              {(search ||
                statusFilter !== "semua" ||
                categoryFilter !== "semua") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("semua");
                    setCategoryFilter("semua");
                  }}
                  className="mt-5 rounded-xl bg-violet-100 px-4 py-2 text-sm font-bold text-violet-700 transition hover:bg-violet-200"
                >
                  Reset Filter
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredFeedbacks.map((item) => (
                <article
                  key={item.id}
                  className="p-5 transition hover:bg-violet-50/40 sm:px-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            categoryStyles[item.category] ||
                            "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {item.category}
                        </span>
                        <StatusBadge status={item.status} />
                        {item.is_anonymous && (
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                            🔒 Anonim
                          </span>
                        )}
                      </div>

                      <h4 className="break-words text-base font-extrabold text-slate-800">
                        {item.subject || "Tanpa judul"}
                      </h4>

                      <p className="mt-2 line-clamp-2 whitespace-pre-line break-words text-sm leading-relaxed text-slate-600">
                        {item.message}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                        <span className="font-semibold text-slate-600">
                          👤 {item.senderName}
                        </span>
                        <span>🕒 {formatDate(item.created_at)}</span>
                        {item.teacher_reply && (
                          <span className="font-semibold text-emerald-600">
                            ✓ Sudah dibalas
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                      <button
                        onClick={() => {
                          setSelectedFeedback(item);
                          setReplyText(item.teacher_reply || "");
                          setError("");
                          setSuccess("");
                        }}
                        className="rounded-xl bg-violet-100 px-4 py-2.5 text-xs font-bold text-violet-700 transition hover:bg-violet-200"
                      >
                        Lihat Detail
                      </button>

                      <select
                        value={item.status}
                        disabled={updatingId === item.id}
                        onChange={(event) =>
                          updateStatus(
                            item,
                            event.target.value as FeedbackStatus
                          )
                        }
                        className="max-w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 outline-none focus:border-violet-300 disabled:opacity-50"
                      >
                        <option value="pending">Baru</option>
                        <option value="read">Diproses</option>
                        <option value="replied">Selesai</option>
                      </select>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-100 bg-gradient-to-r from-cyan-50 to-sky-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🌱</span>
            <p className="text-sm text-slate-600">
              Setiap masukan membantu NEXORA berkembang lebih baik.
            </p>
          </div>
          <Link
            href="/teacher"
            className="text-sm font-bold text-sky-700 transition hover:text-sky-900"
          >
            ← Kembali ke Dashboard
          </Link>
        </div>

        <footer className="py-7 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} NEXORA • Kritik dan Saran
        </footer>
      </div>

      {/* MODAL DETAIL DAN BALASAN */}
      {selectedFeedback && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm"
          onClick={() => setSelectedFeedback(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-detail-title"
            className="my-auto w-full max-w-2xl overflow-hidden rounded-[2rem] border border-white bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative overflow-hidden bg-gradient-to-r from-violet-600 via-purple-500 to-pink-500 p-6 text-white">
              <div className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full border-[20px] border-white/10" />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white/75">
                    Detail Masukan
                  </p>
                  <h3
                    id="feedback-detail-title"
                    className="mt-2 text-xl font-extrabold"
                  >
                    {selectedFeedback.subject || "Tanpa judul"}
                  </h3>
                </div>

                <button
                  onClick={() => setSelectedFeedback(null)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xl transition hover:bg-white/25"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="max-h-[75vh] space-y-5 overflow-y-auto p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    categoryStyles[selectedFeedback.category] ||
                    "bg-slate-100 text-slate-700"
                  }`}
                >
                  {selectedFeedback.category}
                </span>
                <StatusBadge status={selectedFeedback.status} />
                {selectedFeedback.is_anonymous && (
                  <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                    🔒 Anonim
                  </span>
                )}
              </div>

              <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-slate-400">
                    Pengirim
                  </p>
                  <p className="mt-1 break-words text-sm font-bold text-slate-700">
                    {selectedFeedback.senderName}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400">
                    Waktu Pengiriman
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-700">
                    {formatDate(selectedFeedback.created_at)}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-bold text-slate-700">
                  Isi Masukan
                </p>
                <div className="min-h-32 whitespace-pre-wrap break-words rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50/70 to-white p-5 text-sm leading-relaxed text-slate-700">
                  {selectedFeedback.message}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-bold text-slate-700">
                  ✍️ Balasan Guru
                </p>
                <textarea
                  value={replyText}
                  onChange={(event) => setReplyText(event.target.value)}
                  rows={4}
                  placeholder="Tuliskan tanggapan atau balasan untuk masukan ini..."
                  className="w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-300 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />
              </div>

              <div>
                <p className="mb-2 text-sm font-bold text-slate-700">
                  Perbarui Status
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {statusOptions.map((option) => (
                    <button
                      key={option.value}
                      disabled={updatingId === selectedFeedback.id}
                      onClick={() =>
                        updateStatus(selectedFeedback, option.value)
                      }
                      className={`rounded-xl border px-2 py-3 text-xs font-bold transition disabled:opacity-50 ${
                        selectedFeedback.status === option.value
                          ? option.color + " ring-2 ring-offset-1 ring-violet-200"
                          : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={saveReply}
                disabled={
                  updatingId === selectedFeedback.id || !replyText.trim()
                }
                className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updatingId === selectedFeedback.id
                  ? "Menyimpan..."
                  : "Simpan Balasan"}
              </button>

              <button
                onClick={() => setSelectedFeedback(null)}
                className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
              >
                Tutup Detail
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
