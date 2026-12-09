
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type StudentSidebarProps = {
  onLogout: () => void;
};

const menuItems = [
  {
    title: "Dashboard",
    icon: "🏠",
    href: "/courses",
    color: "from-violet-500 to-purple-500",
    active: "bg-violet-100 text-violet-700",
  },
  {
    title: "Materi Pembelajaran",
    icon: "📚",
    href: "/student/materials",
    color: "from-blue-400 to-cyan-400",
    active: "bg-blue-100 text-blue-700",
  },
  {
    title: "Tugas",
    icon: "📋",
    href: "/student/assignments",
    color: "from-orange-400 to-amber-400",
    active: "bg-orange-100 text-orange-700",
  },
  {
    title: "Refleksi Pembelajaran",
    icon: "💭",
    href: "/student/reflections",
    color: "from-fuchsia-400 to-pink-500",
    active: "bg-fuchsia-100 text-pink-700",
  },
  {
    title: "Kuis Pembelajaran",
    icon: "📝",
    href: "/student/quizzes",
    color: "from-pink-400 to-rose-400",
    active: "bg-pink-100 text-pink-700",
  },
  {
    title: "Profil dan Aktivitas Belajar",
    icon: "👨‍🎓",
    href: "/student/profile",
    color: "from-orange-400 to-amber-400",
    active: "bg-orange-100 text-orange-700",
  },
  {
    title: "Hasil Belajar",
    icon: "📊",
    href: "/student/results",
    color: "from-emerald-400 to-green-400",
    active: "bg-emerald-100 text-emerald-700",
  },
  {
    title: "AI Learning Feedback",
    icon: "🤖",
    href: "/student/ai-feedback",
    color: "from-indigo-400 to-violet-500",
    active: "bg-indigo-100 text-indigo-700",
  },
  {
    title: "Ruang Diskusi",
    icon: "💬",
    href: "/student/discussion",
    color: "from-cyan-400 to-sky-500",
    active: "bg-cyan-100 text-cyan-700",
  },
  {
    title: "Live Learning",
    icon: "🎥",
    href: "/student/live",
    color: "from-rose-400 to-pink-500",
    active: "bg-rose-100 text-rose-700",
  },
  {
    title: "Simulasi Fisika",
    icon: "⚡",
    href: "/simulation",
    color: "from-amber-400 to-orange-500",
    active: "bg-amber-100 text-amber-700",
  },
  {
    title: "Kalkulator Fisika",
    icon: "🧮",
    href: "/student/calculator",
    color: "from-teal-400 to-emerald-500",
    active: "bg-teal-100 text-teal-700",
  },
  {
    title: "Panduan Penggunaan",
    icon: "❔",
    href: "/guide",
    color: "from-sky-400 to-blue-500",
    active: "bg-sky-100 text-sky-700",
  },
  {
    title: "Kritik dan Saran",
    icon: "💌",
    href: "/student/feedback",
    color: "from-fuchsia-400 to-pink-500",
    active: "bg-fuchsia-100 text-fuchsia-700",
  },
  {
    title: "Tentang Pembuat",
    icon: "👩‍💻",
    href: "/about-developer",
    color: "from-violet-400 to-purple-500",
    active: "bg-violet-100 text-violet-700",
  },
  {
    title: "Pengaturan",
    icon: "⚙️",
    href: "/student/settings",
    color: "from-slate-400 to-gray-500",
    active: "bg-slate-100 text-slate-700",
  },
];

