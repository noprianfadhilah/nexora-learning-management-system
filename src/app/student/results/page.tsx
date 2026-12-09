
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import StudentSidebar from "@/components/StudentSidebar";
import { supabase } from "@/lib/supabase";

type QuizAttempt = {
  id: number;
  quiz_id: number;
  student_id: string;
  score: number | null;
  correct_count: number | null;
  total_questions: number | null;
  submitted_at: string | null;
};

type Quiz = {
  id: number;
  title: string;
  subject: string | null;
};

type ResultItem = QuizAttempt & {
  quizTitle: string;
  subject: string;
};

export default function StudentResultsPage() {
  const router = useRouter();

  const [results, setResults] = useState<ResultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchResults() {
      setLoading(true);
      setError("");

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        router.replace("/login");
        return;
      }

      const { data: attempts, error: attemptsError } =
        await supabase
          .from("quiz_attempts")
          .select(
            "id, quiz_id, student_id, score, correct_count, total_questions, submitted_at"
          )
          .eq("student_id", userData.user.id)
          .order("submitted_at", { ascending: false });

      if (attemptsError) {
        setError(attemptsError.message);
        setLoading(false);
        return;
      }

      const attemptRows = (attempts || []) as QuizAttempt[];

      if (attemptRows.length === 0) {
        setResults([]);
        setLoading(false);
        return;
      }

      const quizIds = [
        ...new Set(attemptRows.map((attempt) => attempt.quiz_id)),
      ];

      const { data: quizzes, error: quizzesError } =
        await supabase
          .from("quizzes")
          .select("id, title, subject")
          .in("id", quizIds);

      if (quizzesError) {
        setError(quizzesError.message);
        setLoading(false);
        return;
      }

      const quizMap = new Map<number, Quiz>(
        ((quizzes || []) as Quiz[]).map((quiz) => [
          quiz.id,
          quiz,
        ])
      );

      const combinedResults: ResultItem[] = attemptRows.map(
        (attempt) => {
          const quiz = quizMap.get(attempt.quiz_id);

          return {
            ...attempt,
            quizTitle: quiz?.title || "Kuis",
            subject: quiz?.subject || "Mata pelajaran",
          };
        }
      );

      setResults(combinedResults);
      setLoading(false);
    }

    fetchResults();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();

    if (typeof window !== "undefined") {
      sessionStorage.removeItem("nexora_teacher_preview");
    }

    router.replace("/login");
  }

  const totalAttempts = results.length;

  const averageScore =
    totalAttempts > 0
      ? results.reduce(
          (total, item) => total + Number(item.score || 0),
          0
        ) / totalAttempts
      : 0;

  const bestScore =
    totalAttempts > 0
      ? Math.max(
          ...results.map((item) => Number(item.score || 0))
        )
      : 0;

  const totalCorrect = results.reduce(
    (total, item) => total + Number(item.correct_count || 0),
    0
  );

  const totalQuestions = results.reduce(
    (total, item) => total + Number(item.total_questions || 0),
    0
  );

  const correctPercentage =
    totalQuestions > 0
      ? (totalCorrect / totalQuestions) * 100
      : 0;

  function formatDate(date: string | null) {
    if (!date) return "-";

    return new Date(date).toLocaleString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getScoreColor(score: number | null) {
    if (score === null) return "text-slate-600";
    if (score >= 80) return "text-emerald-700";
    if (score >= 70) return "text-blue-700";
    return "text-orange-700";
  }

  function getScoreLabel(score: number | null) {
    if (score === null) return "Belum dinilai";
    if (score >= 80) return "Sangat Baik";
    if (score >= 70) return "Baik";
    if (score >= 60) return "Cukup";
    return "Perlu Belajar Lagi";
  }

  const statCards = [
    {
      label: "Kuis Dikerjakan",
      value: totalAttempts,
      description: "Total percobaan kuis",
      icon: "📝",
      bg: "bg-gradient-to-br from-violet-100 via-white to-purple-100",
      iconBg: "bg-violet-200",
      valueColor: "text-violet-800",
      accent: "from-violet-500 to-purple-400",
    },
    {
      label: "Rata-rata Nilai",
      value: totalAttempts > 0 ? averageScore.toFixed(1) : "-",
      description: "Rata-rata seluruh kuis",
      icon: "📈",
      bg: "bg-gradient-to-br from-blue-100 via-white to-sky-100",
      iconBg: "bg-blue-200",
      valueColor: "text-blue-800",
      accent: "from-blue-500 to-cyan-400",
    },
    {
      label: "Nilai Tertinggi",
      value: totalAttempts > 0 ? bestScore : "-",
      description: "Nilai terbaik yang diperoleh",
      icon: "🏆",
      bg: "bg-gradient-to-br from-emerald-100 via-white to-green-100",
      iconBg: "bg-emerald-200",
      valueColor: "text-emerald-800",
      accent: "from-emerald-500 to-green-400",
    },
    {
      label: "Jawaban Benar",
      value: `${totalCorrect}/${totalQuestions}`,
      description: "Akumulasi seluruh percobaan",
      icon: "✅",
      bg: "bg-gradient-to-br from-pink-100 via-white to-rose-100",
      iconBg: "bg-pink-200",
      valueColor: "text-pink-800",
      accent: "from-pink-500 to-rose-400",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-[#30264b]">
      <StudentSidebar onLogout={handleLogout} />

      <main className="px-4 py-6 sm:px-6 md:ml-64 lg:p-9">
        <div className="mx-auto max-w-7xl">

          {/* HEADER */}
          <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="text-lg text-violet-600">✦</span>
                <p className="text-xs font-extrabold tracking-[0.2em] text-violet-700">
                  STUDENT WORKSPACE
                </p>
              </div>

              <h1 className="text-2xl font-extrabold text-[#30264b] sm:text-3xl">
                Hasil Belajar
              </h1>

              <p className="mt-2 text-sm font-medium text-[#716581]">
                Lihat perkembangan dan pencapaian belajarmu di NEXORA.
              </p>
            </div>

            <Link
              href="/courses"
              style={{
                backgroundColor: "#ffffff",
                color: "#56349e",
                opacity: 1,
                visibility: "visible",
              }}
              className="inline-flex items-center gap-2 rounded-2xl border border-violet-200 px-5 py-3 text-sm font-bold shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <span>←</span>
              <span style={{ color: "#56349e" }}>Dashboard</span>
            </Link>
          </header>

          {/* HERO BANNER */}
          <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-r from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 shadow-lg sm:p-9 lg:p-10">
            <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border-[30px] border-white/10" />
            <div className="pointer-events-none absolute -bottom-24 right-48 h-64 w-64 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute right-1/3 top-8 text-3xl text-white/30">
              ✦
            </div>
            <div className="pointer-events-none absolute bottom-8 right-16 text-4xl text-white/30">
              ✧
            </div>

            <div className="relative z-10 flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <span
                  style={{ color: "#ffffff", backgroundColor: "rgba(255,255,255,0.22)" }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-xs font-bold"
                >
                  🌟 LEARNING ACHIEVEMENT
                </span>

                <h2 className="mt-5 text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl">
                  Setiap Usaha Punya
                  <br className="hidden sm:block" />
                  Hasil yang Berarti!
                </h2>

                <p className="mt-4 max-w-xl text-sm font-medium leading-7 text-white">
                  Pantau setiap pencapaianmu, lihat perkembangan
                  hasil kuis, dan terus tingkatkan kemampuanmu
                  dalam menjelajahi dunia fisika.
                </p>

                {/* TOMBOL LANJUTKAN BELAJAR */}
                <Link
                  href="/courses"
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#56349e",
                    opacity: 1,
                    visibility: "visible",
                    display: "inline-flex",
                  }}
                  className="mt-6 items-center gap-2 rounded-2xl border-2 border-white px-6 py-3.5 text-sm font-extrabold shadow-md transition hover:-translate-y-1 hover:bg-violet-50"
                >
                  <span style={{ color: "#56349e" }}>
                    📚 Lanjutkan Belajar
                  </span>
                  <span style={{ color: "#56349e" }}>→</span>
                </Link>
              </div>

              <div className="flex h-36 w-36 shrink-0 items-center justify-center self-center rounded-full border border-white/30 bg-white/20 text-7xl shadow-inner md:mr-8 md:h-44 md:w-44 md:text-8xl">
                🏆
              </div>
            </div>
          </section>

          {/* LOADING */}
          {loading ? (
            <div className="rounded-[28px] border border-violet-100 bg-white p-12 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-3xl">
                📊
              </div>
              <p className="font-bold text-violet-800">
                Memuat hasil belajar...
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Sedang mengambil data pembelajaranmu.
              </p>
            </div>
          ) : error ? (
            <div className="rounded-[28px] border border-red-200 bg-white p-8 shadow-sm">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-3xl">
                ⚠️
              </div>

              <h2 className="font-extrabold text-red-700">
                Gagal Memuat Hasil Belajar
              </h2>

              <p className="mt-2 break-words text-sm leading-6 text-slate-700">
                {error}
              </p>

              <button
                onClick={() => window.location.reload()}
                style={{ backgroundColor: "#6541c5", color: "#ffffff" }}
                className="mt-5 rounded-xl px-6 py-3 text-sm font-bold"
              >
                Coba Lagi
              </button>
            </div>
          ) : (
            <>
              {/* STATISTICS */}
              <section className="mb-9">
                <div className="mb-5">
                  <p className="text-xs font-extrabold tracking-[0.18em] text-violet-700">
                    LEARNING OVERVIEW
                  </p>
                  <h2 className="mt-2 text-xl font-extrabold text-[#30264b] sm:text-2xl">
                    Ringkasan Hasil Belajar
                  </h2>
                  <p className="mt-2 text-sm font-medium text-[#716581]">
                    Gambaran pencapaian dari seluruh kuis yang telah kamu kerjakan.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {statCards.map((card) => (
                    <div
                      key={card.label}
                      className={`relative overflow-hidden rounded-[26px] border border-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${card.bg}`}
                    >
                      <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/50" />

                      <div className="relative z-10">
                        <div className="flex items-center justify-between">
                          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${card.iconBg} text-3xl shadow-sm`}>
                            {card.icon}
                          </div>
                          <span className="text-2xl font-bold text-slate-400/60">
                            ✦
                          </span>
                        </div>

                        <p className="mt-5 text-sm font-bold text-slate-700">
                          {card.label}
                        </p>

                        <p className={`mt-2 text-3xl font-extrabold ${card.valueColor}`}>
                          {card.value}
                        </p>

                        <p className="mt-2 text-xs font-medium text-slate-600">
                          {card.description}
                        </p>
                      </div>

                      <div className={`absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r ${card.accent}`} />
                    </div>
                  ))}
                </div>
              </section>

              {/* LEARNING PROGRESS */}
              <section className="mb-9 grid grid-cols-1 gap-5 lg:grid-cols-5">
                <div className="relative overflow-hidden rounded-[28px] border border-violet-100 bg-gradient-to-br from-violet-100 via-white to-purple-100 p-6 shadow-sm lg:col-span-3 md:p-8">
                  <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-violet-200/40" />

                  <div className="relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-200 text-2xl">
                        🎯
                      </div>
                      <div>
                        <p className="text-xs font-extrabold tracking-wider text-violet-800">
                          YOUR PROGRESS
                        </p>
                        <h2 className="mt-1 text-lg font-extrabold text-[#30264b]">
                          Perkembangan Belajar
                        </h2>
                      </div>
                    </div>

                    <p className="mt-5 text-sm font-medium leading-6 text-slate-700">
                      Berikut persentase jawaban benar dari seluruh soal
                      yang sudah kamu kerjakan.
                    </p>

                    <div className="mt-6 flex items-end justify-between gap-3">
                      <div>
                        <p className="text-4xl font-extrabold text-violet-800">
                          {correctPercentage.toFixed(1)}%
                        </p>
                        <p className="mt-1 text-xs font-semibold text-slate-600">
                          Persentase jawaban benar
                        </p>
                      </div>
                      <div className="text-4xl">🌱</div>
                    </div>

                    <div className="mt-5 h-4 overflow-hidden rounded-full bg-violet-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 transition-all duration-700"
                        style={{ width: `${correctPercentage}%` }}
                      />
                    </div>

                    <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs font-bold text-slate-700">
                      <span>{totalCorrect} jawaban benar</span>
                      <span>{totalQuestions} total soal</span>
                    </div>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-[28px] border border-pink-100 bg-gradient-to-br from-pink-100 via-white to-rose-100 p-6 shadow-sm lg:col-span-2 md:p-8">
                  <div className="pointer-events-none absolute -bottom-10 -right-8 h-36 w-36 rounded-full bg-pink-200/40" />

                  <div className="relative z-10">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-200 text-2xl">
                      💡
                    </div>

                    <h2 className="mt-5 text-lg font-extrabold text-[#30264b]">
                      Terus Tingkatkan!
                    </h2>

                    <p className="mt-3 text-sm font-medium leading-7 text-slate-700">
                      Setiap kuis adalah kesempatan untuk memahami
                      materi lebih baik. Terus berlatih dan jadikan
                      setiap hasil sebagai motivasi belajar.
                    </p>

                    <Link
                      href="/courses"
                      style={{
                        backgroundColor: "#be185d",
                        color: "#ffffff",
                        opacity: 1,
                        visibility: "visible",
                      }}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold shadow-sm transition hover:bg-pink-800"
                    >
                      <span style={{ color: "#ffffff" }}>Mulai Belajar</span>
                      <span style={{ color: "#ffffff" }}>→</span>
                    </Link>
                  </div>
                </div>
              </section>

              {/* QUIZ HISTORY */}
              <section className="rounded-[28px] border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-extrabold tracking-[0.18em] text-violet-700">
                      QUIZ RECORDS
                    </p>
                    <h2 className="mt-2 text-xl font-extrabold text-[#30264b] sm:text-2xl">
                      Riwayat Kuis
                    </h2>
                    <p className="mt-2 text-sm font-medium text-[#716581]">
                      Semua hasil kuis yang telah kamu kumpulkan.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 rounded-2xl bg-violet-100 px-4 py-3">
                    <span className="text-xl">📋</span>
                    <span className="text-sm font-extrabold text-violet-800">
                      {totalAttempts} percobaan
                    </span>
                  </div>
                </div>

                {results.length === 0 ? (
                  <div className="rounded-[26px] border border-dashed border-violet-200 bg-gradient-to-br from-violet-50 via-white to-pink-50 px-5 py-14 text-center">
                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[30px] bg-gradient-to-br from-violet-200 to-pink-200 text-5xl shadow-sm">
                      📚
                    </div>

                    <h3 className="mt-6 text-lg font-extrabold text-[#30264b]">
                      Belum Ada Hasil Belajar
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-7 text-slate-600">
                      Kamu belum mengerjakan kuis pembelajaran.
                      Hasil kuis akan muncul secara otomatis setelah
                      kamu mengumpulkan jawaban.
                    </p>

                    <Link
                      href="/courses"
                      style={{
                        backgroundColor: "#6541c5",
                        color: "#ffffff",
                        opacity: 1,
                        visibility: "visible",
                      }}
                      className="mt-6 inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold shadow-sm transition hover:-translate-y-1 hover:bg-violet-800"
                    >
                      <span style={{ color: "#ffffff" }}>📖 Mulai Belajar</span>
                      <span style={{ color: "#ffffff" }}>→</span>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {results.map((item, index) => (
                      <div
                        key={item.id}
                        className="relative overflow-hidden rounded-[25px] border border-violet-100 bg-gradient-to-r from-white via-violet-50/70 to-pink-50/70 p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-6"
                      >
                        <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-violet-100/60" />

                        <div className="relative z-10">
                          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-xl bg-violet-200 px-3 py-2 text-xs font-extrabold text-violet-900">
                                  📝 Kuis {totalAttempts - index}
                                </span>

                                <span className="rounded-xl bg-pink-100 px-3 py-2 text-xs font-bold text-pink-800">
                                  {item.subject}
                                </span>
                              </div>

                              <h3 className="mt-4 break-words text-base font-extrabold text-[#30264b] sm:text-lg">
                                {item.quizTitle}
                              </h3>

                              <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                                <span>🕒</span>
                                {formatDate(item.submitted_at)}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                              <div className="min-w-[110px] rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-center">
                                <div className="text-2xl">✅</div>
                                <p className="mt-2 text-xs font-bold text-slate-600">
                                  Jawaban Benar
                                </p>
                                <p className="mt-1 text-lg font-extrabold text-emerald-800">
                                  {item.correct_count ?? 0}/
                                  {item.total_questions ?? 0}
                                </p>
                              </div>

                              <div className="min-w-[110px] rounded-2xl border border-violet-100 bg-violet-50 p-4 text-center">
                                <div className="text-2xl">🏅</div>
                                <p className="mt-2 text-xs font-bold text-slate-600">
                                  Nilai
                                </p>
                                <p className={`mt-1 text-2xl font-extrabold ${getScoreColor(item.score)}`}>
                                  {item.score ?? "-"}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="mt-6 rounded-2xl border border-white bg-white/90 p-4">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-700">
                                Perolehan Nilai
                              </span>

                              <span className={`rounded-full bg-violet-50 px-3 py-1 text-xs font-extrabold ${getScoreColor(item.score)}`}>
                                {getScoreLabel(item.score)}
                              </span>
                            </div>

                            <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-violet-600 via-purple-500 to-pink-400 transition-all duration-700"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    Math.max(0, Number(item.score || 0))
                                  )}%`,
                                }}
                              />
                            </div>

                            <div className="mt-2 text-right text-xs font-extrabold text-violet-800">
                              {item.score ?? 0}%
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* FOOTER */}
          <footer className="mt-10 pb-5 text-center">
            <div className="mb-3 flex items-center justify-center gap-2 text-lg">
              <span>✦</span>
              <span className="font-extrabold tracking-wide text-violet-800">
                NEXORA
              </span>
              <span>✦</span>
            </div>

            <p className="text-xs font-semibold text-slate-600">
              Learning Management System
            </p>

            <p className="mt-1 text-xs font-medium text-slate-500">
              Keep Learning, Keep Growing ✨
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}
