
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const studentGuide = [
  {
    icon: "👤",
    title: "1. Masuk ke NEXORA",
    description: "Login menggunakan akun siswa yang sudah didaftarkan.",
    detail: [
      "Buka halaman Login NEXORA.",
      "Masukkan email dan kata sandi akun.",
      "Pilih masuk sebagai siswa jika terdapat pilihan peran.",
      "Klik tombol Masuk untuk membuka dashboard siswa.",
    ],
    color: "from-violet-500 to-purple-500",
    soft: "bg-violet-100",
    border: "border-violet-200",
    text: "text-violet-700",
  },
  {
    icon: "🏠",
    title: "2. Mengenal Dashboard Siswa",
    description: "Kenali halaman utama dan navigasi ruang belajar.",
    detail: [
      "Setelah berhasil login, kamu akan masuk ke dashboard siswa.",
      "Perhatikan informasi dan ringkasan aktivitas belajar yang ditampilkan.",
      "Gunakan sidebar untuk membuka berbagai fitur pembelajaran.",
      "Pilih menu sesuai aktivitas yang ingin kamu lakukan.",
    ],
    color: "from-purple-500 to-indigo-500",
    soft: "bg-purple-100",
    border: "border-purple-200",
    text: "text-purple-700",
  },
  {
    icon: "📚",
    title: "3. Membuka Materi Pembelajaran",
    description: "Pelajari materi fisika dan sumber belajar yang disediakan guru.",
    detail: [
      "Buka menu Materi.",
      "Pilih materi pembelajaran yang tersedia.",
      "Buka bab dan subbab untuk mempelajari isi materi.",
      "Baca penjelasan dan perhatikan sumber belajar yang disediakan.",
      "Gunakan dokumen, gambar, video, atau tautan pendukung jika tersedia.",
      "Pelajari materi secara berurutan agar lebih mudah memahami konsep.",
    ],
    color: "from-pink-500 to-rose-400",
    soft: "bg-pink-100",
    border: "border-pink-200",
    text: "text-pink-700",
  },
  {
    icon: "📝",
    title: "4. Mengerjakan Tugas",
    description: "Lihat instruksi dan kerjakan tugas yang diberikan guru.",
    detail: [
      "Buka menu Tugas.",
      "Periksa daftar tugas yang diberikan oleh guru.",
      "Pilih tugas yang ingin dikerjakan.",
      "Baca instruksi dan ketentuan pengerjaan dengan teliti.",
      "Kerjakan tugas sesuai arahan yang diberikan.",
      "Kirim atau kumpulkan tugas melalui fitur yang tersedia.",
      "Periksa kembali status pengumpulan tugas.",
    ],
    color: "from-orange-500 to-amber-400",
    soft: "bg-orange-100",
    border: "border-orange-200",
    text: "text-orange-700",
  },
  {
    icon: "💭",
    title: "5. Mengisi Refleksi Pembelajaran",
    description: "Ceritakan pengalaman dan pemahamanmu setelah belajar.",
    detail: [
      "Buka menu Refleksi Pembelajaran.",
      "Pilih materi yang ingin direfleksikan jika tersedia.",
      "Tuliskan hal-hal yang sudah kamu pelajari.",
      "Ceritakan hal baru yang kamu temukan selama pembelajaran.",
      "Sampaikan kesulitan yang dialami dan cara mengatasinya.",
      "Lengkapi refleksi sesuai pengalaman belajarmu.",
      "Kirim refleksi agar dapat dibaca dan ditanggapi oleh guru.",
    ],
    color: "from-emerald-500 to-teal-400",
    soft: "bg-emerald-100",
    border: "border-emerald-200",
    text: "text-emerald-700",
  },
  {
    icon: "📝",
    title: "6. Mengerjakan Kuis",
    description: "Uji pemahamanmu melalui latihan dan evaluasi pembelajaran.",
    detail: [
      "Buka menu Kuis.",
      "Pilih kuis yang tersedia.",
      "Baca petunjuk pengerjaan sebelum memulai.",
      "Perhatikan setiap pertanyaan dan pilih jawaban yang dianggap benar.",
      "Selesaikan kuis sesuai waktu yang tersedia.",
      "Periksa kembali jawaban sebelum mengumpulkan.",
      "Kirim jawaban untuk melihat hasil pengerjaan.",
    ],
    color: "from-cyan-500 to-blue-400",
    soft: "bg-cyan-100",
    border: "border-cyan-200",
    text: "text-cyan-700",
  },
  {
    icon: "📊",
    title: "7. Melihat Hasil Belajar",
    description: "Pantau pencapaian dan perkembangan hasil evaluasimu.",
    detail: [
      "Buka menu Hasil.",
      "Periksa hasil kuis yang telah dikerjakan.",
      "Perhatikan nilai yang diperoleh.",
      "Baca informasi hasil evaluasi yang tersedia.",
      "Pelajari kembali materi yang masih belum dipahami.",
      "Gunakan hasil tersebut sebagai bahan untuk meningkatkan pemahaman.",
    ],
    color: "from-emerald-500 to-teal-400",
    soft: "bg-emerald-100",
    border: "border-emerald-200",
    text: "text-emerald-700",
  },
  {
    icon: "🤖",
    title: "8. Menggunakan AI Feedback",
    description: "Dapatkan umpan balik untuk membantu memahami hasil belajar.",
    detail: [
      "Buka menu AI Feedback.",
      "Pilih atau periksa hasil evaluasi yang tersedia.",
      "Baca umpan balik yang diberikan oleh sistem.",
      "Perhatikan bagian materi yang sudah dipahami dan yang masih perlu ditingkatkan.",
      "Pelajari rekomendasi belajar yang ditampilkan.",
      "Gunakan umpan balik sebagai panduan untuk belajar lebih lanjut.",
    ],
    color: "from-fuchsia-500 to-purple-400",
    soft: "bg-fuchsia-100",
    border: "border-fuchsia-200",
    text: "text-fuchsia-700",
  },
  {
    icon: "💬",
    title: "9. Mengikuti Ruang Diskusi",
    description: "Bertukar pendapat dan berdiskusi mengenai materi fisika.",
    detail: [
      "Buka menu Diskusi.",
      "Periksa topik diskusi yang tersedia.",
      "Pilih topik yang ingin diikuti.",
      "Baca percakapan dan tanggapan dari pengguna lain.",
      "Sampaikan pertanyaan atau pendapat yang relevan dengan pembelajaran.",
      "Gunakan bahasa yang sopan dan saling menghargai selama berdiskusi.",
    ],
    color: "from-indigo-500 to-blue-400",
    soft: "bg-indigo-100",
    border: "border-indigo-200",
    text: "text-indigo-700",
  },
  {
    icon: "🎥",
    title: "10. Mengikuti Live Learning",
    description: "Ikuti pembelajaran langsung bersama guru.",
    detail: [
      "Buka menu Live.",
      "Periksa sesi pembelajaran yang tersedia.",
      "Pilih sesi yang telah disiapkan oleh guru.",
      "Baca informasi pertemuan sebelum bergabung.",
      "Klik tombol masuk kelas jika sesi tersedia.",
      "Gunakan fasilitas pertemuan sesuai kebutuhan pembelajaran.",
    ],
    color: "from-rose-400 to-orange-400",
    soft: "bg-rose-100",
    border: "border-rose-200",
    text: "text-rose-700",
  },
  {
    icon: "⚡",
    title: "11. Menggunakan Simulasi Fisika",
    description: "Eksplorasi konsep fisika melalui percobaan virtual.",
    detail: [
      "Buka menu Simulasi Fisika.",
      "Pilih simulasi yang ingin digunakan.",
      "Perhatikan komponen dan parameter yang tersedia.",
      "Atur parameter simulasi sesuai tujuan percobaan.",
      "Jalankan simulasi dan amati perubahan yang terjadi.",
      "Catat hasil pengamatan untuk membantu memahami konsep fisika.",
    ],
    color: "from-cyan-500 to-sky-400",
    soft: "bg-cyan-100",
    border: "border-cyan-200",
    text: "text-cyan-700",
  },
  {
    icon: "🧮",
    title: "12. Menggunakan Kalkulator Materi",
    description: "Bantu menyelesaikan perhitungan pada materi listrik.",
    detail: [
      "Buka menu Kalkulator.",
      "Pilih jenis perhitungan yang ingin dilakukan.",
      "Gunakan Hukum Ohm untuk menghitung tegangan, kuat arus, atau hambatan.",
      "Gunakan perhitungan Rangkaian Seri & Paralel untuk menentukan hambatan pengganti dan besaran listrik lainnya.",
      "Gunakan perhitungan Energi & Daya untuk mengetahui daya dan energi listrik.",
      "Gunakan fitur Listrik Rumah untuk memperkirakan konsumsi energi serta biaya listrik.",
      "Masukkan nilai yang diketahui dan perhatikan hasil perhitungan.",
    ],
    color: "from-amber-500 to-orange-400",
    soft: "bg-amber-100",
    border: "border-amber-200",
    text: "text-amber-700",
  },
  {
    icon: "👤",
    title: "13. Mengatur Profil",
    description: "Periksa dan perbarui informasi profil akunmu.",
    detail: [
      "Buka menu Profil.",
      "Periksa informasi akun yang ditampilkan.",
      "Pilih fitur pengeditan profil jika tersedia.",
      "Perbarui informasi yang ingin diubah.",
      "Simpan perubahan apabila terdapat tombol penyimpanan.",
      "Periksa kembali informasi profil setelah diperbarui.",
    ],
    color: "from-violet-500 to-purple-500",
    soft: "bg-violet-100",
    border: "border-violet-200",
    text: "text-violet-700",
  },
  {
    icon: "✉️",
    title: "14. Menyampaikan Kritik dan Saran",
    description: "Berikan masukan untuk membantu pengembangan NEXORA.",
    detail: [
      "Buka menu Kritik dan Saran.",
      "Isi formulir masukan yang tersedia.",
      "Tuliskan pengalaman, kritik, atau saran selama menggunakan NEXORA.",
      "Periksa kembali isi masukan sebelum dikirim.",
      "Kirim masukan sebagai bahan evaluasi dan pengembangan platform.",
    ],
    color: "from-sky-500 to-blue-400",
    soft: "bg-sky-100",
    border: "border-sky-200",
    text: "text-sky-700",
  },
  {
    icon: "📖",
    title: "15. Membuka Panduan Penggunaan",
    description: "Pelajari petunjuk penggunaan setiap fitur NEXORA.",
    detail: [
      "Buka menu Panduan Penggunaan.",
      "Pilih Panduan Siswa untuk melihat petunjuk sebagai siswa.",
      "Pilih bagian fitur yang ingin dipahami.",
      "Ikuti langkah-langkah yang dijelaskan.",
      "Gunakan kembali halaman panduan jika membutuhkan bantuan.",
    ],
    color: "from-purple-500 to-fuchsia-400",
    soft: "bg-purple-100",
    border: "border-purple-200",
    text: "text-purple-700",
  },
  {
    icon: "🌷",
    title: "16. Tentang Pembuat",
    description: "Kenali informasi pengembang NEXORA.",
    detail: [
      "Buka menu Tentang Pembuat.",
      "Baca informasi mengenai pengembang NEXORA.",
      "Kenali latar belakang dan informasi yang ditampilkan pada halaman tersebut.",
      "Gunakan halaman ini untuk mengetahui lebih lanjut mengenai pengembangan NEXORA.",
    ],
    color: "from-pink-500 to-rose-400",
    soft: "bg-pink-100",
    border: "border-pink-200",
    text: "text-pink-700",
  },
];

