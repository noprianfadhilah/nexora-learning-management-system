
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const studentGuide = [
  {
    icon: "👤",
    title: "1. Masuk ke NEXORA",
    description:
      "Login menggunakan email dan kata sandi yang sudah didaftarkan. Pastikan memilih akun siswa.",
    detail: [
      "Buka halaman Login.",
      "Masukkan email dan kata sandi.",
      "Pilih masuk sebagai siswa.",
      "Klik tombol Masuk untuk membuka dashboard.",
    ],
    color: "from-violet-500 to-purple-500",
    soft: "bg-violet-100",
    border: "border-violet-200",
    text: "text-violet-700",
  },
  {
    icon: "📚",
    title: "2. Membuka Kelas",
    description:
      "Pilih kelas yang tersedia untuk melihat materi dan aktivitas pembelajaran.",
    detail: [
      "Buka menu Kelas pada dashboard.",
      "Pilih kelas Listrik Dinamis.",
      "Lihat daftar materi yang tersedia.",
      "Pilih materi untuk mulai belajar.",
    ],
    color: "from-pink-500 to-rose-400",
    soft: "bg-pink-100",
    border: "border-pink-200",
    text: "text-pink-700",
  },
  {
    icon: "📝",
    title: "3. Mengerjakan Kuis",
    description:
      "Kerjakan pertanyaan yang tersedia untuk mengetahui pemahamanmu terhadap materi.",
    detail: [
      "Buka aktivitas kuis atau pertanyaan diagnostik.",
      "Baca setiap pertanyaan dengan teliti.",
      "Pilih jawaban yang dianggap benar.",
      "Kumpulkan jawaban setelah selesai.",
      "Perhatikan hasil dan feedback yang ditampilkan.",
    ],
    color: "from-cyan-500 to-blue-400",
    soft: "bg-cyan-100",
    border: "border-cyan-200",
    text: "text-cyan-700",
  },
  {
    icon: "⚡",
    title: "4. Menggunakan Simulasi",
    description:
      "Eksplorasi rangkaian listrik melalui simulasi interaktif.",
    detail: [
      "Buka kelas Listrik Dinamis.",
      "Pilih Simulasi Rangkaian Listrik.",
      "Atur komponen dan parameter simulasi.",
      "Amati perubahan yang terjadi pada rangkaian.",
      "Gunakan hasil pengamatan untuk memahami konsep listrik.",
    ],
    color: "from-indigo-500 to-violet-400",
    soft: "bg-indigo-100",
    border: "border-indigo-200",
    text: "text-indigo-700",
  },
  {
    icon: "📊",
    title: "5. Melihat Hasil Belajar",
    description:
      "Perhatikan hasil kuis dan feedback untuk mengetahui materi yang sudah dipahami.",
    detail: [
      "Buka hasil setelah menyelesaikan aktivitas.",
      "Perhatikan nilai yang diperoleh.",
      "Baca konsep yang sudah dikuasai.",
      "Pelajari kembali bagian yang masih perlu ditingkatkan.",
    ],
    color: "from-emerald-500 to-teal-400",
    soft: "bg-emerald-100",
    border: "border-emerald-200",
    text: "text-emerald-700",
  },
  {
    icon: "🔄",
    title: "6. Mengikuti Remedial",
    description:
      "Siswa yang belum mencapai KKM dapat mengikuti pembelajaran remedial.",
    detail: [
      "Buka halaman remedial melalui hasil evaluasi jika tersedia.",
      "Pelajari kembali materi penguatan.",
      "Kerjakan soal remedial.",
      "Perhatikan feedback dan rekomendasi belajar.",
    ],
    color: "from-orange-500 to-amber-400",
    soft: "bg-orange-100",
    border: "border-orange-200",
    text: "text-orange-700",
  },
  {
    icon: "🎥",
    title: "7. Mengikuti Kelas Live",
    description:
      "Ikuti pembelajaran langsung bersama guru melalui fitur kelas live.",
    detail: [
      "Buka menu kelas live jika tersedia.",
      "Pilih sesi pembelajaran yang dijadwalkan guru.",
      "Klik tombol masuk kelas.",
      "Izinkan akses kamera dan mikrofon jika diperlukan.",
    ],
    color: "from-rose-400 to-orange-400",
    soft: "bg-rose-100",
    border: "border-rose-200",
    text: "text-rose-700",
  },
];

