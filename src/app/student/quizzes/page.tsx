"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import StudentSidebar from "@/components/StudentSidebar";

type Quiz = {
  id: number;
  title: string;
  description: string | null;
  created_at: string;
};

type Question = {
  id: number;
  quiz_id: number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  image_url: string | null;
};

type QuizResult = {
  attempt_id?: number;
  score: number;
  correct_count: number;
  total_questions: number;
  details?: any[];
  attempt_type?: string;
  remedial_number?: number;
  remedial_required?: boolean;
  remedial_limit_reached?: boolean;
  remedial_attempts_remaining?: number;
};

type ActiveSession = {
  session_id: number;
  expires_at: string;
  remaining_seconds: number;
  answers: any;
  attempt_type?: string;
  remedial_number?: number;
};

const cardStyles = [
  {
    card: "from-violet-100 via-white to-purple-100",
    border: "border-violet-200",
    icon: "bg-violet-100",
    accent: "from-violet-500 to-purple-500",
    text: "text-violet-700",
  },
  {
    card: "from-pink-100 via-white to-rose-100",
    border: "border-pink-200",
    icon: "bg-pink-100",
    accent: "from-pink-500 to-rose-400",
    text: "text-pink-700",
  },
  {
    card: "from-blue-100 via-white to-indigo-100",
    border: "border-blue-200",
    icon: "bg-blue-100",
    accent: "from-blue-500 to-indigo-400",
    text: "text-blue-700",
  },
  {
    card: "from-cyan-100 via-white to-sky-100",
    border: "border-cyan-200",
    icon: "bg-cyan-100",
    accent: "from-cyan-500 to-blue-400",
    text: "text-cyan-700",
  },
  {
    card: "from-emerald-100 via-white to-teal-100",
    border: "border-emerald-200",
    icon: "bg-emerald-100",
    accent: "from-emerald-500 to-teal-400",
    text: "text-emerald-700",
  },
];

