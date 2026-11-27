
"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const [role, setRole] = useState("student");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage(
          error.message === "Email not confirmed"
            ? "Email kamu belum diverifikasi. Silakan periksa kotak masuk email."
            : `Login gagal: ${error.message}`
        );
        return;
      }

      if (!data.user) {
        setMessage("Data akun tidak ditemukan. Silakan coba kembali.");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError) {
        console.error("ERROR MEMBACA PROFIL:", profileError);
        setMessage(
          `Gagal membaca profil: ${profileError.message} (Kode: ${profileError.code || "-"})`
        );
        return;
      }

      if (!profile) {
        console.error("PROFIL TIDAK DITEMUKAN:", data.user.id);
        setMessage(`Profil tidak ditemukan. ID akun: ${data.user.id}`);
        return;
      }

      if (profile.role !== "teacher" && profile.role !== "student") {
        setMessage("Jenis akun belum valid. Hubungi administrator NEXORA.");
        return;
      }

      if (profile.role !== role) {
        setMessage(
          `Akun ini terdaftar sebagai ${
            profile.role === "teacher" ? "guru" : "siswa"
          }. Silakan pilih jenis akun yang sesuai.`
        );
        return;
      }

      window.location.href =
        profile.role === "teacher" ? "/teacher" : "/courses";
    } catch (err) {
      console.error("ERROR LOGIN NEXORA:", err);
      setMessage(
        err instanceof Error
          ? `Terjadi kesalahan: ${err.message}`
          : "Terjadi kesalahan saat login. Silakan coba kembali."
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
        <section className="relative flex min-h-[390px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#7655BD] via-[#896BCB] to-[#A28ADE] p-8 text-white sm:p-11 md:min-h-[680px] md:p-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/20" />
          <div className="pointer-events-none absolute -right-5 -top-5 h-44 w-44 rounded-full border border-white/15" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#F9D7E5]/15 blur-2xl" />
          <div className="pointer-events-none absolute bottom-28 right-8 h-28 w-28 rounded-full bg-[#B9F0E5]/20 blur-2xl" />

          <Link href="/" className="relative z-10 w-fit text-3xl font-black tracking-tight">
            nexora<span className="text-[#FFE3A8]">.</span>
          </Link>

          <div className="relative z-10 my-10">
            <div className="mb-7 flex h-20 w-20 items-center justify-center rounded-[25px] border border-white/30 bg-white/15 text-4xl shadow-lg backdrop-blur-sm">
              ✨
            </div>

            <p className="mb-3 text-xs font-extrabold uppercase tracking-[3px] text-[#FFE3A8]">
              Welcome Back
            </p>

            <h1 className="max-w-md text-3xl font-black leading-tight sm:text-4xl">
              Welcome Back to Your Learning Space!
            </h1>

            <p className="mt-5 max-w-md text-sm leading-7 text-white/90 sm:text-base">
              Lanjutkan perjalanan belajarmu dan temukan pengalaman
              pembelajaran Fisika yang lebih menyenangkan bersama NEXORA.
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/20 bg-[#F7DDE8]/20 px-4 py-2 text-xs font-bold text-white">
                📚 Learn
              </span>
              <span className="rounded-full border border-white/20 bg-[#C9F0F2]/20 px-4 py-2 text-xs font-bold text-white">
                🔍 Explore
              </span>
              <span className="rounded-full border border-white/20 bg-[#FFE3A8]/20 px-4 py-2 text-xs font-bold text-white">
                🌱 Grow
              </span>
            </div>
          </div>

          <p className="relative z-10 text-xs font-semibold tracking-wide text-white/75">
            NEXORA Learning Management System
          </p>
        </section>

        {/* Panel kanan */}
        <section className="relative flex flex-col justify-center bg-[#FFFFFF] px-6 py-10 sm:px-10 md:px-12 md:py-14">
          <div className="pointer-events-none absolute right-8 top-8 h-16 w-16 rounded-full bg-[#FFF0D8]/70 blur-xl" />

          <div className="relative mb-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E9E2FA] text-2xl">
              👋
            </div>

            <h2 className="text-3xl font-black tracking-tight text-[#30264B]">
              Masuk Akun
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#827890]">
              Selamat datang kembali! Masuk untuk melanjutkan aktivitas
              pembelajaranmu di NEXORA.
            </p>
          </div>

          <form className="relative space-y-5" onSubmit={handleLogin}>
            <div>
              <label className="mb-3 block text-sm font-bold text-[#493D60]">
                Masuk sebagai
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("student")}
                  className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-3.5 text-sm font-bold transition-all ${
                    role === "student"
                      ? "border-[#8EBCEB] bg-[#EAF4FF] text-[#356B9F] shadow-sm"
                      : "border-[#E8E0F5] bg-[#FAF9FD] text-[#827890] hover:bg-[#F4F8FC]"
                  }`}
                >
                  <span className="text-lg">🎒</span>
                  Siswa
                </button>

                <button
                  type="button"
                  onClick={() => setRole("teacher")}
                  className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-3.5 text-sm font-bold transition-all ${
                    role === "teacher"
                      ? "border-[#E6A7BD] bg-[#FFF0F4] text-[#A94F73] shadow-sm"
                      : "border-[#E8E0F5] bg-[#FAF9FD] text-[#827890] hover:bg-[#FFF7F9]"
                  }`}
                >
                  <span className="text-lg">👩‍🏫</span>
                  Guru
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-bold text-[#493D60]">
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

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-bold text-[#493D60]">
                Password
              </label>
              <input
                id="password"
                type="password"
                name="password"
                required
                autoComplete="current-password"
                placeholder="Masukkan password"
                className="w-full rounded-2xl border border-[#E8E0F5] bg-[#FAF9FD] px-4 py-3.5 text-sm text-[#30264B] outline-none transition placeholder:text-[#AAA0B8] focus:border-[#9B82D5] focus:bg-white focus:ring-4 focus:ring-[#EDE6FA]"
              />
            </div>

            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-sm font-bold text-[#8060C8] transition hover:text-[#6246A5] hover:underline"
              >
                Lupa password?
              </Link>
            </div>

            {message && (
              <div
                role="alert"
                className="break-words rounded-2xl border border-red-200 bg-[#FFF1F1] px-4 py-3 text-sm leading-6 text-[#C24141]"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-[#7655BD] to-[#987BD5] py-4 text-sm font-extrabold tracking-wide text-white shadow-[0_8px_20px_rgba(118,85,189,0.24)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_25px_rgba(118,85,189,0.30)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? "Memproses..." : "Masuk Sekarang →"}
            </button>
          </form>

          <div className="relative mt-8 border-t border-[#F0ECF6] pt-6">
            <p className="text-center text-sm text-[#827890]">
              Belum punya akun?{" "}
              <Link
                href="/register"
                className="font-extrabold text-[#8060C8] transition hover:text-[#6246A5] hover:underline"
              >
                Daftar sekarang
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
