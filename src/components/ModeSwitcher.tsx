
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

export default function ModeSwitcher() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  // Menentukan mode berdasarkan halaman yang sedang dibuka.
  const isTeacherPage = pathname.startsWith("/teacher");

  function switchMode() {
    if (loading) return;

    setLoading(true);

    if (isTeacherPage) {
      // Dari dashboard guru menuju tampilan siswa.
      sessionStorage.setItem("nexora_teacher_preview", "true");
      window.location.assign("/courses");
    } else {
      // Dari tampilan siswa kembali ke dashboard guru.
      sessionStorage.removeItem("nexora_teacher_preview");
      window.location.assign("/teacher");
    }
  }

  return (
    <button
      type="button"
      onClick={switchMode}
      disabled={loading}
      className="rounded-xl border border-[#E7DFFF] bg-white px-4 py-2.5 text-sm font-semibold text-[#7955C8] shadow-sm transition hover:bg-[#F5F0FF] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading
        ? "Mengalihkan..."
        : isTeacherPage
          ? "👩‍🎓 Lihat Tampilan Siswa"
          : "👩‍🏫 Kembali ke Tampilan Guru"}
    </button>
  );
}
