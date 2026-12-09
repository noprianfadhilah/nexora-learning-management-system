
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TeacherSidebar from "@/components/TeacherSidebar";
import ModeSwitcher from "@/components/ModeSwitcher";

const guideSections = [
  {
    icon: "🏠",
    title: "Dashboard Guru",
    subtitle: "Kenali halaman utama ruang kerja guru",
    color: "from-violet-50 to-purple-100",
    iconBg: "bg-violet-100",
    steps: [
      "Buka menu Dashboard untuk melihat halaman utama guru.",
      "Kenali ringkasan informasi dan aktivitas pembelajaran yang ditampilkan.",
      "Gunakan menu navigasi di sebelah kiri untuk membuka fitur yang dibutuhkan.",
      "Pilih fitur sesuai aktivitas pembelajaran yang ingin dilakukan.",
    ],
  },
  {
    icon: "📚",
    title: "Mengelola Materi",
    subtitle: "Atur materi dan sumber belajar fisika",
    color: "from-violet-50 to-purple-100",
    iconBg: "bg-violet-100",
    steps: [
      "Buka menu Kelola Materi pada dashboard guru.",
      "Tambahkan bab dan subbab pembelajaran.",
      "Masukkan judul, deskripsi, dan isi materi sesuai kebutuhan.",
      "Tambahkan sumber belajar seperti dokumen, gambar, video, atau tautan.",
      "Simpan materi agar dapat diakses oleh siswa.",
      "Periksa kembali materi yang telah dibuat untuk memastikan informasi sudah sesuai.",
    ],
  },
  {
    icon: "📝",
    title: "Mengelola Tugas",
    subtitle: "Berikan dan pantau pengerjaan tugas siswa",
    color: "from-pink-50 to-rose-100",
    iconBg: "bg-pink-100",
    steps: [
      "Buka menu Tugas pada sidebar guru.",
      "Buat tugas baru dan lengkapi informasi yang diperlukan.",
      "Tentukan instruksi serta materi atau pembelajaran yang berkaitan dengan tugas.",
      "Simpan tugas agar dapat dilihat oleh siswa.",
      "Pantau pengumpulan dan hasil pengerjaan tugas melalui halaman pengelolaan tugas.",
    ],
  },
  {
    icon: "💭",
    title: "Refleksi Pembelajaran",
    subtitle: "Ketahui pengalaman belajar dan kesulitan siswa",
    color: "from-emerald-50 to-teal-100",
    iconBg: "bg-emerald-100",
    steps: [
      "Buka menu Refleksi Pembelajaran.",
      "Periksa daftar refleksi yang telah dikirimkan siswa.",
      "Baca pengalaman belajar, hal baru yang ditemukan, serta kesulitan yang dialami siswa.",
      "Berikan tanggapan atau umpan balik pada refleksi siswa.",
      "Gunakan hasil refleksi untuk mengetahui kebutuhan belajar siswa dan memperbaiki pembelajaran.",
    ],
  },
  {
    icon: "📝",
    title: "Mengelola Kuis",
    subtitle: "Buat latihan dan evaluasi pembelajaran",
    color: "from-pink-50 to-rose-100",
    iconBg: "bg-pink-100",
    steps: [
      "Buka menu Kelola Kuis.",
      "Buat kuis baru dan masukkan judul serta deskripsi.",
      "Tambahkan pertanyaan dan pilihan jawaban.",
      "Tentukan kunci jawaban serta penjelasan untuk setiap soal.",
      "Simpan kuis yang telah dibuat.",
      "Pantau hasil pengerjaan kuis siswa untuk mengetahui pencapaian belajar mereka.",
    ],
  },
  {
    icon: "👨‍🎓",
    title: "Mengelola Data Siswa",
    subtitle: "Kenali dan pantau informasi siswa",
    color: "from-emerald-50 to-teal-100",
    iconBg: "bg-emerald-100",
    steps: [
      "Buka menu Data Siswa.",
      "Lihat daftar akun siswa yang terdaftar di NEXORA.",
      "Periksa informasi siswa yang tersedia.",
      "Gunakan data tersebut untuk membantu memantau aktivitas pembelajaran siswa.",
    ],
  },
  {
    icon: "📊",
    title: "Memantau Analitik",
    subtitle: "Evaluasi perkembangan pembelajaran",
    color: "from-orange-50 to-amber-100",
    iconBg: "bg-orange-100",
    steps: [
      "Buka menu Analitik.",
      "Periksa ringkasan data pembelajaran yang tersedia.",
      "Amati informasi hasil belajar dan aktivitas siswa.",
      "Gunakan data tersebut untuk mengevaluasi proses pembelajaran.",
      "Jadikan hasil analisis sebagai bahan pertimbangan dalam menentukan tindak lanjut pembelajaran.",
    ],
  },
  {
    icon: "🤖",
    title: "AI Feedback",
    subtitle: "Manfaatkan umpan balik berbantuan kecerdasan buatan",
    color: "from-sky-50 to-cyan-100",
    iconBg: "bg-sky-100",
    steps: [
      "Buka menu AI Feedback.",
      "Periksa hasil pengerjaan kuis siswa yang tersedia.",
      "Amati nilai, jawaban, dan umpan balik yang dihasilkan.",
      "Gunakan informasi tersebut untuk mengetahui konsep yang sudah dikuasai dan yang masih perlu dipelajari.",
      "Jadikan hasil AI Feedback sebagai bahan pendukung dalam memberikan arahan belajar kepada siswa.",
    ],
  },
  {
    icon: "💬",
    title: "Ruang Diskusi",
    subtitle: "Bangun komunikasi bersama siswa",
    color: "from-indigo-50 to-blue-100",
    iconBg: "bg-indigo-100",
    steps: [
      "Buka menu Ruang Diskusi.",
      "Periksa topik dan percakapan yang tersedia.",
      "Ikuti diskusi yang berkaitan dengan pembelajaran.",
      "Berikan tanggapan, penjelasan, atau arahan terhadap pertanyaan siswa.",
      "Gunakan ruang diskusi untuk mendukung komunikasi dan kolaborasi dalam belajar.",
    ],
  },
  {
    icon: "🎥",
    title: "Live Learning",
    subtitle: "Selenggarakan pembelajaran secara langsung",
    color: "from-rose-50 to-pink-100",
    iconBg: "bg-rose-100",
    steps: [
      "Buka menu Live Learning.",
      "Buat atau kelola sesi pembelajaran langsung.",
      "Lengkapi informasi pertemuan sesuai kebutuhan.",
      "Bagikan informasi sesi kepada siswa agar mereka dapat mengikuti pembelajaran.",
      "Gunakan ruang Live Learning untuk mendukung kegiatan belajar dan tanya jawab secara langsung.",
    ],
  },
  {
    icon: "⚡",
    title: "Simulasi Fisika",
    subtitle: "Eksplorasi konsep fisika secara interaktif",
    color: "from-cyan-50 to-sky-100",
    iconBg: "bg-cyan-100",
    steps: [
      "Buka menu Simulasi Fisika.",
      "Pilih simulasi yang ingin digunakan.",
      "Jalankan simulasi dan amati perubahan yang ditampilkan.",
      "Ubah parameter yang tersedia untuk mengeksplorasi suatu konsep fisika.",
      "Manfaatkan hasil pengamatan sebagai pendukung kegiatan pembelajaran.",
    ],
  },
  {
    icon: "🧮",
    title: "Kalkulator Materi",
    subtitle: "Bantu perhitungan konsep listrik secara praktis",
    color: "from-amber-50 to-orange-100",
    iconBg: "bg-amber-100",
    steps: [
      "Buka menu Kalkulator Materi pada sidebar guru.",
      "Pilih tab Hukum Ohm untuk menghitung tegangan, kuat arus, atau hambatan berdasarkan besaran yang diketahui.",
      "Pilih tab Rangkaian Seri & Paralel untuk menghitung hambatan pengganti, arus total, serta besaran listrik pada setiap resistor.",
      "Pilih tab Energi & Daya untuk menghitung daya listrik dan energi listrik berdasarkan nilai tegangan, arus, dan waktu.",
      "Pilih tab Listrik Rumah untuk menghitung perkiraan konsumsi energi dan biaya listrik berdasarkan peralatan yang digunakan.",
      "Masukkan nilai besaran yang diperlukan, kemudian periksa hasil perhitungan yang ditampilkan.",
    ],
  },
  {
    icon: "👩‍🏫",
    title: "Mengatur Profil Guru",
    subtitle: "Perbarui informasi akun guru",
    color: "from-amber-50 to-orange-100",
    iconBg: "bg-amber-100",
    steps: [
      "Klik ikon profil pada bagian kanan atas dashboard.",
      "Pilih Edit Profil.",
      "Perbarui informasi profil yang ingin diubah.",
      "Pilih avatar atau unggah foto profil sendiri jika tersedia.",
      "Klik Simpan Perubahan untuk menyimpan informasi terbaru.",
    ],
  },
  {
    icon: "📖",
    title: "Panduan Penggunaan",
    subtitle: "Pelajari cara menggunakan fitur NEXORA",
    color: "from-purple-50 to-fuchsia-100",
    iconBg: "bg-purple-100",
    steps: [
      "Buka menu Panduan Penggunaan pada sidebar.",
      "Pelajari petunjuk penggunaan fitur yang tersedia.",
      "Pilih bagian panduan sesuai fitur yang ingin dipahami.",
      "Ikuti langkah-langkah yang dijelaskan untuk menggunakan fitur NEXORA.",
      "Gunakan halaman ini kembali apabila membutuhkan petunjuk penggunaan.",
    ],
  },
  {
    icon: "✉️",
    title: "Kritik dan Saran",
    subtitle: "Sampaikan masukan untuk pengembangan NEXORA",
    color: "from-sky-50 to-blue-100",
    iconBg: "bg-sky-100",
    steps: [
      "Buka menu Kritik dan Saran.",
      "Isi formulir masukan yang tersedia.",
      "Sampaikan kritik, saran, atau pengalaman selama menggunakan NEXORA.",
      "Periksa kembali isi masukan sebelum mengirimkannya.",
      "Kirim masukan sebagai bahan evaluasi dan pengembangan platform.",
    ],
  },
  {
    icon: "🌷",
    title: "Tentang Pembuat",
    subtitle: "Kenali pengembang di balik NEXORA",
    color: "from-pink-50 to-rose-100",
    iconBg: "bg-pink-100",
    steps: [
      "Buka menu Tentang Pembuat.",
      "Lihat informasi mengenai pengembang NEXORA.",
      "Kenali latar belakang dan informasi yang ditampilkan pada halaman tersebut.",
      "Gunakan halaman ini untuk mengetahui lebih lanjut mengenai pengembangan NEXORA.",
    ],
  },
  {
    icon: "⚙️",
    title: "Pengaturan",
    subtitle: "Kelola pengaturan akun dan platform",
    color: "from-slate-50 to-indigo-100",
    iconBg: "bg-slate-100",
    steps: [
      "Buka menu Pengaturan pada sidebar guru.",
      "Periksa pilihan pengaturan yang tersedia pada halaman tersebut.",
      "Sesuaikan pengaturan sesuai kebutuhan apabila terdapat pilihan yang dapat diubah.",
      "Simpan perubahan jika halaman menyediakan tombol penyimpanan.",
      "Periksa kembali pengaturan setelah melakukan perubahan.",
    ],
  },
];

