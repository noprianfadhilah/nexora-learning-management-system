
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TeacherSidebar from "@/components/TeacherSidebar";
import ModeSwitcher from "@/components/ModeSwitcher";

type Detail = {
  question: string;
  student_answer: string;
  correct_answer: string;
  is_correct: boolean;
  explanation: string | null;
};

type Feedback = {
  id: number;
  student_name: string;
  student_email: string;
  quiz_title: string;
  score: number;
  correct_count: number;
  total_questions: number;
  submitted_at: string;
  details: Detail[];
  attempt_type?: string;
};

type StudentSummary = {
  key: string;
  student_name: string;
  student_email: string;
  quiz_title: string;
  latest: Feedback;
  first: Feedback;
  attempts: number;
  improvement: number;
};

export default function TeacherAIFeedbackPage() {
  const router = useRouter();

  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [selected, setSelected] = useState<Feedback | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  async function fetchFeedbacks() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase.rpc("get_teacher_feedbacks");

    if (error) {
      console.error(error);
      setError(error.message);
      setFeedbacks([]);
    } else {
      setFeedbacks(
        (data || []).map((item: Feedback) => ({
          ...item,
          details: item.details || [],
        }))
      );
    }

    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    localStorage.removeItem("nexora_teacher_preview");
    router.replace("/login");
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  const summaries = useMemo(() => {
    const grouped = new Map<string, Feedback[]>();

    feedbacks.forEach((item) => {
      const identity =
        item.student_email?.toLowerCase() ||
        item.student_name?.toLowerCase() ||
        "siswa";

      const key = `${identity}__${item.quiz_title}`;

      if (!grouped.has(key)) {
        grouped.set(key, []);
      }

      grouped.get(key)!.push(item);
    });

    return Array.from(grouped.entries())
      .map(([key, attempts]): StudentSummary => {
        const sorted = [...attempts].sort(
          (a, b) =>
            new Date(a.submitted_at).getTime() -
            new Date(b.submitted_at).getTime()
        );

        const first = sorted[0];
        const latest = sorted[sorted.length - 1];

        return {
          key,
          student_name: latest.student_name,
          student_email: latest.student_email,
          quiz_title: latest.quiz_title,
          latest,
          first,
          attempts: sorted.length,
          improvement: Number(latest.score) - Number(first.score),
        };
      })
      .sort(
        (a, b) =>
          new Date(b.latest.submitted_at).getTime() -
          new Date(a.latest.submitted_at).getTime()
      );
  }, [feedbacks]);

  const filteredSummaries = useMemo(() => {
    const keyword = search.toLowerCase();

    return summaries.filter(
      (item) =>
        item.student_name?.toLowerCase().includes(keyword) ||
        item.student_email?.toLowerCase().includes(keyword) ||
        item.quiz_title?.toLowerCase().includes(keyword)
    );
  }, [summaries, search]);

  const filteredHistory = useMemo(() => {
    const keyword = search.toLowerCase();

    return feedbacks
      .filter(
        (item) =>
          item.student_name?.toLowerCase().includes(keyword) ||
          item.student_email?.toLowerCase().includes(keyword) ||
          item.quiz_title?.toLowerCase().includes(keyword)
      )
      .sort(
        (a, b) =>
          new Date(b.submitted_at).getTime() -
          new Date(a.submitted_at).getTime()
      );
  }, [feedbacks, search]);

  const totalStudents = useMemo(() => {
    return new Set(
      feedbacks.map(
        (item) =>
          item.student_email?.toLowerCase() ||
          item.student_name?.toLowerCase()
      )
    ).size;
  }, [feedbacks]);

  const averageScore = summaries.length
    ? Math.round(
        summaries.reduce(
          (sum, item) => sum + Number(item.latest.score || 0),
          0
        ) / summaries.length
      )
    : 0;

  const completedCount = summaries.filter(
    (item) => Number(item.latest.score) >= 70
  ).length;

  const needGuidanceCount = summaries.filter(
    (item) => Number(item.latest.score) < 70
  ).length;

  const completionPercentage = summaries.length
    ? Math.round((completedCount / summaries.length) * 100)
    : 0;

  function getRecommendation(item: StudentSummary) {
    const wrongAnswers =
      item.latest.details?.filter((detail) => !detail.is_correct) || [];

    if (Number(item.latest.score) >= 85) {
      return {
        title: "Pertahankan pemahaman",
        description:
          "Siswa sudah menunjukkan penguasaan materi yang baik. Berikan soal pengayaan dengan tingkat kesulitan lebih tinggi.",
        icon: "🌟",
        color: "bg-emerald-100 text-emerald-700",
        card: "from-emerald-50 to-teal-50",
        border: "border-emerald-200",
      };
    }

    if (Number(item.latest.score) >= 70) {
      return {
        title: "Perkuat pemahaman",
        description:
          "Siswa sudah mencapai ketuntasan. Berikan latihan tambahan pada konsep yang masih belum dikuasai.",
        icon: "📘",
        color: "bg-blue-100 text-blue-700",
        card: "from-blue-50 to-indigo-50",
        border: "border-blue-200",
      };
    }

    if (wrongAnswers.length > 0) {
      return {
        title: "Perlu pembelajaran ulang",
        description: `Masih terdapat ${wrongAnswers.length} soal yang belum tepat. Guru dapat membahas kembali konsep pada soal yang salah dan memberikan latihan remedial.`,
        icon: "💡",
        color: "bg-orange-100 text-orange-700",
        card: "from-orange-50 to-amber-50",
        border: "border-orange-200",
      };
    }

    return {
      title: "Perlu pendampingan",
      description:
        "Nilai siswa belum mencapai ketuntasan. Periksa kembali hasil pengerjaan dan berikan bimbingan pada materi terkait.",
      icon: "🤝",
      color: "bg-pink-100 text-pink-700",
      card: "from-pink-50 to-rose-50",
      border: "border-pink-200",
    };
  }

  const statItems = [
    {
      label: "Total Siswa",
      value: totalStudents,
      description: "Siswa yang sudah mengerjakan",
      icon: "👨‍🎓",
      card: "from-violet-100 via-white to-purple-100",
      border: "border-violet-200",
      iconBg: "bg-violet-100",
      color: "from-violet-500 to-purple-500",
      valueColor: "text-violet-700",
    },
    {
      label: "Rata-rata Nilai",
      value: summaries.length ? `${averageScore}/100` : "—",
      description: "Berdasarkan hasil kuis terbaru",
      icon: "📊",
      card: "from-blue-100 via-white to-cyan-100",
      border: "border-blue-200",
      iconBg: "bg-blue-100",
      color: "from-blue-500 to-cyan-400",
      valueColor: "text-blue-700",
    },
    {
      label: "Ketuntasan",
      value: `${completionPercentage}%`,
      description: `${completedCount} ringkasan mencapai KKM 70`,
      icon: "🎯",
      card: "from-emerald-100 via-white to-teal-100",
      border: "border-emerald-200",
      iconBg: "bg-emerald-100",
      color: "from-emerald-500 to-teal-400",
      valueColor: "text-emerald-700",
    },
    {
      label: "Perlu Bimbingan",
      value: needGuidanceCount,
      description: "Hasil terbaru masih di bawah KKM",
      icon: "💡",
      card: "from-pink-100 via-white to-rose-100",
      border: "border-pink-200",
      iconBg: "bg-pink-100",
      color: "from-pink-500 to-rose-400",
      valueColor: "text-pink-700",
    },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-slate-800">
      {/* SIDEBAR GURU */}
      <TeacherSidebar onLogout={handleLogout} />

      {/* MAIN CONTENT */}
      <section className="min-h-screen min-w-0 p-4 sm:p-6 xl:p-9 md:ml-64">
        {/* HEADER */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-purple-600">
              <span>✦</span> TEACHER WORKSPACE
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
              AI Learning Feedback 🤖
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Pantau perkembangan belajar dan evaluasi pemahaman siswa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ModeSwitcher />

            <button
              onClick={fetchFeedbacks}
              disabled={loading}
              className="rounded-2xl border border-purple-200 bg-white/90 px-5 py-3 text-sm font-bold text-purple-700 shadow-md shadow-purple-100 transition hover:-translate-y-0.5 hover:border-purple-300 hover:shadow-lg disabled:opacity-50"
            >
              {loading ? "Memuat..." : "↻ Refresh Data"}
            </button>
          </div>
        </header>

        {/* WELCOME BANNER */}
        <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl shadow-purple-200/70 sm:p-10">
          <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full bg-white/15" />
          <div className="absolute -bottom-32 right-24 h-64 w-64 rounded-full bg-pink-200/20" />

          <div className="absolute right-12 top-10 hidden text-7xl opacity-25 sm:block">
            🤖
          </div>

          <div className="absolute right-44 top-32 hidden text-4xl opacity-20 sm:block">
            ✧
          </div>

          <div className="absolute -top-5 right-72 hidden text-5xl opacity-15 sm:block">
            ✦
          </div>

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/20 px-4 py-1.5 text-xs font-semibold backdrop-blur-sm">
              ✨ NEXORA SMART LEARNING
            </span>

            <p className="mt-6 text-sm text-purple-100">
              Evaluasi dan pantau,
            </p>

            <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Perkembangan Belajar Siswa!
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
              Pantau hasil kuis, temukan materi yang perlu diperkuat, dan
              tentukan tindak lanjut pembelajaran berdasarkan hasil pengerjaan
              siswa.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  document
                    .getElementById("ringkasan-siswa")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-white/80 bg-white px-5 py-3 text-sm font-extrabold !text-[#32145f] shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-100"
              >
                📊 Lihat Ringkasan <span>→</span>
              </button>

              <button
                onClick={() => setShowHistory(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/50 bg-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/25"
              >
                📋 Riwayat Kuis
              </button>
            </div>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="mb-10">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                Overview
              </p>

              <h2 className="mt-1 text-xl font-extrabold text-slate-800">
                Ringkasan Performa Siswa
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Statistik hasil pengerjaan kuis siswa di NEXORA.
              </p>
            </div>

            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Data Hasil Kuis
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statItems.map((item) => (
              <div
                key={item.label}
                className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br ${item.card} ${item.border} p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}
              >
                <div className="absolute -right-7 -top-8 h-28 w-28 rounded-full bg-white/50 transition-transform duration-500 group-hover:scale-125" />

                <div className="relative flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.iconBg} text-2xl shadow-sm`}
                  >
                    {item.icon}
                  </div>

                  <span className="text-xl text-slate-400">✦</span>
                </div>

                <div className="relative">
                  <p className="mt-5 text-sm font-semibold text-slate-600">
                    {item.label}
                  </p>

                  <p
                    className={`mt-1 text-3xl font-extrabold tabular-nums ${item.valueColor}`}
                  >
                    {loading ? "..." : item.value}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {item.description}
                  </p>
                </div>

                <div
                  className={`absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r ${item.color}`}
                />
              </div>
            ))}
          </div>
        </section>

        {/* STUDENT SUMMARY */}
        <section id="ringkasan-siswa" className="mb-10 scroll-mt-6">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
              Student Performance
            </p>

            <h2 className="mt-1 text-xl font-extrabold text-slate-800">
              Ringkasan Hasil Belajar
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Perkembangan siswa berdasarkan hasil kuis terbaru.
            </p>
          </div>

          {/* SEARCH */}
          <div className="mb-5 rounded-2xl border border-purple-100 bg-white/90 p-4 shadow-sm">
            <div className="flex min-w-0 items-center gap-3 rounded-xl border border-purple-100 bg-gradient-to-r from-violet-50 to-pink-50 px-4 py-3">
              <span className="text-lg">🔎</span>

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama siswa, email, atau kuis..."
                className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-sm font-bold text-purple-500 hover:text-purple-700"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-xs text-gray-500">
                Hasil ringkasan berdasarkan siswa dan kuis.
              </p>

              <span className="shrink-0 rounded-full border border-purple-200 bg-purple-100 px-3 py-1.5 text-xs font-bold text-purple-700">
                {loading ? "..." : `${filteredSummaries.length} data`}
              </span>
            </div>
          </div>

          {error ? (
            <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
              <p className="text-3xl">⚠️</p>

              <p className="mt-3 font-bold text-red-600">
                Gagal mengambil data.
              </p>

              <p className="mt-2 break-words text-sm text-gray-500">
                {error}
              </p>

              <button
                onClick={fetchFeedbacks}
                className="mt-4 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:brightness-105"
              >
                Coba Lagi
              </button>
            </div>
          ) : loading ? (
            <div className="rounded-3xl border border-purple-100 bg-white/90 p-12 text-center shadow-sm">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
              <p className="text-sm font-semibold text-purple-700">
                Memuat ringkasan hasil belajar siswa...
              </p>
            </div>
          ) : filteredSummaries.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-purple-200 bg-white/80 p-10 text-center">
              <p className="text-5xl">📚</p>

              <h3 className="mt-4 font-extrabold text-slate-700">
                {summaries.length === 0
                  ? "Belum Ada Hasil Belajar"
                  : "Data Tidak Ditemukan"}
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {summaries.length === 0
                  ? "Ringkasan hasil belajar akan muncul setelah siswa mengumpulkan kuis."
                  : "Coba gunakan kata pencarian lainnya."}
              </p>
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {filteredSummaries.map((item) => {
                const recommendation = getRecommendation(item);
                const score = Number(item.latest.score || 0);

                return (
                  <article
                    key={item.key}
                    className="group relative overflow-hidden rounded-3xl border border-purple-100 bg-white/95 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-6"
                  >
                    <div className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-gradient-to-br from-violet-100 to-pink-100 opacity-70 transition-transform duration-500 group-hover:scale-125" />

                    <div className="relative">
                      {/* STUDENT IDENTITY */}
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-200 to-pink-100 text-xl font-extrabold text-violet-700 shadow-sm">
                            {item.student_name?.charAt(0)?.toUpperCase() || "S"}
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate font-extrabold text-slate-800">
                              {item.student_name || "Siswa"}
                            </h3>

                            <p className="mt-1 truncate text-xs text-slate-500">
                              {item.student_email}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1.5 text-[10px] font-bold ${
                            score >= 70
                              ? "border-emerald-200 bg-emerald-100 text-emerald-700"
                              : "border-orange-200 bg-orange-100 text-orange-700"
                          }`}
                        >
                          {score >= 70 ? "✓ Tuntas" : "Perlu Bimbingan"}
                        </span>
                      </div>

                      {/* QUIZ SCORE */}
                      <div className="mt-5 rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-pink-50 p-4">
                        <div className="flex items-center gap-2">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-lg shadow-sm">
                            📝
                          </span>

                          <p className="text-xs font-bold text-violet-600">
                            Kuis yang dikerjakan
                          </p>
                        </div>

                        <p className="mt-2 font-extrabold text-slate-700">
                          {item.quiz_title}
                        </p>

                        <div className="mt-4 flex items-end justify-between gap-3">
                          <div>
                            <p className="text-xs text-slate-500">
                              Nilai terbaru
                            </p>

                            <p className="mt-1 text-3xl font-extrabold text-violet-700">
                              {score}
                              <span className="text-sm font-semibold text-slate-400">
                                /100
                              </span>
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-xs text-slate-500">
                              Jawaban benar
                            </p>

                            <p className="mt-1 text-lg font-extrabold text-slate-700">
                              {item.latest.correct_count}/
                              {item.latest.total_questions}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white shadow-inner">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 transition-all duration-500"
                            style={{
                              width: `${Math.max(0, Math.min(score, 100))}%`,
                            }}
                          />
                        </div>
                      </div>

                      {/* ATTEMPT INFORMATION */}
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-3">
                          <div className="flex items-center gap-2">
                            <span>🔁</span>
                            <p className="text-[11px] font-semibold text-blue-600">
                              Jumlah pengerjaan
                            </p>
                          </div>

                          <p className="mt-2 text-xl font-extrabold text-blue-700">
                            {item.attempts} kali
                          </p>
                        </div>

                        <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-3">
                          <div className="flex items-center gap-2">
                            <span>📈</span>
                            <p className="text-[11px] font-semibold text-emerald-600">
                              Perubahan nilai
                            </p>
                          </div>

                          <p
                            className={`mt-2 text-xl font-extrabold ${
                              item.improvement > 0
                                ? "text-emerald-600"
                                : item.improvement < 0
                                  ? "text-orange-600"
                                  : "text-slate-600"
                            }`}
                          >
                            {item.improvement > 0 ? "+" : ""}
                            {item.improvement}
                          </p>
                        </div>
                      </div>

                      {/* RECOMMENDATION */}
                      <div
                        className={`mt-4 rounded-2xl border ${recommendation.border} bg-gradient-to-br ${recommendation.card} p-4`}
                      >
                        <p className="text-[10px] font-extrabold tracking-[1.3px] text-slate-500">
                          REKOMENDASI TINDAK LANJUT
                        </p>

                        <div className="mt-3 flex items-start gap-3">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                            {recommendation.icon}
                          </span>

                          <div>
                            <p className="text-sm font-extrabold text-slate-700">
                              {recommendation.title}
                            </p>

                            <p className="mt-1 text-xs leading-5 text-slate-600">
                              {recommendation.description}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* CARD FOOTER */}
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-[11px] text-slate-400">
                          Terakhir: {formatDate(item.latest.submitted_at)}
                        </p>

                        <button
                          onClick={() => setSelected(item.latest)}
                          className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-md shadow-purple-100 transition hover:-translate-y-0.5 hover:shadow-lg"
                        >
                          Lihat Rincian →
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* LEARNING INSIGHTS */}
        {!loading && summaries.length > 0 && (
          <section className="mb-10 overflow-hidden rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-100 via-white to-pink-100 p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                  Learning Insights
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-slate-800">
                  Gambaran Ketuntasan Belajar
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Berdasarkan nilai pengerjaan terbaru setiap siswa pada
                  masing-masing kuis.
                </p>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                📈
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-white bg-white/70 p-4">
              <div className="mb-3 flex flex-wrap justify-between gap-2 text-xs font-bold">
                <span className="text-emerald-700">
                  ✓ Tuntas ({completedCount})
                </span>

                <span className="text-pink-700">
                  Belum tuntas ({needGuidanceCount})
                </span>
              </div>

              <div className="flex h-4 overflow-hidden rounded-full bg-pink-100">
                <div
                  className="h-full rounded-l-full bg-gradient-to-r from-emerald-400 to-teal-400 transition-all duration-500"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>

              <p className="mt-2 text-right text-xs font-bold text-slate-500">
                {completionPercentage}% mencapai KKM
              </p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-100 to-white p-4">
                <p className="text-xs font-semibold text-emerald-700">
                  Siswa/kuis mencapai KKM
                </p>

                <p className="mt-2 text-3xl font-extrabold text-emerald-700">
                  {completedCount}
                </p>
              </div>

              <div className="rounded-2xl border border-pink-200 bg-gradient-to-br from-pink-100 to-white p-4">
                <p className="text-xs font-semibold text-pink-700">
                  Siswa/kuis perlu tindak lanjut
                </p>

                <p className="mt-2 text-3xl font-extrabold text-pink-700">
                  {needGuidanceCount}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* QUIZ HISTORY */}
        <section className="mb-10 overflow-hidden rounded-3xl border border-purple-100 bg-white/95 shadow-sm">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex w-full flex-wrap items-center justify-between gap-3 p-5 text-left transition hover:bg-violet-50/70 sm:p-6"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                Quiz Activity
              </p>

              <h2 className="mt-1 text-xl font-extrabold text-slate-800">
                Riwayat Pengerjaan Kuis
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Lihat semua percobaan kuis, termasuk pengerjaan ulang.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full border border-purple-200 bg-purple-100 px-3 py-1.5 text-xs font-bold text-purple-700">
                {feedbacks.length} pengerjaan
              </span>

              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-pink-100 text-lg font-bold text-purple-700">
                {showHistory ? "⌃" : "⌄"}
              </span>
            </div>
          </button>

          {showHistory && (
            <div className="border-t border-purple-100 bg-gradient-to-br from-violet-50/50 to-pink-50/50 p-5 sm:p-6">
              {loading ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  Memuat riwayat...
                </p>
              ) : filteredHistory.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-purple-200 bg-white p-8 text-center">
                  <p className="text-3xl">📋</p>
                  <p className="mt-2 text-sm text-slate-500">
                    Belum ada riwayat pengerjaan.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredHistory.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-purple-100 bg-white p-4 shadow-sm transition hover:shadow-md"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-pink-100 text-xl">
                          📝
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-slate-700">
                            {item.quiz_title}
                          </p>

                          <p className="mt-1 truncate text-xs text-slate-500">
                            {item.student_name} · {item.student_email}
                          </p>

                          <p className="mt-1 text-[11px] text-slate-400">
                            {formatDate(item.submitted_at)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-xl font-extrabold text-purple-700">
                            {Number(item.score)}
                          </p>

                          <p className="text-[10px] text-slate-500">
                            {item.correct_count}/{item.total_questions} benar
                          </p>
                        </div>

                        <button
                          onClick={() => setSelected(item)}
                          className="rounded-xl border border-purple-200 bg-purple-50 px-3 py-2 text-xs font-extrabold text-purple-700 transition hover:bg-purple-100"
                        >
                          Detail
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-12 pb-4 text-center">
          <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-gradient-to-r from-violet-500 via-pink-400 to-cyan-400" />

          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} NEXORA. Learning beyond boundaries.
          </p>
        </footer>
      </section>

      {/* DETAIL MODAL */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setSelected(null)}
        >
          <div
            className="my-auto flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div className="relative shrink-0 overflow-hidden bg-gradient-to-r from-violet-600 via-purple-500 to-pink-400 p-6 text-white">
              <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full bg-white/15" />

              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white/80">
                    Hasil Pengerjaan Kuis
                  </p>

                  <h2 className="mt-2 text-xl font-extrabold">
                    {selected.student_name}
                  </h2>

                  <p className="mt-1 text-sm text-white/90">
                    {selected.quiz_title}
                  </p>

                  <p className="mt-1 text-xs text-white/75">
                    {formatDate(selected.submitted_at)}
                  </p>
                </div>

                <button
                  onClick={() => setSelected(null)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20 text-lg transition hover:bg-white/30"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* MODAL CONTENT */}
            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">
              <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-100 via-white to-pink-100 p-5">
                <p className="text-sm font-bold text-violet-700">
                  Nilai Kuis
                </p>

                <p className="mt-1 text-3xl font-extrabold text-violet-700">
                  {Number(selected.score)}/100
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {selected.correct_count} benar dari {selected.total_questions}{" "}
                  soal
                </p>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-purple-600">
                    Rincian Jawaban
                  </p>

                  <h3 className="mt-1 text-lg font-extrabold text-slate-800">
                    Evaluasi Setiap Soal
                  </h3>
                </div>

                {selected.details?.length ? (
                  selected.details.map((detail, index) => (
                    <div
                      key={index}
                      className="rounded-2xl border border-purple-100 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-extrabold text-slate-700">
                          Soal {index + 1}
                        </h3>

                        <span
                          className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${
                            detail.is_correct
                              ? "border-emerald-200 bg-emerald-100 text-emerald-700"
                              : "border-orange-200 bg-orange-100 text-orange-700"
                          }`}
                        >
                          {detail.is_correct ? "✓ Benar" : "Belum tepat"}
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-6 text-slate-700">
                        {detail.question}
                      </p>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
                          <p className="text-xs font-bold text-blue-700">
                            Jawaban siswa
                          </p>

                          <p className="mt-1 break-words text-sm text-slate-700">
                            {detail.student_answer || "Tidak dijawab"}
                          </p>
                        </div>

                        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                          <p className="text-xs font-bold text-emerald-700">
                            Kunci jawaban
                          </p>

                          <p className="mt-1 break-words text-sm text-slate-700">
                            {detail.correct_answer}
                          </p>
                        </div>
                      </div>

                      {detail.explanation && (
                        <div className="mt-3 rounded-xl border border-violet-100 bg-gradient-to-r from-violet-50 to-pink-50 p-3">
                          <p className="text-xs font-extrabold text-violet-700">
                            💡 Pembahasan
                          </p>

                          <p className="mt-1 text-sm leading-6 text-slate-600">
                            {detail.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-purple-200 bg-violet-50 p-6 text-center">
                    <p className="text-3xl">📄</p>

                    <p className="mt-2 text-sm text-slate-500">
                      Rincian jawaban belum tersedia.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* MODAL FOOTER */}
            <div className="shrink-0 border-t border-purple-100 bg-gradient-to-r from-violet-50 to-pink-50 p-5">
              <button
                onClick={() => setSelected(null)}
                className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 py-3.5 text-sm font-extrabold text-white shadow-md shadow-purple-200 transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                Tutup Laporan
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