const teacherGuide = [
  {
    icon: "👤",
    title: "1. Masuk sebagai Guru",
    description:
      "Gunakan akun guru untuk mengakses dashboard pengelolaan pembelajaran.",
    detail: [
      "Buka halaman Login.",
      "Masukkan email dan kata sandi akun guru.",
      "Pilih masuk sebagai guru.",
      "Klik tombol Masuk.",
    ],
    color: "from-violet-500 to-purple-500",
    soft: "bg-violet-100",
    border: "border-violet-200",
    text: "text-violet-700",
  },
  {
    icon: "📚",
    title: "2. Mengelola Materi",
    description:
      "Guru dapat menambahkan dan menghapus materi pembelajaran.",
    detail: [
      "Buka menu Materi.",
      "Isi judul dan informasi materi.",
      "Tambahkan isi atau deskripsi pembelajaran.",
      "Simpan materi yang telah dibuat.",
      "Periksa daftar materi yang tersedia.",
    ],
    color: "from-pink-500 to-rose-400",
    soft: "bg-pink-100",
    border: "border-pink-200",
    text: "text-pink-700",
  },
  {
    icon: "📝",
    title: "3. Membuat Kuis",
    description:
      "Susun pertanyaan pilihan ganda beserta pilihan jawaban dan kunci jawaban.",
    detail: [
      "Buka menu Kuis.",
      "Masukkan pertanyaan.",
      "Isi pilihan jawaban A, B, C, dan D.",
      "Tentukan kunci jawaban.",
      "Simpan kuis yang telah dibuat.",
    ],
    color: "from-cyan-500 to-blue-400",
    soft: "bg-cyan-100",
    border: "border-cyan-200",
    text: "text-cyan-700",
  },
  {
    icon: "👥",
    title: "4. Memantau Siswa",
    description:
      "Lihat informasi siswa dan perkembangan pembelajaran mereka.",
    detail: [
      "Buka menu Data Siswa.",
      "Cari siswa berdasarkan nama atau email.",
      "Pilih siswa untuk melihat detail.",
      "Perhatikan informasi perkembangan belajar yang tersedia.",
    ],
    color: "from-emerald-500 to-teal-400",
    soft: "bg-emerald-100",
    border: "border-emerald-200",
    text: "text-emerald-700",
  },
  {
    icon: "📈",
    title: "5. Melihat Analitik",
    description:
      "Gunakan data analitik untuk memperoleh gambaran hasil pembelajaran.",
    detail: [
      "Buka menu Analitik.",
      "Perhatikan ringkasan aktivitas pembelajaran.",
      "Lihat grafik perkembangan dan hasil kuis.",
      "Gunakan informasi tersebut sebagai bahan evaluasi.",
    ],
    color: "from-orange-500 to-amber-400",
    soft: "bg-orange-100",
    border: "border-orange-200",
    text: "text-orange-700",
  },
  {
    icon: "🤖",
    title: "6. Memantau AI Feedback",
    description:
      "Periksa hasil feedback pembelajaran yang ditampilkan pada sistem.",
    detail: [
      "Buka menu AI Feedback.",
      "Cari hasil berdasarkan nama siswa atau kuis.",
      "Pilih hasil untuk melihat laporan lebih lanjut.",
      "Perhatikan nilai, kekuatan, dan bagian yang perlu ditingkatkan.",
      "Gunakan rekomendasi sebagai bahan tindak lanjut pembelajaran.",
    ],
    color: "from-fuchsia-500 to-purple-400",
    soft: "bg-fuchsia-100",
    border: "border-fuchsia-200",
    text: "text-fuchsia-700",
  },
  {
    icon: "🎥",
    title: "7. Mengelola Kelas Live",
    description:
      "Buat jadwal pembelajaran langsung dan siapkan ruang pertemuan.",
    detail: [
      "Buka menu Kelas Live.",
      "Masukkan judul dan deskripsi sesi.",
      "Tentukan tanggal dan waktu.",
      "Buat sesi pembelajaran.",
      "Masuk ke ruang pertemuan melalui tautan yang tersedia.",
    ],
    color: "from-rose-400 to-orange-400",
    soft: "bg-rose-100",
    border: "border-rose-200",
    text: "text-rose-700",
  },
];

