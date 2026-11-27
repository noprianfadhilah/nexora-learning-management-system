
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

type Question = {
  id: number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  image_url?: string | null;
};

type Quiz = {
  id: number;
  title: string;
  description: string | null;
  questions: Question[];
};

type QuestionResult = {
  question_id: number;
  question: string;
  student_answer: string;
  correct_answer: string;
  is_correct: boolean;
  explanation: string | null;
};

type QuizResult = {
  attempt_id: number;
  score: number;
  correct_count: number;
  total_questions: number;
  details: QuestionResult[];
  attempt_type?: "regular" | "remedial";
  remedial_number?: number;
  remedial_attempts_used?: number;
  remedial_attempts_remaining?: number;
  remedial_required?: boolean;
  remedial_limit_reached?: boolean;
};

type SavedAnswer = {
  question_id: number;
  answer: string;
};

type QuizSession = {
  session_id: number;
  started_at: string;
  expires_at: string;
  remaining_seconds: number;
  answers?: SavedAnswer[];
  attempt_type: "regular" | "remedial";
  remedial_number: number;
  auto_submitted?: boolean;
  result?: QuizResult;
};

const options = [
  { key: "A", field: "option_a" },
  { key: "B", field: "option_b" },
  { key: "C", field: "option_c" },
  { key: "D", field: "option_d" },
] as const;

