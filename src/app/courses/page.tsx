
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import StudentSidebar from "@/components/StudentSidebar";

type Material = {
  id: number;
  title: string;
  description: string | null;
  subject: string | null;
  created_at: string;
};

type MaterialProgress = {
  completed: number;
  total: number;
  percentage: number;
};

type StudentReflection = {
  id: number;
  material_id: number;
  reviewed_at: string | null;
};

const menuItems = [
  {
    icon: "📚",
    title: "Materi Pembelajaran",
    description: "Pelajari bab, subbab, dan sumber belajar dari guru.",
    href: "/student/materials",
    color: "from-violet-500 to-purple-500",
    bg: "bg-violet-100",
    card: "from-violet-50 via-white to-purple-100",
    border: "border-violet-200",
    accent: "text-violet-700",
  },
  {
    icon: "📝",
    title: "Kuis Pembelajaran",
    description: "Kerjakan kuis dan lihat hasil pengerjaanmu.",
    href: "/student/quizzes",
    color: "from-pink-500 to-rose-400",
    bg: "bg-pink-100",
    card: "from-pink-50 via-white to-rose-100",
    border: "border-pink-200",
    accent: "text-pink-700",
  },
  {
    icon: "🪞",
    title: "Refleksi Pembelajaran",
    description: "Ceritakan pengalaman belajar dan pantau tanggapan guru.",
    href: "/student/reflections",
    color: "from-purple-500 to-fuchsia-400",
    bg: "bg-purple-100",
    card: "from-purple-50 via-white to-fuchsia-100",
    border: "border-purple-200",
    accent: "text-purple-700",
  },
  {
    icon: "📋",
    title: "Tugas",
    description: "Lihat tugas dari guru dan kumpulkan hasil pengerjaanmu.",
    href: "/student/assignments",
    color: "from-blue-500 to-cyan-400",
    bg: "bg-blue-100",
    card: "from-blue-50 via-white to-cyan-100",
    border: "border-blue-200",
    accent: "text-blue-700",
  },
  {
    icon: "👨‍🎓",
    title: "Profil dan Aktivitas Belajar",
    description: "Lihat dan kelola profil serta aktivitas belajarmu.",
    href: "/student/profile",
    color: "from-blue-500 to-indigo-400",
    bg: "bg-blue-100",
    card: "from-blue-50 via-white to-indigo-100",
    border: "border-blue-200",
    accent: "text-blue-700",
  },
  {
    icon: "📊",
    title: "Hasil Belajar",
    description: "Lihat hasil dan perkembangan belajarmu.",
    href: "/student/results",
    color: "from-cyan-500 to-blue-400",
    bg: "bg-cyan-100",
    card: "from-cyan-50 via-white to-sky-100",
    border: "border-cyan-200",
    accent: "text-cyan-700",
  },
  {
    icon: "🤖",
    title: "AI Learning Feedback",
    description: "Pelajari masukan AI berdasarkan hasil kuismu.",
    href: "/student/ai-feedback",
    color: "from-fuchsia-500 to-purple-400",
    bg: "bg-fuchsia-100",
    card: "from-fuchsia-50 via-white to-purple-100",
    border: "border-fuchsia-200",
    accent: "text-fuchsia-700",
  },
  {
    icon: "💬",
    title: "Ruang Diskusi",
    description: "Berinteraksi dan berdiskusi tentang pembelajaran.",
    href: "/student/discussion",
    color: "from-emerald-500 to-teal-400",
    bg: "bg-emerald-100",
    card: "from-emerald-50 via-white to-teal-100",
    border: "border-emerald-200",
    accent: "text-emerald-700",
  },
  {
    icon: "🎥",
    title: "Live Learning",
    description: "Ikuti kegiatan pembelajaran secara langsung.",
    href: "/student/live",
    color: "from-orange-500 to-amber-400",
    bg: "bg-orange-100",
    card: "from-orange-50 via-white to-amber-100",
    border: "border-orange-200",
    accent: "text-orange-700",
  },
  {
    icon: "⚡",
    title: "Simulasi Fisika",
    description: "Jelajahi simulasi fisika interaktif tingkat SMA.",
    href: "/simulation",
    color: "from-indigo-500 to-violet-400",
    bg: "bg-indigo-100",
    card: "from-indigo-50 via-white to-violet-100",
    border: "border-indigo-200",
    accent: "text-indigo-700",
  },
  {
    icon: "🧮",
    title: "Kalkulator Materi",
    description: "Hitung Hukum Ohm, rangkaian listrik, energi, dan daya.",
    href: "/student/calculator",
    color: "from-amber-500 to-orange-400",
    bg: "bg-amber-100",
    card: "from-amber-50 via-white to-orange-100",
    border: "border-amber-200",
    accent: "text-amber-700",
  },
  {
    icon: "💌",
    title: "Kritik dan Saran",
    description: "Sampaikan masukan untuk meningkatkan pembelajaran.",
    href: "/student/feedback",
    color: "from-rose-400 to-orange-400",
    bg: "bg-rose-100",
    card: "from-rose-50 via-white to-orange-100",
    border: "border-rose-200",
    accent: "text-rose-700",
  },
  {
    icon: "❔",
    title: "Panduan Penggunaan",
    description: "Pelajari panduan penggunaan fitur NEXORA.",
    href: "/guide",
    color: "from-teal-500 to-emerald-400",
    bg: "bg-teal-100",
    card: "from-teal-50 via-white to-emerald-100",
    border: "border-teal-200",
    accent: "text-teal-700",
  },
  {
    icon: "🌷",
    title: "Tentang Pembuat",
    description: "Kenali sosok di balik pengembangan platform NEXORA.",
    href: "/about-developer",
    color: "from-pink-500 to-rose-400",
    bg: "bg-pink-100",
    card: "from-pink-50 via-white to-rose-100",
    border: "border-pink-200",
    accent: "text-pink-700",
  },
];

