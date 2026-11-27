
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import StudentSidebar from "@/components/StudentSidebar";

type MessageType = "success" | "error" | "info";

export default function StudentSettingsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<MessageType>("info");

  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

      if (profileError || !profile || profile.role !== "student") {
        router.replace("/courses");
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

  function showMessage(text: string, type: MessageType = "info") {
    setMessage(text);
    setMessageType(type);
  }

  async function saveProfile() {
    if (!name.trim()) {
      showMessage("Nama lengkap tidak boleh kosong.", "error");
      return;
    }

    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: name.trim() })
      .eq("id", userId);

    if (error) {
      showMessage("Gagal menyimpan profil: " + error.message, "error");
    } else {
      showMessage("Profil berhasil diperbarui!", "success");
    }

    setSaving(false);
  }

  async function saveEmail() {
    if (!newEmail.trim()) {
      showMessage("Email tidak boleh kosong.", "error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
      showMessage("Format email belum valid.", "error");
      return;
    }

    setSaving(true);
    setMessage("");

    const { error } = await supabase.auth.updateUser({
      email: newEmail.trim(),
    });

    if (error) {
      showMessage("Gagal mengubah email: " + error.message, "error");
    } else {
      showMessage(
        "Permintaan perubahan email berhasil. Periksa email untuk konfirmasi jika diminta.",
        "success"
      );
    }

    setSaving(false);
  }

  async function savePassword() {
    if (newPassword.length < 6) {
      showMessage("Kata sandi minimal 6 karakter.", "error");
      return;
    }

    if (newPassword !== confirmPassword) {
      showMessage("Konfirmasi kata sandi tidak cocok.", "error");
      return;
    }

    setSaving(true);
    setMessage("");

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      showMessage("Gagal mengubah kata sandi: " + error.message, "error");
    } else {
      showMessage("Kata sandi berhasil diperbarui!", "success");
      setNewPassword("");
      setConfirmPassword("");
    }

    setSaving(false);
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      showMessage("Gagal keluar: " + error.message, "error");
      return;
    }

    if (typeof window !== "undefined") {
      sessionStorage.removeItem("nexora_teacher_preview");
    }

    router.replace("/login");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf8ff]">
        <div className="rounded-3xl border border-[#eee7f8] bg-white px-8 py-7 text-center shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8060c8] to-[#d477a1] text-2xl text-white">
            ⚙️
          </div>
          <p className="mt-4 font-bold text-[#8060c8]">
            Memuat pengaturan siswa...
          </p>
          <p className="mt-1 text-xs text-[#968ba6]">
            Menyiapkan informasi akun NEXORA
          </p>
        </div>
      </main>
    );
  }

  const messageStyle =
    messageType === "success"
      ? "border-green-200 bg-green-50 text-green-700"
      : messageType === "error"
        ? "border-red-200 bg-red-50 text-red-700"
        : "border-purple-200 bg-purple-50 text-purple-700";

  return (
    <main className="min-h-screen bg-[#faf8ff] text-[#30264b]">
      <StudentSidebar onLogout={handleLogout} />

      <div className="min-h-screen p-5 md:ml-64 md:p-8">
        <div className="mx-auto max-w-6xl">

          {/* NAVIGASI */}

          <Link
            href="/courses"
            className="inline-flex items-center gap-2 rounded-xl border border-[#eee7f8] bg-white px-4 py-2.5 text-sm font-bold text-[#8060c8] shadow-sm transition hover:bg-[#f5f0ff]"
          >
            <span>←</span>
            Kembali ke Dashboard
          </Link>

          {/* HERO */}

          <section className="relative mt-6 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#8060c8] via-[#9d80d9] to-[#d477a1] p-7 text-white shadow-lg md:p-9">
            <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10" />
            <div className="absolute -bottom-24 right-44 h-52 w-52 rounded-full bg-white/10" />
            <div className="absolute right-10 top-10 text-6xl opacity-20">
              ⚙️
            </div>

            <div className="relative max-w-2xl">
              <span className="rounded-full bg-white/20 px-4 py-2 text-xs font-bold tracking-widest text-white">
                STUDENT SETTINGS
              </span>

              <h1 className="mt-5 text-3xl font-black md:text-4xl">
                Pengaturan Akun
              </h1>

              <p className="mt-3 text-sm leading-7 text-white/90 md:text-base">
                Kelola informasi pribadi, email, dan keamanan akunmu.
                Sesuaikan pengalaman belajar agar lebih nyaman bersama NEXORA.
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <span className="rounded-xl bg-white/20 px-4 py-2 text-xs font-bold text-white">
                  👤 Profil Siswa
                </span>
                <span className="rounded-xl bg-white/20 px-4 py-2 text-xs font-bold text-white">
                  🔐 Keamanan
                </span>
                <span className="rounded-xl bg-white/20 px-4 py-2 text-xs font-bold text-white">
                  🎨 Preferensi
                </span>
              </div>
            </div>
          </section>

          {/* STATUS */}

          {message && (
            <div
              className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 text-sm font-medium ${messageStyle}`}
            >
              <span className="text-lg">
                {messageType === "success"
                  ? "✓"
                  : messageType === "error"
                    ? "!"
                    : "ℹ"}
              </span>
              <p className="leading-6">{message}</p>
            </div>
          )}

          {/* RINGKASAN AKUN */}

          <section className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-[#eee7f8] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e9ddff] to-[#d9e8ff] text-2xl">
                  👤
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#968ba6]">
                    NAMA PENGGUNA
                  </p>
                  <p className="mt-1 truncate text-lg font-black text-[#30264b]">
                    {name || "Nama belum diatur"}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[#eee7f8] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ffe1ed] to-[#ffe9d9] text-2xl">
                  🎓
                </div>
                <div>
                  <p className="text-xs font-bold text-[#968ba6]">
                    JENIS AKUN
                  </p>
                  <p className="mt-1 text-lg font-black text-[#d477a1]">
                    Siswa NEXORA
                  </p>
                </div>
              </div>
            </div>
          </section>

          <div className="mt-7 grid items-start gap-6 xl:grid-cols-[1fr_300px]">

            {/* KOLOM UTAMA */}

            <div className="space-y-6">

              {/* INFORMASI AKUN */}

              <section className="overflow-hidden rounded-[26px] border border-[#eee7f8] bg-white shadow-sm">
                <div className="flex items-center gap-4 border-b border-[#f0ebf7] bg-gradient-to-r from-[#f7f2ff] to-white p-5 md:p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9ddff] text-2xl">
                    👤
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-[#30264b]">
                      Informasi Akun
                    </h2>
                    <p className="mt-1 text-xs text-[#968ba6]">
                      Perbarui informasi profil akun siswa.
                    </p>
                  </div>
                </div>

                <div className="space-y-5 p-5 md:p-6">
                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#514565]">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Masukkan nama lengkap"
                      className="w-full rounded-2xl border border-[#e9e1f5] bg-[#fcfbff] px-4 py-3.5 text-sm text-[#30264b] outline-none transition placeholder:text-[#aaa0b8] focus:border-[#a88cdb] focus:ring-4 focus:ring-[#8060c8]/10"
                    />
                    <p className="mt-2 text-xs text-[#968ba6]">
                      Nama ini digunakan untuk menampilkan identitasmu di
                      lingkungan belajar NEXORA.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#514565]">
                      ID Akun
                    </label>
                    <div className="flex flex-col gap-2 rounded-2xl border border-[#eee7f8] bg-[#f8f5ff] p-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="break-all text-xs font-medium text-[#75698a]">
                        {userId}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard
                            .writeText(userId)
                            .then(() =>
                              showMessage("ID akun berhasil disalin.", "success")
                            )
                            .catch(() =>
                              showMessage("Tidak dapat menyalin ID akun.", "error")
                            );
                        }}
                        className="shrink-0 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#8060c8] shadow-sm"
                      >
                        Salin ID
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f0ebf7] pt-5">
                    <p className="text-xs text-[#968ba6]">
                      Pastikan nama sudah benar sebelum menyimpan.
                    </p>

                    <button
                      onClick={saveProfile}
                      disabled={saving || !name.trim()}
                      className="rounded-xl bg-gradient-to-r from-[#8060c8] to-[#a98de0] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? "Menyimpan..." : "✓ Simpan Profil"}
                    </button>
                  </div>
                </div>
              </section>

              {/* EMAIL */}

              <section className="overflow-hidden rounded-[26px] border border-[#eee7f8] bg-white shadow-sm">
                <div className="flex items-center gap-4 border-b border-[#f0ebf7] bg-gradient-to-r from-[#fff2f7] to-white p-5 md:p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ffe1ed] text-2xl">
                    📧
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-[#30264b]">
                      Pengaturan Email
                    </h2>
                    <p className="mt-1 text-xs text-[#968ba6]">
                      Kelola alamat email untuk masuk ke NEXORA.
                    </p>
                  </div>
                </div>

                <div className="space-y-5 p-5 md:p-6">
                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#514565]">
                      Email Saat Ini
                    </label>
                    <input
                      type="email"
                      value={email}
                      disabled
                      className="w-full rounded-2xl border border-[#eee7f8] bg-[#f8f5ff] px-4 py-3.5 text-sm text-[#968ba6]"
                    />
                    <p className="mt-2 text-xs text-[#968ba6]">
                      Email yang sedang terhubung dengan akunmu.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#514565]">
                      Email Baru
                    </label>
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="Masukkan email baru"
                      className="w-full rounded-2xl border border-[#e9e1f5] bg-[#fcfbff] px-4 py-3.5 text-sm text-[#30264b] outline-none transition placeholder:text-[#aaa0b8] focus:border-[#d477a1] focus:ring-4 focus:ring-[#d477a1]/10"
                    />
                  </div>

                  <div className="rounded-2xl bg-[#fff5f9] p-4">
                    <p className="text-xs leading-6 text-[#a85e82]">
                      💡 Perubahan email mungkin memerlukan konfirmasi melalui
                      email baru atau email lama sesuai pengaturan autentikasi
                      Supabase.
                    </p>
                  </div>

                  <div className="flex justify-end border-t border-[#f0ebf7] pt-5">
                    <button
                      onClick={saveEmail}
                      disabled={
                        saving ||
                        !newEmail.trim() ||
                        newEmail.trim() === email
                      }
                      className="rounded-xl bg-gradient-to-r from-[#d477a1] to-[#e9a4bd] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? "Memproses..." : "Ubah Email"}
                    </button>
                  </div>
                </div>
              </section>

              {/* KEAMANAN */}

              <section className="overflow-hidden rounded-[26px] border border-[#eee7f8] bg-white shadow-sm">
                <div className="flex items-center gap-4 border-b border-[#f0ebf7] bg-gradient-to-r from-[#eef6ff] to-white p-5 md:p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#dcecff] text-2xl">
                    🔒
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-[#30264b]">
                      Keamanan Akun
                    </h2>
                    <p className="mt-1 text-xs text-[#968ba6]">
                      Perbarui kata sandi untuk menjaga keamanan akun.
                    </p>
                  </div>
                </div>

                <div className="space-y-5 p-5 md:p-6">
                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#514565]">
                      Kata Sandi Baru
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimal 6 karakter"
                        className="w-full rounded-2xl border border-[#e9e1f5] bg-[#fcfbff] px-4 py-3.5 pr-16 text-sm text-[#30264b] outline-none transition placeholder:text-[#aaa0b8] focus:border-[#7da8dc] focus:ring-4 focus:ring-[#7da8dc]/10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#8060c8]"
                      >
                        {showPassword ? "Sembunyikan" : "Lihat"}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#514565]">
                      Konfirmasi Kata Sandi
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Ulangi kata sandi baru"
                        className="w-full rounded-2xl border border-[#e9e1f5] bg-[#fcfbff] px-4 py-3.5 pr-16 text-sm text-[#30264b] outline-none transition placeholder:text-[#aaa0b8] focus:border-[#7da8dc] focus:ring-4 focus:ring-[#7da8dc]/10"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#8060c8]"
                      >
                        {showConfirmPassword ? "Sembunyikan" : "Lihat"}
                      </button>
                    </div>
                  </div>

                  {newPassword && (
                    <div className="rounded-2xl bg-[#f1f7ff] p-4">
                      <p className="text-xs font-bold text-[#527eaf]">
                        Pemeriksaan Kata Sandi
                      </p>
                      <div className="mt-3 space-y-2 text-xs">
                        <p
                          className={
                            newPassword.length >= 6
                              ? "text-green-600"
                              : "text-[#968ba6]"
                          }
                        >
                          {newPassword.length >= 6 ? "✓" : "○"} Minimal 6
                          karakter
                        </p>
                        <p
                          className={
                            confirmPassword &&
                            newPassword === confirmPassword
                              ? "text-green-600"
                              : "text-[#968ba6]"
                          }
                        >
                          {confirmPassword &&
                          newPassword === confirmPassword
                            ? "✓"
                            : "○"}{" "}
                          Konfirmasi kata sandi cocok
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end border-t border-[#f0ebf7] pt-5">
                    <button
                      onClick={savePassword}
                      disabled={
                        saving || !newPassword || !confirmPassword
                      }
                      className="rounded-xl bg-gradient-to-r from-[#5f9bd6] to-[#83b9e8] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? "Memproses..." : "🔐 Perbarui Kata Sandi"}
                    </button>
                  </div>
                </div>
              </section>

              {/* TAMPILAN */}

              <section className="overflow-hidden rounded-[26px] border border-[#eee7f8] bg-white shadow-sm">
                <div className="flex items-center gap-4 border-b border-[#f0ebf7] bg-gradient-to-r from-[#f0fff8] to-white p-5 md:p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#d9f5e8] text-2xl">
                    🎨
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-[#30264b]">
                      Tampilan
                    </h2>
                    <p className="mt-1 text-xs text-[#968ba6]">
                      Informasi ruang belajar siswa.
                    </p>
                  </div>
                </div>

                <div className="p-5 md:p-6">
                  <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#dcefe5] bg-gradient-to-r from-[#f0fff8] to-[#f5faff] p-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                      🎓
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-black text-[#356c54]">
                        Mode Siswa
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[#688b7a]">
                        Kamu sedang menggunakan ruang belajar siswa NEXORA.
                      </p>
                    </div>

                    <span className="rounded-full bg-[#d9f5e8] px-4 py-2 text-xs font-bold text-[#27845b]">
                      Aktif
                    </span>
                  </div>

                  <p className="mt-4 text-xs leading-6 text-[#968ba6]">
                    Tampilan ini mengikuti desain ruang belajar NEXORA.
                    Pengaturan tema tambahan belum diaktifkan.
                  </p>
                </div>
              </section>

            </div>

            {/* SIDEBAR KANAN */}

            <aside className="space-y-5 xl:sticky xl:top-7">

              <section className="rounded-3xl border border-[#eee7f8] bg-white p-5 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8060c8] to-[#d477a1] text-2xl text-white">
                  ✨
                </div>

                <h3 className="mt-4 font-black text-[#30264b]">
                  Pengaturan Akun
                </h3>

                <p className="mt-2 text-xs leading-6 text-[#968ba6]">
                  Pastikan informasi akunmu selalu benar dan kata sandi tetap
                  terjaga.
                </p>

                <div className="mt-5 space-y-3">
                  <div className="flex items-center gap-3 rounded-xl bg-[#f8f5ff] p-3">
                    <span className="text-lg">👤</span>
                    <span className="text-xs font-bold text-[#75698a]">
                      Informasi Profil
                    </span>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-[#fff3f8] p-3">
                    <span className="text-lg">📧</span>
                    <span className="text-xs font-bold text-[#a85e82]">
                      Email Akun
                    </span>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-[#eef6ff] p-3">
                    <span className="text-lg">🔐</span>
                    <span className="text-xs font-bold text-[#527eaf]">
                      Keamanan Akun
                    </span>
                  </div>
                </div>
              </section>

              <section className="rounded-3xl border border-[#eee7f8] bg-gradient-to-br from-[#fff3f8] to-[#fffafc] p-5">
                <div className="text-3xl">💡</div>
                <h3 className="mt-3 font-black text-[#a85e82]">
                  Tips Keamanan
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-6 text-[#896b7b]">
                  <li>• Gunakan kata sandi yang tidak mudah ditebak.</li>
                  <li>• Jangan membagikan kata sandi kepada orang lain.</li>
                  <li>• Pastikan email akun selalu aktif.</li>
                  <li>• Keluar dari akun jika memakai perangkat bersama.</li>
                </ul>
              </section>

              <section className="rounded-3xl border border-[#eee7f8] bg-white p-5 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9ddff] text-2xl">
                  ℹ️
                </div>

                <h3 className="mt-4 font-black text-[#30264b]">
                  Tentang NEXORA
                </h3>

                <p className="mt-2 text-sm font-bold text-[#8060c8]">
                  NEXORA – Learning Management System
                </p>

                <p className="mt-2 text-xs leading-6 text-[#968ba6]">
                  Learning beyond boundaries.
                </p>

                <div className="mt-4 rounded-xl bg-[#f8f5ff] p-3 text-xs text-[#8060c8]">
                  © {new Date().getFullYear()} NEXORA
                </div>
              </section>

            </aside>
          </div>

          <footer className="mt-10 border-t border-[#eee7f8] py-6 text-center">
            <p className="text-xs font-bold text-[#8060c8]">
              NEXORA · Learning beyond boundaries
            </p>
            <p className="mt-1 text-[11px] text-[#968ba6]">
              Ruang belajar digital untuk pengalaman belajar yang lebih baik.
            </p>
          </footer>
        </div>
      </div>
    </main>
  );
}
