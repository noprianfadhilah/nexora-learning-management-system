
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import ModeSwitcher from "@/components/ModeSwitcher";
import TeacherSidebar from "@/components/TeacherSidebar";

type TeacherProfile = {
  id: string;
  full_name: string | null;
  role: string;
  avatar_url: string | null;
};

const avatars = [
  "👩‍🏫", "👨‍🏫", "🧑‍🏫", "👩‍🎓", "👨‍🎓",
  "🐱", "🐰", "🦊", "🐼", "🐸",
  "🐻", "🐨", "🐯", "🦁", "🐵",
  "🐧", "🦄", "🐥", "🐢", "🐙",
];

const menuItems = [
  {
    icon: "📚",
    title: "Kelola Materi",
    description: "Atur bab, subbab, dan sumber belajar",
    href: "/teacher/materials",
    color: "from-violet-500 to-purple-500",
    bg: "bg-violet-100",
    card: "from-violet-50 via-white to-purple-100",
    border: "border-violet-200",
    accent: "text-violet-700",
  },
  {
    icon: "📋",
    title: "Tugas",
    description: "Buat tugas dan periksa pengumpulan siswa",
    href: "/teacher/assignments",
    color: "from-orange-500 to-amber-400",
    bg: "bg-orange-100",
    card: "from-orange-50 via-white to-amber-100",
    border: "border-orange-200",
    accent: "text-orange-700",
  },
  {
    icon: "💭",
    title: "Refleksi Pembelajaran",
    description: "Pantau refleksi dan perkembangan belajar siswa",
    href: "/teacher/reflections",
    color: "from-fuchsia-500 to-pink-400",
    bg: "bg-fuchsia-100",
    card: "from-fuchsia-50 via-white to-pink-100",
    border: "border-fuchsia-200",
    accent: "text-fuchsia-700",
  },
  {
    icon: "📝",
    title: "Kelola Kuis",
    description: "Buat dan kelola aktivitas kuis",
    href: "/teacher/quizzes",
    color: "from-pink-500 to-rose-400",
    bg: "bg-pink-100",
    card: "from-pink-50 via-white to-rose-100",
    border: "border-pink-200",
    accent: "text-pink-700",
  },
  {
    icon: "👨‍🎓",
    title: "Data Siswa",
    description: "Lihat akun dan aktivitas siswa",
    href: "/teacher/students",
    color: "from-blue-500 to-indigo-400",
    bg: "bg-blue-100",
    card: "from-blue-50 via-white to-indigo-100",
    border: "border-blue-200",
    accent: "text-blue-700",
  },
  {
    icon: "📊",
    title: "Analitik",
    description: "Pantau hasil pembelajaran",
    href: "/teacher/analytics",
    color: "from-cyan-500 to-blue-400",
    bg: "bg-cyan-100",
    card: "from-cyan-50 via-white to-sky-100",
    border: "border-cyan-200",
    accent: "text-cyan-700",
  },
  {
    icon: "🤖",
    title: "AI Feedback",
    description: "Lihat umpan balik pembelajaran",
    href: "/teacher/ai-feedback",
    color: "from-fuchsia-500 to-purple-400",
    bg: "bg-fuchsia-100",
    card: "from-fuchsia-50 via-white to-purple-100",
    border: "border-fuchsia-200",
    accent: "text-fuchsia-700",
  },
  {
    icon: "💬",
    title: "Ruang Diskusi",
    description: "Kelola diskusi pembelajaran",
    href: "/teacher/discussion",
    color: "from-emerald-500 to-teal-400",
    bg: "bg-emerald-100",
    card: "from-emerald-50 via-white to-teal-100",
    border: "border-emerald-200",
    accent: "text-emerald-700",
  },
  {
    icon: "🎥",
    title: "Live Learning",
    description: "Kelola pembelajaran langsung",
    href: "/teacher/live",
    color: "from-orange-500 to-amber-400",
    bg: "bg-orange-100",
    card: "from-orange-50 via-white to-amber-100",
    border: "border-orange-200",
    accent: "text-orange-700",
  },
  {
    icon: "⚡",
    title: "Simulasi Fisika",
    description: "Jelajahi simulasi fisika",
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
    description: "Hitung Hukum Ohm, rangkaian listrik, energi, dan daya",
    href: "/teacher/calculator",
    color: "from-amber-500 to-orange-400",
    bg: "bg-amber-100",
    card: "from-amber-50 via-white to-orange-100",
    border: "border-amber-200",
    accent: "text-amber-700",
  },
  {
    icon: "💌",
    title: "Kritik dan Saran",
    description: "Kelola masukan dan tanggapan dari siswa",
    href: "/teacher/feedback",
    color: "from-rose-400 to-orange-400",
    bg: "bg-rose-100",
    card: "from-rose-50 via-white to-orange-100",
    border: "border-rose-200",
    accent: "text-rose-700",
  },
  {
    icon: "👩‍💻",
    title: "Tentang Pembuat",
    description: "Kenali sosok di balik NEXORA",
    href: "/about-developer",
    color: "from-violet-500 to-purple-400",
    bg: "bg-violet-100",
    card: "from-violet-50 via-white to-purple-100",
    border: "border-violet-200",
    accent: "text-violet-700",
  },
  {
    icon: "⚙️",
    title: "Pengaturan",
    description: "Atur akun dan preferensi NEXORA",
    href: "/teacher/settings",
    color: "from-slate-500 to-gray-400",
    bg: "bg-slate-100",
    card: "from-slate-50 via-white to-gray-100",
    border: "border-slate-200",
    accent: "text-slate-700",
  },
];