export default function StudentDashboard() {
  const router = useRouter();

  const [studentName, setStudentName] = useState("Siswa");
  const [materials, setMaterials] = useState<Material[]>([]);
  const [quizCount, setQuizCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [submittedReflections, setSubmittedReflections] = useState(0);
  const [reviewedReflections, setReviewedReflections] = useState(0);
  const [pendingReflections, setPendingReflections] = useState(0);
  const [unreflectedMaterials, setUnreflectedMaterials] = useState(0);

  const [materialProgress, setMaterialProgress] =
    useState<MaterialProgress>({
      completed: 0,
      total: 0,
      percentage: 0,
    });

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      setErrorMessage("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle();

      if (profile?.full_name) {
        setStudentName(profile.full_name);
      }

      const [materialResult, quizResult, reflectionResult] =
        await Promise.all([
          supabase
            .from("materials")
            .select("id, title, description, subject, created_at")
            .order("created_at", { ascending: false }),

          supabase.from("quizzes").select("id"),

          supabase
            .from("student_reflections")
            .select("id, material_id, reviewed_at")
            .eq("student_id", user.id),
        ]);

      if (reflectionResult.error) {
        console.error(
          "Gagal mengambil refleksi siswa:",
          reflectionResult.error
        );
        setSubmittedReflections(0);
        setReviewedReflections(0);
        setPendingReflections(0);
      } else {
        const reflectionRows =
          (reflectionResult.data || []) as StudentReflection[];

        setSubmittedReflections(reflectionRows.length);

        setReviewedReflections(
          reflectionRows.filter((item) => item.reviewed_at !== null).length
        );

        setPendingReflections(
          reflectionRows.filter((item) => item.reviewed_at === null).length
        );
      }

      if (materialResult.error) {
        setErrorMessage(
          "Materi belum dapat dimuat. " + materialResult.error.message
        );

        setMaterials([]);
        setUnreflectedMaterials(0);

        setMaterialProgress({
          completed: 0,
          total: 0,
          percentage: 0,
        });
      } else {
        const materialRows = (materialResult.data || []) as Material[];
        setMaterials(materialRows);

        const reflectionRows = (reflectionResult.data ||
          []) as StudentReflection[];

        const reflectedMaterialIds = new Set(
          reflectionRows.map((item) => item.material_id)
        );

        const notReflectedCount = materialRows.filter(
          (item) => !reflectedMaterialIds.has(item.id)
        ).length;

        setUnreflectedMaterials(
          reflectionResult.error ? 0 : notReflectedCount
        );

        if (materialRows.length > 0) {
          const materialIds = materialRows.map((item) => item.id);

          const { data: chapterData, error: chapterError } =
            await supabase
              .from("material_chapters")
              .select("id, material_id, title")
              .in("material_id", materialIds);

          if (chapterError) {
            console.error("Gagal mengambil bab:", chapterError);
          } else {
            const chapters = chapterData || [];
            const chapterIds = chapters.map((item) => item.id);

            if (chapterIds.length > 0) {
              const { data: subchapterData, error: subchapterError } =
                await supabase
                  .from("material_subchapters")
                  .select("id, chapter_id, title")
                  .in("chapter_id", chapterIds);

              if (subchapterError) {
                console.error("Gagal mengambil subbab:", subchapterError);
              } else {
                const subchapters = subchapterData || [];

                const { data: progressData, error: progressError } =
                  await supabase
                    .from("lesson_progress")
                    .select("course_id, lesson_title, is_completed")
                    .eq("student_id", user.id)
                    .in("course_id", materialIds.map(String));

                if (progressError) {
                  console.error("Gagal mengambil progres:", progressError);
                } else {
                  const progressRows = progressData || [];
                  let completed = 0;

                  for (const subchapter of subchapters) {
                    const chapter = chapters.find(
                      (item) => item.id === subchapter.chapter_id
                    );

                    if (!chapter) continue;

                    const lessonTitle =
                      `${chapter.title} - ${subchapter.title}`;

                    const isDone = progressRows.some(
                      (item) =>
                        item.course_id === String(chapter.material_id) &&
                        item.lesson_title === lessonTitle &&
                        item.is_completed
                    );

                    if (isDone) completed++;
                  }

                  const total = subchapters.length;

                  setMaterialProgress({
                    completed,
                    total,
                    percentage:
                      total > 0
                        ? Math.round((completed / total) * 100)
                        : 0,
                  });
                }
              }
            } else {
              setMaterialProgress({
                completed: 0,
                total: 0,
                percentage: 0,
              });
            }
          }
        } else {
          setMaterialProgress({
            completed: 0,
            total: 0,
            percentage: 0,
          });
        }
      }

      if (quizResult.error) {
        setQuizCount(null);
      } else {
        setQuizCount(quizResult.data?.length || 0);
      }

      setLoading(false);
    }

    loadDashboard();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    sessionStorage.removeItem("nexora_teacher_preview");
    router.replace("/login");
  }

  const statItems = [
    {
      icon: "📚",
      label: "Materi Tersedia",
      value: loading ? "..." : materials.length,
      color: "from-violet-500 to-purple-500",
      bg: "bg-violet-100",
      card: "from-violet-100 via-white to-purple-100",
      border: "border-violet-200",
      href: "/student/materials",
    },
    {
      icon: "📝",
      label: "Total Kuis",
      value: loading
        ? "..."
        : quizCount === null
          ? "—"
          : quizCount,
      color: "from-pink-500 to-rose-400",
      bg: "bg-pink-100",
      card: "from-pink-100 via-white to-rose-100",
      border: "border-pink-200",
      href: "/student/quizzes",
    },
    {
      icon: "🎯",
      label: "Progres Belajar",
      value: loading ? "..." : `${materialProgress.percentage}%`,
      color: "from-emerald-500 to-teal-400",
      bg: "bg-emerald-100",
      card: "from-emerald-100 via-white to-teal-100",
      border: "border-emerald-200",
      href: "/student/materials",
    },
  ];

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-100 via-pink-50 to-cyan-100">
        <div className="text-center bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-xl border border-white">
          <div className="w-14 h-14 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-purple-700 font-semibold">
            Memuat dashboard NEXORA...
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Menyiapkan ruang belajar siswa
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-slate-800">
      <div className="flex min-h-screen">
        <StudentSidebar onLogout={handleLogout} />

        {/* Perubahan responsif: margin mengikuti breakpoint sidebar */}
        <section className="flex-1 min-w-0 md:ml-64 p-4 pt-20 sm:p-6 sm:pt-20 md:pt-6 xl:p-9">
          {/* Header khusus HP */}
          <div className="md:hidden flex items-center justify-between mb-6 pl-14 min-h-11">
            <Link href="/courses" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 via-purple-500 to-pink-400 flex items-center justify-center text-white text-xl shadow-lg">
                ✦
              </div>
              <span className="text-2xl font-extrabold text-purple-800">
                nexora<span className="text-pink-400">.</span>
              </span>
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-xl bg-rose-50 border border-rose-100 px-3 py-2 text-sm font-bold text-rose-600"
            >
              ↪ Keluar
            </button>
          </div>

          <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-purple-600 mb-1">
                <span>✦</span> STUDENT WORKSPACE
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-800">
                Dashboard Siswa
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Jelajahi materi dan pantau perkembangan belajarmu di NEXORA.
              </p>
            </div>

            <Link
              href="/student/profile"
              title="Lihat profil siswa"
              className="flex items-center gap-3 rounded-2xl bg-white/90 border border-purple-200 p-2 pr-4 shadow-md shadow-purple-100 hover:shadow-lg hover:border-purple-300 transition"
            >
              <div className="w-10 h-10 rounded-xl overflow-hidden ring-2 ring-purple-200 bg-gradient-to-br from-orange-200 to-pink-200 flex items-center justify-center text-2xl">
                👨‍🎓
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-700 max-w-[130px] truncate">
                  {studentName}
                </p>
                <p className="text-[10px] text-purple-500">Akun Siswa</p>
              </div>
              <span className="text-purple-400 text-xs">⌄</span>
            </Link>
          </header>

          <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 sm:p-10 text-white mb-8 shadow-xl shadow-purple-200/70">
            <div className="pointer-events-none absolute -right-12 -top-20 w-72 h-72 rounded-full bg-white/15" />
            <div className="pointer-events-none absolute right-24 -bottom-32 w-64 h-64 rounded-full bg-pink-200/20" />
            <div className="pointer-events-none absolute right-12 top-10 text-7xl opacity-25 hidden sm:block">✦</div>
            <div className="pointer-events-none absolute right-44 top-32 text-4xl opacity-20 hidden sm:block">✧</div>
            <div className="pointer-events-none absolute right-72 -top-5 text-5xl opacity-15 hidden sm:block">✦</div>

            <div className="relative z-10 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/20 border border-white/30 px-4 py-1.5 text-xs font-semibold backdrop-blur-sm">
                ✨ Selamat datang di NEXORA
              </span>
              <p className="text-sm text-purple-100 mt-6">
                Senang melihatmu kembali,
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-1 tracking-tight">
                Halo, {studentName}!
              </h2>
              <p className="text-sm sm:text-base text-white/90 mt-4 max-w-xl leading-relaxed">
                Jelajahi konsep fisika melalui materi interaktif, kuis,
                simulasi, dan berbagai pengalaman belajar menyenangkan.
                Terus tingkatkan pemahamanmu bersama NEXORA!
              </p>

              <div className="flex flex-wrap gap-3 mt-7">
                <Link
                  href="/student/materials"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/80 bg-white px-5 py-3 text-sm font-extrabold !text-[#32145f] shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-100 hover:!text-[#32145f]"
                >
                  📚 Mulai Belajar <span>→</span>
                </Link>
                <Link
                  href="/guide"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/50 bg-white/15 px-5 py-3 text-sm font-semibold text-white hover:bg-white/25 transition"
                >
                  📖 Panduan Siswa
                </Link>
              </div>
            </div>
          </section>

          <section className="mb-10">
            <div className="flex items-end justify-between gap-3 mb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                  Overview
                </p>
                <h2 className="text-xl font-extrabold text-slate-800 mt-1">
                  Ringkasan Dashboard
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Statistik aktivitas pembelajaranmu di NEXORA.
                </p>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-100 border border-emerald-200 rounded-full px-3 py-1.5 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Data Pembelajaran
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {statItems.map((item) => (
                <Link
                  href={item.href}
                  key={item.label}
                  className={`group relative overflow-hidden bg-gradient-to-br ${item.card} rounded-2xl border ${item.border} p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
                >
                  <div className="pointer-events-none absolute -right-7 -top-8 w-28 h-28 rounded-full bg-white/50 group-hover:scale-125 transition-transform duration-500" />
                  <div className="relative flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-2xl ${item.bg} flex items-center justify-center text-2xl shadow-sm`}>
                      {item.icon}
                    </div>
                    <span className="text-slate-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all">
                      ↗
                    </span>
                  </div>
                  <div className="relative">
                    <p className="text-sm text-slate-600 font-semibold mt-5">
                      {item.label}
                    </p>
                    <p className="text-3xl font-extrabold text-slate-800 mt-1 tabular-nums">
                      {item.value}
                    </p>
                    {item.label === "Progres Belajar" && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        {materialProgress.completed} dari {materialProgress.total} subbab selesai
                      </p>
                    )}
                  </div>
                  {item.label === "Progres Belajar" && (
                    <div className="relative mt-3 h-1.5 w-full rounded-full bg-white/70 overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${item.color} transition-all duration-700`}
                        style={{ width: `${materialProgress.percentage}%` }}
                      />
                    </div>
                  )}
                  <div className={`absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r ${item.color}`} />
                </Link>
              ))}
            </div>
          </section>

          {/* Ringkasan Refleksi Pembelajaran */}
          <section className="mb-10">
            <div className="relative overflow-hidden rounded-3xl border border-purple-200 bg-gradient-to-br from-purple-100 via-white to-pink-100 p-6 sm:p-7 shadow-sm">
              <div className="pointer-events-none absolute -right-8 -top-10 text-9xl opacity-[0.08]">
                🪞
              </div>

              <div className="relative">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                      Learning Reflection
                    </p>
                    <h2 className="text-xl font-extrabold text-slate-800 mt-1">
                      Refleksi Pembelajaran
                    </h2>
                    <p className="text-sm text-slate-600 mt-2 max-w-xl">
                      Yuk, ceritakan hal yang sudah kamu pelajari, temukan,
                      dan hal yang masih menjadi tantangan selama belajar.
                    </p>
                  </div>

                  <Link
                    href="/student/reflections"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-500 px-5 py-3 text-sm font-extrabold text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition"
                  >
                    Mulai Refleksi <span>→</span>
                  </Link>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
                  <div className="rounded-2xl border border-purple-100 bg-white/80 p-4">
                    <p className="text-xs font-semibold text-slate-500">
                      Sudah dikirim
                    </p>
                    <p className="text-2xl font-extrabold text-purple-700 mt-1 tabular-nums">
                      {submittedReflections}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Refleksi
                    </p>
                  </div>

                  <div className="rounded-2xl border border-amber-100 bg-white/80 p-4">
                    <p className="text-xs font-semibold text-slate-500">
                      Menunggu tinjauan
                    </p>
                    <p className="text-2xl font-extrabold text-amber-600 mt-1 tabular-nums">
                      {pendingReflections}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Belum ditinjau guru
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-100 bg-white/80 p-4">
                    <p className="text-xs font-semibold text-slate-500">
                      Sudah ditinjau
                    </p>
                    <p className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">
                      {reviewedReflections}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Mendapat tinjauan guru
                    </p>
                  </div>

                  <div className="rounded-2xl border border-pink-100 bg-white/80 p-4">
                    <p className="text-xs font-semibold text-slate-500">
                      Belum direfleksikan
                    </p>
                    <p className="text-2xl font-extrabold text-pink-600 mt-1 tabular-nums">
                      {unreflectedMaterials}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Materi tersedia
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="mb-10">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                Explore NEXORA
              </p>
              <h2 className="text-xl font-extrabold text-slate-800 mt-1">
                Menu Pembelajaran
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Akses seluruh fitur untuk mendukung perjalanan belajarmu.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {menuItems.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className={`group relative overflow-hidden bg-gradient-to-br ${item.card} border ${item.border} rounded-2xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
                >
                  <div className="pointer-events-none absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/50 group-hover:scale-125 transition-transform duration-500" />

                  <div className="relative flex items-start justify-between">
                    <div className={`w-14 h-14 rounded-2xl ${item.bg} flex items-center justify-center text-3xl shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
                      {item.icon}
                    </div>
                    <span className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center text-slate-500 group-hover:bg-white group-hover:text-purple-600 transition shadow-sm">
                      ↗
                    </span>
                  </div>

                  <div className="relative">
                    <h3 className="font-extrabold text-slate-800 mt-5">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed min-h-[36px]">
                      {item.description}
                    </p>

                    {item.title === "Materi Pembelajaran" && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-[11px] font-bold text-violet-700">
                          <span>Progres Belajar</span>
                          <span>{materialProgress.percentage}%</span>
                        </div>
                        <div className="mt-2 h-2 rounded-full bg-white/80 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-500"
                            style={{ width: `${materialProgress.percentage}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {item.title === "Refleksi Pembelajaran" && (
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <div className="rounded-xl bg-white/80 border border-purple-100 p-3">
                          <p className="text-[10px] text-slate-500 font-semibold">
                            Sudah dikirim
                          </p>
                          <p className="text-lg font-extrabold text-purple-700">
                            {submittedReflections}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white/80 border border-purple-100 p-3">
                          <p className="text-[10px] text-slate-500 font-semibold">
                            Belum direfleksikan
                          </p>
                          <p className="text-lg font-extrabold text-fuchsia-700">
                            {unreflectedMaterials}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className={`flex items-center gap-2 mt-5 text-xs font-extrabold ${item.accent}`}>
                      Buka menu <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </div>

                  <div className={`pointer-events-none absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${item.color} opacity-80`} />
                </Link>
              ))}
            </div>
          </section>

          <section className="mb-10" id="kelas">
            <div className="flex items-end justify-between gap-3 mb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[1.5px] text-emerald-600">
                  Your Classes
                </p>
                <h2 className="text-xl font-extrabold text-slate-800 mt-1">
                  Kelas Pembelajaran
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Materi yang tersedia dan telah ditambahkan oleh guru.
                </p>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-100 border border-emerald-200 rounded-full px-3 py-1.5 font-semibold">
                📚 Fisika
              </span>
            </div>

            {errorMessage && (
              <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
                <p className="font-bold">Materi belum dapat dimuat</p>
                <p className="mt-1">{errorMessage}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4">
              {materials.length === 0 ? (
                <div className="md:col-span-2 relative overflow-hidden rounded-3xl border border-dashed border-violet-200 bg-gradient-to-br from-violet-50 via-white to-cyan-50 p-10 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm text-4xl">
                    📚
                  </div>
                  <h3 className="font-extrabold text-slate-800 mt-4">
                    Belum ada kelas pembelajaran
                  </h3>
                  <p className="text-sm text-slate-500 mt-2">
                    Kelas akan muncul setelah guru menambahkan materi.
                  </p>
                  <Link
                    href="/student/materials"
                    className="inline-flex mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700 transition"
                  >
                    Lihat Materi <span className="ml-2">→</span>
                  </Link>
                </div>
              ) : (
                materials.map((material, index) => {
                  const classStyles = [
                    {
                      gradient: "from-violet-500 to-purple-500",
                      soft: "bg-violet-100",
                      border: "border-violet-200",
                      text: "text-violet-700",
                    },
                    {
                      gradient: "from-pink-500 to-rose-400",
                      soft: "bg-pink-100",
                      border: "border-pink-200",
                      text: "text-pink-700",
                    },
                    {
                      gradient: "from-cyan-500 to-blue-400",
                      soft: "bg-cyan-100",
                      border: "border-cyan-200",
                      text: "text-cyan-700",
                    },
                    {
                      gradient: "from-emerald-500 to-teal-400",
                      soft: "bg-emerald-100",
                      border: "border-emerald-200",
                      text: "text-emerald-700",
                    },
                    {
                      gradient: "from-orange-500 to-amber-400",
                      soft: "bg-orange-100",
                      border: "border-orange-200",
                      text: "text-orange-700",
                    },
                  ];

                  const style = classStyles[index % classStyles.length];

                  return (
                    <article
                      key={material.id}
                      className={`group relative overflow-hidden bg-gradient-to-br from-white via-white to-slate-50 rounded-2xl border ${style.border} p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
                    >
                      <div className={`pointer-events-none absolute -right-7 -top-8 w-28 h-28 rounded-full ${style.soft} opacity-50`} />
                      <div className="relative flex items-center justify-between gap-3">
                        <div className={`w-14 h-14 rounded-2xl ${style.soft} flex items-center justify-center text-3xl shadow-sm`}>
                          {index % 5 === 0
                            ? "⚡"
                            : index % 5 === 1
                              ? "🔋"
                              : index % 5 === 2
                                ? "💡"
                                : index % 5 === 3
                                  ? "🧲"
                                  : "🌈"}
                        </div>
                        <span className={`rounded-full bg-white/90 border ${style.border} px-3 py-1.5 text-[11px] font-bold ${style.text}`}>
                          {material.subject || "Fisika"}
                        </span>
                      </div>

                      <div className="relative">
                        <h3 className="font-extrabold text-slate-800 text-lg mt-5">
                          {material.title}
                        </h3>
                        <p className="text-sm text-slate-600 mt-2 leading-relaxed min-h-[48px]">
                          {material.description || "Belum ada deskripsi materi."}
                        </p>

                        <div className="flex items-center justify-between gap-3 mt-5 pt-4 border-t border-slate-100">
                          <span className="text-xs text-slate-400 font-semibold">
                            📚 Materi pembelajaran
                          </span>
                          <Link
                            href={`/courses/${material.id}`}
                            className={`inline-flex items-center gap-2 rounded-xl bg-gradient-to-r ${style.gradient} px-4 py-2.5 text-xs font-extrabold text-white shadow-md hover:shadow-lg transition`}
                          >
                            Buka Kelas <span>→</span>
                          </Link>
                        </div>
                      </div>
                      <div className={`pointer-events-none absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r ${style.gradient}`} />
                    </article>
                  );
                })
              )}
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="relative overflow-hidden bg-gradient-to-br from-violet-200 via-purple-100 to-blue-100 border border-violet-200 rounded-3xl p-6 shadow-sm">
              <div className="pointer-events-none absolute -right-5 -bottom-8 text-8xl opacity-15">⚡</div>
              <div className="pointer-events-none absolute right-12 -top-10 w-28 h-28 rounded-full bg-white/40" />
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-2xl mb-4">
                  ⚡
                </div>
                <h3 className="font-extrabold text-lg text-purple-950">
                  Eksplorasi Fisika
                </h3>
                <p className="text-sm text-purple-900/80 mt-2 leading-relaxed">
                  Pelajari konsep fisika melalui simulasi interaktif dan
                  eksperimen virtual tingkat SMA.
                </p>
                <Link
                  href="/simulation"
                  className="inline-flex items-center gap-2 mt-5 text-sm font-extrabold text-purple-800 hover:gap-3 transition-all"
                >
                  Buka simulasi <span>→</span>
                </Link>
              </div>
            </div>

            <div className="relative overflow-hidden bg-gradient-to-br from-pink-200 via-rose-100 to-orange-100 border border-pink-200 rounded-3xl p-6 shadow-sm">
              <div className="pointer-events-none absolute -right-5 -bottom-8 text-8xl opacity-15">💬</div>
              <div className="pointer-events-none absolute right-12 -top-10 w-28 h-28 rounded-full bg-white/40" />
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-2xl mb-4">
                  💬
                </div>
                <h3 className="font-extrabold text-lg text-rose-950">
                  Ruang Diskusi
                </h3>
                <p className="text-sm text-rose-900/80 mt-2 leading-relaxed">
                  Bertukar ide, bertanya, dan berdiskusi bersama dalam
                  lingkungan belajar NEXORA.
                </p>
                <Link
                  href="/student/discussion"
                  className="inline-flex items-center gap-2 mt-5 text-sm font-extrabold text-rose-800 hover:gap-3 transition-all"
                >
                  Buka diskusi <span>→</span>
                </Link>
              </div>
            </div>
          </section>

          <footer className="text-center mt-12 pb-4">
            <div className="w-12 h-1 rounded-full bg-gradient-to-r from-violet-500 via-pink-400 to-cyan-400 mx-auto mb-4" />
            <p className="text-xs text-gray-500">
              © {2026} NEXORA. Learning beyond boundaries.
            </p>
          </footer>
        </section>
      </div>
    </main>
  );
}
