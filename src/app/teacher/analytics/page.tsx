
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TeacherSidebar from "@/components/TeacherSidebar";
import ModeSwitcher from "@/components/ModeSwitcher";

type Feedback = {
  id: number;
  student_name: string;
  quiz_title: string;
  score: number;
  submitted_at: string;
};

type WeeklyActivity = {
  day: string;
  date: string;
  value: number;
};

type QuizSummary = {
  name: string;
  average: number;
  attempts: number;
};

export default function TeacherAnalyticsPage() {
  const router = useRouter();

  const [totalStudents, setTotalStudents] = useState(0);
  const [totalMaterials, setTotalMaterials] = useState(0);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [weeklyData, setWeeklyData] = useState<WeeklyActivity[]>([]);
  const [quizData, setQuizData] = useState<QuizSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAnalytics();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    localStorage.removeItem("nexora_teacher_preview");
    router.replace("/login");
  }

  async function fetchAnalytics() {
    setLoading(true);
    setError("");

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setError("Tidak dapat menemukan akun guru yang sedang login.");
      setLoading(false);
      return;
    }

    const [studentsResult, feedbackResult, materialsResult] =
      await Promise.all([
        supabase.rpc("get_teacher_students"),
        supabase.rpc("get_teacher_feedbacks"),
        supabase
          .from("materials")
          .select("id", { count: "exact", head: true })
          .eq("teacher_id", user.id),
      ]);

    if (studentsResult.error) {
      setError(studentsResult.error.message);
      setLoading(false);
      return;
    }

    if (feedbackResult.error) {
      setError(feedbackResult.error.message);
      setLoading(false);
      return;
    }

    if (materialsResult.error) {
      setError(materialsResult.error.message);
      setLoading(false);
      return;
    }

    const results: Feedback[] = feedbackResult.data || [];

    setTotalStudents(studentsResult.data?.length || 0);
    setTotalMaterials(materialsResult.count || 0);
    setFeedbacks(results);

    // Menghitung aktivitas pengerjaan kuis selama 7 hari terakhir.
    const today = new Date();
    const activities: WeeklyActivity[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      const dateKey = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      const count = results.filter((item) => {
        const submitted = new Date(item.submitted_at);

        const submittedKey = [
          submitted.getFullYear(),
          String(submitted.getMonth() + 1).padStart(2, "0"),
          String(submitted.getDate()).padStart(2, "0"),
        ].join("-");

        return submittedKey === dateKey;
      }).length;

      activities.push({
        day: date.toLocaleDateString("id-ID", {
          weekday: "short",
        }),
        date: date.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
        }),
        value: count,
      });
    }

    setWeeklyData(activities);

    // Mengelompokkan hasil pengerjaan berdasarkan kuis.
    const grouped: Record<
      string,
      { totalScore: number; attempts: number }
    > = {};

    results.forEach((item) => {
      if (!grouped[item.quiz_title]) {
        grouped[item.quiz_title] = {
          totalScore: 0,
          attempts: 0,
        };
      }

      grouped[item.quiz_title].totalScore += Number(item.score);
      grouped[item.quiz_title].attempts += 1;
    });

    const summaries = Object.entries(grouped).map(([name, data]) => ({
      name,
      average: Math.round(data.totalScore / data.attempts),
      attempts: data.attempts,
    }));

    setQuizData(summaries);
    setLoading(false);
  }

  const averageScore = feedbacks.length
    ? Math.round(
        feedbacks.reduce(
          (sum, item) => sum + Number(item.score),
          0
        ) / feedbacks.length
      )
    : null;

  const maxActivity = Math.max(
    ...weeklyData.map((item) => item.value),
    1
  );

  const bestQuiz = quizData.length
    ? [...quizData].sort((a, b) => b.average - a.average)[0]
    : null;

  const lowestQuiz = quizData.length
    ? [...quizData].sort((a, b) => a.average - b.average)[0]
    : null;

  const statItems = [
    {
      icon: "👨‍🎓",
      label: "Total Siswa",
      value: totalStudents,
      description: "Akun siswa terdaftar",
      color: "from-violet-500 to-purple-500",
      bg: "bg-violet-100",
      card: "from-violet-100 via-white to-purple-100",
      border: "border-violet-200",
    },
    {
      icon: "⭐",
      label: "Rata-rata Nilai",
      value: averageScore === null ? "—" : `${averageScore}/100`,
      description: "Nilai pengerjaan kuis",
      color: "from-pink-500 to-rose-400",
      bg: "bg-pink-100",
      card: "from-pink-100 via-white to-rose-100",
      border: "border-pink-200",
    },
    {
      icon: "📚",
      label: "Total Materi",
      value: totalMaterials,
      description: "Materi yang dikelola",
      color: "from-blue-500 to-cyan-400",
      bg: "bg-blue-100",
      card: "from-blue-100 via-white to-cyan-100",
      border: "border-blue-200",
    },
    {
      icon: "⚡",
      label: "Pengerjaan Kuis",
      value: feedbacks.length,
      description: "Kuis yang dikumpulkan",
      color: "from-emerald-500 to-teal-400",
      bg: "bg-emerald-100",
      card: "from-emerald-100 via-white to-teal-100",
      border: "border-emerald-200",
    },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-slate-800">
      <TeacherSidebar onLogout={handleLogout} />

      <section className="min-h-screen min-w-0 p-4 sm:p-6 xl:p-9 md:ml-64">

        {/* HEADER */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-purple-600">
              <span>✦</span>
              TEACHER WORKSPACE
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
              Analitik Pembelajaran
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Pantau perkembangan dan aktivitas belajar siswa di NEXORA.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ModeSwitcher />

            <button
              onClick={fetchAnalytics}
              disabled={loading}
              className="flex items-center gap-2 rounded-2xl border border-purple-200 bg-white/90 px-4 py-3 text-sm font-bold text-purple-700 shadow-md shadow-purple-100 transition hover:-translate-y-0.5 hover:border-purple-300 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="text-lg">↻</span>
              {loading ? "Memuat..." : "Refresh Data"}
            </button>
          </div>
        </header>

        {/* WELCOME BANNER */}
        <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl shadow-purple-200/70 sm:p-10">
          <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full bg-white/15" />
          <div className="absolute -bottom-32 right-24 h-64 w-64 rounded-full bg-pink-200/20" />

          <div className="absolute right-12 top-10 hidden text-7xl opacity-25 sm:block">
            ✦
          </div>
          <div className="absolute right-44 top-32 hidden text-4xl opacity-20 sm:block">
            ✧
          </div>
          <div className="absolute -top-5 right-72 hidden text-5xl opacity-15 sm:block">
            ✦
          </div>

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/20 px-4 py-1.5 text-xs font-semibold backdrop-blur-sm">
              ✨ NEXORA LEARNING ANALYTICS
            </span>

            <p className="mt-6 text-sm text-purple-100">
              Pusat pemantauan pembelajaran
            </p>

            <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Analisis Perkembangan Siswa!
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
              Kenali aktivitas belajar, pantau hasil evaluasi, dan temukan
              bagian pembelajaran yang perlu mendapatkan perhatian lebih
              melalui data aktual siswa.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#statistik"
                className="inline-flex items-center gap-2 rounded-xl border border-white/80 bg-white px-5 py-3 text-sm font-extrabold !text-[#32145f] shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-100"
              >
                📊 Lihat Statistik <span>→</span>
              </a>

              <a
                href="#evaluasi"
                className="inline-flex items-center gap-2 rounded-xl border border-white/50 bg-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/25"
              >
                📝 Hasil Evaluasi
              </a>
            </div>
          </div>
        </section>

        {/* ERROR MESSAGE */}
        {error ? (
          <section className="rounded-3xl border border-red-200 bg-gradient-to-br from-red-50 via-white to-rose-100 p-8 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
              ⚠️
            </div>

            <h2 className="mt-4 text-lg font-extrabold text-red-700">
              Gagal Mengambil Data Analitik
            </h2>

            <p className="mt-2 break-words text-sm text-gray-500">
              {error}
            </p>

            <button
              onClick={fetchAnalytics}
              className="mt-5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5"
            >
              Coba Lagi
            </button>
          </section>
        ) : (
          <>
            {/* STATISTICS */}
            <section id="statistik" className="mb-10 scroll-mt-6">
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                    OVERVIEW
                  </p>

                  <h2 className="mt-1 text-xl font-extrabold text-slate-800">
                    Ringkasan Analitik
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    Statistik aktivitas pembelajaran NEXORA
                  </p>
                </div>

                <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Data Supabase
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statItems.map((item) => (
                  <div
                    key={item.label}
                    className={`group relative overflow-hidden rounded-2xl border ${item.border} bg-gradient-to-br ${item.card} p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}
                  >
                    <div className="absolute -right-7 -top-8 h-28 w-28 rounded-full bg-white/50 transition-transform duration-500 group-hover:scale-125" />

                    <div className="relative flex items-center justify-between">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.bg} text-2xl shadow-sm`}>
                        {item.icon}
                      </div>

                      <span className="text-2xl text-slate-400">
                        ✦
                      </span>
                    </div>

                    <div className="relative mt-5">
                      <p className="text-sm font-semibold text-slate-600">
                        {item.label}
                      </p>

                      <p className="mt-1 text-3xl font-extrabold tabular-nums text-slate-800">
                        {loading ? "..." : item.value}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        {item.description}
                      </p>
                    </div>

                    <div className={`absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r ${item.color}`} />
                  </div>
                ))}
              </div>
            </section>

            {/* CHART SECTION */}
            <section className="mb-10 grid grid-cols-1 gap-5 xl:grid-cols-2">

              {/* WEEKLY ACTIVITY */}
              <div className="relative overflow-hidden rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-100 via-white to-purple-100 p-5 shadow-sm sm:p-7">
                <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/60" />

                <div className="relative mb-7 flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                      📈
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-violet-600">
                        STUDENT ACTIVITY
                      </p>

                      <h2 className="mt-1 text-lg font-extrabold text-slate-800">
                        Aktivitas Belajar
                      </h2>

                      <p className="mt-1 text-xs text-gray-500">
                        Pengerjaan kuis selama 7 hari terakhir
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-[10px] font-bold text-violet-700">
                    MINGGUAN
                  </span>
                </div>

                {loading ? (
                  <div className="flex h-60 items-center justify-center rounded-2xl border border-white bg-white/70">
                    <p className="text-sm text-gray-400">
                      Memuat aktivitas...
                    </p>
                  </div>
                ) : feedbacks.length === 0 ? (
                  <div className="flex h-60 flex-col items-center justify-center rounded-2xl border border-white bg-white/70 text-center">
                    <span className="text-5xl">📭</span>
                    <p className="mt-4 font-bold text-slate-700">
                      Belum Ada Aktivitas
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Aktivitas kuis siswa akan muncul di sini.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="rounded-2xl border border-white bg-white/75 p-4">
                      <div className="flex h-56 items-end justify-around gap-2 border-b border-l border-violet-100 px-2 sm:gap-3 sm:px-4">
                        {weeklyData.map((item, index) => (
                          <div
                            key={item.date}
                            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                          >
                            <span className="text-xs font-extrabold text-violet-700">
                              {item.value}
                            </span>

                            <div
                              className={`flex w-full max-w-11 items-end justify-center rounded-t-xl ${
                                index % 2 === 0
                                  ? "bg-violet-100"
                                  : "bg-pink-100"
                              }`}
                              style={{ height: "75%" }}
                            >
                              <div
                                className={`w-full rounded-t-xl transition-all duration-500 ${
                                  index % 2 === 0
                                    ? "bg-gradient-to-t from-violet-600 to-purple-400"
                                    : "bg-gradient-to-t from-pink-500 to-rose-300"
                                }`}
                                style={{
                                  height: `${(item.value / maxActivity) * 100}%`,
                                  minHeight:
                                    item.value > 0 ? "5px" : "0px",
                                }}
                              />
                            </div>

                            <span className="mb-2 text-center text-[10px] font-semibold text-gray-500 sm:text-xs">
                              {item.day}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-gray-500">
                        Jumlah pengerjaan kuis per hari
                      </p>

                      <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-700">
                        <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
                        Aktivitas siswa
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* QUIZ EVALUATION */}
              <div
                id="evaluasi"
                className="relative scroll-mt-6 overflow-hidden rounded-3xl border border-pink-200 bg-gradient-to-br from-pink-100 via-white to-rose-100 p-5 shadow-sm sm:p-7"
              >
                <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/60" />

                <div className="relative mb-7 flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                      📝
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-pink-600">
                        QUIZ PERFORMANCE
                      </p>

                      <h2 className="mt-1 text-lg font-extrabold text-slate-800">
                        Hasil Evaluasi Kuis
                      </h2>

                      <p className="mt-1 text-xs text-gray-500">
                        Rata-rata nilai setiap kuis
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full border border-pink-200 bg-white/80 px-3 py-1.5 text-[10px] font-bold text-pink-700">
                    EVALUASI
                  </span>
                </div>

                {loading ? (
                  <div className="flex h-60 items-center justify-center rounded-2xl border border-white bg-white/70">
                    <p className="text-sm text-gray-400">
                      Memuat hasil evaluasi...
                    </p>
                  </div>
                ) : quizData.length === 0 ? (
                  <div className="flex h-60 flex-col items-center justify-center rounded-2xl border border-white bg-white/70 text-center">
                    <span className="text-5xl">📋</span>
                    <p className="mt-4 font-bold text-slate-700">
                      Belum Ada Hasil Evaluasi
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Hasil pengerjaan kuis akan muncul di sini.
                    </p>
                  </div>
                ) : (
                  <div className="max-h-64 space-y-5 overflow-y-auto rounded-2xl border border-white bg-white/75 p-5">
                    {quizData.map((quiz, index) => (
                      <div key={quiz.name}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-pink-100 text-sm">
                              {index + 1}
                            </span>

                            <span className="break-words text-sm font-bold text-slate-700">
                              {quiz.name}
                            </span>
                          </div>

                          <span className="shrink-0 rounded-lg bg-pink-100 px-2.5 py-1 text-xs font-extrabold text-pink-700">
                            {quiz.average}/100
                          </span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-pink-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-400 transition-all duration-500"
                            style={{
                              width: `${Math.max(
                                0,
                                Math.min(100, quiz.average)
                              )}%`,
                            }}
                          />
                        </div>

                        <p className="mt-1.5 text-xs text-gray-500">
                          {quiz.attempts} pengerjaan
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {!loading && bestQuiz && (
                  <div className="relative mt-5 rounded-2xl border border-pink-200 bg-white/80 p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-100 text-xl">
                        💡
                      </div>

                      <div>
                        <p className="text-sm font-extrabold text-slate-800">
                          Insight Pembelajaran
                        </p>

                        <p className="mt-1 text-xs leading-5 text-gray-600">
                          Rata-rata tertinggi terdapat pada{" "}
                          <span className="font-bold text-pink-700">
                            {bestQuiz.name}
                          </span>{" "}
                          ({bestQuiz.average}/100).
                          {lowestQuiz &&
                          lowestQuiz.name !== bestQuiz.name
                            ? ` Rata-rata terendah terdapat pada ${lowestQuiz.name} (${lowestQuiz.average}/100).`
                            : ""}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* LEARNING SUMMARY */}
            <section className="mb-8">
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                  LEARNING INSIGHTS
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-slate-800">
                  Ringkasan Pembelajaran
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Kesimpulan berdasarkan data pembelajaran yang tersedia.
                </p>
              </div>

              {loading ? (
                <div className="rounded-3xl border border-purple-200 bg-white/80 p-8 text-center text-sm text-gray-400">
                  Memuat ringkasan...
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="group relative overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-100 via-white to-purple-100 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                    <div className="absolute -right-6 -top-7 h-28 w-28 rounded-full bg-white/50 transition group-hover:scale-125" />

                    <div className="relative">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                        🏆
                      </div>

                      <h3 className="mt-5 font-extrabold text-slate-800">
                        Pencapaian Kelas
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {averageScore === null
                          ? "Belum tersedia nilai untuk melihat pencapaian kelas."
                          : `Rata-rata nilai pengerjaan kuis saat ini adalah ${averageScore}/100.`}
                      </p>
                    </div>

                    <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-violet-500 to-purple-400" />
                  </div>

                  <div className="group relative overflow-hidden rounded-2xl border border-pink-200 bg-gradient-to-br from-pink-100 via-white to-rose-100 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                    <div className="absolute -right-6 -top-7 h-28 w-28 rounded-full bg-white/50 transition group-hover:scale-125" />

                    <div className="relative">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                        📝
                      </div>

                      <h3 className="mt-5 font-extrabold text-slate-800">
                        Evaluasi Siswa
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {feedbacks.length === 0
                          ? "Belum ada hasil kuis yang dapat dievaluasi."
                          : `Terdapat ${feedbacks.length} pengerjaan kuis yang tercatat.`}
                      </p>
                    </div>

                    <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-pink-500 to-rose-400" />
                  </div>

                  <div className="group relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-100 via-white to-teal-100 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                    <div className="absolute -right-6 -top-7 h-28 w-28 rounded-full bg-white/50 transition group-hover:scale-125" />

                    <div className="relative">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                        🚀
                      </div>

                      <h3 className="mt-5 font-extrabold text-slate-800">
                        Rekomendasi
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {lowestQuiz
                          ? `Perhatikan kembali materi ${lowestQuiz.name}, yang memiliki rata-rata nilai ${lowestQuiz.average}/100.`
                          : "Rekomendasi akan tersedia setelah ada hasil kuis siswa."}
                      </p>
                    </div>

                    <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                  </div>
                </div>
              )}
            </section>

            {/* BOTTOM BANNER */}
            <section className="relative mb-8 overflow-hidden rounded-3xl border border-cyan-200 bg-gradient-to-br from-cyan-100 via-white to-blue-100 p-6 shadow-sm sm:p-8">
              <div className="absolute -right-8 -top-12 h-44 w-44 rounded-full bg-white/50" />

              <div className="absolute -bottom-10 right-32 text-7xl opacity-10">
                📊
              </div>

              <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                <div className="max-w-xl">
                  <span className="rounded-full border border-cyan-200 bg-white/80 px-3 py-1.5 text-[10px] font-bold tracking-wider text-cyan-700">
                    NEXORA ANALYTICS
                  </span>

                  <h3 className="mt-4 text-xl font-extrabold text-slate-800">
                    Pembelajaran Berbasis Data
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Gunakan hasil analitik sebagai bahan pertimbangan untuk
                    mengevaluasi dan meningkatkan kualitas pembelajaran.
                  </p>
                </div>

                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-white bg-white/80 text-4xl shadow-sm">
                  📈
                </div>
              </div>
            </section>

            {/* FOOTER */}
            <footer className="pb-4 pt-2 text-center">
              <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-gradient-to-r from-violet-500 via-pink-400 to-cyan-400" />

              <p className="text-xs text-gray-500">
                © {new Date().getFullYear()} NEXORA. Learning beyond boundaries.
              </p>

              <p className="mt-1 text-[10px] text-gray-400">
                Analytics · Data aktual dari Supabase
              </p>
            </footer>
          </>
        )}
      </section>
    </main>
  );
}