const teacherGuide = [
  {
    icon: "👤",
    title: "1. Masuk sebagai Guru",
    description: "Gunakan akun guru untuk mengakses dashboard pengelolaan pembelajaran.",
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
    description: "Guru dapat menambahkan dan menghapus materi pembelajaran.",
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
    description: "Susun pertanyaan pilihan ganda beserta pilihan jawaban dan kunci jawaban.",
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
    description: "Lihat informasi siswa dan perkembangan pembelajaran mereka.",
    detail: [
      "Buka menu Data Siswa.",
      "Periksa daftar siswa yang tersedia.",
      "Pilih informasi siswa yang ingin dilihat.",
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
    description: "Gunakan data analitik untuk memperoleh gambaran hasil pembelajaran.",
    detail: [
      "Buka menu Analitik.",
      "Perhatikan ringkasan aktivitas pembelajaran.",
      "Lihat informasi hasil belajar yang tersedia.",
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
    description: "Periksa hasil feedback pembelajaran yang ditampilkan pada sistem.",
    detail: [
      "Buka menu AI Feedback.",
      "Periksa hasil yang tersedia.",
      "Perhatikan nilai dan umpan balik pembelajaran.",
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
    description: "Kelola kegiatan pembelajaran langsung bersama siswa.",
    detail: [
      "Buka menu Live Learning.",
      "Periksa sesi pembelajaran yang tersedia.",
      "Kelola informasi pertemuan sesuai kebutuhan.",
      "Bagikan informasi sesi kepada siswa.",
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
          soft: "bg-violet-100",
          border: "border-violet-200",
          text: "text-violet-700",
        }
      : {
          soft: "bg-pink-100",
          border: "border-pink-200",
          text: "text-pink-700",
        };

  if (checkingRole) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-violet-100 via-pink-50 to-cyan-100">
        <div className="rounded-3xl border border-white bg-white/90 p-10 text-center shadow-xl">
          <div className="mx-auto mb-4 h-14 w-14 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
          <p className="font-bold text-purple-700">Memeriksa akun...</p>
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
        {/* HEADER */}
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
            ← Kembali ke Dashboard
          </Link>
        </header>

        {/* HERO */}
        <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl shadow-purple-200/70 sm:p-10 lg:p-12">
          <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full bg-white/15" />
          <div className="pointer-events-none absolute -bottom-32 right-24 h-64 w-64 rounded-full bg-pink-200/20" />
          <div className="pointer-events-none absolute right-12 top-8 hidden text-7xl opacity-25 sm:block">
            ✦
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
              agar kegiatan pembelajaran menjadi lebih mudah dan menyenangkan.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <div className="rounded-2xl border border-white/25 bg-white/15 px-4 py-3 backdrop-blur-sm">
                <p className="text-2xl font-extrabold text-white">
                  {studentGuide.length}
                </p>
                <p className="mt-1 text-xs font-medium text-purple-100">
                  Panduan siswa
                </p>
              </div>
              <div className="rounded-2xl border border-white/25 bg-white/15 px-4 py-3 backdrop-blur-sm">
                <p className="text-2xl font-extrabold text-white">02</p>
                <p className="mt-1 text-xs font-medium text-purple-100">
                  Jenis pengguna
                </p>
              </div>
              <div className="rounded-2xl border border-white/25 bg-white/15 px-4 py-3 backdrop-blur-sm">
                <p className="text-2xl font-extrabold text-white">✨</p>
                <p className="mt-1 text-xs font-medium text-purple-100">
                  Mudah dipahami
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PILIHAN PERAN */}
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
                  Petunjuk belajar, mengerjakan tugas dan kuis, menggunakan
                  simulasi, serta melihat perkembangan belajar.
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
                  Petunjuk mengelola materi, membuat kuis, memantau siswa,
                  dan mengelola pembelajaran.
                </p>
                <p className="mt-4 text-xs font-extrabold text-pink-700">
                  Lihat panduan guru →
                </p>
              </div>
              <div className="absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-pink-500 to-rose-400" />
            </button>
          </div>
        </section>

        {/* DAFTAR PANDUAN */}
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

                <div className={`h-1 w-full bg-gradient-to-r ${guide.color}`} />
              </article>
            ))}
          </div>
        </section>

        {/* PENUTUP */}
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
                Kembali ke Dashboard →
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
