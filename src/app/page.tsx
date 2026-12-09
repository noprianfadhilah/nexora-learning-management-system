
"use client";

import Link from "next/link";

const features = [
  {
    icon: "📚",
    title: "Materi Pembelajaran",
    desc: "Jelajahi materi Fisika yang tersusun secara terstruktur untuk membantu proses belajarmu.",
    color: "from-violet-100 to-purple-50",
    iconBg: "bg-violet-200/80",
    accent: "text-violet-700",
    number: "01",
  },
  {
    icon: "🎯",
    title: "Kuis & Evaluasi",
    desc: "Uji pemahamanmu melalui kuis dan evaluasi untuk mengetahui perkembangan belajar.",
    color: "from-pink-100 to-rose-50",
    iconBg: "bg-pink-200/80",
    accent: "text-pink-700",
    number: "02",
  },
  {
    icon: "🤖",
    title: "AI Feedback",
    desc: "Dapatkan umpan balik untuk membantu memahami jawaban dan memperbaiki pemahaman.",
    color: "from-sky-100 to-cyan-50",
    iconBg: "bg-sky-200/80",
    accent: "text-sky-700",
    number: "03",
  },
  {
    icon: "🧪",
    title: "Simulasi Fisika",
    desc: "Pelajari konsep Fisika melalui pengalaman simulasi pembelajaran interaktif.",
    color: "from-emerald-100 to-teal-50",
    iconBg: "bg-emerald-200/80",
    accent: "text-emerald-700",
    number: "04",
  },
  {
    icon: "💬",
    title: "Diskusi & Refleksi",
    desc: "Bangun pemahaman melalui diskusi dan refleksi atas pengalaman belajar.",
    color: "from-orange-100 to-amber-50",
    iconBg: "bg-orange-200/80",
    accent: "text-orange-700",
    number: "05",
  },
  {
    icon: "⚡",
    title: "Kalkulator Fisika",
    desc: "Bantu proses perhitungan besaran listrik dalam mempelajari konsep Fisika.",
    color: "from-fuchsia-100 to-pink-50",
    iconBg: "bg-fuchsia-200/80",
    accent: "text-fuchsia-700",
    number: "06",
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-[#30264b]">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-40 h-[450px] w-[450px] rounded-full bg-purple-300/25 blur-[110px]" />
      <div className="pointer-events-none absolute -right-40 top-20 h-[450px] w-[450px] rounded-full bg-pink-300/25 blur-[110px]" />
      <div className="pointer-events-none absolute bottom-40 left-1/3 h-[400px] w-[400px] rounded-full bg-sky-200/30 blur-[110px]" />

      {/* Navbar */}
      <nav className="relative z-30 mx-auto max-w-7xl px-5 pt-5 sm:px-8 lg:px-10">
        <div className="flex items-center justify-between rounded-[24px] border border-white/80 bg-white/75 px-5 py-4 shadow-[0_8px_35px_rgba(112,82,170,0.08)] backdrop-blur-xl sm:px-7">

          <Link href="/" className="text-3xl font-black tracking-tight">
            <span className="bg-gradient-to-r from-[#6541c5] via-[#9460dc] to-[#e879ad] bg-clip-text text-transparent">
              nexora
            </span>
            <span className="text-[#e879ad]">.</span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#beranda" className="text-sm font-bold text-[#766b8e] transition hover:text-[#7652c5]">
              Beranda
            </a>
            <a href="#fitur" className="text-sm font-bold text-[#766b8e] transition hover:text-[#7652c5]">
              Fitur
            </a>
            <a href="#tentang" className="text-sm font-bold text-[#766b8e] transition hover:text-[#7652c5]">
              Tentang
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="rounded-xl px-3 py-2.5 text-sm font-extrabold text-[#7652c5] transition hover:bg-[#f4efff] sm:px-5"
            >
              Masuk
            </Link>

            <Link
              href="/register"
              className="rounded-xl bg-gradient-to-r from-[#6541c5] to-[#a16be0] px-4 py-2.5 text-sm font-extrabold !text-white shadow-lg shadow-purple-200/70 transition hover:-translate-y-0.5 hover:shadow-xl sm:px-6"
            >
              Daftar <span className="ml-1 !text-white">→</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section
        id="beranda"
        className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-16 sm:px-8 md:grid-cols-2 md:pt-24 lg:gap-20 lg:px-10"
      >
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/80 px-4 py-2.5 text-xs font-extrabold tracking-wide text-[#7652c5] shadow-sm sm:text-sm">
            <span>✨</span>
            <span>WELCOME TO NEXORA LEARNING SPACE</span>
          </div>

          <h1 className="mt-7 text-[43px] font-black leading-[1.13] tracking-tight text-[#30264b] sm:text-6xl lg:text-[68px]">
            Explore.
            <br />
            Learn.
            <br />
            <span className="bg-gradient-to-r from-[#6541c5] via-[#9460dc] to-[#e879ad] bg-clip-text text-transparent">
              Understand!
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-[#786e8d] sm:text-lg">
            Selamat datang di <strong className="text-[#7652c5]">NEXORA</strong>,
            ruang belajar digital yang menghadirkan pengalaman pembelajaran
            Fisika secara lebih interaktif, terarah, dan menyenangkan.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-[#6541c5] via-[#8955d4] to-[#df79ad] px-7 py-4 font-extrabold !text-white shadow-xl shadow-purple-200/70 transition hover:-translate-y-1 hover:shadow-2xl sm:px-9"
            >
              Mulai Belajar <span className="ml-2 !text-white">→</span>
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-2xl border border-[#e4d8f7] bg-white/90 px-7 py-4 font-extrabold text-[#6541c5] shadow-sm transition hover:-translate-y-1 hover:bg-white sm:px-9"
            >
              Masuk Akun
            </Link>
          </div>

          <div className="mt-9 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-4 py-2.5 shadow-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 text-sm">
                📖
              </span>
              <span className="text-xs font-bold text-[#766b8e] sm:text-sm">
                Pembelajaran Interaktif
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-4 py-2.5 shadow-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-100 text-sm">
                🤖
              </span>
              <span className="text-xs font-bold text-[#766b8e] sm:text-sm">
                Dukungan AI
              </span>
            </div>
          </div>
        </div>

        {/* Dashboard preview */}
        <div className="relative mx-auto w-full max-w-[510px]">
          <div className="absolute inset-5 rounded-[45px] bg-gradient-to-br from-[#d9c8ff] via-[#ffd9eb] to-[#c9f0ff] opacity-70 blur-3xl" />

          <div className="absolute -left-5 top-14 z-20 flex h-16 w-16 rotate-[-12deg] items-center justify-center rounded-2xl border border-white/80 bg-gradient-to-br from-[#fff0f6] to-[#ffd9e9] text-3xl shadow-xl sm:-left-8">
            ⚡
          </div>

          <div className="absolute -right-3 bottom-20 z-20 flex h-16 w-16 rotate-[12deg] items-center justify-center rounded-2xl border border-white/80 bg-gradient-to-br from-[#e5f6ff] to-[#cceeff] text-3xl shadow-xl sm:-right-7">
            🧪
          </div>

          <div className="relative overflow-hidden rounded-[32px] border border-white/90 bg-white/80 p-5 shadow-[0_25px_70px_rgba(115,82,170,0.17)] backdrop-blur-xl sm:p-7">

            <div className="flex items-center justify-between border-b border-[#eee8f7] pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6541c5] to-[#a16be0] text-2xl shadow-lg shadow-purple-200">
                  ✦
                </div>
                <div>
                  <p className="text-lg font-black tracking-tight text-[#30264b]">
                    nexora.
                  </p>
                  <p className="text-[10px] font-bold tracking-[0.16em] text-[#a398b8]">
                    LEARNING SPACE
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-[#f1eaff] px-3 py-2 text-[10px] font-black tracking-wide text-[#8054c9]">
                EXPLORE
              </span>
            </div>

            <div className="mt-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#9460dc]">
                YOUR LEARNING SPACE
              </p>
              <h2 className="mt-2 text-2xl font-black text-[#30264b] sm:text-3xl">
                Hello, Learner! 👋
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#9388a6]">
                Temukan pengalaman baru dalam mempelajari Fisika.
              </p>
            </div>

            <div className="relative mt-6 overflow-hidden rounded-[26px] bg-gradient-to-r from-[#6541c5] via-[#8955d4] to-[#df79ad] p-6 text-white shadow-lg shadow-purple-200/50">
              <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full border-[22px] border-white/10" />
              <div className="absolute -bottom-16 right-20 h-36 w-36 rounded-full border-[20px] border-white/10" />

              <div className="relative z-10">
                <span className="rounded-full bg-white/20 px-3 py-1.5 text-[10px] font-black tracking-wider">
                  PHYSICS LEARNING
                </span>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-2xl font-black">
                      Listrik Dinamis
                    </h3>
                    <p className="mt-2 max-w-[220px] text-xs leading-6 text-white/85">
                      Kenali konsep arus, tegangan, hambatan, dan rangkaian listrik.
                    </p>
                  </div>

                  <div className="flex h-[74px] w-[74px] shrink-0 items-center justify-center rounded-[24px] bg-white/20 text-4xl backdrop-blur-sm">
                    ⚡
                  </div>
                </div>

                <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#7652c5]">
                  Explore Learning <span>→</span>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#e8defb] bg-gradient-to-br from-[#eee7ff] to-white p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e1d4ff] text-xl">
                  📚
                </div>
                <p className="mt-3 text-sm font-black text-[#7652c5]">
                  Materi
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#9588ae]">
                  Belajar lebih terarah
                </p>
              </div>

              <div className="rounded-2xl border border-[#f8dfea] bg-gradient-to-br from-[#fff0f6] to-white p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ffdce9] text-xl">
                  🎯
                </div>
                <p className="mt-3 text-sm font-black text-[#d45f91]">
                  Kuis
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#b18b9c]">
                  Uji pemahamanmu
                </p>
              </div>

              <div className="rounded-2xl border border-[#dceffc] bg-gradient-to-br from-[#e5f6ff] to-white p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#cceeff] text-xl">
                  🤖
                </div>
                <p className="mt-3 text-sm font-black text-[#2787b5]">
                  AI Feedback
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#83a9bd]">
                  Umpan balik belajar
                </p>
              </div>

              <div className="rounded-2xl border border-[#d9f1e7] bg-gradient-to-br from-[#e7f9f0] to-white p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c9f0dc] text-xl">
                  🧪
                </div>
                <p className="mt-3 text-sm font-black text-[#26996a]">
                  Simulasi
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#83ae9a]">
                  Eksplorasi Fisika
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="fitur"
        className="relative z-10 mx-auto max-w-7xl px-5 pb-24 sm:px-8 lg:px-10"
      >
        <div className="mb-12 flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white bg-white/80 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#7652c5] shadow-sm">
            ✨ Discover NEXORA
          </span>

          <h2 className="mt-6 max-w-3xl text-3xl font-black tracking-tight text-[#30264b] sm:text-4xl lg:text-5xl">
            Everything You Need
            <br />
            <span className="bg-gradient-to-r from-[#6541c5] to-[#e879ad] bg-clip-text text-transparent">
              to Learn Physics!
            </span>
          </h2>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#857a99] sm:text-base">
            Berbagai fitur pembelajaran yang dirancang untuk mendukung
            pengalaman belajar Fisika yang lebih menarik dan bermakna.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((item) => (
            <div
              key={item.title}
              className={`group relative overflow-hidden rounded-[28px] border border-white/90 bg-gradient-to-br ${item.color} p-6 shadow-[0_10px_35px_rgba(115,82,170,0.07)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(115,82,170,0.14)] sm:p-7`}
            >
              <span className="absolute right-6 top-5 text-4xl font-black text-[#d9ccef]/60">
                {item.number}
              </span>

              <div className={`flex h-[62px] w-[62px] items-center justify-center rounded-[20px] ${item.iconBg} text-3xl shadow-sm transition duration-300 group-hover:rotate-6 group-hover:scale-110`}>
                {item.icon}
              </div>

              <h3 className={`mt-6 text-lg font-black ${item.accent}`}>
                {item.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#756b87]">
                {item.desc}
              </p>

              <div className={`mt-6 h-1.5 w-12 rounded-full ${item.iconBg}`} />
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section
        id="tentang"
        className="relative z-10 mx-auto max-w-7xl px-5 pb-24 sm:px-8 lg:px-10"
      >
        <div className="grid items-center gap-8 overflow-hidden rounded-[32px] border border-white/80 bg-white/65 p-7 shadow-[0_15px_50px_rgba(115,82,170,0.08)] backdrop-blur-xl sm:p-10 lg:grid-cols-2 lg:gap-14 lg:p-14">

          <div>
            <span className="inline-flex rounded-full bg-[#eee7ff] px-4 py-2 text-xs font-black uppercase tracking-wider text-[#7652c5]">
              About NEXORA
            </span>

            <h2 className="mt-5 text-3xl font-black leading-tight text-[#30264b] sm:text-4xl">
              Belajar Fisika,
              <br />
              <span className="bg-gradient-to-r from-[#6541c5] to-[#e879ad] bg-clip-text text-transparent">
                dengan Cara Berbeda.
              </span>
            </h2>

            <p className="mt-5 text-sm leading-8 text-[#857a99] sm:text-base">
              NEXORA merupakan ruang pembelajaran digital yang menghadirkan
              berbagai pengalaman belajar Fisika dalam satu platform.
              Melalui materi, evaluasi, simulasi, dan fitur pendukung lainnya,
              NEXORA hadir untuk membantu proses pembelajaran menjadi lebih
              interaktif dan terarah.
            </p>

            <Link
              href="/register"
              className="mt-7 inline-flex items-center rounded-xl bg-gradient-to-r from-[#6541c5] to-[#a16be0] px-6 py-3.5 text-sm font-extrabold !text-white shadow-lg shadow-purple-200 transition hover:-translate-y-1"
            >
              Kenali NEXORA <span className="ml-2 !text-white">→</span>
            </Link>
          </div>

          <div className="relative grid grid-cols-2 gap-4">
            <div className="rounded-[26px] border border-[#e8defb] bg-gradient-to-br from-[#eee7ff] to-white p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#dfd2ff] text-2xl">
                📖
              </div>
              <h3 className="mt-5 text-base font-black text-[#7652c5]">
                Explore
              </h3>
              <p className="mt-2 text-xs leading-6 text-[#8b7da5]">
                Jelajahi beragam konsep pembelajaran Fisika.
              </p>
            </div>

            <div className="mt-8 rounded-[26px] border border-[#f8dfea] bg-gradient-to-br from-[#fff0f6] to-white p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ffdce9] text-2xl">
                💡
              </div>
              <h3 className="mt-5 text-base font-black text-[#d45f91]">
                Understand
              </h3>
              <p className="mt-2 text-xs leading-6 text-[#a88798]">
                Bangun pemahaman melalui pengalaman belajar.
              </p>
            </div>

            <div className="-mt-8 rounded-[26px] border border-[#dceffc] bg-gradient-to-br from-[#e5f6ff] to-white p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#cceeff] text-2xl">
                🔍
              </div>
              <h3 className="mt-5 text-base font-black text-[#2787b5]">
                Discover
              </h3>
              <p className="mt-2 text-xs leading-6 text-[#83a9bd]">
                Temukan hubungan Fisika dengan kehidupan.
              </p>
            </div>

            <div className="rounded-[26px] border border-[#d9f1e7] bg-gradient-to-br from-[#e7f9f0] to-white p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#c9f0dc] text-2xl">
                🚀
              </div>
              <h3 className="mt-5 text-base font-black text-[#26996a]">
                Grow
              </h3>
              <p className="mt-2 text-xs leading-6 text-[#83ae9a]">
                Kembangkan pengalaman dan pemahaman belajar.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-24 sm:px-8 lg:px-10">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-[#6541c5] via-[#9460dc] to-[#e58bb5] px-7 py-12 text-center shadow-[0_20px_60px_rgba(130,85,190,0.25)] sm:px-12 sm:py-16">

          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 -left-10 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute left-1/4 top-8 text-3xl text-white/30">
            ✦
          </div>
          <div className="pointer-events-none absolute bottom-10 right-1/4 text-3xl text-white/30">
            ✧
          </div>

          <div className="relative z-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] border border-white/30 bg-white/20 text-3xl backdrop-blur-sm">
              🚀
            </div>

            <h2 className="mt-6 text-2xl font-black text-white sm:text-4xl">
              Ready to Explore the World of Physics?
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/90 sm:text-base">
              Mulai perjalanan belajarmu bersama NEXORA dan temukan
              pengalaman baru dalam memahami Fisika.
            </p>

            <Link
              href="/register"
              className="mt-8 inline-flex items-center rounded-2xl bg-white px-8 py-4 font-extrabold text-[#7652c5] shadow-lg transition hover:-translate-y-1 hover:bg-[#faf7ff]"
            >
              Gabung NEXORA <span className="ml-2">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/80 bg-white/60 px-5 py-8 backdrop-blur-xl sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">

          <Link href="/" className="text-2xl font-black tracking-tight">
            <span className="bg-gradient-to-r from-[#6541c5] to-[#e879ad] bg-clip-text text-transparent">
              nexora
            </span>
            <span className="text-[#e879ad]">.</span>
          </Link>

          <p className="text-center text-xs font-semibold text-[#9388a6] sm:text-sm">
            © 2026 NEXORA. Belajar Fisika, lebih seru bersama teknologi.
          </p>

          <Link
            href="/login"
            className="text-sm font-bold text-[#7652c5] transition hover:text-[#d45f91]"
          >
            Masuk ke NEXORA →
          </Link>
        </div>
      </footer>
    </main>
  );
}
