
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import StudentSidebar from "@/components/StudentSidebar";

type LiveSession = {
  id: number;
  teacher_id: string;
  title: string;
  description: string | null;
  meeting_room: string;
  scheduled_at: string;
  duration_minutes: number;
  status: "scheduled" | "live" | "finished" | "cancelled";
};

export default function StudentLivePage() {
  const router = useRouter();

  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [studentName, setStudentName] = useState("Siswa");

  useEffect(() => {
    loadLiveSessions();
  }, []);

  async function loadLiveSessions() {
    setLoading(true);
    setError("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      router.replace("/login");
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("full_name, role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || profile?.role !== "student") {
      setError("Halaman ini hanya dapat diakses oleh akun siswa.");
      setLoading(false);
      return;
    }

    setStudentName(profile.full_name || "Siswa");

    const { data, error: sessionError } = await supabase
      .from("live_sessions")
      .select(
        "id, teacher_id, title, description, meeting_room, scheduled_at, duration_minutes, status"
      )
      .in("status", ["scheduled", "live"])
      .order("scheduled_at", { ascending: true });

    if (sessionError) {
      setError("Gagal mengambil jadwal: " + sessionError.message);
      setLoading(false);
      return;
    }

    setSessions((data || []) as LiveSession[]);
    setLoading(false);
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function formatTime(value: string) {
    return new Date(value).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const liveCount = sessions.filter(
    (session) => session.status === "live"
  ).length;

  const scheduledCount = sessions.filter(
    (session) => session.status === "scheduled"
  ).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-[#30264b]">
      <StudentSidebar
        onLogout={async () => {
          const { error } = await supabase.auth.signOut();

          if (error) {
            alert("Gagal keluar: " + error.message);
            return;
          }

          if (typeof window !== "undefined") {
            sessionStorage.removeItem("nexora_teacher_preview");
          }

          router.replace("/login");
        }}
      />

      <main className="min-h-screen px-4 py-6 sm:px-6 lg:ml-64 lg:p-9">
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

              <p className="text-sm font-semibold text-[#8060c8]">
                Halo, {studentName}! 👋
              </p>

              <h1 className="mt-1 text-2xl font-extrabold text-[#30264b] sm:text-3xl">
                Live Learning
              </h1>

              <p className="mt-2 text-sm font-medium text-[#716581]">
                Belajar secara langsung dan interaktif bersama guru.
              </p>
            </div>

            <Link
              href="/courses"
              style={{
                color: "#56349e",
                backgroundColor: "#ffffff",
                opacity: 1,
              }}
              className="inline-flex items-center gap-2 rounded-2xl border border-violet-200 px-5 py-3 text-sm font-bold shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <span>←</span>
              <span style={{ color: "#56349e" }}>Dashboard</span>
            </Link>
          </header>

          {/* HERO BANNER */}
          <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-r from-[#6541c5] via-[#9460dc] to-[#e987b5] p-7 shadow-lg sm:p-9 lg:p-10">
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
                  style={{
                    color: "#ffffff",
                    backgroundColor: "rgba(255,255,255,0.22)",
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-xs font-bold"
                >
                  🎥 NEXORA LIVE CLASS
                </span>

                <h2 className="mt-5 text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl">
                  Belajar Lebih Dekat,
                  <br className="hidden sm:block" />
                  Terhubung Secara Langsung!
                </h2>

                <p className="mt-4 max-w-xl text-sm font-medium leading-7 text-white">
                  Ikuti kegiatan pembelajaran secara langsung bersama
                  guru melalui ruang pertemuan yang tersedia di NEXORA.
                  Jangan lewatkan jadwal kelasmu!
                </p>
              </div>

              <div className="flex h-36 w-36 shrink-0 items-center justify-center self-center rounded-full border border-white/30 bg-white/20 text-7xl shadow-inner md:mr-8 md:h-44 md:w-44 md:text-8xl">
                🎥
              </div>
            </div>
          </section>

          {/* STATISTIK */}
          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="relative overflow-hidden rounded-[26px] border border-green-100 bg-gradient-to-br from-green-100 via-white to-emerald-50 p-5 shadow-sm">
              <div className="pointer-events-none absolute -right-5 -top-5 h-24 w-24 rounded-full bg-green-200/40" />

              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-green-800">
                    Sedang Berlangsung
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-[#30264b]">
                    {loading ? "—" : liveCount}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-600">
                    Kelas yang dapat diikuti sekarang
                  </p>
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-200 text-3xl">
                  🔴
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[26px] border border-violet-100 bg-gradient-to-br from-violet-100 via-white to-purple-50 p-5 shadow-sm">
              <div className="pointer-events-none absolute -right-5 -top-5 h-24 w-24 rounded-full bg-violet-200/40" />

              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-violet-800">
                    Kelas Terjadwal
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-[#30264b]">
                    {loading ? "—" : scheduledCount}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-600">
                    Menunggu guru memulai kelas
                  </p>
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-200 text-3xl">
                  📅
                </div>
              </div>
            </div>
          </section>

          {/* JADWAL LIVE LEARNING */}
          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold tracking-wider text-violet-700">
                  YOUR CLASS SCHEDULE
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-[#30264b] sm:text-2xl">
                  Jadwal Live Learning
                </h2>

                <p className="mt-1 text-sm font-medium text-[#716581]">
                  Jadwal pembelajaran yang dibuat guru akan muncul di sini.
                </p>
              </div>

              <button
                onClick={loadLiveSessions}
                disabled={loading}
                style={{
                  color: "#56349e",
                  backgroundColor: "#ffffff",
                  opacity: loading ? 0.6 : 1,
                }}
                className="inline-flex items-center gap-2 rounded-2xl border border-violet-200 px-4 py-3 text-sm font-bold shadow-sm transition hover:-translate-y-1 hover:shadow-md disabled:cursor-not-allowed"
              >
                <span>↻</span>
                <span style={{ color: "#56349e" }}>
                  {loading ? "Memuat..." : "Muat Ulang"}
                </span>
              </button>
            </div>

            {/* LOADING */}
            {loading ? (
              <div className="rounded-[28px] border border-violet-100 bg-white p-12 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-3xl">
                  🎥
                </div>

                <p className="mt-5 text-base font-extrabold text-[#30264b]">
                  Memuat Jadwal Live Learning
                </p>

                <p className="mt-2 text-sm font-medium text-slate-600">
                  Mohon tunggu sebentar...
                </p>
              </div>

            ) : error ? (
              /* ERROR */
              <div className="rounded-[28px] border border-red-200 bg-gradient-to-br from-red-50 to-white p-7 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-2xl">
                    ⚠️
                  </div>

                  <div>
                    <h3 className="font-extrabold text-red-800">
                      Terjadi Kesalahan
                    </h3>

                    <p className="mt-2 text-sm font-medium leading-6 text-red-700">
                      {error}
                    </p>

                    <button
                      onClick={loadLiveSessions}
                      style={{
                        color: "#ffffff",
                        backgroundColor: "#dc2626",
                      }}
                      className="mt-4 rounded-xl px-5 py-2.5 text-sm font-bold transition hover:bg-red-800"
                    >
                      Coba Lagi
                    </button>
                  </div>
                </div>
              </div>

            ) : sessions.length === 0 ? (
              /* EMPTY STATE */
              <div className="rounded-[28px] border border-dashed border-violet-200 bg-white px-6 py-16 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-gradient-to-br from-violet-100 to-pink-100 text-5xl">
                  🎥
                </div>

                <p className="mt-5 text-xs font-extrabold tracking-wider text-violet-700">
                  NO LIVE SESSION YET
                </p>

                <h3 className="mt-2 text-xl font-extrabold text-[#30264b]">
                  Belum Ada Jadwal Live Learning
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm font-medium leading-7 text-slate-600">
                  Belum ada jadwal pembelajaran langsung yang dibuat guru.
                  Silakan periksa kembali nanti untuk melihat jadwal kelas
                  terbaru.
                </p>

                <button
                  onClick={loadLiveSessions}
                  style={{
                    color: "#ffffff",
                    backgroundColor: "#8060c8",
                  }}
                  className="mt-6 rounded-2xl px-6 py-3 text-sm font-bold shadow-sm transition hover:-translate-y-1 hover:bg-violet-800"
                >
                  ↻ Periksa Jadwal
                </button>
              </div>

            ) : (
              /* SESSION CARDS */
              <div className="grid gap-5 md:grid-cols-2">
                {sessions.map((session, index) => (
                  <article
                    key={session.id}
                    className="group relative overflow-hidden rounded-[28px] border border-violet-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div
                      className={`pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full ${
                        index % 2 === 0
                          ? "bg-violet-100/70"
                          : "bg-pink-100/70"
                      }`}
                    />

                    <div className="relative z-10">
                      {/* CARD HEADER */}
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${
                            index % 2 === 0
                              ? "bg-violet-100"
                              : "bg-pink-100"
                          }`}
                        >
                          🎥
                        </div>

                        {session.status === "live" ? (
                          <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-100 px-3 py-2 text-xs font-extrabold text-green-800">
                            <span className="h-2 w-2 animate-pulse rounded-full bg-green-600" />
                            Sedang Berlangsung
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-100 px-3 py-2 text-xs font-extrabold text-violet-800">
                            <span>📌</span>
                            Terjadwal
                          </span>
                        )}
                      </div>

                      {/* TITLE */}
                      <h3 className="mt-5 text-xl font-extrabold leading-snug text-[#30264b]">
                        {session.title}
                      </h3>

                      <p className="mt-2 min-h-10 text-sm font-medium leading-6 text-slate-600">
                        {session.description ||
                          "Tidak ada deskripsi kegiatan."}
                      </p>

                      {/* SCHEDULE INFO */}
                      <div className="mt-5 space-y-3 rounded-[22px] border border-violet-100 bg-gradient-to-br from-[#faf8ff] to-[#fff8fc] p-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100">
                            📅
                          </div>

                          <div>
                            <p className="text-[11px] font-bold text-slate-500">
                              TANGGAL
                            </p>
                            <p className="text-sm font-bold text-[#493960]">
                              {formatDate(session.scheduled_at)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-100">
                            🕒
                          </div>

                          <div>
                            <p className="text-[11px] font-bold text-slate-500">
                              WAKTU
                            </p>
                            <p className="text-sm font-bold text-[#493960]">
                              Pukul {formatTime(session.scheduled_at)} WIB
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100">
                            ⏱️
                          </div>

                          <div>
                            <p className="text-[11px] font-bold text-slate-500">
                              DURASI
                            </p>
                            <p className="text-sm font-bold text-[#493960]">
                              {session.duration_minutes} menit
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* ACTION */}
                      {session.status === "live" ? (
                        <Link
                          href={`/live/${encodeURIComponent(session.meeting_room)}`}
                          style={{
                            color: "#ffffff",
                            backgroundColor: "#16a34a",
                          }}
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-extrabold shadow-sm transition hover:-translate-y-1 hover:bg-green-700 hover:shadow-md"
                        >
                          <span style={{ color: "#ffffff" }}>
                            🎥 Gabung Live Learning
                          </span>
                          <span style={{ color: "#ffffff" }}>→</span>
                        </Link>
                      ) : (
                        <div
                          style={{
                            color: "#65577c",
                            backgroundColor: "#f1edfa",
                          }}
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-violet-100 px-4 py-3.5 text-center text-xs font-bold leading-5 sm:text-sm"
                        >
                          <span>⏳</span>
                          <span>
                            Menunggu Guru Memulai Pembelajaran
                          </span>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* TIPS */}
          <section className="mt-8 rounded-[28px] border border-blue-100 bg-gradient-to-r from-blue-100 via-white to-cyan-100 p-6 shadow-sm sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-200 text-3xl">
                💡
              </div>

              <div>
                <h3 className="text-lg font-extrabold text-[#30264b]">
                  Siapkan Dirimu Sebelum Live Class!
                </h3>

                <p className="mt-2 text-sm font-medium leading-6 text-slate-700">
                  Pastikan koneksi internet stabil, siapkan materi
                  pembelajaran, dan bergabung sesuai jadwal yang telah
                  ditentukan guru.
                </p>
              </div>
            </div>
          </section>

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
              Learn Together, Grow Together ✨
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}