export default function StudentSidebar({
  onLogout,
}: StudentSidebarProps) {
  const pathname = usePathname();
  const [isTeacher, setIsTeacher] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    async function checkRole() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (!error && data?.role === "teacher") {
        setIsTeacher(true);
      }
    }

    checkRole();
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function returnToTeacher() {
    sessionStorage.removeItem("nexora_teacher_preview");
    window.location.href = "/teacher";
  }

  return (
    <>
      {/* Tombol menu khusus HP */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Buka menu navigasi"
        aria-expanded={isOpen}
        className="fixed left-4 top-4 z-[60] flex h-11 w-11 items-center justify-center rounded-xl border border-violet-100 bg-white/95 text-xl text-violet-700 shadow-lg backdrop-blur-md transition hover:bg-violet-50 md:hidden"
      >
        ☰
      </button>

      {/* Background gelap ketika menu HP terbuka */}
      {isOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[65] bg-slate-900/40 backdrop-blur-[2px] md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-[70] flex h-[100dvh] w-[min(82vw,280px)] flex-col overflow-hidden border-r border-violet-100 bg-gradient-to-b from-[#f5efff] via-[#fff7fb] to-[#edf7ff] p-4 shadow-[5px_0_25px_rgba(139,92,246,0.12)] transition-transform duration-300 ease-in-out md:z-40 md:w-64 md:translate-x-0 md:p-5 md:shadow-[5px_0_25px_rgba(139,92,246,0.08)] ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Dekorasi background */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-purple-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-cyan-200/40 blur-3xl" />

        {/* Header sidebar */}
        <div className="relative flex shrink-0 items-center gap-2">
          <Link
            href="/courses"
            className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-white/80 bg-white/75 px-3 py-3 shadow-sm backdrop-blur-sm transition hover:shadow-md md:px-4 md:py-4"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-purple-500 to-pink-400 text-2xl font-black text-white shadow-md">
              n
            </div>

            <div className="min-w-0">
              <span className="bg-gradient-to-r from-violet-700 via-purple-600 to-pink-500 bg-clip-text text-2xl font-black tracking-tight text-transparent">
                nexora.
              </span>
              <p className="text-[8px] font-bold uppercase tracking-[1.5px] text-violet-400">
                Learning Management
              </p>
            </div>
          </Link>

          {/* Tombol tutup khusus HP */}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Tutup menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet-100 bg-white text-lg font-bold text-violet-600 shadow-sm md:hidden"
          >
            ✕
          </button>
        </div>

        {/* Judul menu */}
        <div className="relative mb-4 mt-7 flex shrink-0 items-center justify-between px-2 md:mt-8">
          <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-violet-500 md:text-[11px]">
            Menu Pembelajaran
          </p>
          <span className="h-2 w-2 rounded-full bg-gradient-to-r from-pink-400 to-violet-500" />
        </div>

        {/* Navigasi */}
        <nav className="relative min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain pr-1 [scrollbar-color:#d8c6f5_transparent] [scrollbar-width:thin]">
          {menuItems.map((item) => {
            const isActive =
              item.title === "Dashboard"
                ? pathname === "/courses"
                : pathname === item.href ||
                  pathname.startsWith(item.href + "/");

            return (
              <Link
                key={item.title}
                href={item.href}
                onClick={() => setIsOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border px-3 py-3 text-[12px] font-bold transition-all duration-200 md:text-[13px] ${
                  isActive
                    ? `${item.active} border-white shadow-[0_4px_12px_rgba(139,92,246,0.10)]`
                    : "border-transparent bg-white/45 text-slate-600 hover:border-white hover:bg-white/90 hover:text-violet-700 hover:shadow-sm"
                }`}
              >
                {isActive && (
                  <span
                    className={`absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-gradient-to-b ${item.color}`}
                  />
                )}

                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base transition-all duration-200 ${
                    isActive
                      ? `bg-gradient-to-br ${item.color} text-white shadow-sm`
                      : "bg-white shadow-sm group-hover:scale-105"
                  }`}
                >
                  {item.icon}
                </span>

                <span className="min-w-0 flex-1 leading-snug">
                  {item.title}
                </span>

                {isActive && (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-current opacity-70" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Kembali ke guru */}
        {isTeacher && (
          <button
            type="button"
            onClick={returnToTeacher}
            className="relative mb-3 mt-4 flex shrink-0 items-center gap-3 rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-100 to-pink-100 p-3.5 text-left text-xs font-extrabold text-violet-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-lg shadow-sm">
              👩‍🏫
            </span>
            <span>Kembali ke Tampilan Guru</span>
          </button>
        )}

        {/* Tombol keluar */}
        <button
          type="button"
          onClick={onLogout}
          className="relative mt-2 flex shrink-0 items-center gap-3 rounded-2xl border border-rose-100 bg-white/70 p-3.5 text-left text-sm font-bold text-rose-500 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-100 to-pink-100 text-lg">
            ↪
          </span>
          Keluar
        </button>

        <p className="relative mt-3 shrink-0 text-center text-[9px] font-semibold tracking-wider text-violet-300">
          NEXORA LEARNING SPACE ✦
        </p>
      </aside>
    </>
  );
}
