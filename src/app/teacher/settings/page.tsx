
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TeacherSidebar from "@/components/TeacherSidebar";
import ModeSwitcher from "@/components/ModeSwitcher";

export default function TeacherSettingsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    async function loadSettings() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        router.replace("/login");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, role")
        .eq("id", user.id)
        .single();

      if (profileError || !profile || profile.role !== "teacher") {
        router.replace("/teacher");
        return;
      }

      setUserId(user.id);
      setName(profile.full_name || "");
      setEmail(user.email || "");
      setNewEmail(user.email || "");
      setLoading(false);
    }

    loadSettings();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  async function saveProfile() {
    if (!name.trim()) {
      setMessage("Nama tidak boleh kosong.");
      return;
    }

    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: name.trim() })
      .eq("id", userId);

    if (error) {
      setMessage("Gagal menyimpan profil: " + error.message);
    } else {
      setMessage("Profil berhasil diperbarui.");
    }

    setSaving(false);
  }

  async function saveEmail() {
    if (!newEmail.trim()) {
      setMessage("Email tidak boleh kosong.");
      return;
    }

    setSaving(true);
    setMessage("");

    const { error } = await supabase.auth.updateUser({
      email: newEmail.trim(),
    });

    if (error) {
      setMessage("Gagal mengubah email: " + error.message);
    } else {
      setMessage(
        "Permintaan perubahan email berhasil. Periksa email untuk konfirmasi jika diminta."
      );
    }

    setSaving(false);
  }

  async function savePassword() {
    if (newPassword.length < 6) {
      setMessage("Kata sandi minimal 6 karakter.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setSaving(true);
    setMessage("");

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      setMessage("Gagal mengubah kata sandi: " + error.message);
    } else {
      setMessage("Kata sandi berhasil diperbarui.");
      setNewPassword("");
      setConfirmPassword("");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff]">
        <div className="rounded-3xl border border-purple-100 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-purple-100 border-t-purple-500" />
          <p className="text-sm font-semibold text-purple-600">
            Memuat pengaturan...
          </p>
        </div>
      </main>
    );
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
              Pengaturan ⚙️
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Kelola informasi akun, keamanan, dan preferensi penggunaan NEXORA.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ModeSwitcher />
          </div>
        </header>

        {/* HERO BANNER */}
        <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl shadow-purple-200/50 sm:p-10">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-1/3 h-52 w-52 rounded-full bg-pink-200/10" />
          <div className="pointer-events-none absolute right-20 top-10 h-16 w-16 rounded-full border border-white/20" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex rounded-full border border-white/20 bg-white/15 px-4 py-2 text-[10px] font-bold tracking-[1.5px] text-purple-50">
              ACCOUNT & PREFERENCES
            </span>

            <h2 className="mt-5 text-2xl font-extrabold sm:text-3xl">
              Kelola Akun NEXORA-mu! ✨
            </h2>

            <p className="mt-3 text-sm leading-7 text-purple-50">
              Atur informasi pribadi, perbarui keamanan akun, dan sesuaikan
              tampilan agar pengalaman menggunakan NEXORA semakin nyaman.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-xl border border-white/20 bg-white/15 px-4 py-2.5 text-xs font-semibold">
                👤 Profil Guru
              </span>
              <span className="rounded-xl border border-white/20 bg-white/15 px-4 py-2.5 text-xs font-semibold">
                🔒 Keamanan
              </span>
              <span className="rounded-xl border border-white/20 bg-white/15 px-4 py-2.5 text-xs font-semibold">
                🎨 Preferensi
              </span>
            </div>
          </div>
        </section>

        {/* STATUS MESSAGE */}
        {message && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-purple-100 bg-white p-4 shadow-sm">
            <span className="text-xl">ℹ️</span>
            <p className="text-sm leading-6 text-purple-700">{message}</p>
          </div>
        )}

        {/* SETTINGS CONTENT */}
        <div className="space-y-6">
          {/* ACCOUNT PROFILE */}
          <section className="overflow-hidden rounded-[26px] border border-violet-100 bg-white shadow-sm">
            <div className="border-b border-violet-100 bg-gradient-to-r from-violet-50 to-purple-100 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                  👤
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-violet-600">
                    ACCOUNT INFORMATION
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-slate-800">
                    Informasi Akun
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Perbarui informasi profil guru.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Nama Lengkap
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-purple-100 bg-[#FCFAFF] px-4 py-3.5 text-sm outline-none transition focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                  placeholder="Nama lengkap"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  ID Akun
                </label>
                <div className="rounded-xl border border-dashed border-violet-200 bg-violet-50/70 px-4 py-3.5 text-xs text-slate-500">
                  <p className="break-all font-mono">{userId}</p>
                </div>
                <p className="mt-2 text-[11px] text-slate-400">
                  ID akun digunakan sebagai identitas unik akun guru.
                </p>
              </div>

              <button
                onClick={saveProfile}
                disabled={saving}
                className="rounded-xl bg-gradient-to-r from-[#7955C8] to-[#A16DDB] px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-purple-200 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan Profil →"}
              </button>
            </div>
          </section>

          {/* EMAIL SETTINGS */}
          <section className="overflow-hidden rounded-[26px] border border-sky-100 bg-white shadow-sm">
            <div className="border-b border-sky-100 bg-gradient-to-r from-sky-50 to-cyan-100 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                  📧
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-sky-600">
                    EMAIL PREFERENCES
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-slate-800">
                    Pengaturan Email
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Kelola email yang digunakan untuk masuk ke NEXORA.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Email Saat Ini
                </label>
                <input
                  value={email}
                  disabled
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Email Baru
                </label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full rounded-xl border border-sky-100 bg-[#F8FCFF] px-4 py-3.5 text-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  placeholder="Masukkan email baru"
                />
              </div>

              <button
                onClick={saveEmail}
                disabled={saving || newEmail.trim() === email}
                className="rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-sky-100 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Memproses..." : "Ubah Email →"}
              </button>
            </div>
          </section>

          {/* PASSWORD SETTINGS */}
          <section className="overflow-hidden rounded-[26px] border border-rose-100 bg-white shadow-sm">
            <div className="border-b border-rose-100 bg-gradient-to-r from-rose-50 to-pink-100 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                  🔒
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-rose-600">
                    ACCOUNT SECURITY
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-slate-800">
                    Keamanan Akun
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Perbarui kata sandi untuk menjaga keamanan akun.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Kata Sandi Baru
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-rose-100 bg-[#FFFAFC] px-4 py-3.5 text-sm outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                  placeholder="Minimal 6 karakter"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Konfirmasi Kata Sandi
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-rose-100 bg-[#FFFAFC] px-4 py-3.5 text-sm outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                  placeholder="Ulangi kata sandi baru"
                />
              </div>

              <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                <p className="text-xs leading-5 text-amber-700">
                  💡 Gunakan kata sandi yang kuat dan jangan membagikannya
                  kepada orang lain.
                </p>
              </div>

              <button
                onClick={savePassword}
                disabled={saving || !newPassword || !confirmPassword}
                className="rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-pink-100 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Memproses..." : "Perbarui Kata Sandi →"}
              </button>
            </div>
          </section>

          {/* APPEARANCE SETTINGS */}
          <section className="overflow-hidden rounded-[26px] border border-indigo-100 bg-white shadow-sm">
            <div className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50 to-blue-100 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                  🎨
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-indigo-600">
                    DISPLAY PREFERENCES
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-slate-800">
                    Tampilan
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Atur mode tampilan NEXORA sesuai preferensi.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <ModeSwitcher />
            </div>
          </section>

          {/* ABOUT NEXORA */}
          <section className="relative overflow-hidden rounded-[26px] border border-purple-100 bg-gradient-to-br from-white via-[#faf7ff] to-[#fff3fa] p-6 shadow-sm">
            <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-purple-100/60" />

            <div className="relative flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-pink-400 text-2xl text-white shadow-md shadow-purple-200">
                ✨
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-purple-600">
                  ABOUT THE PLATFORM
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-slate-800">
                  Tentang NEXORA
                </h2>
                <p className="mt-2 text-sm font-semibold text-purple-700">
                  NEXORA – Learning Management System.
                </p>
                <p className="mt-1 text-xs leading-6 text-slate-500">
                  Platform pembelajaran digital untuk mendukung proses
                  pembelajaran fisika yang interaktif, terarah, dan
                  bermakna.
                </p>
                <p className="mt-3 text-xs font-bold text-pink-500">
                  Learning beyond boundaries.
                </p>
              </div>
            </div>
          </section>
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