export default function TeacherGuidePage() {
  const router = useRouter();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-slate-800">
      <TeacherSidebar onLogout={handleLogout} />

      <section className="min-h-screen min-w-0 p-4 sm:p-6 xl:p-9 md:ml-64">
        {/* HEADER */}
        <header className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[2px] text-purple-500">
              ✦ TEACHER WORKSPACE
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
              Panduan Penggunaan 📖
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Kenali setiap fitur NEXORA dan pelajari cara menggunakannya.
            </p>
          </div>

          <ModeSwitcher />
        </header>

        {/* HERO BANNER */}
        <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl shadow-purple-200/50 sm:p-10">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-1/3 h-52 w-52 rounded-full bg-pink-200/10" />
          <div className="pointer-events-none absolute right-20 top-10 h-16 w-16 rounded-full border border-white/20" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex rounded-full border border-white/20 bg-white/15 px-4 py-2 text-[10px] font-bold tracking-[1.5px] text-purple-50">
              NEXORA LEARNING MANAGEMENT SYSTEM
            </span>

            <h2 className="mt-5 text-2xl font-extrabold leading-tight sm:text-3xl">
              Selamat Datang, Guru! 👋
            </h2>

            <p className="mt-3 text-sm leading-7 text-purple-50">
              Panduan ini membantu guru mengenali dan menggunakan
              seluruh fitur NEXORA untuk mengelola pembelajaran fisika
              tingkat SMA. Temukan petunjuk penggunaan setiap fitur
              dalam satu halaman.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-xl border border-white/20 bg-white/15 px-4 py-2.5 text-xs font-semibold">
                📚 Materi Pembelajaran
              </span>
              <span className="rounded-xl border border-white/20 bg-white/15 px-4 py-2.5 text-xs font-semibold">
                🤖 AI Terintegrasi
              </span>
              <span className="rounded-xl border border-white/20 bg-white/15 px-4 py-2.5 text-xs font-semibold">
                📊 Monitoring
              </span>
            </div>
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="mb-9 overflow-hidden rounded-[26px] border border-purple-100 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-pink-100 text-2xl">
              💡
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                PENGENALAN NEXORA
              </p>
              <h2 className="mt-1 text-lg font-extrabold text-slate-800">
                Mengenal Fitur Pembelajaran
              </h2>
              <p className="mt-2 text-sm leading-7 text-slate-500">
                NEXORA menyediakan berbagai fasilitas yang membantu guru
                mengelola materi, tugas, kuis, refleksi, serta memantau
                perkembangan belajar siswa. Guru juga dapat memanfaatkan
                AI Feedback, simulasi fisika, kalkulator materi, dan
                fasilitas pendukung pembelajaran lainnya. Ikuti petunjuk
                berikut untuk mengenal setiap fitur.
              </p>
            </div>
          </div>
        </section>

        {/* GUIDE SECTION */}
        <section className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
            STEP BY STEP GUIDE
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-slate-800">
            Petunjuk Penggunaan Fitur
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Terdapat {guideSections.length} panduan untuk seluruh menu pada
            dashboard guru.
          </p>
        </section>

        <div className="grid gap-5 xl:grid-cols-2">
          {guideSections.map((section, sectionIndex) => (
            <section
              key={section.title}
              className="group relative overflow-hidden rounded-[25px] border border-white bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-purple-100/70 sm:p-6"
            >
              <div
                className={`absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-gradient-to-bl ${section.color} opacity-70`}
              />

              <div className="relative">
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${section.iconBg} text-2xl shadow-sm`}
                  >
                    {section.icon}
                  </div>

                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-[1.5px] text-purple-500">
                      PANDUAN {String(sectionIndex + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-1 text-base font-extrabold text-slate-800 sm:text-lg">
                      {section.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      {section.subtitle}
                    </p>
                  </div>
                </div>

                <div className="my-5 h-px bg-gradient-to-r from-purple-100 via-pink-100 to-transparent" />

                <ol className="space-y-3">
                  {section.steps.map((step, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-pink-100 text-xs font-extrabold text-purple-700">
                        {index + 1}
                      </span>

                      <p className="pt-1 text-sm leading-6 text-slate-600">
                        {step}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          ))}
        </div>

        {/* TIPS */}
        <section className="relative mt-8 overflow-hidden rounded-[26px] border border-amber-100 bg-gradient-to-br from-white via-[#fffaf0] to-[#fff1e5] p-6 shadow-sm sm:p-8">
          <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-amber-100/50" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-2xl">
                💡
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[1.5px] text-amber-600">
                  HELPFUL REMINDERS
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-slate-800">
                  Tips Penggunaan NEXORA
                </h2>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "Pastikan materi, tugas, dan kuis sudah disimpan sebelum dibagikan kepada siswa.",
                "Periksa hasil pengerjaan kuis dan tugas untuk mengetahui perkembangan belajar siswa.",
                "Manfaatkan simulasi fisika dan kalkulator materi sebagai pendukung pembelajaran.",
                "Baca refleksi siswa dan berikan umpan balik sesuai kebutuhan belajar mereka.",
                "Gunakan data analitik dan AI Feedback sebagai bahan evaluasi pembelajaran.",
                "Sampaikan kritik dan saran apabila terdapat hal yang perlu diperbaiki dari NEXORA.",
              ].map((tip, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 rounded-2xl border border-amber-100/80 bg-white/80 p-4"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-xs font-extrabold text-amber-700">
                    ✓
                  </span>
                  <p className="text-sm leading-6 text-slate-600">
                    {tip}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BACK TO DASHBOARD */}
        <div className="mt-9 flex justify-center">
          <Link
            href="/teacher"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7955C8] to-[#A16DDB] px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            ← Kembali ke Dashboard Guru
          </Link>
        </div>

        {/* FOOTER */}
        <footer className="mt-12 pb-3">
          <div className="h-px bg-gradient-to-r from-transparent via-purple-200 to-transparent" />
          <p className="pt-5 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} NEXORA. Learning beyond boundaries.
          </p>
        </footer>
      </section>
    </main>
  );
}
