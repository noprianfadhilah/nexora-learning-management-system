
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import StudentSidebar from "@/components/StudentSidebar";
import { supabase } from "@/lib/supabase";

type FeedbackData = {
  id: number;
  attempt_id: number;
  quiz_id: number;
  feedback: string;
  created_at: string;
};

type QuizData = {
  id: number;
  title: string;
  subject: string | null;
};

type AttemptData = {
  id: number;
  score: number | null;
  correct_count: number | null;
  total_questions: number | null;
  submitted_at: string | null;
};

type FeedbackItem = FeedbackData & {
  quizTitle: string;
  subject: string;
  score: number | null;
  correctCount: number | null;
  totalQuestions: number | null;
  submittedAt: string | null;
};

export default function StudentAIFeedbackPage() {
  const router = useRouter();

  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchFeedbacks() {
      setLoading(true);
      setError("");

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        router.replace("/login");
        return;
      }

      const userId = userData.user.id;

      const { data: feedbackData, error: feedbackError } =
        await supabase
          .from("student_ai_feedback")
          .select("id, attempt_id, quiz_id, feedback, created_at")
          .eq("student_id", userId)
          .order("created_at", { ascending: false });

      if (feedbackError) {
        setError(feedbackError.message);
        setLoading(false);
        return;
      }

      const feedbackRows = (feedbackData || []) as FeedbackData[];

      if (feedbackRows.length === 0) {
        setFeedbacks([]);
        setLoading(false);
        return;
      }

      const quizIds = [...new Set(feedbackRows.map((item) => item.quiz_id))];
      const attemptIds = [...new Set(feedbackRows.map((item) => item.attempt_id))];

      const { data: quizData, error: quizError } = await supabase
        .from("quizzes")
        .select("id, title, subject")
        .in("id", quizIds);

      if (quizError) {
        setError(quizError.message);
        setLoading(false);
        return;
      }

      const { data: attemptData, error: attemptError } =
        await supabase
          .from("quiz_attempts")
          .select("id, score, correct_count, total_questions, submitted_at")
          .in("id", attemptIds);

      if (attemptError) {
        setError(attemptError.message);
        setLoading(false);
        return;
      }

      const quizMap = new Map<number, QuizData>(
        ((quizData || []) as QuizData[]).map((item) => [item.id, item])
      );

      const attemptMap = new Map<number, AttemptData>(
        ((attemptData || []) as AttemptData[]).map((item) => [item.id, item])
      );

      const combinedData: FeedbackItem[] = feedbackRows.map((item) => {
        const quiz = quizMap.get(item.quiz_id);
        const attempt = attemptMap.get(item.attempt_id);

        return {
          ...item,
          quizTitle: quiz?.title || "Kuis",
          subject: quiz?.subject || "Mata pelajaran belum tersedia",
          score: attempt?.score ?? null,
          correctCount: attempt?.correct_count ?? null,
          totalQuestions: attempt?.total_questions ?? null,
          submittedAt: attempt?.submitted_at ?? null,
        };
      });

      setFeedbacks(combinedData);
      setLoading(false);
    }

    fetchFeedbacks();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();

    if (typeof window !== "undefined") {
      sessionStorage.removeItem("nexora_teacher_preview");
    }

    router.replace("/login");
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const averageScore =
    feedbacks.length > 0
      ? feedbacks.reduce((sum, item) => sum + Number(item.score || 0), 0) /
        feedbacks.length
      : 0;

  const totalCorrect = feedbacks.reduce(
    (sum, item) => sum + Number(item.correctCount || 0),
    0
  );

  const totalQuestions = feedbacks.reduce(
    (sum, item) => sum + Number(item.totalQuestions || 0),
    0
  );

  const stats = [
    {
      label: "Total Feedback",
      value: feedbacks.length,
      description: "Masukan AI yang tersedia",
      icon: "🤖",
      bg: "from-violet-100 via-white to-purple-100",
      iconBg: "bg-violet-200",
      color: "text-violet-800",
      accent: "from-violet-500 to-purple-400",
    },
    {
      label: "Rata-rata Nilai",
      value: feedbacks.length ? averageScore.toFixed(1) : "-",
      description: "Rata-rata nilai kuis",
      icon: "📈",
      bg: "from-blue-100 via-white to-sky-100",
      iconBg: "bg-blue-200",
      color: "text-blue-800",
      accent: "from-blue-500 to-cyan-400",
    },
    {
      label: "Jawaban Benar",
      value: `${totalCorrect}/${totalQuestions}`,
      description: "Akumulasi dari kuis",
      icon: "✅",
      bg: "from-emerald-100 via-white to-green-100",
      iconBg: "bg-emerald-200",
      color: "text-emerald-800",
      accent: "from-emerald-500 to-green-400",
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
                AI Learning Feedback
              </h1>

              <p className="mt-2 text-sm font-medium text-[#716581]">
                Kenali perkembangan belajarmu melalui masukan dari AI.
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

          {/* HERO */}
          <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-r from-[#6541c5] via-[#9460dc] to-[#e987b5] p-7 shadow-lg sm:p-9 lg:p-10">
            <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border-[30px] border-white/10" />
            <div className="pointer-events-none absolute -bottom-24 right-48 h-64 w-64 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute right-1/3 top-8 text-3xl text-white/30">✦</div>

            <div className="relative z-10 flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <span
                  style={{ color: "#ffffff", backgroundColor: "rgba(255,255,255,0.22)" }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-xs font-bold"
                >
                  ✨ AI POWERED LEARNING
                </span>

                <h2 className="mt-5 text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl">
                  Belajar Lebih Cerdas
                  <br className="hidden sm:block" />
                  Bersama AI!
                </h2>

                <p className="mt-4 max-w-xl text-sm font-medium leading-7 text-white">
                  Dapatkan evaluasi dari hasil kuismu, pahami bagian
                  yang sudah dikuasai, dan temukan materi yang masih
                  perlu ditingkatkan.
                </p>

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
                  <span style={{ color: "#56349e" }}>📚 Lanjutkan Belajar</span>
                  <span style={{ color: "#56349e" }}>→</span>
                </Link>
              </div>

              <div className="flex h-36 w-36 shrink-0 items-center justify-center self-center rounded-full border border-white/30 bg-white/20 text-7xl shadow-inner md:mr-8 md:h-44 md:w-44 md:text-8xl">
                🤖
              </div>
            </div>
          </section>

          {/* LOADING */}
          {loading ? (
            <div className="rounded-[28px] border border-violet-100 bg-white p-12 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-3xl">
                🤖
              </div>
              <p className="font-bold text-violet-800">
                Memuat riwayat AI Feedback...
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Sedang mengambil data evaluasi belajarmu.
              </p>
            </div>
          ) : error ? (
            <div className="rounded-[28px] border border-red-200 bg-white p-8 shadow-sm">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-3xl">
                ⚠️
              </div>

              <h2 className="font-extrabold text-red-700">
                Gagal Memuat AI Feedback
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
                    FEEDBACK OVERVIEW
                  </p>
                  <h2 className="mt-2 text-xl font-extrabold text-[#30264b] sm:text-2xl">
                    Ringkasan Evaluasi AI
                  </h2>
                  <p className="mt-2 text-sm font-medium text-[#716581]">
                    Gambaran hasil kuis yang telah mendapatkan feedback AI.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {stats.map((stat) => (
                    <div
                      key={stat.label}
                      className={`relative overflow-hidden rounded-[26px] border border-white bg-gradient-to-br ${stat.bg} p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg`}
                    >
                      <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/50" />

                      <div className="relative z-10">
                        <div className="flex items-center justify-between">
                          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${stat.iconBg} text-3xl shadow-sm`}>
                            {stat.icon}
                          </div>
                          <span className="text-2xl font-bold text-slate-400/60">✦</span>
                        </div>

                        <p className="mt-5 text-sm font-bold text-slate-700">
                          {stat.label}
                        </p>

                        <p className={`mt-2 text-3xl font-extrabold ${stat.color}`}>
                          {stat.value}
                        </p>

                        <p className="mt-2 text-xs font-medium text-slate-600">
                          {stat.description}
                        </p>
                      </div>

                      <div className={`absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r ${stat.accent}`} />
                    </div>
                  ))}
                </div>
              </section>

              {/* INTRO PANEL */}
              <section className="mb-9 grid grid-cols-1 gap-5 lg:grid-cols-5">
                <div className="relative overflow-hidden rounded-[28px] border border-violet-100 bg-gradient-to-br from-violet-100 via-white to-purple-100 p-6 shadow-sm lg:col-span-3 md:p-8">
                  <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-violet-200/40" />

                  <div className="relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-200 text-2xl">
                        🧠
                      </div>
                      <div>
                        <p className="text-xs font-extrabold tracking-wider text-violet-800">
                          PERSONALIZED FEEDBACK
                        </p>
                        <h2 className="mt-1 text-lg font-extrabold text-[#30264b]">
                          Evaluasi yang Lebih Terarah
                        </h2>
                      </div>
                    </div>

                    <p className="mt-5 text-sm font-medium leading-7 text-slate-700">
                      Feedback AI membantu kamu memahami hasil pengerjaan
                      kuis melalui masukan dan rekomendasi belajar yang
                      berkaitan dengan jawabanmu.
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-white bg-white/80 p-4">
                        <span className="text-2xl">🔍</span>
                        <p className="mt-2 text-sm font-extrabold text-violet-800">
                          Evaluasi Jawaban
                        </p>
                        <p className="mt-1 text-xs leading-5 text-slate-600">
                          Pahami hasil pengerjaan kuis.
                        </p>
                      </div>

                      <div className="rounded-2xl border border-white bg-white/80 p-4">
                        <span className="text-2xl">💡</span>
                        <p className="mt-2 text-sm font-extrabold text-violet-800">
                          Rekomendasi Belajar
                        </p>
                        <p className="mt-1 text-xs leading-5 text-slate-600">
                          Gunakan masukan AI untuk belajar berikutnya.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-[28px] border border-pink-100 bg-gradient-to-br from-pink-100 via-white to-rose-100 p-6 shadow-sm lg:col-span-2 md:p-8">
                  <div className="pointer-events-none absolute -bottom-10 -right-8 h-36 w-36 rounded-full bg-pink-200/40" />

                  <div className="relative z-10">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-200 text-2xl">
                      🌱
                    </div>

                    <h2 className="mt-5 text-lg font-extrabold text-[#30264b]">
                      Terus Bertumbuh!
                    </h2>

                    <p className="mt-3 text-sm font-medium leading-7 text-slate-700">
                      Jangan berhenti pada nilai. Pelajari masukan
                      yang diberikan dan jadikan setiap evaluasi
                      sebagai langkah untuk memahami fisika lebih baik.
                    </p>
                  </div>
                </div>
              </section>

              {/* FEEDBACK HISTORY */}
              <section className="rounded-[28px] border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-extrabold tracking-[0.18em] text-violet-700">
                      AI FEEDBACK RECORDS
                    </p>
                    <h2 className="mt-2 text-xl font-extrabold text-[#30264b] sm:text-2xl">
                      Riwayat AI Feedback
                    </h2>
                    <p className="mt-2 text-sm font-medium text-[#716581]">
                      Masukan AI berdasarkan kuis yang telah kamu kerjakan.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 rounded-2xl bg-violet-100 px-4 py-3">
                    <span className="text-xl">🤖</span>
                    <span className="text-sm font-extrabold text-violet-800">
                      {feedbacks.length} feedback
                    </span>
                  </div>
                </div>

                {feedbacks.length === 0 ? (
                  <div className="rounded-[26px] border border-dashed border-violet-200 bg-gradient-to-br from-violet-50 via-white to-pink-50 px-5 py-14 text-center">
                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[30px] bg-gradient-to-br from-violet-200 to-pink-200 text-5xl shadow-sm">
                      🤖
                    </div>

                    <h3 className="mt-6 text-lg font-extrabold text-[#30264b]">
                      Belum Ada AI Feedback
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-7 text-slate-600">
                      Kamu belum memiliki riwayat masukan AI.
                      Kerjakan kuis pembelajaran terlebih dahulu
                      untuk mendapatkan evaluasi dan rekomendasi belajar.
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
                      <span style={{ color: "#ffffff" }}>📖 Lihat Pembelajaran</span>
                      <span style={{ color: "#ffffff" }}>→</span>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {feedbacks.map((item, index) => (
                      <article
                        key={item.id}
                        className="relative overflow-hidden rounded-[25px] border border-violet-100 bg-gradient-to-r from-white via-violet-50/70 to-pink-50/70 p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-6"
                      >
                        <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-violet-100/60" />

                        <div className="relative z-10">
                          {/* QUIZ INFORMATION */}
                          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-xl bg-violet-200 px-3 py-2 text-xs font-extrabold text-violet-900">
                                  🤖 FEEDBACK {feedbacks.length - index}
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
                                {formatDate(item.submittedAt || item.created_at)}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                              <div className="min-w-[110px] rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-center">
                                <div className="text-2xl">✅</div>
                                <p className="mt-2 text-xs font-bold text-slate-600">
                                  Jawaban Benar
                                </p>
                                <p className="mt-1 text-lg font-extrabold text-emerald-800">
                                  {item.correctCount ?? "-"}
                                </p>
                              </div>

                              <div className="min-w-[110px] rounded-2xl border border-violet-100 bg-violet-50 p-4 text-center">
                                <div className="text-2xl">🏅</div>
                                <p className="mt-2 text-xs font-bold text-slate-600">
                                  Nilai
                                </p>
                                <p className="mt-1 text-2xl font-extrabold text-violet-800">
                                  {item.score ?? "-"}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* AI FEEDBACK CONTENT */}
                          <div className="mt-6 overflow-hidden rounded-[24px] border border-violet-100 bg-white shadow-sm">
                            <div className="flex flex-wrap items-center gap-3 border-b border-violet-100 bg-gradient-to-r from-violet-100 to-pink-100 p-4 sm:p-5">
                              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                                🤖
                              </div>

                              <div>
                                <p className="text-xs font-extrabold tracking-wider text-violet-800">
                                  AI LEARNING ASSISTANT
                                </p>
                                <h4 className="mt-1 font-extrabold text-[#30264b]">
                                  Hasil Evaluasi AI
                                </h4>
                              </div>

                              <span className="ml-auto rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs font-bold text-violet-800">
                                ✨ Personalized Feedback
                              </span>
                            </div>

                            <div className="whitespace-pre-wrap break-words p-5 text-sm font-medium leading-7 text-slate-700 sm:p-6">
                              {item.feedback}
                            </div>
                          </div>
                        </div>
                      </article>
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