function AvatarDisplay({
  value,
  className = "",
}: {
  value: string | null;
  className?: string;
}) {
  if (value?.startsWith("emoji:")) {
    return (
      <div className={`flex items-center justify-center bg-purple-50 ${className}`}>
        <span className="text-5xl">
          {value.replace("emoji:", "")}
        </span>
      </div>
    );
  }

  if (value) {
    return (
      <img
        src={value}
        alt="Foto profil guru"
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <div className={`flex items-center justify-center bg-purple-50 ${className}`}>
      <span className="text-5xl">👩‍🏫</span>
    </div>
  );
}

export default function TeacherPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile | null>(null);
  const [teacherEmail, setTeacherEmail] = useState("");
  const [loading, setLoading] = useState(true);

  const [profileOpen, setProfileOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editedName, setEditedName] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  const [totalStudents, setTotalStudents] = useState(0);
  const [totalMaterials, setTotalMaterials] = useState(0);
  const [totalQuizzes, setTotalQuizzes] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);

  const [totalReflections, setTotalReflections] = useState(0);
  const [pendingReflections, setPendingReflections] = useState(0);

  useEffect(() => {
    loadTeacherData();
  }, []);

  async function loadTeacherData() {
    setLoading(true);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      router.replace("/login");
      return;
    }

    setTeacherEmail(user.email || "");

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, role, avatar_url")
      .eq("id", user.id)
      .single();

    if (profileError || !profile || profile.role !== "teacher") {
      router.replace("/login");
      return;
    }

    setTeacherProfile(profile);
    setEditedName(profile.full_name || "");

    const [
      students,
      materials,
      quizzes,
      attempts,
      teacherMaterials,
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role", "student"),

      supabase
        .from("materials")
        .select("*", { count: "exact", head: true })
        .eq("teacher_id", user.id),

      supabase
        .from("quizzes")
        .select("*", { count: "exact", head: true })
        .eq("teacher_id", user.id),

      supabase
        .from("quiz_attempts")
        .select("*", { count: "exact", head: true }),

      supabase
        .from("materials")
        .select("id")
        .eq("teacher_id", user.id),
    ]);

    setTotalStudents(students.count || 0);
    setTotalMaterials(materials.count || 0);
    setTotalQuizzes(quizzes.count || 0);
    setTotalAttempts(attempts.count || 0);

    // Mengambil refleksi dari materi yang dimiliki guru.
    const materialIds = (teacherMaterials.data || []).map(
      (material) => material.id
    );

    if (materialIds.length > 0) {
      const { data: reflections, error: reflectionError } = await supabase
        .from("student_reflections")
        .select("id, reviewed_at")
        .in("material_id", materialIds);

      if (!reflectionError && reflections) {
        const reviewedCount = reflections.filter(
          (item) => item.reviewed_at
        ).length;

        setTotalReflections(reflections.length);
        setPendingReflections(reflections.length - reviewedCount);
      }
    } else {
      setTotalReflections(0);
      setPendingReflections(0);
    }

    setLoading(false);
  }

  function openTeacherProfile() {
    if (!teacherProfile) return;

    setEditedName(teacherProfile.full_name || "");
    setSelectedPhoto(null);
    setPhotoPreview(teacherProfile.avatar_url || "");
    setProfileMessage("");
    setEditing(false);
    setProfileOpen(true);
  }

  function chooseAvatar(emoji: string) {
    if (photoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(photoPreview);
    }

    setSelectedPhoto(null);
    setPhotoPreview(`emoji:${emoji}`);
    setProfileMessage("");
  }

  function handlePhotoChange(file?: File) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setProfileMessage("Gunakan foto JPG, PNG, atau WEBP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setProfileMessage("Ukuran foto maksimal 5 MB.");
      return;
    }

    if (photoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(photoPreview);
    }

    setSelectedPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setProfileMessage("");
  }

  async function saveTeacherProfile() {
    if (!teacherProfile) return;

    const name = editedName.trim();

    if (!name) {
      setProfileMessage("Nama tidak boleh kosong.");
      return;
    }

    setSavingProfile(true);
    setProfileMessage("");

    let uploadedFilePath: string | null = null;

    try {
      let avatarUrl: string | null = photoPreview || null;

      if (selectedPhoto) {
        const extension =
          selectedPhoto.name.split(".").pop()?.toLowerCase() || "jpg";

        uploadedFilePath = `${teacherProfile.id}/${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("profile-photos")
          .upload(uploadedFilePath, selectedPhoto, {
            contentType: selectedPhoto.type,
            upsert: false,
          });

        if (uploadError) {
          throw new Error("Upload foto gagal: " + uploadError.message);
        }

        const { data: publicData } = supabase.storage
          .from("profile-photos")
          .getPublicUrl(uploadedFilePath);

        avatarUrl = publicData.publicUrl;
      }

      const { data: updatedProfile, error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: name,
          avatar_url: avatarUrl,
        })
        .eq("id", teacherProfile.id)
        .select("id, full_name, role, avatar_url")
        .maybeSingle();

      if (updateError) {
        throw new Error("Penyimpanan database gagal: " + updateError.message);
      }

      if (!updatedProfile) {
        throw new Error(
          "Profil tidak diperbarui. Periksa kebijakan RLS Supabase."
        );
      }

      setTeacherProfile(updatedProfile);
      setEditedName(updatedProfile.full_name || "");
      setPhotoPreview(updatedProfile.avatar_url || "");
      setSelectedPhoto(null);
      setEditing(false);
      setProfileMessage("Profil berhasil disimpan!");

      if (photoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(photoPreview);
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan profil.";

      setProfileMessage(message);

      if (uploadedFilePath) {
        await supabase.storage
          .from("profile-photos")
          .remove([uploadedFilePath]);
      }
    } finally {
      setSavingProfile(false);
    }
  }

  function cancelEditing() {
    if (photoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(photoPreview);
    }

    setEditedName(teacherProfile?.full_name || "");
    setSelectedPhoto(null);
    setPhotoPreview(teacherProfile?.avatar_url || "");
    setEditing(false);
    setProfileMessage("");
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    localStorage.removeItem("nexora_teacher_preview");
    router.replace("/login");
  }

  const statItems = [
    {
      icon: "👨‍🎓",
      label: "Total Siswa",
      value: totalStudents,
      color: "from-violet-500 to-purple-500",
      bg: "bg-violet-100",
      card: "from-violet-100 via-white to-purple-100",
      border: "border-violet-200",
      href: "/teacher/students",
    },
    {
      icon: "📚",
      label: "Materi Tersimpan",
      value: totalMaterials,
      color: "from-blue-500 to-cyan-400",
      bg: "bg-blue-100",
      card: "from-blue-100 via-white to-cyan-100",
      border: "border-blue-200",
      href: "/teacher/materials",
    },
    {
      icon: "📝",
      label: "Total Kuis",
      value: totalQuizzes,
      color: "from-pink-500 to-rose-400",
      bg: "bg-pink-100",
      card: "from-pink-100 via-white to-rose-100",
      border: "border-pink-200",
      href: "/teacher/quizzes",
    },
    {
      icon: "📈",
      label: "Pengerjaan Kuis",
      value: totalAttempts,
      color: "from-emerald-500 to-teal-400",
      bg: "bg-emerald-100",
      card: "from-emerald-100 via-white to-teal-100",
      border: "border-emerald-200",
      href: "/teacher/analytics",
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
            Menyiapkan ruang kerja guru
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-slate-800">

      {/* SIDEBAR GURU */}
      <TeacherSidebar onLogout={handleLogout} />

      {/* MAIN CONTENT */}
      <section className="min-h-screen min-w-0 p-4 sm:p-6 xl:p-9 md:ml-64">

        {/* HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-purple-600 mb-1">
              <span>✦</span> TEACHER WORKSPACE
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-800">
              Dashboard Guru
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Kelola dan pantau aktivitas pembelajaranmu di NEXORA.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ModeSwitcher />

            <button
              onClick={openTeacherProfile}
              title="Lihat profil guru"
              className="flex items-center gap-3 rounded-2xl bg-white/90 border border-purple-200 p-2 pr-4 shadow-md shadow-purple-100 hover:shadow-lg hover:border-purple-300 transition"
            >
              <div className="w-10 h-10 rounded-xl overflow-hidden ring-2 ring-purple-200">
                <AvatarDisplay
                  value={teacherProfile?.avatar_url || null}
                  className="w-full h-full"
                />
              </div>

              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-700 max-w-[130px] truncate">
                  {teacherProfile?.full_name || "Guru"}
                </p>
                <p className="text-[10px] text-purple-500">
                  Akun Guru
                </p>
              </div>

              <span className="text-purple-400 text-xs">⌄</span>
            </button>
          </div>
        </header>

        {/* WELCOME BANNER */}
        <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 sm:p-10 text-white mb-8 shadow-xl shadow-purple-200/70">
          <div className="absolute -right-12 -top-20 w-72 h-72 rounded-full bg-white/15" />
          <div className="absolute right-24 -bottom-32 w-64 h-64 rounded-full bg-pink-200/20" />
          <div className="absolute right-12 top-10 text-7xl opacity-25 hidden sm:block">
            ✦
          </div>
          <div className="absolute right-44 top-32 text-4xl opacity-20 hidden sm:block">
            ✧
          </div>
          <div className="absolute right-72 -top-5 text-5xl opacity-15 hidden sm:block">
            ✦
          </div>

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/20 border border-white/30 px-4 py-1.5 text-xs font-semibold backdrop-blur-sm">
              ✨ Selamat datang di NEXORA
            </span>

            <p className="text-sm text-purple-100 mt-6">
              Senang melihatmu kembali,
            </p>

            <h2 className="text-3xl sm:text-4xl font-extrabold mt-1 tracking-tight">
              Halo, {teacherProfile?.full_name || "Guru"}!
            </h2>

            <p className="text-sm sm:text-base text-white/90 mt-4 max-w-xl leading-relaxed">
              Siapkan pengalaman belajar fisika yang interaktif dan menyenangkan. Mari ciptakan pembelajaran yang lebih bermakna bersama NEXORA.
            </p>

            <div className="flex flex-wrap gap-3 mt-7">
              <Link
                href="/teacher/materials"
                className="inline-flex items-center gap-2 rounded-xl border border-white/80 bg-white px-5 py-3 text-sm font-extrabold !text-[#32145f] shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-100 hover:!text-[#32145f]"
              >
                📚 Kelola Materi <span>→</span>
              </Link>

              <Link
                href="/teacher/guide"
                className="inline-flex items-center gap-2 rounded-xl border border-white/50 bg-white/15 px-5 py-3 text-sm font-semibold text-white hover:bg-white/25 transition"
              >
                📖 Panduan Guru
              </Link>
            </div>
          </div>
        </section>

        {/* STATISTICS */}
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
                Statistik aktivitas pembelajaran NEXORA
              </p>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-100 border border-emerald-200 rounded-full px-3 py-1.5 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Data Dashboard
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {statItems.map((item) => (
              <Link
                href={item.href}
                key={item.label}
                className={`group relative overflow-hidden bg-gradient-to-br ${item.card} rounded-2xl border ${item.border} p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
              >
                <div className="absolute -right-7 -top-8 w-28 h-28 rounded-full bg-white/50 group-hover:scale-125 transition-transform duration-500" />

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
                </div>

                <div className={`absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r ${item.color}`} />
              </Link>
            ))}
          </div>
        </section>

        {/* MANAGEMENT MENU */}
        <section className="mb-10">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
              Explore NEXORA
            </p>

            <h2 className="text-xl font-extrabold text-slate-800 mt-1">
              Menu Pengelolaan
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              Akses seluruh fitur untuk mengelola pembelajaran.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative overflow-hidden bg-gradient-to-br ${item.card} border ${item.border} rounded-2xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
              >
                <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/50 group-hover:scale-125 transition-transform duration-500" />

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

                  {item.href === "/teacher/reflections" && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-full bg-fuchsia-100 px-3 py-1 text-[10px] font-bold text-fuchsia-700">
                        {totalReflections} refleksi masuk
                      </span>

                      <span className="rounded-full bg-orange-100 px-3 py-1 text-[10px] font-bold text-orange-700">
                        {pendingReflections} perlu ditinjau
                      </span>
                    </div>
                  )}

                  <div className={`flex items-center gap-2 mt-5 text-xs font-extrabold ${item.accent}`}>
                    Buka menu{" "}
                    <span className="group-hover:translate-x-1 transition-transform">
                      →
                    </span>
                  </div>
                </div>

                <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${item.color} opacity-80`} />
              </Link>
            ))}
          </div>
        </section>

        {/* BOTTOM INFORMATION */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="relative overflow-hidden bg-gradient-to-br from-violet-200 via-purple-100 to-blue-100 border border-violet-200 rounded-3xl p-6 shadow-sm">
            <div className="absolute -right-5 -bottom-8 text-8xl opacity-15">
              ⚡
            </div>

            <div className="absolute right-12 -top-10 w-28 h-28 rounded-full bg-white/40" />

            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-2xl mb-4">
                ⚡
              </div>

              <h3 className="font-extrabold text-lg text-purple-950">
                Pembelajaran Fisika
              </h3>

              <p className="text-sm text-purple-900/80 mt-2 leading-relaxed">
                Kelola materi, kuis, dan simulasi untuk mendukung pembelajaran fisika tingkat SMA.
              </p>

              <Link
                href="/teacher/materials"
                className="inline-flex items-center gap-2 mt-5 text-sm font-extrabold text-purple-800 hover:gap-3 transition-all"
              >
                Kelola materi <span>→</span>
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden bg-gradient-to-br from-pink-200 via-rose-100 to-orange-100 border border-pink-200 rounded-3xl p-6 shadow-sm">
            <div className="absolute -right-5 -bottom-8 text-8xl opacity-15">
              💬
            </div>

            <div className="absolute right-12 -top-10 w-28 h-28 rounded-full bg-white/40" />

            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-2xl mb-4">
                💬
              </div>

              <h3 className="font-extrabold text-lg text-rose-950">
                Ruang Diskusi
              </h3>

              <p className="text-sm text-rose-900/80 mt-2 leading-relaxed">
                Pantau dan kelola interaksi diskusi antara guru dan siswa.
              </p>

              <Link
                href="/teacher/discussion"
                className="inline-flex items-center gap-2 mt-5 text-sm font-extrabold text-rose-800 hover:gap-3 transition-all"
              >
                Buka diskusi <span>→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="text-center mt-12 pb-4">
          <div className="w-12 h-1 rounded-full bg-gradient-to-r from-violet-500 via-pink-400 to-cyan-400 mx-auto mb-4" />

          <p className="text-xs text-gray-500">
            © {2026} NEXORA. Learning beyond boundaries.
          </p>
        </footer>
      </section>

      {/* PROFILE MODAL */}
      {profileOpen && teacherProfile && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm overflow-y-auto p-4 flex items-start sm:items-center justify-center"
          onClick={() => setProfileOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md max-h-[90vh] rounded-[28px] shadow-2xl flex flex-col overflow-hidden my-auto"
            onClick={(event) => event.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div className="shrink-0 relative overflow-hidden bg-gradient-to-r from-violet-600 via-purple-500 to-pink-400 p-6 text-white">
              <div className="absolute -right-8 -top-12 w-36 h-36 rounded-full bg-white/15" />

              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/80 font-semibold tracking-wider uppercase">
                    Account Settings
                  </p>

                  <h2 className="text-xl font-extrabold mt-1">
                    Profil Guru
                  </h2>

                  <p className="text-xs text-white/90 mt-1">
                    Informasi akun NEXORA
                  </p>
                </div>

                <button
                  onClick={() => setProfileOpen(false)}
                  className="w-9 h-9 rounded-xl bg-white/20 hover:bg-white/30 transition"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* MODAL CONTENT */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6">
              <div className="flex flex-col items-center mb-6">
                <div className="w-28 h-28 rounded-full border-4 border-purple-100 overflow-hidden shadow-lg shadow-purple-100">
                  <AvatarDisplay
                    value={photoPreview || null}
                    className="w-full h-full"
                  />
                </div>

                {editing && (
                  <>
                    <p className="text-sm font-bold text-gray-700 mt-5 mb-3">
                      Pilih Avatar
                    </p>

                    <div className="grid grid-cols-5 gap-2 w-full">
                      {avatars.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => chooseAvatar(emoji)}
                          className={`aspect-square rounded-xl text-3xl flex items-center justify-center transition ${
                            photoPreview === `emoji:${emoji}`
                              ? "bg-purple-100 ring-2 ring-purple-500"
                              : "bg-gray-50 hover:bg-purple-50"
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>

                    <div className="w-full mt-5">
                      <p className="text-sm font-bold text-gray-700 mb-2">
                        Atau gunakan foto sendiri
                      </p>

                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full rounded-xl border-2 border-dashed border-purple-300 bg-purple-50 py-3 text-sm font-bold text-purple-700 hover:bg-purple-100 transition"
                      >
                        📷 Unggah Foto Profil
                      </button>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          handlePhotoChange(file);
                          event.target.value = "";
                        }}
                      />

                      <p className="text-xs text-gray-400 mt-2 text-center">
                        JPG, PNG, atau WEBP. Maksimal 5 MB.
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* PROFILE FIELDS */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Nama Lengkap
                  </label>

                  {editing ? (
                    <input
                      type="text"
                      value={editedName}
                      onChange={(event) => setEditedName(event.target.value)}
                      className="w-full mt-2 border border-purple-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition"
                      placeholder="Masukkan nama lengkap"
                    />
                  ) : (
                    <p className="mt-2 rounded-xl bg-gray-50 border border-gray-100 px-4 py-3 text-sm font-medium">
                      {teacherProfile.full_name || "-"}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Email
                  </label>

                  <p className="mt-2 rounded-xl bg-gray-50 border border-gray-100 px-4 py-3 text-sm break-all">
                    {teacherEmail || "-"}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    ID Akun
                  </label>

                  <p className="mt-2 rounded-xl bg-gray-50 border border-gray-100 px-4 py-3 text-xs break-all">
                    {teacherProfile.id}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Peran
                  </label>

                  <p className="mt-2 rounded-xl bg-purple-50 border border-purple-100 text-purple-700 px-4 py-3 text-sm font-semibold capitalize">
                    {teacherProfile.role}
                  </p>
                </div>
              </div>

              {profileMessage && (
                <p className="text-sm mt-4 text-center text-purple-700 break-words bg-purple-50 rounded-xl p-3">
                  {profileMessage}
                </p>
              )}
            </div>

            {/* MODAL FOOTER */}
            <div className="shrink-0 border-t border-purple-100 p-5 flex gap-3 bg-gradient-to-r from-violet-50 to-pink-50">
              {editing ? (
                <>
                  <button
                    onClick={cancelEditing}
                    disabled={savingProfile}
                    className="flex-1 rounded-xl border border-gray-200 bg-white py-3 text-sm font-bold text-gray-600 hover:bg-gray-100 transition"
                  >
                    Batal
                  </button>

                  <button
                    onClick={saveTeacherProfile}
                    disabled={savingProfile}
                    className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 py-3 text-sm font-bold text-white shadow-md shadow-purple-200 hover:shadow-lg disabled:opacity-50 transition"
                  >
                    {savingProfile ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setEditing(true);
                    setProfileMessage("");
                  }}
                  className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 py-3 text-sm font-bold text-white shadow-md shadow-purple-200 hover:shadow-lg transition"
                >
                  ✏️ Edit Profil
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
