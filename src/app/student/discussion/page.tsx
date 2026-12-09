
"use client";

import { useRouter } from "next/navigation";
import StudentSidebar from "@/components/StudentSidebar";
import DiscussionRoom from "@/components/DiscussionRoom";
import { supabase } from "@/lib/supabase";

export default function StudentDiscussionPage() {
  const router = useRouter();

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Gagal keluar: " + error.message);
      return;
    }

    if (typeof window !== "undefined") {
      sessionStorage.removeItem("nexora_teacher_preview");
    }

    router.push("/login");
  }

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
                Ruang Diskusi
              </h1>

              <p className="mt-2 text-sm font-medium text-[#716581]">
                Bertukar ide, bertanya, dan belajar bersama komunitas kelas.
              </p>
            </div>

            <button
              onClick={() => router.push("/courses")}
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
            </button>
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
                  💬 COLLABORATIVE LEARNING
                </span>

                <h2 className="mt-5 text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl">
                  Ide Hebat Berawal
                  <br className="hidden sm:block" />
                  dari Diskusi!
                </h2>

                <p className="mt-4 max-w-xl text-sm font-medium leading-7 text-white">
                  Diskusikan materi pembelajaran, ajukan pertanyaan,
                  dan saling berbagi pemahaman bersama guru serta
                  teman-teman kelas.
                </p>
              </div>

              <div className="flex h-36 w-36 shrink-0 items-center justify-center self-center rounded-full border border-white/30 bg-white/20 text-7xl shadow-inner md:mr-8 md:h-44 md:w-44 md:text-8xl">
                💬
              </div>
            </div>
          </section>

          {/* DISKUSI DAN PANDUAN */}
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_290px]">

            {/* AREA DISKUSI */}
            <section className="min-w-0 overflow-hidden rounded-[28px] border border-violet-100 bg-white p-3 shadow-sm sm:p-5">
              <div className="mb-5 flex flex-wrap items-center gap-3 px-2 pt-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-2xl">
                  👥
                </div>

                <div>
                  <p className="text-xs font-extrabold tracking-wider text-violet-700">
                    CLASS COMMUNITY
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-[#30264b]">
                    Diskusi Kelas
                  </h2>
                  <p className="mt-1 text-xs font-medium text-slate-600">
                    Tempat berbagi pertanyaan dan pengetahuan.
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-[24px] border border-violet-100 bg-gradient-to-br from-violet-50/70 via-white to-pink-50/70 p-2 sm:p-3">
                <DiscussionRoom
                  courseId="1"
                  role="student"
                />
              </div>
            </section>

            {/* NAVIGASI KANAN */}
            <aside className="space-y-5">

              {/* NAVIGASI */}
              <div className="relative overflow-hidden rounded-[28px] border border-violet-100 bg-gradient-to-br from-violet-100 via-white to-purple-100 p-6 shadow-sm">
                <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-violet-200/40" />

                <div className="relative z-10">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-200 text-2xl">
                    🧭
                  </div>

                  <p className="mt-5 text-xs font-extrabold tracking-wider text-violet-800">
                    NAVIGATION
                  </p>

                  <h2 className="mt-2 text-lg font-extrabold text-[#30264b]">
                    Ruang Diskusi
                  </h2>

                  <p className="mt-2 text-sm font-medium leading-6 text-slate-700">
                    Bertukar pikiran dan berdiskusi bersama guru
                    serta teman sekelas.
                  </p>

                  <button
                    onClick={() => router.push("/courses")}
                    style={{
                      backgroundColor: "#6541c5",
                      color: "#ffffff",
                      opacity: 1,
                      visibility: "visible",
                    }}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold shadow-sm transition hover:-translate-y-1 hover:bg-violet-800"
                  >
                    <span style={{ color: "#ffffff" }}>🏠 Kembali ke Dashboard</span>
                    <span style={{ color: "#ffffff" }}>→</span>
                  </button>
                </div>
              </div>

              {/* PANDUAN */}
              <div className="relative overflow-hidden rounded-[28px] border border-pink-100 bg-gradient-to-br from-pink-100 via-white to-rose-100 p-6 shadow-sm">
                <div className="pointer-events-none absolute -bottom-10 -right-8 h-36 w-36 rounded-full bg-pink-200/40" />

                <div className="relative z-10">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-200 text-2xl">
                    📖
                  </div>

                  <p className="mt-5 text-xs font-extrabold tracking-wider text-pink-800">
                    DISCUSSION GUIDE
                  </p>

                  <h2 className="mt-2 text-lg font-extrabold text-[#30264b]">
                    Panduan Diskusi
                  </h2>

                  <p className="mt-2 text-sm font-medium leading-6 text-slate-700">
                    Yuk, ciptakan diskusi yang nyaman dan bermanfaat!
                  </p>

                  <div className="mt-5 space-y-3">
                    {[
                      {
                        icon: "💬",
                        title: "Sampaikan pertanyaan",
                        desc: "Tuliskan pertanyaan dengan jelas.",
                      },
                      {
                        icon: "🤝",
                        title: "Saling menghargai",
                        desc: "Hargai pendapat guru dan teman.",
                      },
                      {
                        icon: "📚",
                        title: "Tetap sesuai topik",
                        desc: "Gunakan bahasa yang sopan.",
                      },
                      {
                        icon: "↵",
                        title: "Kirim pesan",
                        desc: "Tekan Enter untuk mengirim pesan.",
                      },
                    ].map((guide) => (
                      <div
                        key={guide.title}
                        className="flex gap-3 rounded-2xl border border-white bg-white/80 p-3"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-100 text-xl">
                          {guide.icon}
                        </div>

                        <div>
                          <p className="text-sm font-extrabold text-[#30264b]">
                            {guide.title}
                          </p>
                          <p className="mt-1 text-xs font-medium leading-5 text-slate-600">
                            {guide.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* MOTIVASI */}
              <div className="relative overflow-hidden rounded-[28px] border border-blue-100 bg-gradient-to-br from-blue-100 via-white to-cyan-100 p-6 shadow-sm">
                <div className="relative z-10">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-200 text-2xl">
                    💡
                  </div>

                  <h2 className="mt-4 text-lg font-extrabold text-[#30264b]">
                    Berani Bertanya!
                  </h2>

                  <p className="mt-2 text-sm font-medium leading-6 text-slate-700">
                    Setiap pertanyaan adalah langkah untuk
                    menemukan pemahaman baru.
                  </p>
                </div>
              </div>
            </aside>
          </div>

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