export default function StudentQuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [remaining, setRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [aiFeedback, setAiFeedback] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  const submittedRef = useRef(false);
  const savingRef = useRef(false);

  useEffect(() => {
    setCurrentYear(2026);
  }, []);

  const loadQuizzes = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("quizzes")
      .select("id, title, description, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Kuis belum dapat dimuat. Silakan coba kembali.");
      setQuizzes([]);
    } else {
      setQuizzes(data || []);
    }

    setLoading(false);
  }, []);

  const startQuiz = useCallback(async (quiz: Quiz) => {
    setStarting(true);
    setError("");
    setResult(null);
    setAiFeedback("");
    submittedRef.current = false;

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Silakan login terlebih dahulu.");
        setStarting(false);
        return;
      }

      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.rpc("start_student_quiz_session", {
        p_quiz_id: quiz.id,
      });

      if (sessionError) throw sessionError;

      const activeSession = sessionData as ActiveSession;

      if (!activeSession?.session_id) {
        throw new Error("Sesi kuis tidak berhasil dibuat.");
      }

      const { data: questionData, error: questionError } = await supabase
        .from("quiz_questions")
        .select(
          "id, quiz_id, question, option_a, option_b, option_c, option_d, image_url"
        )
        .eq("quiz_id", quiz.id)
        .order("id", { ascending: true });

      if (questionError) throw questionError;

      if (!questionData || questionData.length === 0) {
        throw new Error("Kuis ini belum memiliki soal.");
      }

      let restoredAnswers: Record<number, string> = {};

      if (Array.isArray(activeSession.answers)) {
        activeSession.answers.forEach((item: any) => {
          if (item?.question_id && item?.selected_answer) {
            restoredAnswers[Number(item.question_id)] =
              String(item.selected_answer);
          }
        });
      } else if (
        activeSession.answers &&
        typeof activeSession.answers === "object"
      ) {
        restoredAnswers = activeSession.answers;
      }

      setSelectedQuiz(quiz);
      setQuestions(questionData);
      setSession(activeSession);
      setAnswers(restoredAnswers);

      setRemaining(
        activeSession.expires_at
          ? Math.max(
              0,
              Math.floor(
                (new Date(activeSession.expires_at).getTime() -
                  Date.now()) /
                  1000
              )
            )
          : activeSession.remaining_seconds || 0
      );

      window.history.replaceState(
        {},
        "",
        `/student/quizzes?quizId=${quiz.id}`
      );
    } catch (err: any) {
      console.error("Start quiz error:", err);
      setError(err.message || "Gagal memulai kuis.");
    } finally {
      setStarting(false);
    }
  }, []);

  const submitQuiz = useCallback(async () => {
    if (!session || submitting || submittedRef.current) return;

    submittedRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      const answerArray = questions.map((question) => ({
        question_id: question.id,
        selected_answer: answers[question.id] || "",
      }));

      const { error: saveError } = await supabase.rpc(
        "save_student_quiz_session_answers",
        {
          p_session_id: session.session_id,
          p_answers: answerArray,
        }
      );

      if (saveError) throw saveError;

      const { data, error: submitError } = await supabase.rpc(
        "submit_student_quiz_session",
        {
          p_session_id: session.session_id,
        }
      );

      if (submitError) throw submitError;

      const rawResult =
        typeof data === "string" ? JSON.parse(data) : data;

      const quizResult = rawResult as QuizResult;

      if (!quizResult) {
        throw new Error("Hasil kuis tidak berhasil diperoleh.");
      }

      setResult(quizResult);
      setSelectedQuiz(null);
      setSession(null);
      setQuestions([]);
      setRemaining(0);

      window.history.replaceState({}, "", "/student/quizzes");

      setAiLoading(true);
      setAiFeedback("");

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          throw new Error("Data akun siswa tidak ditemukan.");
        }

        const quizId = selectedQuiz?.id;

        if (!quizId) {
          throw new Error("Identitas kuis tidak ditemukan.");
        }

        // Ambil ID percobaan dari hasil RPC.
        let attemptId = Number(quizResult.attempt_id) || null;

        // Jika tidak tersedia, cari percobaan terbaru milik siswa
        // pada kuis yang sama.
        if (!attemptId) {
          const { data: attemptData, error: attemptError } =
            await supabase
              .from("quiz_attempts")
              .select("id")
              .eq("student_id", user.id)
              .eq("quiz_id", quizId)
              .order("submitted_at", { ascending: false })
              .limit(1)
              .maybeSingle();

          if (attemptError) throw attemptError;

          attemptId = attemptData?.id
            ? Number(attemptData.id)
            : null;
        }

        if (!attemptId) {
          throw new Error("ID pengerjaan kuis tidak ditemukan.");
        }

        // Meminta AI membuat feedback.
        const response = await fetch("/api/ai-feedback", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            quizTitle: selectedQuiz.title || "Kuis Fisika",
            score: Number(quizResult.score),
            correctCount: Number(quizResult.correct_count),
            totalQuestions: Number(quizResult.total_questions),
            details: quizResult.details || [],
          }),
        });

        const aiData = await response.json();

        if (!response.ok) {
          throw new Error(aiData.error || "AI Feedback gagal dibuat.");
        }

        const feedbackText = String(aiData.feedback || "").trim();

        if (!feedbackText) {
          throw new Error("AI tidak menghasilkan feedback.");
        }

        // Cek apakah feedback untuk attempt ini sudah tersimpan.
        const { data: existingFeedback, error: existingError } =
          await supabase
            .from("student_ai_feedback")
            .select("id")
            .eq("attempt_id", attemptId)
            .eq("student_id", user.id)
            .maybeSingle();

        if (existingError) throw existingError;

        if (existingFeedback?.id) {
          // Perbarui jika sudah ada, agar tidak membuat data ganda.
          const { error: updateError } = await supabase
            .from("student_ai_feedback")
            .update({
              feedback: feedbackText,
              quiz_id: quizId,
            })
            .eq("id", existingFeedback.id);

          if (updateError) throw updateError;
        } else {
          // Simpan feedback baru.
          const { error: insertError } = await supabase
            .from("student_ai_feedback")
            .insert({
              attempt_id: attemptId,
              student_id: user.id,
              quiz_id: quizId,
              feedback: feedbackText,
            });

          if (insertError) throw insertError;
        }

        setAiFeedback(feedbackText);
        console.log(
          "AI Feedback berhasil disimpan untuk attempt:",
          attemptId
        );
      } catch (aiError: any) {
        console.error("AI Feedback error:", aiError);

        setAiFeedback(
          `AI Feedback belum berhasil disimpan. ${
            aiError?.message || "Silakan coba kembali."
          }`
        );
      } finally {
        setAiLoading(false);
      }

      await loadQuizzes();
    } catch (err: any) {
      console.error("Submit quiz error:", err);
      submittedRef.current = false;
      setError(err.message || "Gagal mengumpulkan jawaban.");
    } finally {
      setSubmitting(false);
    }
  }, [
    session,
    submitting,
    questions,
    answers,
    selectedQuiz,
    loadQuizzes,
  ]);

  useEffect(() => {
    loadQuizzes();

    const quizId = new URLSearchParams(window.location.search).get("quizId");

    if (quizId) {
      const restoreQuiz = async () => {
        const { data, error } = await supabase
          .from("quizzes")
          .select("id, title, description, created_at")
          .eq("id", Number(quizId))
          .single();

        if (!error && data) {
          await startQuiz(data);
        }
      };

      restoreQuiz();
    }
  }, [loadQuizzes, startQuiz]);

  useEffect(() => {
    if (!session?.expires_at || result) return;

    const updateTimer = () => {
      const seconds = Math.max(
        0,
        Math.floor(
          (new Date(session.expires_at).getTime() - Date.now()) / 1000
        )
      );

      setRemaining(seconds);

      if (seconds <= 0 && !submittedRef.current) {
        submitQuiz();
      }
    };

    updateTimer();

    const interval = window.setInterval(updateTimer, 1000);

    return () => window.clearInterval(interval);
  }, [session, result, submitQuiz]);

  useEffect(() => {
    if (!session || !selectedQuiz || result || submittedRef.current) return;

    const timeout = window.setTimeout(async () => {
      if (savingRef.current) return;

      savingRef.current = true;

      try {
        const answerArray = questions.map((question) => ({
          question_id: question.id,
          selected_answer: answers[question.id] || "",
        }));

        const { error } = await supabase.rpc(
          "save_student_quiz_session_answers",
          {
            p_session_id: session.session_id,
            p_answers: answerArray,
          }
        );

        if (error) {
          console.error("Autosave error:", error);
        }
      } finally {
        savingRef.current = false;
      }
    }, 700);

    return () => window.clearTimeout(timeout);
  }, [answers, session, selectedQuiz, questions, result]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(
      2,
      "0"
    )}`;
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  const closeResult = () => {
    setResult(null);
    setAiFeedback("");
    setSelectedQuiz(null);
    setSession(null);
    setAnswers({});
    loadQuizzes();
  };

  const answeredCount = Object.values(answers).filter(Boolean).length;

  const progress = questions.length
    ? (answeredCount / questions.length) * 100
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-slate-800">
      <StudentSidebar onLogout={handleLogout} />

      <main className="min-h-screen px-4 py-6 sm:px-6 md:ml-64 lg:px-9 xl:px-12">
        <div className="mx-auto max-w-6xl">
          {/* MOBILE HEADER */}
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link href="/courses" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-pink-400 text-xl text-white shadow-lg">
                ✦
              </div>
              <span className="text-2xl font-extrabold text-purple-800">
                nexora<span className="text-pink-400">.</span>
              </span>
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-xl border border-rose-100 bg-rose-50 px-3 py-2 text-sm font-bold text-rose-600"
            >
              ↪ Keluar
            </button>
          </div>

          {/* QUIZ LIST */}
          {!selectedQuiz && !result && (
            <>
              <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="mb-1 flex items-center gap-2 text-xs font-bold text-purple-600">
                    <span>✦</span> STUDENT WORKSPACE
                  </div>

                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
                    Kuis Pembelajaran
                  </h1>

                  <p className="mt-1 text-sm text-slate-500">
                    Uji pemahaman dan pantau hasil belajarmu di NEXORA.
                  </p>
                </div>

                <Link
                  href="/student/profile"
                  className="flex items-center gap-2 rounded-2xl border border-purple-200 bg-white/90 px-4 py-3 text-sm font-bold text-purple-700 shadow-sm transition hover:shadow-md"
                >
                  👨‍🎓 Profil Siswa <span>↗</span>
                </Link>
              </header>

              {/* HERO BANNER */}
              <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl shadow-purple-200/70 sm:p-10">
                <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full bg-white/15" />
                <div className="pointer-events-none absolute -bottom-32 right-24 h-64 w-64 rounded-full bg-pink-200/20" />
                <div className="pointer-events-none absolute right-12 top-10 hidden text-7xl opacity-25 sm:block">
                  ✦
                </div>
                <div className="pointer-events-none absolute right-44 top-32 hidden text-4xl opacity-20 sm:block">
                  ✧
                </div>

                <div className="relative z-10 max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/20 px-4 py-1.5 text-xs font-semibold backdrop-blur-sm">
                    ✨ NEXORA LEARNING SPACE
                  </span>

                  <p className="mt-6 text-sm text-purple-100">
                    Saatnya menguji pemahamanmu!
                  </p>

                  <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Siap Menghadapi Tantangan?
                  </h2>

                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
                    Kerjakan kuis fisika yang telah disiapkan guru. Jawab
                    setiap pertanyaan dengan teliti dan dapatkan feedback
                    pembelajaran untuk meningkatkan pemahamanmu.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <a
                      href="#daftar-kuis"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "8px",
                        backgroundColor: "#ffffff",
                        color: "#32145f",
                        WebkitTextFillColor: "#32145f",
                        opacity: 1,
                        visibility: "visible",
                        textDecoration: "none",
                        border: "2px solid #ffffff",
                        borderRadius: "9999px",
                        padding: "12px 24px",
                        fontSize: "14px",
                        fontWeight: 800,
                        lineHeight: 1.5,
                        boxShadow: "0 10px 20px rgba(49, 20, 95, 0.2)",
                        position: "relative",
                        zIndex: 20,
                      }}
                    >
                      <span
                        style={{
                          color: "#32145f",
                          WebkitTextFillColor: "#32145f",
                          opacity: 1,
                          visibility: "visible",
                          display: "inline",
                        }}
                      >
                        📝 Lihat Daftar Kuis
                      </span>
                      <span
                        style={{
                          color: "#32145f",
                          WebkitTextFillColor: "#32145f",
                          opacity: 1,
                          visibility: "visible",
                          display: "inline",
                        }}
                      >
                        →
                      </span>
                    </a>

                    <Link
                      href="/student/ai-feedback"
                      className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-[#4b268f]/40 px-6 py-3 text-sm font-bold text-white shadow-md backdrop-blur-sm transition hover:-translate-y-1 hover:bg-[#4b268f]/60"
                    >
                      🤖 AI Feedback
                    </Link>
                  </div>
                </div>
              </section>

              {/* STATISTICS */}
              <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="relative overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-100 via-white to-purple-100 p-5 shadow-sm">
                  <div className="pointer-events-none absolute -right-7 -top-8 h-28 w-28 rounded-full bg-white/50" />
                  <div className="relative flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-600">
                        Kuis Tersedia
                      </p>
                      <p className="mt-2 text-3xl font-extrabold text-slate-800">
                        {loading ? "..." : quizzes.length}
                      </p>
                    </div>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-3xl">
                      📝
                    </div>
                  </div>
                  <div className="pointer-events-none absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-violet-500 to-purple-500" />
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-pink-200 bg-gradient-to-br from-pink-100 via-white to-rose-100 p-5 shadow-sm">
                  <div className="pointer-events-none absolute -right-7 -top-8 h-28 w-28 rounded-full bg-white/50" />
                  <div className="relative flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-600">
                        Fitur Pembelajaran
                      </p>
                      <p className="mt-2 text-lg font-extrabold text-slate-800">
                        AI Feedback
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Evaluasi setelah mengerjakan kuis
                      </p>
                    </div>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-100 text-3xl">
                      🤖
                    </div>
                  </div>
                  <div className="pointer-events-none absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-pink-500 to-rose-400" />
                </div>
              </section>

              {/* QUIZ LIST */}
              <section id="daftar-kuis" className="mb-10 scroll-mt-6">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                      Explore Learning
                    </p>
                    <h2 className="mt-1 text-xl font-extrabold text-slate-800 sm:text-2xl">
                      Daftar Kuis
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Pilih kuis yang ingin kamu kerjakan.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1.5 text-[11px] font-bold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Data Kuis
                  </span>
                </div>

                {error && (
                  <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                    {error}
                  </div>
                )}

                {loading ? (
                  <div className="rounded-3xl border border-white bg-white/80 p-12 text-center shadow-sm">
                    <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-purple-100 border-t-purple-600" />
                    <p className="font-semibold text-purple-700">
                      Memuat daftar kuis...
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Menyiapkan ruang evaluasi belajarmu
                    </p>
                  </div>
                ) : quizzes.length === 0 ? (
                  <div className="relative overflow-hidden rounded-3xl border border-dashed border-violet-200 bg-gradient-to-br from-violet-50 via-white to-cyan-50 p-10 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-4xl shadow-sm">
                      📭
                    </div>
                    <h3 className="mt-4 font-extrabold text-slate-800">
                      Belum ada kuis pembelajaran
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                      Kuis akan muncul setelah guru menambahkannya.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {quizzes.map((quiz, index) => {
                      const style = cardStyles[index % cardStyles.length];

                      return (
                        <article
                          key={quiz.id}
                          className={`group relative overflow-hidden rounded-2xl border ${style.border} bg-gradient-to-br ${style.card} shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}
                        >
                          <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/50 transition-transform duration-500 group-hover:scale-125" />

                          <div className="relative p-5">
                            <div className="flex items-start justify-between">
                              <div
                                className={`flex h-14 w-14 items-center justify-center rounded-2xl ${style.icon} text-3xl shadow-sm`}
                              >
                                📝
                              </div>
                              <span className="rounded-full border border-white/80 bg-white/80 px-3 py-1.5 text-[11px] font-bold text-slate-600">
                                Kuis Fisika
                              </span>
                            </div>

                            <h3 className="mt-5 line-clamp-2 min-h-[56px] text-lg font-extrabold text-slate-800">
                              {quiz.title}
                            </h3>
                            <p className="mt-2 line-clamp-3 min-h-[60px] text-sm leading-relaxed text-slate-600">
                              {quiz.description || "Kuis pembelajaran fisika."}
                            </p>

                            <div className="mt-5 flex items-center gap-2 border-t border-slate-200/70 pt-4 text-xs font-semibold text-slate-500">
                              📅
                              {new Date(quiz.created_at).toLocaleDateString(
                                "id-ID",
                                {
                                  day: "numeric",
                                  month: "long",
                                  year: "numeric",
                                }
                              )}
                            </div>

                            <button
                              type="button"
                              disabled={starting}
                              onClick={() => startQuiz(quiz)}
                              className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${style.accent} px-5 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:brightness-105 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60`}
                            >
                              {starting ? "Menyiapkan kuis..." : "Mulai Kuis"}
                              {!starting && <span>→</span>}
                            </button>
                          </div>

                          <div
                            className={`pointer-events-none absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r ${style.accent}`}
                          />
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}

          {/* ACTIVE QUIZ */}
          {selectedQuiz && session && (
            <section>
              <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                    Student Workspace
                  </p>
                  <h1 className="text-2xl font-extrabold text-slate-800 sm:text-3xl">
                    Pengerjaan Kuis
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Kerjakan setiap soal dengan teliti.
                  </p>
                </div>
                <span className="rounded-full border border-emerald-200 bg-emerald-100 px-4 py-2 text-xs font-bold text-emerald-700">
                  ● Sesi Aktif
                </span>
              </header>

              <div className="relative mb-6 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#e58db9] p-7 text-white shadow-xl shadow-purple-200/60">
                <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/15" />
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-5">
                  <div className="max-w-xl">
                    <p className="mb-2 text-xs font-bold tracking-widest text-white/75">
                      KUIS PEMBELAJARAN
                    </p>
                    <h1 className="text-2xl font-extrabold sm:text-3xl">
                      {selectedQuiz.title}
                    </h1>
                    <p className="mt-2 text-sm text-white/90">
                      {session.attempt_type === "remedial"
                        ? `Remedial ke-${session.remedial_number || 1}`
                        : "Pengerjaan kuis"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/30 bg-white/15 px-6 py-4 text-center shadow-lg backdrop-blur-sm">
                    <p className="text-xs font-semibold text-white/85">
                      ⏱ Waktu Tersisa
                    </p>
                    <p className="mt-1 font-mono text-3xl font-extrabold tabular-nums">
                      {formatTime(remaining)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-6 rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-pink-50 p-5 shadow-sm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-slate-800">
                      Progres Pengerjaan
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {answeredCount} dari {questions.length} soal dijawab
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-purple-700 shadow-sm">
                    {Math.round(progress)}%
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-violet-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="space-y-5">
                {questions.map((question, index) => (
                  <article
                    key={question.id}
                    className="relative overflow-hidden rounded-2xl border border-violet-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-7"
                  >
                    <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-violet-50/80" />
                    <div className="relative mb-5 flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 text-lg font-extrabold text-white shadow-md shadow-purple-100">
                        {index + 1}
                      </div>
                      <div className="min-w-0 flex-1 pt-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-500">
                          Pertanyaan {index + 1}
                        </span>
                        <p className="mt-1 whitespace-pre-wrap text-base font-bold leading-7 text-slate-800">
                          {question.question}
                        </p>
                      </div>
                    </div>

                    {question.image_url && (
                      <img
                        src={question.image_url}
                        alt={`Gambar soal ${index + 1}`}
                        className="relative mb-5 max-h-80 max-w-full rounded-2xl border border-violet-100 bg-slate-50 object-contain"
                      />
                    )}

                    <div className="relative grid gap-3 sm:grid-cols-2">
                      {(
                        [
                          ["A", question.option_a],
                          ["B", question.option_b],
                          ["C", question.option_c],
                          ["D", question.option_d],
                        ] as [string, string][]
                      ).map(([letter, option]) => {
                        const isSelected = answers[question.id] === letter;

                        return (
                          <button
                            key={letter}
                            type="button"
                            onClick={() =>
                              setAnswers((previous) => ({
                                ...previous,
                                [question.id]: letter,
                              }))
                            }
                            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
                              isSelected
                                ? "border-purple-400 bg-gradient-to-r from-violet-100 to-pink-50 text-purple-800 shadow-sm ring-2 ring-purple-100"
                                : "border-slate-200 bg-gradient-to-br from-white to-slate-50 text-slate-700 hover:border-purple-300 hover:bg-violet-50"
                            }`}
                          >
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
                                isSelected
                                  ? "bg-gradient-to-br from-violet-600 to-purple-500 text-white"
                                  : "bg-violet-100 text-violet-700"
                              }`}
                            >
                              {letter}
                            </span>
                            <span className="text-sm font-medium leading-6">
                              {option}
                            </span>
                            {isSelected && (
                              <span className="ml-auto text-purple-600">
                                ✓
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </article>
                ))}
              </div>

              {error && (
                <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-pink-50 p-6 shadow-sm">
                <div>
                  <p className="font-extrabold text-slate-800">
                    Selesaikan Kuis
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Pastikan jawabanmu sudah benar sebelum dikumpulkan.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    if (
                      window.confirm(
                        "Apakah kamu yakin ingin mengumpulkan jawaban kuis?"
                      )
                    ) {
                      submitQuiz();
                    }
                  }}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-8 py-4 text-sm font-extrabold text-white shadow-lg shadow-purple-100 transition hover:-translate-y-0.5 hover:brightness-105 disabled:opacity-60"
                >
                  {submitting ? "Mengumpulkan..." : "Kumpulkan Jawaban →"}
                </button>
              </div>
            </section>
          )}

          {/* QUIZ RESULT */}
          {result && (
            <section className="mx-auto max-w-3xl">
              <div className="relative mb-6 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-8 text-center text-white shadow-xl shadow-purple-200/70">
                <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/15" />
                <div className="pointer-events-none absolute -bottom-24 left-0 h-52 w-52 rounded-full bg-pink-200/20" />
                <div className="relative z-10">
                  <div className="mb-3 text-5xl">🎉</div>
                  <p className="text-xs font-bold tracking-widest text-white/80">
                    KUIS SELESAI
                  </p>
                  <h1 className="mt-2 text-3xl font-extrabold">
                    Hasil Belajarmu
                  </h1>
                  <div className="mx-auto mt-6 flex h-36 w-36 flex-col items-center justify-center rounded-full border-4 border-white/60 bg-white/15 shadow-xl backdrop-blur-sm">
                    <span className="text-5xl font-extrabold">
                      {Number(result.score).toFixed(0)}
                    </span>
                    <span className="text-sm text-white/85">Nilai</span>
                  </div>
                  <div className="mt-7 flex justify-center gap-12">
                    <div>
                      <p className="text-3xl font-extrabold">
                        {result.correct_count}
                      </p>
                      <p className="mt-1 text-xs text-white/80">Benar</p>
                    </div>
                    <div>
                      <p className="text-3xl font-extrabold">
                        {result.total_questions}
                      </p>
                      <p className="mt-1 text-xs text-white/80">
                        Jumlah Soal
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI FEEDBACK */}
              <div className="mb-6 overflow-hidden rounded-2xl border border-fuchsia-200 bg-gradient-to-br from-fuchsia-50 via-white to-purple-50 p-6 shadow-sm sm:p-7">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-fuchsia-100 text-2xl">
                    🤖
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-800">
                      AI Learning Feedback
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Evaluasi pembelajaran berdasarkan hasil kuismu
                    </p>
                  </div>
                </div>

                {aiLoading ? (
                  <div className="rounded-2xl border border-purple-100 bg-white p-7 text-center">
                    <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-purple-100 border-t-purple-600" />
                    <p className="text-sm font-semibold text-purple-700">
                      AI sedang menyusun feedback pembelajaran...
                    </p>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap rounded-2xl border border-purple-100 bg-white p-5 text-sm leading-7 text-slate-700">
                    {aiFeedback ||
                      "Feedback belum tersedia untuk pengerjaan ini."}
                  </div>
                )}
              </div>

              {(result.remedial_required ||
                result.remedial_limit_reached) && (
                <div className="mb-6 rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-2xl">
                      📌
                    </div>
                    <h3 className="font-extrabold text-orange-800">
                      Informasi Remedial
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-orange-800">
                    {result.remedial_limit_reached
                      ? "Batas pengerjaan remedial telah tercapai."
                      : "Kamu perlu mengikuti remedial untuk memperkuat pemahaman materi."}
                  </p>
                  {typeof result.remedial_attempts_remaining === "number" && (
                    <p className="mt-2 text-xs font-semibold text-orange-700">
                      Sisa kesempatan remedial:{" "}
                      {result.remedial_attempts_remaining}
                    </p>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={closeResult}
                className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-purple-100 transition hover:-translate-y-0.5 hover:brightness-105"
              >
                ← Kembali ke Daftar Kuis
              </button>
            </section>
          )}

          <footer className="mt-12 pb-5 text-center">
            <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-gradient-to-r from-violet-500 via-pink-400 to-cyan-400" />
            <p className="text-xs text-slate-400">
              © {currentYear ?? ""} NEXORA. Learning beyond boundaries.
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}