export default function GuidePage() {
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [expanded, setExpanded] = useState<number | null>(0);
  const [dashboardLink, setDashboardLink] = useState("/courses");
  const [checkingRole, setCheckingRole] = useState(true);

  useEffect(() => {
    async function detectRole() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.replace("/login");
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (error || !profile) {
        window.location.replace("/login");
        return;
      }

      const isTeacher = profile.role === "teacher";
      const previewMode =
        sessionStorage.getItem("nexora_teacher_preview") === "true";

      if (isTeacher && !previewMode) {
        setRole("teacher");
        setDashboardLink("/teacher");
      } else {
        setRole("student");
        setDashboardLink("/courses");
      }

      setCheckingRole(false);
    }

    detectRole();
  }, []);

  const guides = role === "student" ? studentGuide : teacherGuide;

  const roleColors =
    role === "student"
      ? {
          gradient: "from-violet-500 to-purple-500",
          soft: "bg-violet-100",
          border: "border-violet-200",
          text: "text-violet-700",
        }
      : {
          gradient: "from-pink-500 to-rose-400",
          soft: "bg-pink-100",
          border: "border-pink-200",
          text: "text-pink-700",
        };

  if (checkingRole) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-violet-100 via-pink-50 to-cyan-100">
        <div className="rounded-3xl border border-white bg-white/90 p-10 text-center shadow-xl">
          <div className="mx-auto mb-4 h-14 w-14 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
          <p className="font-bold text-purple-700">
            Memeriksa akun...
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Menyiapkan panduan penggunaan NEXORA
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] px-4 py-6 text-[#30264b] sm:px-6 sm:py-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-purple-500 to-pink-400 text-2xl text-white shadow-lg shadow-purple-200">
              ✦
            </div>
            <div>
              <p className="text-xl font-extrabold text-purple-800">
                nexora<span className="text-pink-400">.</span>
              </p>
              <p className="text-xs font-medium text-slate-500">
                Learning beyond boundaries
              </p>
            </div>
          </div>

          <Link
            href={dashboardLink}
            className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:border-violet-300 hover:bg-violet-50"
          >
            <span>←</span> Kembali ke Dashboard
          </Link>
        </header>

        {/* Hero */}
        <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl shadow-purple-200/70 sm:p-10 lg:p-12">
          <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full bg-white/15" />
          <div className="pointer-events-none absolute -bottom-32 right-24 h-64 w-64 rounded-full bg-pink-200/20" />
          <div className="pointer-events-none absolute right-12 top-8 hidden text-7xl opacity-25 sm:block">
            ✦
          </div>
          <div className="pointer-events-none absolute right-44 top-32 hidden text-4xl opacity-20 sm:block">
            ✧
          </div>

          <div className="relative z-10 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/20 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm">
              📖 NEXORA USER GUIDE
            </span>

            <p className="mt-6 text-sm font-semibold text-purple-100">
              PUSAT BANTUAN DAN INFORMASI
            </p>

            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Panduan Penggunaan NEXORA
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/90 sm:text-base">
              Kenali setiap fitur NEXORA dan ikuti langkah-langkahnya
              agar kegiatan pembelajaran dan pengelolaan kelas menjadi
              lebih mudah.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <div className="rounded-2xl border border-white/25 bg-white/15 px-4 py-3 backdrop-blur-sm">
                <p className="text-2xl font-extrabold text-white">
                  07
                </p>
                <p className="mt-1 text-xs font-medium text-purple-100">
                  Panduan setiap peran
                </p>
              </div>
              <div className="rounded-2xl border border-white/25 bg-white/15 px-4 py-3 backdrop-blur-sm">
                <p className="text-2xl font-extrabold text-white">
                  02
                </p>
                <p className="mt-1 text-xs font-medium text-purple-100">
                  Jenis pengguna
                </p>
              </div>
              <div className="rounded-2xl border border-white/25 bg-white/15 px-4 py-3 backdrop-blur-sm">
                <p className="text-2xl font-extrabold text-white">
                  ✨
                </p>
                <p className="mt-1 text-xs font-medium text-purple-100">
                  Mudah dipahami
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pilihan peran */}
        <section className="mb-9">
          <div className="mb-5">
            <p className="text-xs font-extrabold uppercase tracking-[1.5px] text-purple-600">
              Choose Your Guide
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-slate-800 sm:text-2xl">
              Panduan Sesuai Peranmu
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Pilih panduan yang sesuai dengan akun dan aktivitasmu.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <button
              onClick={() => {
                setRole("student");
                setExpanded(0);
              }}
              className={`group relative overflow-hidden rounded-3xl border p-5 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-6 ${
                role === "student"
                  ? "border-violet-300 bg-gradient-to-br from-violet-100 via-white to-purple-100 shadow-violet-100"
                  : "border-violet-100 bg-white hover:border-violet-200"
              }`}
            >
              <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-violet-100/70" />

              <div className="relative flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-3xl shadow-sm">
                  🎓
                </div>
                {role === "student" && (
                  <span className="rounded-full bg-violet-600 px-3 py-1.5 text-[10px] font-extrabold text-white">
                    DIPILIH
                  </span>
                )}
              </div>

              <div className="relative mt-5">
                <h3 className="text-lg font-extrabold text-slate-800">
                  Panduan Siswa
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Petunjuk belajar, mengerjakan kuis, menggunakan
                  simulasi, dan melihat perkembangan belajar.
                </p>
                <p className="mt-4 text-xs font-extrabold text-violet-700">
                  Lihat panduan siswa →
                </p>
              </div>

              <div className="absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-violet-500 to-purple-500" />
            </button>

            <button
              onClick={() => {
                setRole("teacher");
                setExpanded(0);
              }}
              className={`group relative overflow-hidden rounded-3xl border p-5 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-6 ${
                role === "teacher"
                  ? "border-pink-300 bg-gradient-to-br from-pink-100 via-white to-rose-100 shadow-pink-100"
                  : "border-pink-100 bg-white hover:border-pink-200"
              }`}
            >
              <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-pink-100/70" />

              <div className="relative flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-100 text-3xl shadow-sm">
                  👩‍🏫
                </div>
                {role === "teacher" && (
                  <span className="rounded-full bg-pink-500 px-3 py-1.5 text-[10px] font-extrabold text-white">
                    DIPILIH
                  </span>
                )}
              </div>

              <div className="relative mt-5">
                <h3 className="text-lg font-extrabold text-slate-800">
                  Panduan Guru
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Petunjuk mengelola materi, membuat kuis, memantau
                  siswa, dan mengelola pembelajaran.
                </p>
                <p className="mt-4 text-xs font-extrabold text-pink-700">
                  Lihat panduan guru →
                </p>
              </div>

              <div className="absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-pink-500 to-rose-400" />
            </button>
          </div>
        </section>

        {/* Daftar panduan */}
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[1.5px] text-purple-600">
                Step by Step Guide
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-slate-800 sm:text-2xl">
                {role === "student"
                  ? "Panduan untuk Siswa"
                  : "Panduan untuk Guru"}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Tekan setiap bagian untuk melihat langkah-langkahnya.
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-extrabold ${roleColors.soft} ${roleColors.border} ${roleColors.text}`}
            >
              📖 {guides.length} Panduan
            </span>
          </div>

          <div className="space-y-4">
            {guides.map((guide, index) => (
              <article
                key={`${role}-${index}`}
                className={`relative overflow-hidden rounded-3xl border bg-white shadow-sm transition duration-300 hover:shadow-lg ${guide.border}`}
              >
                <button
                  type="button"
                  aria-expanded={expanded === index}
                  onClick={() =>
                    setExpanded(expanded === index ? null : index)
                  }
                  className="flex w-full items-center gap-4 p-5 text-left transition hover:bg-slate-50/70 sm:p-6"
                >
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl shadow-sm ${guide.soft}`}
                  >
                    {guide.icon}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold text-slate-800 sm:text-base">
                      {guide.title}
                    </h3>
                    <p className="mt-1 text-xs leading-6 text-slate-600 sm:text-sm">
                      {guide.description}
                    </p>
                  </div>

                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xl font-bold ${guide.soft} ${guide.text}`}
                  >
                    {expanded === index ? "−" : "+"}
                  </span>
                </button>

                {expanded === index && (
                  <div className="border-t border-slate-100 bg-gradient-to-br from-slate-50/80 via-white to-violet-50/50 px-5 py-6 sm:px-8">
                    <div className="mb-5 flex items-center gap-2">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-xl ${guide.soft}`}
                      >
                        📋
                      </span>
                      <p className={`text-sm font-extrabold ${guide.text}`}>
                        Langkah-langkah penggunaan
                      </p>
                    </div>

                    <ol className="space-y-4">
                      {guide.detail.map((step, stepIndex) => (
                        <li
                          key={stepIndex}
                          className="flex items-start gap-3"
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${guide.soft} ${guide.text}`}
                          >
                            {stepIndex + 1}
                          </span>
                          <span className="pt-0.5 text-sm leading-6 text-slate-700">
                            {step}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                <div
                  className={`h-1 w-full bg-gradient-to-r ${guide.color}`}
                />
              </article>
            ))}
          </div>
        </section>

        {/* Penutup */}
        <section className="relative mt-10 overflow-hidden rounded-[30px] border border-violet-200 bg-gradient-to-br from-violet-100 via-white to-pink-100 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -bottom-10 -right-5 text-8xl opacity-10">
            💜
          </div>

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
              💜
            </div>

            <div className="flex-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-violet-600">
                Keep Learning
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-slate-800">
                Selamat Belajar dengan NEXORA!
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                Gunakan setiap fitur sesuai kebutuhan pembelajaran.
                Jika mengalami kesulitan, hubungi guru atau pengelola
                NEXORA untuk mendapatkan bantuan.
              </p>

              <Link
                href={dashboardLink}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                Kembali ke Dashboard <span>→</span>
              </Link>
            </div>
          </div>
        </section>

        <footer className="mt-10 pb-5 text-center">
          <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-gradient-to-r from-violet-500 via-pink-400 to-cyan-400" />
          <p className="text-xs font-medium text-slate-500">
            © {new Date().getFullYear()} NEXORA. Learning beyond boundaries.
          </p>
        </footer>
      </div>
    </main>
  );
}
