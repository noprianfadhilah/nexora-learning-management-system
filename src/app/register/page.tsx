
"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setMessage("");
    setSuccess(false);
    setLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const fullName = String(formData.get("fullName") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const confirmPassword = String(
      formData.get("confirmPassword") || ""
    );

    try {
      if (!fullName || !email || !password || !confirmPassword) {
        setMessage("Semua kolom wajib diisi.");
        return;
      }

      if (password.length < 8) {
        setMessage("Password minimal terdiri dari 8 karakter.");
        return;
      }

      if (password !== confirmPassword) {
        setMessage("Konfirmasi password tidak sesuai.");
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: "student",
          },
        },
      });

      if (error) {
        setMessage(`Pendaftaran gagal: ${error.message}`);
        return;
      }

      setSuccess(true);

      if (data.session) {
        setMessage(
          "Pendaftaran berhasil! Akun kamu sudah dibuat. Silakan masuk ke NEXORA."
        );
      } else {
        setMessage(
          "Pendaftaran berhasil! Silakan periksa email kamu untuk melakukan verifikasi sebelum masuk."
        );
      }

      form.reset();
    } catch (err) {
      console.error("ERROR REGISTER NEXORA:", err);

      setMessage(
        err instanceof Error
          ? `Terjadi kesalahan: ${err.message}`
          : "Terjadi kesalahan saat mendaftar. Silakan coba kembali."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F1FF] px-4 py-8 sm:px-6 sm:py-12">
      {/* Dekorasi background */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#DCD0FF]/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-[#C9F0F2]/60 blur-3xl" />
      <div className="pointer-events-none absolute right-[15%] top-10 h-24 w-24 rounded-full bg-[#FFE1E8]/50 blur-2xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[30px] border border-white/80 bg-white shadow-[0_25px_80px_rgba(91,65,145,0.16)] md:grid-cols-[0.95fr_1.05fr]">
        {/* Panel kiri */}
        <section className="relative flex min-h-[390px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#7655BD] via-[#896BCB] to-[#A28ADE] p-8 text-white sm:p-11 md:min-h-[720px] md:p-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/20" />
          <div className="pointer-events-none absolute -right-5 -top-5 h-44 w-44 rounded-full border border-white/15" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#F9D7E5]/15 blur-2xl" />
          <div className="pointer-events-none absolute bottom-28 right-8 h-28 w-28 rounded-full bg-[#B9F0E5]/20 blur-2xl" />

          <Link href="/" className="relative z-10 w-fit text-3xl font-black tracking-tight">
            nexora<span className="text-[#FFE3A8]">.</span>
          </Link>

          <div className="relative z-10 my-10">
            <div className="mb-7 flex h-20 w-20 items-center justify-center rounded-[25px] border border-white/30 bg-white/15 text-4xl shadow-lg backdrop-blur-sm">
              🚀
            </div>

            <p className="mb-3 text-xs font-extrabold uppercase tracking-[3px] text-[#FFE3A8]">
              Start Your Journey
            </p>

            <h1 className="max-w-md text-3xl font-black leading-tight sm:text-4xl">
              Discover a New Way to Learn Physics!
            </h1>

            <p className="mt-5 max-w-md text-sm leading-7 text-white/90 sm:text-base">
              Bergabunglah dengan NEXORA dan rasakan pengalaman belajar
              Fisika yang lebih interaktif, kreatif, dan menyenangkan.
            </p>

            <div className="mt-8 grid max-w-sm grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/20 bg-[#F7DDE8]/20 p-3">
                <span className="text-xl">📚</span>
                <p className="mt-2 text-xs font-bold text-white">
                  Materi Interaktif
                </p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-[#C9F0F2]/20 p-3">
                <span className="text-xl">🧠</span>
                <p className="mt-2 text-xs font-bold text-white">
                  AI Feedback
                </p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-[#FFE3A8]/20 p-3">
                <span className="text-xl">⚡</span>
                <p className="mt-2 text-xs font-bold text-white">
                  Simulasi Fisika
                </p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-[#D8D0FF]/20 p-3">
                <span className="text-xl">📈</span>
                <p className="mt-2 text-xs font-bold text-white">
                  Progres Belajar
                </p>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-xs font-semibold tracking-wide text-white/75">
            NEXORA Learning Management System
          </p>
        </section>

        {/* Panel kanan */}
        <section className="relative flex flex-col justify-center bg-white px-6 py-10 sm:px-10 md:px-12 md:py-14">
          <div className="pointer-events-none absolute right-8 top-8 h-16 w-16 rounded-full bg-[#FFF0D8]/70 blur-xl" />

          <div className="relative mb-7">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E9E2FA] text-2xl">
              🎓
            </div>

            <h2 className="text-3xl font-black tracking-tight text-[#30264B]">
              Buat Akun
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#827890]">
              Daftarkan dirimu dan mulai perjalanan belajar bersama NEXORA.
            </p>
          </div>

          <form className="relative space-y-4" onSubmit={handleRegister}>
            {/* Nama lengkap */}
            <div>
              <label
                htmlFor="fullName"
                className="mb-2 block text-sm font-bold text-[#493D60]"
              >
                Nama Lengkap
              </label>

              <input
                id="fullName"
                type="text"
                name="fullName"
                required
                autoComplete="name"
                placeholder="Masukkan nama lengkap"
                className="w-full rounded-2xl border border-[#E8E0F5] bg-[#FAF9FD] px-4 py-3.5 text-sm text-[#30264B] outline-none transition placeholder:text-[#AAA0B8] focus:border-[#9B82D5] focus:bg-white focus:ring-4 focus:ring-[#EDE6FA]"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-bold text-[#493D60]"
              >
                Email
              </label>

              <input
                id="email"
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder="nama@email.com"
                className="w-full rounded-2xl border border-[#E8E0F5] bg-[#FAF9FD] px-4 py-3.5 text-sm text-[#30264B] outline-none transition placeholder:text-[#AAA0B8] focus:border-[#9B82D5] focus:bg-white focus:ring-4 focus:ring-[#EDE6FA]"
              />
            </div>

            {/* Jenis akun */}
            <div>
              <label
                htmlFor="accountType"
                className="mb-2 block text-sm font-bold text-[#493D60]"
              >
                Jenis Akun
              </label>

              <div className="flex items-center gap-3 rounded-2xl border border-[#A9D5C6] bg-[#EFFAF5] px-4 py-3.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D5F1E5] text-lg">
                  🎒
                </span>

                <div>
                  <p className="text-sm font-bold text-[#36765D]">Siswa</p>
                  <p className="text-xs text-[#6C9585]">
                    Pendaftaran akun pembelajaran
                  </p>
                </div>

                <input
                  id="accountType"
                  type="hidden"
                  name="role"
                  value="student"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-bold text-[#493D60]"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                name="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Minimal 8 karakter"
                className="w-full rounded-2xl border border-[#E8E0F5] bg-[#FAF9FD] px-4 py-3.5 text-sm text-[#30264B] outline-none transition placeholder:text-[#AAA0B8] focus:border-[#9B82D5] focus:bg-white focus:ring-4 focus:ring-[#EDE6FA]"
              />
            </div>

            {/* Konfirmasi password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-bold text-[#493D60]"
              >
                Konfirmasi Password
              </label>

              <input
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Masukkan ulang password"
                className="w-full rounded-2xl border border-[#E8E0F5] bg-[#FAF9FD] px-4 py-3.5 text-sm text-[#30264B] outline-none transition placeholder:text-[#AAA0B8] focus:border-[#9B82D5] focus:bg-white focus:ring-4 focus:ring-[#EDE6FA]"
              />
            </div>

            {/* Pesan */}
            {message && (
              <div
                role="alert"
                className={`break-words rounded-2xl border px-4 py-3 text-sm leading-6 ${
                  success
                    ? "border-[#A9D5C6] bg-[#EFFAF5] text-[#36765D]"
                    : "border-red-200 bg-[#FFF1F1] text-[#C24141]"
                }`}
              >
                {message}
              </div>
            )}

            {/* Tombol daftar */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-[#7655BD] to-[#987BD5] py-4 text-sm font-extrabold tracking-wide text-white shadow-[0_8px_20px_rgba(118,85,189,0.24)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_25px_rgba(118,85,189,0.30)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? "Memproses..." : "Daftar Sekarang →"}
            </button>
          </form>

          {/* Link login */}
          <div className="relative mt-7 border-t border-[#F0ECF6] pt-6">
            <p className="text-center text-sm text-[#827890]">
              Sudah punya akun?{" "}
              <Link
                href="/login"
                className="font-extrabold text-[#8060C8] transition hover:text-[#6246A5] hover:underline"
              >
                Masuk sekarang
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
