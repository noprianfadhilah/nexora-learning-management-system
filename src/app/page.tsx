
"use client";

import Link from "next/link";

const features = [
  {
    icon: "📖",
    title: "Materi Interaktif",
    desc: "Pelajari konsep Fisika melalui materi pembelajaran yang menarik, terstruktur, dan mudah dipahami.",
    gradient: "from-[#eee7ff] via-[#f7f2ff] to-white",
    iconBg: "bg-[#e5d9ff]",
    accent: "text-[#7652c5]",
    border: "border-[#e8defb]",
    number: "01",
  },
  {
    icon: "🧩",
    title: "Kuis & Tantangan",
    desc: "Latih pemahaman melalui berbagai pertanyaan dan tantangan untuk mengasah kemampuan Fisika.",
    gradient: "from-[#ffe8f1] via-[#fff4f8] to-white",
    iconBg: "bg-[#ffd8e8]",
    accent: "text-[#d45f91]",
    border: "border-[#f8dfeb]",
    number: "02",
  },
  {
    icon: "🤖",
    title: "AI Feedback",
    desc: "Dapatkan umpan balik cerdas untuk memahami jawaban dan mengetahui bagian yang perlu dipelajari.",
    gradient: "from-[#e0f6ff] via-[#f0faff] to-white",
    iconBg: "bg-[#cceeff]",
    accent: "text-[#2787b5]",
    border: "border-[#d8effb]",
    number: "03",
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-[#30264b]">

      {/* Background decorations */}
      <div className="pointer-events-none absolute -left-32 top-40 h-96 w-96 rounded-full bg-purple-300/25 blur-[100px]" />
      <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-pink-300/30 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-40 left-1/3 h-80 w-80 rounded-full bg-cyan-200/30 blur-[100px]" />

      {/* Navbar */}
      <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">

        <Link href="/" className="text-3xl font-black tracking-tight">
          <span className="bg-gradient-to-r from-[#6541c5] via-[#9460dc] to-[#e879ad] bg-clip-text text-transparent">
            nexora
          </span>
          <span className="text-[#e879ad]">.</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/login"
            className="rounded-full px-4 py-2.5 text-sm font-extrabold text-[#6541c5] transition hover:bg-white/80 sm:px-6"
          >
            Masuk
          </Link>

          <Link
            href="/register"
            className="rounded-full bg-gradient-to-r from-[#6541c5] to-[#a16be0] px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-1 hover:shadow-xl sm:px-7"
          >
            Daftar
            <span className="ml-2">→</span>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 md:grid-cols-2 md:pb-28 md:pt-16 lg:gap-16 lg:px-10">

        {/* Hero text */}
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-white bg-white/80 px-5 py-3 text-xs font-extrabold tracking-wide text-[#7652c5] shadow-sm sm:text-sm">
            <span className="text-base">✨</span>
            Your Learning Journey Starts Here
          </div>

          <h1 className="mt-7 text-[42px] font-black leading-[1.15] tracking-tight text-[#30264b] sm:text-6xl lg:text-[66px]">
            Belajar Fisika Jadi Lebih{" "}
            <span className="bg-gradient-to-r from-[#6541c5] via-[#a16be0] to-[#e879ad] bg-clip-text text-transparent">
              Seru!
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-[#786e8d] sm:text-lg">
            Selamat datang di NEXORA, ruang belajar digital yang membuat
            pembelajaran Fisika lebih interaktif, menyenangkan, dan mudah
            dipahami.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-2xl bg-gradient-to-r from-[#6541c5] via-[#8955d4] to-[#df79ad] px-7 py-4 font-extrabold text-white shadow-xl shadow-purple-200/70 transition hover:-translate-y-1 hover:shadow-2xl sm:px-9"
            >
              Mulai Belajar
              <span className="ml-2">→</span>
            </Link>

            <Link
              href="/login"
              className="rounded-2xl border border-[#e4d8f7] bg-white/90 px-7 py-4 font-extrabold text-[#6541c5] shadow-sm transition hover:-translate-y-1 hover:bg-white sm:px-9"
            >
              Masuk Akun
            </Link>
          </div>

          <div className="mt-9 flex flex-wrap gap-5">
            <div className="flex items-center gap-2 rounded-full bg-white/70 px-4 py-2.5 shadow-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#dcf8e9] text-sm font-black text-[#249b66]">
                ✓
              </span>
              <span className="text-sm font-bold text-[#756b87]">
                Belajar Interaktif
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-full bg-white/70 px-4 py-2.5 shadow-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#eee5ff] text-sm font-black text-[#8054c9]">
                ✓
              </span>
              <span className="text-sm font-bold text-[#756b87]">
                AI Feedback
              </span>
            </div>
          </div>

          {/* Small decoration */}
          <div className="pointer-events-none absolute -bottom-16 right-10 hidden text-5xl text-[#cbb5f5]/60 lg:block">
            ✦
          </div>
        </div>

        {/* Physics Class Preview */}
        <div className="relative flex min-h-[460px] items-center justify-center">

          <div className="absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#d9c8ff]/70 via-[#ffd9eb]/70 to-[#c9f0ff]/70 blur-3xl sm:h-[470px] sm:w-[470px]" />

          {/* Floating decorations */}
          <div className="absolute left-1 top-12 flex h-16 w-16 -rotate-12 items-center justify-center rounded-2xl border border-white/80 bg-gradient-to-br from-[#ffd9e9] to-[#fff0f5] text-3xl shadow-xl sm:left-5">
            ⚡
          </div>

          <div className="absolute bottom-10 right-0 flex h-16 w-16 rotate-12 items-center justify-center rounded-2xl border border-white/80 bg-gradient-to-br from-[#cceeff] to-[#e8f8ff] text-3xl shadow-xl sm:right-3">
            🧪
          </div>

          <div className="absolute right-8 top-5 h-5 w-5 rounded-full bg-[#ffd36e] shadow-lg shadow-amber-200" />
          <div className="absolute bottom-12 left-8 h-4 w-4 rounded-full bg-[#ef91bd]" />
          <div className="absolute left-16 top-28 text-2xl text-[#9b7bd6]">✦</div>
          <div className="absolute bottom-28 right-14 text-2xl text-[#e58bb5]">✧</div>

          {/* Main preview card */}
          <div className="relative w-full max-w-[440px] rounded-[32px] border border-white/90 bg-white/90 p-6 shadow-2xl shadow-[#bda7e9]/40 backdrop-blur-xl sm:p-8">

            <div className="flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6541c5] to-[#a16be0] text-3xl shadow-lg shadow-purple-200">
                ⚡
              </div>

              <span className="rounded-full border border-[#f8dce9] bg-gradient-to-r from-[#fff0f6] to-[#ffe6f0] px-4 py-2 text-xs font-black tracking-wide text-[#d45f91]">
                LET'S LEARN!
              </span>
            </div>

            <div className="mt-8">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#9460dc]">
                Welcome to
              </p>

              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#30264b]">
                Physics Class
              </h2>

              <p className="mt-2 text-sm font-medium text-[#9388a6]">
                Explore the world of science
              </p>
            </div>

            {/* Material card */}
            <div className="mt-7 rounded-[26px] border border-[#e9dffc] bg-gradient-to-br from-[#eee7ff] via-[#f8f3ff] to-[#fff0f7] p-5">

              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#7652c5]">
                  Materi pertama
                </span>

                <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-extrabold text-[#26996a] shadow-sm">
                  ✦ Explore
                </span>
              </div>

              <h3 className="mt-4 text-2xl font-black text-[#40315e]">
                Listrik Dinamis
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#827493]">
                Kenali arus listrik dan rangkaian dalam kehidupan sehari-hari.
              </p>

              <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/90">
                <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#8060c8] to-[#e58bb5]" />
              </div>

              <p className="mt-2 text-right text-xs font-extrabold text-[#7652c5]">
                Let's explore!
              </p>
            </div>

            {/* Feature preview */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#dceffc] bg-gradient-to-br from-[#e5f6ff] to-[#f1faff] p-4">
                <p className="text-sm font-extrabold text-[#287fae]">
                  📚 Materi
                </p>
                <p className="mt-1 text-xs font-semibold text-[#5596b8]">
                  Interaktif
                </p>
              </div>

              <div className="rounded-2xl border border-[#f8dfea] bg-gradient-to-br from-[#fff0f6] to-[#fff7fa] p-4">
                <p className="text-sm font-extrabold text-[#c65d8d]">
                  🎯 Kuis
                </p>
                <p className="mt-1 text-xs font-semibold text-[#d481a4]">
                  Seru & menantang
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="fitur" className="relative z-10 mx-auto max-w-7xl px-5 pb-24 sm:px-8 lg:px-10">

        <div className="mb-12 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white bg-white/80 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#7652c5] shadow-sm">
            ✨ Discover NEXORA
          </span>

          <h2 className="mt-6 text-3xl font-black tracking-tight text-[#30264b] sm:text-4xl lg:text-5xl">
            Pengalaman Belajar yang{" "}
            <span className="bg-gradient-to-r from-[#6541c5] to-[#e879ad] bg-clip-text text-transparent">
              Berbeda!
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#857a99] sm:text-base">
            Temukan cara baru untuk memahami Fisika melalui berbagai fitur
            pembelajaran yang dirancang untuk mendukung perjalanan belajarmu.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map((item) => (
            <div
              key={item.title}
              className={`group relative overflow-hidden rounded-[30px] border ${item.border} bg-gradient-to-br ${item.gradient} p-7 shadow-lg shadow-[#bda7e9]/10 transition duration-300 hover:-translate-y-2 hover:shadow-xl`}
            >
              <div className="absolute right-6 top-5 text-4xl font-black text-[#d9ccef]/50">
                {item.number}
              </div>

              <div
                className={`flex h-[68px] w-[68px] items-center justify-center rounded-[22px] ${item.iconBg} text-3xl shadow-sm transition duration-300 group-hover:rotate-6 group-hover:scale-110`}
              >
                {item.icon}
              </div>

              <h3 className={`mt-7 text-xl font-black ${item.accent}`}>
                {item.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#756b87]">
                {item.desc}
              </p>

              <div className={`mt-7 h-1.5 w-14 rounded-full ${item.iconBg}`} />
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="relative mt-16 overflow-hidden rounded-[32px] bg-gradient-to-r from-[#6541c5] via-[#9460dc] to-[#e58bb5] px-7 py-10 text-center shadow-xl shadow-purple-200/50 sm:px-12 sm:py-12">

          <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full border-[35px] border-white/10" />

          <div className="relative z-10">
            <span className="text-3xl">🚀</span>

            <h2 className="mt-4 text-2xl font-black text-white sm:text-3xl">
              Siap Memulai Petualangan Fisika?
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-white/90 sm:text-base">
              Jelajahi konsep Fisika dengan cara yang lebih menarik bersama
              NEXORA. Yuk, mulai perjalanan belajarmu!
            </p>

            <Link
              href="/register"
              className="mt-7 inline-flex items-center rounded-2xl bg-white px-8 py-4 font-extrabold text-[#7652c5] shadow-lg transition hover:-translate-y-1 hover:bg-[#faf7ff]"
            >
              Gabung NEXORA
              <span className="ml-2">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/80 bg-white/65 px-5 py-8 backdrop-blur-xl sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">

          <Link href="/" className="text-2xl font-black tracking-tight">
            <span className="bg-gradient-to-r from-[#6541c5] to-[#e879ad] bg-clip-text text-transparent">
              nexora
            </span>
            <span className="text-[#e879ad]">.</span>
          </Link>

          <p className="text-xs font-semibold text-[#9388a6] sm:text-sm">
            © 2026 NEXORA. Belajar Fisika, lebih seru bersama teknologi.
          </p>
        </div>
      </footer>
    </main>
  );
}
