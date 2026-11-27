
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import StudentSidebar from "@/components/StudentSidebar";

type Profile = {
  id: string;
  full_name: string | null;
  role: string;
  created_at: string;
  avatar_url: string | null;
};

type QuizAttempt = {
  id: number;
  quiz_id: number;
  score: number | null;
  correct_count: number;
  total_questions: number;
  submitted_at: string;
};

const avatars = [
  "🦊", "🐼", "🐱", "🐻", "🐸",
  "🐰", "🦁", "🐯", "🐨", "🐧",
  "🦄", "🐵", "🐺", "🐥", "🐙",
  "🦋", "🐢", "🐬", "🦉", "🐳",
];

export default function StudentProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState("");
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);

  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("🦊");

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [activityError, setActivityError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        window.location.replace("/login");
        return;
      }

      setEmail(user.email || "");

      const [profileResult, attemptsResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, role, created_at, avatar_url")
          .eq("id", user.id)
          .maybeSingle(),

        supabase
          .from("quiz_attempts")
          .select(
            "id, quiz_id, score, correct_count, total_questions, submitted_at"
          )
          .eq("student_id", user.id)
          .order("submitted_at", { ascending: false }),
      ]);

      if (profileResult.error) {
        setProfileError(profileResult.error.message);
      } else if (profileResult.data) {
        const data = profileResult.data as Profile;

        setProfile(data);
        setFullName(data.full_name || "");
        setAvatarUrl(data.avatar_url || "");

        if (data.avatar_url?.startsWith("avatar:")) {
          setSelectedAvatar(data.avatar_url.replace("avatar:", ""));
        }

        setPreview(
          data.avatar_url?.startsWith("avatar:")
            ? ""
            : data.avatar_url || ""
        );
      } else {
        setProfileError("Data profil belum ditemukan.");
      }

      if (attemptsResult.error) {
        setActivityError(attemptsResult.error.message);
      } else {
        setAttempts((attemptsResult.data || []) as QuizAttempt[]);
      }

      setLoading(false);
    }

    loadProfile();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    sessionStorage.removeItem("nexora_teacher_preview");
    window.location.href = "/login";
  }

  function handlePhotoChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setProfileError("Gunakan foto dengan format JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setProfileError("Ukuran foto maksimal 5 MB.");
      event.target.value = "";
      return;
    }

    setProfileError("");
    setSuccessMessage("");
    setPhotoFile(file);
    setPreview(URL.createObjectURL(file));
    setAvatarUrl("");
  }

  function handleAvatarSelect(avatar: string) {
    setSelectedAvatar(avatar);
    setPhotoFile(null);
    setPreview("");
    setAvatarUrl("");
    setProfileError("");
    setSuccessMessage("");
  }

  function cancelEdit() {
    setFullName(profile?.full_name || "");
    setAvatarUrl(profile?.avatar_url || "");
    setPhotoFile(null);

    if (profile?.avatar_url?.startsWith("avatar:")) {
      setSelectedAvatar(profile.avatar_url.replace("avatar:", ""));
      setPreview("");
    } else {
      setPreview(profile?.avatar_url || "");
    }

    setProfileError("");
    setSuccessMessage("");
    setEditMode(false);
  }

  async function handleSaveProfile() {
    if (!profile) return;

    if (!fullName.trim()) {
      setProfileError("Nama lengkap tidak boleh kosong.");
      return;
    }

    setSaving(true);
    setProfileError("");
    setSuccessMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
      }

      if (profile.role !== "student") {
        throw new Error(
          "Edit profil hanya tersedia untuk akun siswa. Gunakan akun siswa asli, bukan mode pratinjau guru."
        );
      }

      let newAvatarUrl = avatarUrl;

      if (photoFile) {
        const extension =
          photoFile.name.split(".").pop()?.toLowerCase() || "jpg";

        const filePath = `${user.id}/${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("profile-photos")
          .upload(filePath, photoFile, {
            contentType: photoFile.type,
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: publicData } = supabase.storage
          .from("profile-photos")
          .getPublicUrl(filePath);

        newAvatarUrl = publicData.publicUrl;
      } else if (!preview && !avatarUrl) {
        newAvatarUrl = `avatar:${selectedAvatar}`;
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          avatar_url: newAvatarUrl,
        })
        .eq("id", user.id);

      if (updateError) throw updateError;

      setAvatarUrl(newAvatarUrl);
      setPhotoFile(null);

      setProfile({
        ...profile,
        full_name: fullName.trim(),
        avatar_url: newAvatarUrl,
      });

      setPreview(
        newAvatarUrl.startsWith("avatar:") ? "" : newAvatarUrl
      );

      if (newAvatarUrl.startsWith("avatar:")) {
        setSelectedAvatar(newAvatarUrl.replace("avatar:", ""));
      }

      setSuccessMessage("Profil berhasil diperbarui!");
      setEditMode(false);
    } catch (error) {
      setProfileError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan profil."
      );
    } finally {
      setSaving(false);
    }
  }

  const averageScore =
    attempts.length > 0
      ? attempts.reduce(
          (total, item) => total + Number(item.score || 0),
          0
        ) / attempts.length
      : 0;

  const totalCorrect = attempts.reduce(
    (total, item) => total + (item.correct_count || 0),
    0
  );

  const totalQuestions = attempts.reduce(
    (total, item) => total + (item.total_questions || 0),
    0
  );

  function formatDate(date: string) {
    return new Date(date).toLocaleString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function renderProfilePhoto(size = "h-28 w-28") {
    const currentAvatar = profile?.avatar_url || avatarUrl;

    if (editMode && photoFile && preview) {
      return (
        <img
          src={preview}
          alt="Preview foto profil"
          className={`${size} rounded-full border-4 border-white object-cover shadow-lg`}
        />
      );
    }

    if (editMode && !photoFile && !avatarUrl) {
      return (
        <div
          className={`${size} flex items-center justify-center rounded-full border-4 border-white bg-white/80 text-5xl shadow-lg`}
        >
          {selectedAvatar}
        </div>
      );
    }

    if (currentAvatar?.startsWith("avatar:")) {
      return (
        <div
          className={`${size} flex items-center justify-center rounded-full border-4 border-white bg-white/80 text-5xl shadow-lg`}
        >
          {currentAvatar.replace("avatar:", "")}
        </div>
      );
    }

    if (currentAvatar) {
      return (
        <img
          src={currentAvatar}
          alt="Foto profil siswa"
          className={`${size} rounded-full border-4 border-white object-cover shadow-lg`}
        />
      );
    }

    return (
      <div
        className={`${size} flex items-center justify-center rounded-full border-4 border-white bg-white/80 text-5xl font-extrabold text-purple-700 shadow-lg`}
      >
        {(profile?.full_name || "S").charAt(0).toUpperCase()}
      </div>
    );
  }

  const joinedDate = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Belum tersedia";

  const activityStats = [
    {
      icon: "📝",
      label: "Kuis Dikerjakan",
      value: attempts.length,
      description: "Total pengerjaan tercatat",
      card: "from-violet-100 via-white to-purple-100",
      border: "border-violet-200",
      bg: "bg-violet-100",
      color: "from-violet-500 to-purple-500",
    },
    {
      icon: "⭐",
      label: "Rata-rata Nilai",
      value: attempts.length ? averageScore.toFixed(1) : "—",
      description: "Berdasarkan seluruh kuis",
      card: "from-pink-100 via-white to-rose-100",
      border: "border-pink-200",
      bg: "bg-pink-100",
      color: "from-pink-500 to-rose-400",
    },
    {
      icon: "✅",
      label: "Jawaban Benar",
      value: `${totalCorrect}/${totalQuestions}`,
      description: "Total jawaban benar dari semua kuis",
      card: "from-emerald-100 via-white to-teal-100",
      border: "border-emerald-200",
      bg: "bg-emerald-100",
      color: "from-emerald-500 to-teal-400",
    },
  ];

  const accountItems = [
    {
      icon: "👤",
      label: "Nama Lengkap",
      value: profile?.full_name || "Belum tersedia",
      card: "from-violet-100 via-white to-purple-100",
      border: "border-violet-200",
      bg: "bg-violet-100",
    },
    {
      icon: "✉️",
      label: "Email Akun",
      value: email || "Belum tersedia",
      card: "from-pink-100 via-white to-rose-100",
      border: "border-pink-200",
      bg: "bg-pink-100",
    },
    {
      icon: "🎓",
      label: "Jenis Akun",
      value: profile?.role || "Belum tersedia",
      card: "from-cyan-100 via-white to-sky-100",
      border: "border-cyan-200",
      bg: "bg-cyan-100",
    },
    {
      icon: "📅",
      label: "Tanggal Bergabung",
      value: joinedDate,
      card: "from-emerald-100 via-white to-teal-100",
      border: "border-emerald-200",
      bg: "bg-emerald-100",
    },
  ];

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-100 via-pink-50 to-cyan-100">
        <div className="text-center bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-xl border border-white">
          <div className="w-14 h-14 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-purple-700 font-semibold">
            Memuat profil NEXORA...
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Menyiapkan profil dan aktivitas belajarmu
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-slate-800">
      <div className="flex min-h-screen">
        <StudentSidebar onLogout={handleLogout} />

        <section className="flex-1 min-w-0 lg:ml-64 p-4 sm:p-6 xl:p-9">
          {/* HEADER MOBILE */}
          <div className="lg:hidden flex items-center justify-between mb-6">
            <Link href="/courses" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 via-purple-500 to-pink-400 flex items-center justify-center text-white text-xl shadow-lg">
                ✦
              </div>
              <span className="text-2xl font-extrabold text-purple-800">
                nexora<span className="text-pink-400">.</span>
              </span>
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-xl bg-rose-50 border border-rose-100 px-3 py-2 text-sm font-bold text-rose-600"
            >
              ↪ Keluar
            </button>
          </div>

          {/* HEADER */}
          <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-purple-600 mb-1">
                <span>✦</span> STUDENT WORKSPACE
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-800">
                Profil dan Aktivitas Belajar
              </h1>

              <p className="text-sm text-gray-500 mt-1">
                Kenali perkembangan dan perjalanan belajarmu di NEXORA.
              </p>
            </div>

            <Link
              href="/student/profile"
              title="Profil siswa"
              className="flex items-center gap-3 rounded-2xl bg-white/90 border border-purple-200 p-2 pr-4 shadow-md shadow-purple-100"
            >
              <div className="w-10 h-10 rounded-xl overflow-hidden ring-2 ring-purple-200 bg-gradient-to-br from-orange-200 to-pink-200 flex items-center justify-center text-2xl">
                {renderProfilePhoto("h-10 w-10 rounded-xl border-0 shadow-none")}
              </div>

              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-700 max-w-[130px] truncate">
                  {profile?.full_name || "Siswa"}
                </p>
                <p className="text-[10px] text-purple-500">Akun Siswa</p>
              </div>

              <span className="text-purple-400 text-xs">⌄</span>
            </Link>
          </header>

          {/* HERO PROFIL */}
          <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 sm:p-10 text-white mb-8 shadow-xl shadow-purple-200/70">
            <div className="pointer-events-none absolute -right-12 -top-20 w-72 h-72 rounded-full bg-white/15" />
            <div className="pointer-events-none absolute right-24 -bottom-32 w-64 h-64 rounded-full bg-pink-200/20" />
            <div className="pointer-events-none absolute right-12 top-10 text-7xl opacity-25 hidden sm:block">
              ✦
            </div>
            <div className="pointer-events-none absolute right-44 top-32 text-4xl opacity-20 hidden sm:block">
              ✧
            </div>
            <div className="pointer-events-none absolute right-72 -top-5 text-5xl opacity-15 hidden sm:block">
              ✦
            </div>

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 border border-white/30 px-4 py-1.5 text-xs font-semibold backdrop-blur-sm">
                ✨ STUDENT PROFILE
              </div>

              <div className="mt-6 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
                <div className="shrink-0">
                  {renderProfilePhoto("h-28 w-28 sm:h-32 sm:w-32")}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm text-purple-100">
                    Selamat datang di ruang profilmu,
                  </p>

                  <h2 className="text-3xl sm:text-4xl font-extrabold mt-1 tracking-tight break-words">
                    {profile?.full_name || "Siswa NEXORA"}
                  </h2>

                  <p className="text-sm sm:text-base text-white/90 mt-3 break-all">
                    {email || "Email belum tersedia"}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-5">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/20 border border-white/30 px-4 py-2 text-xs font-semibold">
                      🎓 {profile?.role || "Siswa"}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/20 border border-white/30 px-4 py-2 text-xs font-semibold">
                      💜 Member NEXORA
                    </span>
                  </div>
                </div>

                {!editMode && (
                  <button
                    onClick={() => setEditMode(true)}
                    className="shrink-0 inline-flex items-center gap-2 rounded-xl border border-white/80 bg-white px-5 py-3 text-sm font-extrabold !text-[#32145f] shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-100"
                  >
                    ✏️ Edit Profil
                  </button>
                )}
              </div>

              <div className="relative mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-white/20 pt-6">
                <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
                  <p className="text-xs text-white/75">Tanggal Bergabung</p>
                  <p className="mt-1 font-bold">{joinedDate}</p>
                </div>

                <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
                  <p className="text-xs text-white/75">Kuis Dikerjakan</p>
                  <p className="mt-1 text-xl font-extrabold">
                    {attempts.length} Kuis
                  </p>
                </div>

                <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
                  <p className="text-xs text-white/75">Rata-rata Nilai</p>
                  <p className="mt-1 text-xl font-extrabold">
                    {attempts.length ? averageScore.toFixed(1) : "—"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* NOTIFIKASI */}
          {profileError && (
            <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
              <p className="font-bold">Terjadi kesalahan</p>
              <p className="mt-1">{profileError}</p>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-700">
              <p className="font-bold">✅ Berhasil!</p>
              <p className="mt-1">{successMessage}</p>
            </div>
          )}

          {/* FORM EDIT PROFIL */}
          {editMode && (
            <section className="mb-10">
              <div className="flex items-end justify-between gap-3 mb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                    Manage Profile
                  </p>
                  <h2 className="text-xl font-extrabold text-slate-800 mt-1">
                    Edit Profil
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Perbarui identitas dan tampilan akunmu.
                  </p>
                </div>

                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-purple-700 bg-violet-100 border border-violet-200 rounded-full px-3 py-1.5 font-semibold">
                  ✏️ Pengaturan Profil
                </span>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-pink-50 p-5 sm:p-7 shadow-sm">
                <div className="pointer-events-none absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/60" />

                <div className="relative grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
                  {/* PREVIEW */}
                  <div className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-100 via-white to-pink-100 p-6 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-xl">👀</span>
                      <h3 className="font-extrabold text-slate-800">
                        Preview Profil
                      </h3>
                    </div>

                    <div className="mt-5 flex justify-center">
                      {renderProfilePhoto("h-32 w-32")}
                    </div>

                    <p className="mt-4 break-words text-lg font-extrabold text-slate-800">
                      {fullName || "Nama Lengkap"}
                    </p>

                    <p className="mt-1 break-all text-xs text-slate-500">
                      {email}
                    </p>

                    <span className="mt-4 inline-flex rounded-full bg-white border border-violet-200 px-4 py-2 text-xs font-bold text-violet-700 shadow-sm">
                      🎓 Siswa NEXORA
                    </span>
                  </div>

                  {/* FORM */}
                  <div className="space-y-5">
                    <div>
                      <label className="mb-2 block text-sm font-extrabold text-slate-700">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Masukkan nama lengkap"
                        maxLength={100}
                        className="w-full rounded-xl border border-violet-200 bg-white px-4 py-3.5 text-sm text-slate-700 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-extrabold text-slate-700">
                        Email Akun
                      </label>
                      <input
                        type="email"
                        value={email}
                        disabled
                        className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-500"
                      />
                      <p className="mt-2 text-xs text-slate-500">
                        Email terhubung dengan autentikasi dan tidak dapat diubah dari menu ini.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-dashed border-violet-300 bg-white/80 p-5">
                      <h3 className="font-extrabold text-slate-800">
                        📷 Upload Foto Profil
                      </h3>
                      <p className="mt-2 text-xs leading-5 text-slate-500">
                        Gunakan foto JPG, PNG, atau WebP dengan ukuran maksimal 5 MB.
                      </p>

                      <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
                        📁 Pilih Foto
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handlePhotoChange}
                          className="hidden"
                        />
                      </label>

                      {photoFile && (
                        <p className="mt-3 break-all text-xs font-semibold text-violet-700">
                          File dipilih: {photoFile.name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* AVATAR */}
                <div className="relative mt-8 border-t border-violet-100 pt-7">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-100 text-2xl">
                      🌈
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-800">
                        Pilih Avatar
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Atau gunakan karakter lucu sebagai foto profil.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-10">
                    {avatars.map((avatar) => (
                      <button
                        key={avatar}
                        type="button"
                        onClick={() => handleAvatarSelect(avatar)}
                        className={`flex aspect-square items-center justify-center rounded-2xl border-2 text-3xl transition hover:-translate-y-1 hover:bg-violet-50 ${
                          selectedAvatar === avatar && !photoFile && !avatarUrl
                            ? "border-violet-500 bg-violet-100 shadow-md ring-2 ring-violet-200"
                            : "border-violet-100 bg-white"
                        }`}
                        title={`Pilih avatar ${avatar}`}
                      >
                        {avatar}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative mt-8 flex flex-wrap gap-3 border-t border-violet-100 pt-6">
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-7 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "⏳ Menyimpan..." : "💾 Simpan Perubahan"}
                  </button>

                  <button
                    onClick={cancelEdit}
                    disabled={saving}
                    className="rounded-xl border border-violet-200 bg-white px-7 py-3.5 text-sm font-bold text-violet-700 transition hover:bg-violet-50 disabled:opacity-50"
                  >
                    Batal
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* INFORMASI AKUN */}
          <section className="mb-10">
            <div className="flex items-end justify-between gap-3 mb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                  Account Information
                </p>
                <h2 className="text-xl font-extrabold text-slate-800 mt-1">
                  Informasi Akun
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Informasi dasar akun NEXORA milikmu.
                </p>
              </div>

              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-violet-700 bg-violet-100 border border-violet-200 rounded-full px-3 py-1.5 font-semibold">
                👤 Personal Data
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {accountItems.map((item) => (
                <div
                  key={item.label}
                  className={`group relative overflow-hidden bg-gradient-to-br ${item.card} rounded-2xl border ${item.border} p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
                >
                  <div className="pointer-events-none absolute -right-7 -top-8 w-28 h-28 rounded-full bg-white/50 group-hover:scale-125 transition-transform duration-500" />

                  <div className="relative flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-2xl ${item.bg} flex items-center justify-center text-2xl shadow-sm`}>
                      {item.icon}
                    </div>
                    <span className="text-slate-400">✦</span>
                  </div>

                  <div className="relative">
                    <p className="text-sm text-slate-600 font-semibold mt-5">
                      {item.label}
                    </p>
                    <p className="text-sm font-extrabold text-slate-800 mt-2 break-words">
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* RINGKASAN AKTIVITAS */}
          <section className="mb-10">
            <div className="flex items-end justify-between gap-3 mb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                  Learning Overview
                </p>
                <h2 className="text-xl font-extrabold text-slate-800 mt-1">
                  Ringkasan Aktivitas Belajar
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Pantau hasil dan perkembangan belajarmu.
                </p>
              </div>

              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-100 border border-emerald-200 rounded-full px-3 py-1.5 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Data Aktivitas
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {activityStats.map((item) => (
                <div
                  key={item.label}
                  className={`group relative overflow-hidden bg-gradient-to-br ${item.card} rounded-2xl border ${item.border} p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
                >
                  <div className="pointer-events-none absolute -right-7 -top-8 w-28 h-28 rounded-full bg-white/50 group-hover:scale-125 transition-transform duration-500" />

                  <div className="relative flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-2xl ${item.bg} flex items-center justify-center text-2xl shadow-sm`}>
                      {item.icon}
                    </div>
                    <span className="text-slate-400 group-hover:text-purple-600 transition">
                      ↗
                    </span>
                  </div>

                  <div className="relative">
                    <p className="text-sm text-slate-600 font-semibold mt-5">
                      {item.label}
                    </p>
                    <p className="text-3xl font-extrabold text-slate-800 mt-1 tabular-nums">
                      {item.value}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-2">
                      {item.description}
                    </p>
                  </div>

                  <div className={`absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r ${item.color}`} />
                </div>
              ))}
            </div>
          </section>

          {/* RIWAYAT AKTIVITAS */}
          <section className="mb-10">
            <div className="flex items-end justify-between gap-3 mb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                  Learning History
                </p>
                <h2 className="text-xl font-extrabold text-slate-800 mt-1">
                  Riwayat Aktivitas Belajar
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Daftar pengerjaan kuis yang tercatat pada akunmu.
                </p>
              </div>

              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-violet-700 bg-violet-100 border border-violet-200 rounded-full px-3 py-1.5 font-semibold">
                📚 {attempts.length} Aktivitas
              </span>
            </div>

            {activityError && (
              <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
                <p className="font-bold">Riwayat aktivitas belum dapat dimuat</p>
                <p className="mt-1">{activityError}</p>
              </div>
            )}

            <div className="space-y-4">
              {attempts.length === 0 ? (
                <div className="relative overflow-hidden rounded-3xl border border-dashed border-violet-200 bg-gradient-to-br from-violet-50 via-white to-cyan-50 p-10 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm text-4xl">
                    📚
                  </div>

                  <h3 className="font-extrabold text-slate-800 mt-4">
                    Belum Ada Aktivitas Belajar
                  </h3>

                  <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
                    Riwayat pengerjaan kuis akan muncul di sini setelah kamu menyelesaikan kuis pembelajaran.
                  </p>

                  <Link
                    href="/student/quizzes"
                    className="inline-flex mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700 transition"
                  >
                    Mulai Mengerjakan Kuis <span className="ml-2">→</span>
                  </Link>
                </div>
              ) : (
                attempts.map((attempt, index) => (
                  <article
                    key={attempt.id}
                    className="group relative overflow-hidden bg-gradient-to-br from-white via-white to-slate-50 rounded-2xl border border-violet-200 p-5 sm:p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="pointer-events-none absolute -right-7 -top-8 w-28 h-28 rounded-full bg-violet-100 opacity-50" />

                    <div className="relative flex flex-wrap items-center justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-4">
                        <div className="w-14 h-14 shrink-0 rounded-2xl bg-violet-100 flex items-center justify-center text-3xl shadow-sm">
                          📝
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-extrabold text-slate-800">
                              Kuis #{attempt.quiz_id}
                            </h3>

                            <span className="rounded-full bg-violet-100 border border-violet-200 px-3 py-1 text-[10px] font-bold text-violet-700">
                              Aktivitas {attempts.length - index}
                            </span>
                          </div>

                          <p className="mt-2 text-xs text-slate-500">
                            🕒 {formatDate(attempt.submitted_at)}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-gradient-to-br from-violet-100 via-white to-pink-100 border border-violet-200 px-6 py-3 text-center">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Nilai
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-violet-700">
                          {attempt.score ?? "—"}
                        </p>
                      </div>
                    </div>

                    <div className="relative mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                      <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-100 px-4 py-3 text-sm font-semibold text-emerald-700">
                        <span>✅</span>
                        Benar: {attempt.correct_count}
                      </div>

                      <div className="flex items-center gap-2 rounded-xl bg-violet-50 border border-violet-100 px-4 py-3 text-sm font-semibold text-violet-700">
                        <span>📋</span>
                        Total soal: {attempt.total_questions}
                      </div>
                    </div>

                    <div className="pointer-events-none absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-violet-500 to-purple-500" />
                  </article>
                ))
              )}
            </div>
          </section>

          {/* FOOTER */}
          <footer className="text-center mt-12 pb-4">
            <div className="w-12 h-1 rounded-full bg-gradient-to-r from-violet-500 via-pink-400 to-cyan-400 mx-auto mb-4" />
            <p className="text-xs text-gray-500">
              © {new Date().getFullYear()} NEXORA. Learning beyond boundaries.
            </p>
          </footer>
        </section>
      </div>
    </main>
  );
}