export default function StudentQuizPage() {
  const params = useParams();
  const courseId = String(params.id);
  const quizId = String(params.quizId);

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<QuizResult | null>(null);

  const [sessionId, setSessionId] = useState<number | null>(null);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(1800);
  const [attemptType, setAttemptType] = useState<"regular" | "remedial">(
    "regular"
  );
  const [remedialNumber, setRemedialNumber] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [aiFeedback, setAiFeedback] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiSaveError, setAiSaveError] = useState("");

  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  const saveErrorRef = useRef("");
  const submittingRef = useRef(false);
  const autoSubmitTriggeredRef = useRef(false);
  const autoSubmitRef = useRef<() => void>(() => {});

  // Membuat AI Feedback dan menyimpannya ke riwayat siswa.
  async function generateAiFeedback(
    currentQuiz: Quiz,
    quizResult: QuizResult
  ) {
    setAiLoading(true);
    setAiError("");
    setAiSaveError("");
    setAiFeedback("");

    try {
      const response = await fetch("/api/ai-feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quizTitle: currentQuiz.title,
          score: quizResult.score,
          correctCount: quizResult.correct_count,
          totalQuestions: quizResult.total_questions,
          details: quizResult.details,
        }),
      });

      const feedbackData = await response.json();

      if (!response.ok) {
        throw new Error(
          feedbackData.error || "Gagal membuat AI Feedback."
        );
      }

      if (
        typeof feedbackData.feedback !== "string" ||
        !feedbackData.feedback.trim()
      ) {
        throw new Error("AI tidak menghasilkan feedback yang valid.");
      }

      setAiFeedback(feedbackData.feedback);

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        setAiSaveError(
          "Feedback berhasil dibuat, tetapi akun siswa tidak ditemukan sehingga feedback belum tersimpan."
        );
        return;
      }

      const { error: saveError } = await supabase
        .from("student_ai_feedback")
        .insert({
          attempt_id: quizResult.attempt_id,
          student_id: userData.user.id,
          quiz_id: Number(quizId),
          feedback: feedbackData.feedback,
        });

      // Jika feedback untuk percobaan ini sudah tersimpan,
      // jangan membuat duplikat.
      if (saveError && saveError.code !== "23505") {
        console.error("Gagal menyimpan AI Feedback:", saveError);
        setAiSaveError(
          `Feedback berhasil dibuat, tetapi belum tersimpan ke riwayat. ${saveError.message}`
        );
      }
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "AI Feedback belum dapat dibuat."
      );
    } finally {
      setAiLoading(false);
    }
  }

  // Mengumpulkan jawaban melalui RPC sesi, bukan fungsi pengumpulan lama.
  async function handleSubmit(automatic = false) {
    if (!quiz || !sessionId || submittingRef.current || result) return;

    const unanswered = quiz.questions.filter(
      (question) => !answers[question.id]
    );

    if (!automatic && unanswered.length > 0) {
      setError(
        `Masih ada ${unanswered.length} soal yang belum dijawab. Lengkapi semua jawaban terlebih dahulu.`
      );
      return;
    }

    if (!automatic) {
      const confirmed = window.confirm(
        "Apakah kamu yakin ingin mengumpulkan jawaban kuis ini?"
      );

      if (!confirmed) return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      // Pastikan semua proses penyimpanan jawaban selesai dahulu.
      await saveQueueRef.current;

      if (saveErrorRef.current) {
        throw new Error(
          "Ada jawaban yang belum berhasil tersimpan. Periksa koneksi internet lalu coba lagi."
        );
      }

      const { data, error: submitError } = await supabase.rpc(
        "submit_student_quiz_session",
        {
          p_session_id: sessionId,
        }
      );

      if (submitError) throw submitError;

      const quizResult = data as unknown as QuizResult;

      if (!quizResult || !quizResult.attempt_id) {
        throw new Error(
          "Hasil pengumpulan tidak ditemukan. Silakan hubungi guru."
        );
      }

      setResult(quizResult);
      setDeadline(null);
      setRemainingSeconds(0);

      // Jika pengumpulan otomatis, beri tahu siswa.
      if (automatic) {
        setError(
          "Waktu kuis telah habis. Jawaban terakhir yang tersimpan berhasil dikumpulkan secara otomatis."
        );
      }

      await generateAiFeedback(quiz, quizResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengumpulkan jawaban. Silakan coba lagi."
      );

      // Izinkan percobaan pengumpulan kembali jika gagal.
      autoSubmitTriggeredRef.current = false;
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  autoSubmitRef.current = () => {
    void handleSubmit(true);
  };

  // Mengambil soal dan memulai atau melanjutkan sesi timer.
  useEffect(() => {
    let cancelled = false;

    async function fetchQuizAndSession() {
      setLoading(true);
      setError("");

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        if (!cancelled) {
          setError("Silakan login terlebih dahulu untuk membuka kuis.");
          setLoading(false);
        }
        return;
      }

      const { data, error: quizError } = await supabase.rpc(
        "get_student_quiz",
        { p_quiz_id: Number(quizId) }
      );

      if (quizError) {
        if (!cancelled) {
          setError(quizError.message);
          setLoading(false);
        }
        return;
      }

      const quizData = data as unknown as Quiz;

      if (!quizData || !quizData.questions?.length) {
        if (!cancelled) {
          setError("Kuis belum memiliki soal.");
          setLoading(false);
        }
        return;
      }

      if (cancelled) return;
      setQuiz(quizData);

      const { data: sessionData, error: sessionError } =
        await supabase.rpc("start_student_quiz_session", {
          p_quiz_id: Number(quizId),
        });

      if (sessionError) {
        if (!cancelled) {
          setError(sessionError.message);
          setLoading(false);
        }
        return;
      }

      const session = sessionData as unknown as QuizSession;

      if (!session) {
        if (!cancelled) {
          setError("Sesi kuis tidak berhasil dibuat.");
          setLoading(false);
        }
        return;
      }

      if (cancelled) return;

      setSessionId(session.session_id);
      setAttemptType(session.attempt_type);
      setRemedialNumber(session.remedial_number || 0);

      // Jika sesi sebelumnya sudah kedaluwarsa,
      // database mengembalikan hasil pengumpulan otomatis.
      if (session.auto_submitted && session.result) {
        const expiredResult = session.result;

        const restoredAnswers: Record<number, string> = {};
        expiredResult.details?.forEach((item) => {
          if (item.student_answer) {
            restoredAnswers[item.question_id] = item.student_answer;
          }
        });

        setAnswers(restoredAnswers);
        setResult(expiredResult);
        setRemainingSeconds(0);

        setError(
          "Waktu kuis sebelumnya telah habis. Jawaban terakhir yang tersimpan sudah dikumpulkan otomatis."
        );

        setLoading(false);
        await generateAiFeedback(quizData, expiredResult);
        return;
      }

      // Pulihkan jawaban yang sudah tersimpan.
      const restoredAnswers: Record<number, string> = {};

      (session.answers || []).forEach((item) => {
        restoredAnswers[item.question_id] = item.answer;
      });

      setAnswers(restoredAnswers);

      // Gunakan sisa waktu dari server, bukan mengulang 30 menit.
      const seconds = Math.max(
        0,
        Number(session.remaining_seconds) || 0
      );

      setRemainingSeconds(seconds);
      setDeadline(Date.now() + seconds * 1000);

      setLoading(false);
    }

    fetchQuizAndSession();

    return () => {
      cancelled = true;
    };
  }, [quizId]);

  // Hitung mundur timer.
  useEffect(() => {
    if (deadline === null || result) return;

    const updateTimer = () => {
      const seconds = Math.max(
        0,
        Math.ceil((deadline - Date.now()) / 1000)
      );

      setRemainingSeconds(seconds);

      if (seconds <= 0 && !autoSubmitTriggeredRef.current) {
        autoSubmitTriggeredRef.current = true;
        autoSubmitRef.current();
      }
    };

    updateTimer();

    const interval = window.setInterval(updateTimer, 1000);

    return () => window.clearInterval(interval);
  }, [deadline, result]);

  // Simpan jawaban setiap kali siswa memilih opsi.
  function chooseAnswer(questionId: number, answer: string) {
    if (result || submitting || !sessionId || remainingSeconds <= 0) {
      return;
    }

    const nextAnswers = {
      ...answers,
      [questionId]: answer,
    };

    setAnswers(nextAnswers);
    setError("");

    const savedAnswers: SavedAnswer[] = Object.entries(nextAnswers).map(
      ([id, value]) => ({
        question_id: Number(id),
        answer: value,
      })
    );

    // Antrekan penyimpanan agar pilihan yang lebih baru
    // tidak tertimpa permintaan yang lebih lama.
    saveQueueRef.current = saveQueueRef.current
      .then(async () => {
        const { error: saveError } = await supabase.rpc(
          "save_student_quiz_session_answers",
          {
            p_session_id: sessionId,
            p_answers: savedAnswers,
          }
        );

        if (saveError) throw saveError;

        saveErrorRef.current = "";
      })
      .catch((err) => {
        saveErrorRef.current =
          err instanceof Error ? err.message : "Gagal menyimpan jawaban.";

        setError(
          "Jawaban belum berhasil tersimpan. Periksa koneksi internet."
        );
      });
  }

  function formatTime(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remaining
    ).padStart(2, "0")}`;
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F8F6FF] flex items-center justify-center p-6">
        <div className="text-center">
          <div className="text-4xl mb-3">⚡</div>
          <p className="text-[#7955C8] font-semibold">
            Menyiapkan kuis dan sesi timer...
          </p>
        </div>
      </main>
    );
  }

  if (error && !quiz) {
    return (
      <main className="min-h-screen bg-[#F8F6FF] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-8 max-w-lg w-full text-center shadow-sm">
          <div className="text-4xl mb-3">⚠️</div>
          <h1 className="text-xl font-bold text-[#292442] mb-3">
            Kuis tidak dapat dibuka
          </h1>
          <p className="text-sm text-red-500 mb-6">{error}</p>
          <Link
            href={`/courses/${courseId}/quizzes`}
            className="inline-block rounded-xl bg-[#7955C8] px-6 py-3 text-white font-semibold"
          >
            Kembali ke daftar kuis
          </Link>
        </div>
      </main>
    );
  }

  if (!quiz) return null;

  const answeredCount = Object.keys(answers).length;
  const isRemedial = attemptType === "remedial";

  return (
    <main className="min-h-screen bg-[#F8F6FF] px-4 py-8 md:px-10">
      <div className="max-w-4xl mx-auto">
        <Link
          href={`/courses/${courseId}`}
          className="text-sm font-semibold text-[#7955C8] hover:underline"
        >
          ← Kembali ke kelas
        </Link>

        <section className="mt-6 rounded-3xl bg-gradient-to-r from-[#7955C8] to-[#A58AE8] p-7 md:p-9 text-white shadow-sm">
          <p className="text-sm text-purple-100 mb-2">
            NEXORA · Kuis Pembelajaran
          </p>

          <h1 className="text-2xl md:text-3xl font-bold">
            {quiz.title}
          </h1>

          {quiz.description && (
            <p className="mt-3 text-sm text-purple-100">
              {quiz.description}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full bg-white/20 px-4 py-2">
              {quiz.questions.length} soal
            </span>
            <span className="rounded-full bg-white/20 px-4 py-2">
              Pilihan ganda
            </span>
            <span className="rounded-full bg-white/20 px-4 py-2">
              {isRemedial
                ? `Remedial ke-${remedialNumber}`
                : "Percobaan reguler"}
            </span>
          </div>
        </section>

        {!result && (
          <section className="mt-6 rounded-3xl bg-white p-5 md:p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Sisa waktu pengerjaan
                </p>
                <p
                  className={`mt-1 text-3xl font-extrabold tabular-nums ${
                    remainingSeconds <= 300
                      ? "text-red-600"
                      : "text-[#7955C8]"
                  }`}
                >
                  {formatTime(remainingSeconds)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-gray-400">
                  Status penyimpanan
                </p>
                <p className="mt-1 text-sm font-semibold text-green-600">
                  ✓ Jawaban disimpan otomatis
                </p>
              </div>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-full rounded-full transition-all ${
                  remainingSeconds <= 300
                    ? "bg-red-500"
                    : "bg-[#7955C8]"
                }`}
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(100, (remainingSeconds / 1800) * 100)
                  )}%`,
                }}
              />
            </div>

            <p className="mt-3 text-xs text-gray-500">
              Waktu tetap berjalan meskipun kamu berpindah tab atau
              menutup halaman. Jangan lupa memastikan koneksi internet
              aktif agar jawaban tersimpan.
            </p>
          </section>
        )}

        {result && (
          <section className="mt-6 rounded-3xl bg-white p-6 md:p-8 shadow-sm">
            <div className="text-center">
              <div className="text-4xl mb-2">🎉</div>
              <p className="text-sm font-semibold text-[#7955C8]">
                Kuis berhasil dikumpulkan!
              </p>
              <h2 className="text-5xl font-bold text-[#292442] mt-3">
                {result.score}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Nilai kamu
              </p>
              <p className="mt-3 text-sm font-semibold text-[#7955C8]">
                {result.attempt_type === "remedial"
                  ? `Hasil remedial ke-${result.remedial_number || remedialNumber}`
                  : "Hasil percobaan reguler"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-7">
              <div className="rounded-2xl bg-[#F2EDFF] p-4 text-center">
                <p className="text-2xl font-bold text-[#7955C8]">
                  {result.correct_count}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  Jawaban benar
                </p>
              </div>

              <div className="rounded-2xl bg-[#FFF0F6] p-4 text-center">
                <p className="text-2xl font-bold text-[#D96A9C]">
                  {result.total_questions - result.correct_count}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  Jawaban salah
                </p>
              </div>
            </div>

            <div
              className={`mt-5 rounded-2xl p-4 text-center ${
                result.score >= 70
                  ? "bg-green-50 text-green-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              <p className="font-bold">
                {result.score >= 70
                  ? "Selamat! Kamu telah mencapai nilai ketuntasan."
                  : "Nilai belum mencapai KKM 70."}
              </p>

              {result.score < 70 && (
                <p className="mt-2 text-sm">
                  {typeof result.remedial_attempts_remaining === "number"
                    ? `Kesempatan remedial tersisa: ${result.remedial_attempts_remaining} kali.`
                    : "Kamu dapat mengulang kuis melalui kesempatan remedial."}
                </p>
              )}

              {result.score >= 70 && (
                <p className="mt-2 text-sm">
                  Kuis ini telah berhasil diselesaikan.
                </p>
              )}
            </div>

            <p className="mt-5 text-center text-sm text-gray-500">
              Berikut pembahasan setiap soal berdasarkan jawabanmu.
            </p>
          </section>
        )}

        {result && (
          <section className="mt-6 rounded-3xl bg-white p-6 md:p-8 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEE8FF] text-2xl">
                🤖
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#292442]">
                  AI Learning Feedback
                </h2>
                <p className="text-sm text-gray-500">
                  Evaluasi pembelajaran berdasarkan jawabanmu
                </p>
              </div>
            </div>

            {aiLoading ? (
              <div className="mt-6 rounded-2xl bg-[#F8F6FF] p-5">
                <p className="font-semibold text-[#7955C8]">
                  AI sedang mempelajari hasil kuismu...
                </p>
                <p className="mt-2 text-sm text-gray-500">
                  Mohon tunggu sebentar.
                </p>
              </div>
            ) : aiError ? (
              <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                {aiError}
              </div>
            ) : aiFeedback ? (
              <>
                <div className="mt-6 rounded-2xl bg-[#F8F6FF] p-5 whitespace-pre-wrap text-sm leading-7 text-gray-700">
                  {aiFeedback}
                </div>

                {aiSaveError ? (
                  <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-700">
                    ⚠️ {aiSaveError}
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl bg-green-50 p-4 text-sm text-green-700">
                    ✓ AI Feedback berhasil disimpan ke riwayat belajarmu.
                  </div>
                )}
              </>
            ) : null}
          </section>
        )}

        {error && quiz && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="mt-7 space-y-5">
          {quiz.questions.map((question, index) => {
            const questionResult = result?.details.find(
              (item) => item.question_id === question.id
            );

            return (
              <section
                key={question.id}
                className="rounded-3xl bg-white p-5 md:p-7 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="rounded-full bg-[#EEE8FF] px-4 py-2 text-xs font-bold text-[#7955C8]">
                    SOAL {index + 1}
                  </span>

                  {questionResult && (
                    <span
                      className={`rounded-full px-3 py-2 text-xs font-bold ${
                        questionResult.is_correct
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {questionResult.is_correct
                        ? "Benar"
                        : "Belum tepat"}
                    </span>
                  )}
                </div>

                <h2 className="text-base md:text-lg font-semibold text-[#292442] leading-relaxed">
                  {question.question}
                </h2>

                {question.image_url && (
                  <img
                    src={question.image_url}
                    alt={`Ilustrasi soal ${index + 1}`}
                    className="mt-5 max-h-80 max-w-full rounded-2xl object-contain"
                  />
                )}

                <div className="mt-5 space-y-3">
                  {options.map((option) => {
                    const optionText = question[option.field];
                    const selected = answers[question.id] === option.key;

                    const isCorrectAnswer =
                      questionResult?.correct_answer === option.key;

                    const isWrongSelection =
                      questionResult?.student_answer === option.key &&
                      !questionResult.is_correct;

                    let optionStyle =
                      "border-gray-200 hover:border-[#A58AE8] hover:bg-[#FAF8FF]";

                    if (selected && !result) {
                      optionStyle =
                        "border-[#7955C8] bg-[#F2EDFF] ring-1 ring-[#7955C8]";
                    }

                    if (result && isCorrectAnswer) {
                      optionStyle = "border-green-400 bg-green-50";
                    } else if (result && isWrongSelection) {
                      optionStyle = "border-red-300 bg-red-50";
                    }

                    return (
                      <button
                        key={option.key}
                        type="button"
                        disabled={
                          !!result ||
                          submitting ||
                          remainingSeconds <= 0
                        }
                        onClick={() =>
                          chooseAnswer(question.id, option.key)
                        }
                        className={`w-full rounded-2xl border p-4 text-left flex items-start gap-3 transition ${optionStyle} ${
                          result ? "cursor-default" : "cursor-pointer"
                        }`}
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white border border-gray-200 text-sm font-bold text-[#7955C8]">
                          {option.key}
                        </span>

                        <span className="flex-1 pt-1 text-sm text-[#292442]">
                          {optionText}
                        </span>

                        {result && isCorrectAnswer && (
                          <span className="text-green-600 font-bold">
                            ✓
                          </span>
                        )}

                        {result && isWrongSelection && (
                          <span className="text-red-500 font-bold">
                            ✕
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {questionResult && (
                  <div className="mt-5 rounded-2xl bg-[#F8F6FF] p-5">
                    <h3 className="font-bold text-[#7955C8] text-sm mb-3">
                      Pembahasan Jawaban
                    </h3>

                    <p className="text-sm text-gray-700 mb-2">
                      Jawabanmu:{" "}
                      <strong>
                        {questionResult.student_answer || "Tidak dijawab"}
                      </strong>
                    </p>

                    <p className="text-sm text-gray-700 mb-3">
                      Jawaban benar:{" "}
                      <strong>{questionResult.correct_answer}</strong>
                    </p>

                    <div className="border-t border-purple-100 pt-3">
                      <p className="text-xs font-bold text-[#7955C8] mb-2">
                        Penjelasan
                      </p>
                      <p className="text-sm leading-relaxed text-gray-700">
                        {questionResult.explanation ||
                          "Belum ada pembahasan untuk soal ini."}
                      </p>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {!result && (
          <div className="mt-7 rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <p className="font-bold text-[#292442]">
                Progres pengerjaan
              </p>
              <p className="text-sm font-semibold text-[#7955C8]">
                {answeredCount}/{quiz.questions.length}
              </p>
            </div>

            <div className="h-3 w-full rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7955C8] to-[#F29BC3] transition-all"
                style={{
                  width: `${
                    (answeredCount / quiz.questions.length) * 100
                  }%`,
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => void handleSubmit(false)}
              disabled={
                submitting ||
                remainingSeconds <= 0 ||
                answeredCount !== quiz.questions.length
              }
              className="mt-6 w-full rounded-2xl bg-[#7955C8] px-6 py-4 font-bold text-white transition hover:bg-[#6844B5] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Mengumpulkan jawaban..."
                : remainingSeconds <= 0
                  ? "Waktu habis, mengumpulkan jawaban..."
                  : "Kumpulkan Jawaban"}
            </button>

            <p className="mt-3 text-center text-xs text-gray-400">
              Jawaban dikumpulkan otomatis ketika waktu mencapai nol.
            </p>
          </div>
        )}

        {result && (
          <div className="mt-7 text-center">
            {result.score < 70 &&
            (result.remedial_attempts_remaining ?? 0) > 0 ? (
              <Link
                href={`/courses/${courseId}/quizzes`}
                className="inline-block rounded-2xl bg-[#7955C8] px-8 py-4 font-bold text-white hover:bg-[#6844B5]"
              >
                Kembali ke Daftar Kuis untuk Remedial
              </Link>
            ) : (
              <Link
                href={`/courses/${courseId}`}
                className="inline-block rounded-2xl bg-[#7955C8] px-8 py-4 font-bold text-white hover:bg-[#6844B5]"
              >
                Kembali ke Kelas
              </Link>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
