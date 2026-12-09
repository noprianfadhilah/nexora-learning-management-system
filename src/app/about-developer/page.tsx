
"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type DeveloperProfile = {
  id: boolean;
  full_name: string | null;
  photo_url: string | null;
  birth_place: string | null;
  birth_date: string | null;
  birth_month: number | null;
  birth_year: number | null;
  bio: string | null;
  education: string | null;
  study_program: string | null;
  developer_role: string | null;
  development_background: string | null;
  development_goals: string | null;
  developer_message: string | null;
};

const emptyProfile: DeveloperProfile = {
  id: true,
  full_name: "",
  photo_url: "",
  birth_place: "",
  birth_date: "",
  birth_month: null,
  birth_year: null,
  bio: "",
  education: "",
  study_program: "",
  developer_role: "",
  development_background: "",
  development_goals: "",
  developer_message: "",
};

function calculateAge(birthDate: string | null) {
  if (!birthDate) return null;

  const birth = new Date(`${birthDate}T00:00:00`);
  const today = new Date();

  if (Number.isNaN(birth.getTime()) || birth > today) return null;

  let age = today.getFullYear() - birth.getFullYear();

  const birthdayHasPassed =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() &&
      today.getDate() >= birth.getDate());

  if (!birthdayHasPassed) age--;

  return age;
}

function formatBirthDate(date: string | null) {
  if (!date) return "Belum diisi";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return "Belum diisi";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export default function AboutDeveloperPage() {
  const [profile, setProfile] =
    useState<DeveloperProfile>(emptyProfile);

  const [isTeacher, setIsTeacher] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);
    setErrorMessage("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const user = session?.user ?? null;

      setIsTeacher(false);

      if (user) {
        const { data: account, error: roleError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();

        if (roleError) {
          console.error("Gagal memeriksa role:", roleError);
        } else {
          setIsTeacher(account?.role === "teacher");
        }
      }

      const { data, error } = await supabase
        .from("developer_profile")
        .select("*")
        .eq("id", true)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfile({
          ...emptyProfile,
          ...data,
          birth_date: data.birth_date || "",
        });

        setPhotoPreview(data.photo_url || "");
      } else {
        setProfile(emptyProfile);
        setPhotoPreview("");
      }
    } catch (error) {
      console.error("Gagal memuat profil pengembang:", error);

      setErrorMessage(
        "Terjadi kesalahan saat memuat identitas pengembang."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField(
    field: keyof DeveloperProfile,
    value: string
  ) {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("File harus berupa gambar.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Ukuran foto maksimal 5 MB.");
      return;
    }

    setSelectedPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setErrorMessage("");
  }

  async function saveProfile() {
    setSaving(true);
    setMessage("");
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Sesi login tidak ditemukan.");

      const { data: account, error: roleError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (roleError) throw roleError;

      if (account?.role !== "teacher") {
        throw new Error("Hanya guru yang dapat mengubah profil.");
      }

      let photoUrl = profile.photo_url || "";

      if (selectedPhoto) {
        const extension =
          selectedPhoto.name.split(".").pop()?.toLowerCase() || "jpg";

        const filePath = `${user.id}/developer-${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("profile-photos")
          .upload(filePath, selectedPhoto, {
            cacheControl: "3600",
            upsert: true,
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("profile-photos")
          .getPublicUrl(filePath);

        photoUrl = publicUrlData.publicUrl;
      }

      const birthDate = profile.birth_date || null;

      const birthMonth = birthDate
        ? Number(birthDate.split("-")[1])
        : null;

      const birthYear = birthDate
        ? Number(birthDate.split("-")[0])
        : null;

      const payload = {
        id: true,
        full_name: profile.full_name?.trim() || null,
        photo_url: photoUrl || null,
        birth_place: profile.birth_place?.trim() || null,
        birth_date: birthDate,
        birth_month: birthMonth,
        birth_year: birthYear,
        bio: profile.bio?.trim() || null,
        education: profile.education?.trim() || null,
        study_program: profile.study_program?.trim() || null,
        developer_role: profile.developer_role?.trim() || null,
        development_background:
          profile.development_background?.trim() || null,
        development_goals: profile.development_goals?.trim() || null,
        developer_message: profile.developer_message?.trim() || null,
        updated_at: new Date().toISOString(),
        updated_by: user.id,
      };

      const { error } = await supabase
        .from("developer_profile")
        .upsert(payload, { onConflict: "id" });

      if (error) throw error;

      setProfile((previous) => ({
        ...previous,
        ...payload,
      }));

      setSelectedPhoto(null);
      setIsEditing(false);
      setMessage("Identitas pengembang berhasil disimpan.");
    } catch (error) {
      console.error("Gagal menyimpan profil:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan identitas pengembang."
      );
    } finally {
      setSaving(false);
    }
  }

  function cancelEditing() {
    setIsEditing(false);
    setSelectedPhoto(null);
    setMessage("");
    loadProfile();
  }

  const age = calculateAge(profile.birth_date);

  const hasProfile = Boolean(
    profile.full_name ||
      profile.photo_url ||
      profile.birth_place ||
      profile.birth_date ||
      profile.bio ||
      profile.education ||
      profile.study_program ||
      profile.developer_role ||
      profile.development_background ||
      profile.development_goals ||
      profile.developer_message
  );

  const inputClass =
    "w-full rounded-2xl border border-violet-100 bg-white/90 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100";

  const textareaClass =
    "w-full resize-y rounded-2xl border border-violet-100 bg-white/90 px-4 py-3 text-sm leading-7 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100";

  const labelClass =
    "mb-2 block text-xs font-extrabold uppercase tracking-wider text-slate-500";

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] p-5 md:p-8">
        <div className="mx-auto max-w-5xl animate-pulse rounded-[2rem] border border-white bg-white/80 p-10 text-center shadow-xl shadow-violet-100/50">
          <div className="mx-auto h-16 w-16 rounded-3xl bg-violet-100" />
          <p className="mt-5 font-bold text-violet-500">
            Memuat identitas pengembang...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] px-4 py-6 md:px-8 md:py-9">
      {/* Ornamen dekoratif */}
      <div className="pointer-events-none absolute -left-24 top-32 h-72 w-72 rounded-full bg-purple-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-96 h-80 w-80 rounded-full bg-pink-200/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-20 left-1/3 h-64 w-64 rounded-full bg-sky-200/30 blur-3xl" />

      <div className="relative mx-auto max-w-6xl space-y-7">
        {/* Navigasi */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={isTeacher ? "/teacher" : "/courses"}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/80 bg-white/80 px-5 py-3 text-sm font-extrabold text-violet-600 shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
          >
            <span>←</span>
            Kembali ke Dashboard
          </Link>

          {isTeacher && !isEditing && (
            <button
              type="button"
              onClick={() => {
                setIsEditing(true);
                setMessage("");
                setErrorMessage("");
              }}
              className="rounded-2xl bg-gradient-to-r from-violet-600 to-pink-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-1 hover:shadow-xl"
            >
              ✏️ {hasProfile ? "Edit Identitas" : "Isi Identitas"}
            </button>
          )}
        </div>

        {/* Hero */}
        <header className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl shadow-violet-200/60 md:p-10">
          <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-44 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute right-12 top-10 text-6xl opacity-20">
            ✦
          </div>

          <div className="relative max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-[10px] font-black uppercase tracking-[2.5px] text-white/90 backdrop-blur-sm">
              <span>✦</span>
              NEXORA Learning Space
            </div>

            <h1 className="mt-5 text-3xl font-black leading-tight md:text-5xl">
              Tentang Pengembang
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/85 md:text-base">
              Di balik setiap perjalanan belajar, ada sebuah ide dan
              semangat untuk menciptakan pengalaman pendidikan yang
              lebih bermakna. Kenali sosok di balik pengembangan NEXORA.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <div className="rounded-2xl border border-white/20 bg-white/15 px-4 py-3 backdrop-blur-sm">
                <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                  Platform
                </p>
                <p className="mt-1 text-sm font-extrabold">NEXORA</p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-white/15 px-4 py-3 backdrop-blur-sm">
                <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                  Fokus Pembelajaran
                </p>
                <p className="mt-1 text-sm font-extrabold">
                  Pendidikan Fisika
                </p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-white/15 px-4 py-3 backdrop-blur-sm">
                <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                  Ruang Belajar
                </p>
                <p className="mt-1 text-sm font-extrabold">
                  Digital Learning
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Notifikasi */}
        {message && (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-5 py-4 text-sm font-bold text-emerald-700 shadow-sm">
            <span className="text-xl">✓</span>
            {message}
          </div>
        )}

        {errorMessage && (
          <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 px-5 py-4 text-sm font-bold text-rose-700 shadow-sm">
            <span className="text-xl">!</span>
            {errorMessage}
          </div>
        )}

        {!hasProfile && !isEditing ? (
          <section className="rounded-[2rem] border border-white bg-white/80 p-10 text-center shadow-xl shadow-violet-100/50 backdrop-blur-sm">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-violet-100 to-pink-100 text-5xl shadow-inner">
              👩‍💻
            </div>

            <p className="mt-6 text-xs font-black uppercase tracking-[2px] text-violet-400">
              Developer Information
            </p>

            <h2 className="mt-2 text-2xl font-black text-slate-800">
              Identitas Pengembang Belum Tersedia
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
              Informasi mengenai pengembang NEXORA belum diisi.
              Silakan kunjungi kembali halaman ini setelah informasi
              tersedia.
            </p>

            {isTeacher && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="mt-7 rounded-2xl bg-gradient-to-r from-violet-600 to-pink-500 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-1"
              >
                ✏️ Mulai Mengisi Identitas
              </button>
            )}
          </section>
        ) : (
          <>
            {/* Kartu profil utama */}
            <section className="overflow-hidden rounded-[2rem] border border-white bg-white/85 shadow-xl shadow-violet-100/60 backdrop-blur-sm">
              <div className="h-2.5 bg-gradient-to-r from-violet-500 via-purple-500 to-pink-400" />

              <div className="grid gap-8 p-6 md:grid-cols-[260px_1fr] md:p-9">
                <div className="flex flex-col items-center">
                  <div className="relative">
                    <div className="absolute -inset-3 rounded-[2.5rem] bg-gradient-to-br from-violet-200 via-pink-100 to-sky-100 opacity-80 blur-md" />

                    <div className="relative flex h-52 w-52 items-center justify-center overflow-hidden rounded-[2rem] border-[5px] border-white bg-gradient-to-br from-violet-100 via-purple-100 to-pink-100 shadow-xl">
                      {photoPreview ? (
                        <img
                          src={photoPreview}
                          alt="Foto pengembang NEXORA"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-7xl">👩‍💻</span>
                      )}
                    </div>

                    <div className="absolute -bottom-3 -right-3 flex h-12 w-12 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-violet-500 to-pink-500 text-xl text-white shadow-lg">
                      ✦
                    </div>
                  </div>

                  {isEditing && (
                    <>
                      <label className="mt-7 cursor-pointer rounded-2xl border border-violet-200 bg-violet-50 px-5 py-3 text-center text-xs font-extrabold text-violet-700 transition hover:bg-violet-100">
                        📷 Pilih Foto Profil
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handlePhotoChange}
                          className="hidden"
                        />
                      </label>

                      <p className="mt-2 text-center text-[11px] text-slate-400">
                        JPG, PNG, atau WEBP. Maksimal 5 MB.
                      </p>
                    </>
                  )}

                  {!isEditing && (
                    <div className="mt-6 rounded-2xl bg-gradient-to-r from-violet-50 to-pink-50 px-5 py-3 text-center">
                      <p className="text-[10px] font-black uppercase tracking-widest text-violet-400">
                        NEXORA Creator
                      </p>
                      <p className="mt-1 text-sm font-extrabold text-violet-700">
                        The Mind Behind the Platform
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-center">
                  <div className="inline-flex w-fit items-center gap-2 rounded-full bg-violet-50 px-4 py-2 text-[10px] font-black uppercase tracking-[2px] text-violet-600">
                    <span>✦</span>
                    The Creator Behind NEXORA
                  </div>

                  {isEditing ? (
                    <input
                      type="text"
                      value={profile.full_name || ""}
                      onChange={(e) =>
                        updateField("full_name", e.target.value)
                      }
                      placeholder="Masukkan nama lengkap"
                      className={`${inputClass} mt-5 text-xl font-black`}
                    />
                  ) : (
                    <h2 className="mt-5 text-3xl font-black leading-tight text-slate-800 md:text-4xl">
                      {profile.full_name || "Nama belum diisi"}
                    </h2>
                  )}

                  {isEditing ? (
                    <input
                      type="text"
                      value={profile.developer_role || ""}
                      onChange={(e) =>
                        updateField("developer_role", e.target.value)
                      }
                      placeholder="Peran dalam pengembangan NEXORA"
                      className={`${inputClass} mt-4`}
                    />
                  ) : (
                    <p className="mt-3 inline-flex w-fit rounded-xl bg-gradient-to-r from-violet-100 to-pink-100 px-4 py-2 text-sm font-extrabold text-violet-700">
                      {profile.developer_role || "Peran belum diisi"}
                    </p>
                  )}

                  <div className="my-5 h-px w-full bg-gradient-to-r from-violet-200 via-pink-200 to-transparent" />

                  <p className="mb-3 text-xs font-black uppercase tracking-widest text-slate-400">
                    A Little Introduction
                  </p>

                  {isEditing ? (
                    <textarea
                      value={profile.bio || ""}
                      onChange={(e) => updateField("bio", e.target.value)}
                      placeholder="Tuliskan deskripsi singkat tentang pengembang..."
                      rows={4}
                      className={textareaClass}
                    />
                  ) : (
                    <p className="whitespace-pre-line text-sm leading-8 text-slate-600">
                      {profile.bio || "Deskripsi belum diisi."}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Identitas pribadi */}
            <section className="rounded-[2rem] border border-white bg-white/85 p-6 shadow-lg shadow-violet-100/50 backdrop-blur-sm md:p-8">
              <div className="mb-7 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-purple-100 text-2xl">
                  👤
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[2px] text-violet-400">
                    Personal Information
                  </p>
                  <h2 className="mt-1 text-xl font-black text-slate-800">
                    Identitas Pengembang
                  </h2>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Tempat Lahir</label>
                  {isEditing ? (
                    <input
                      value={profile.birth_place || ""}
                      onChange={(e) =>
                        updateField("birth_place", e.target.value)
                      }
                      placeholder="Masukkan tempat lahir"
                      className={inputClass}
                    />
                  ) : (
                    <p className="rounded-2xl border border-violet-100 bg-violet-50/80 px-4 py-3.5 text-sm font-bold text-slate-700">
                      📍 {profile.birth_place || "Belum diisi"}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Tanggal Lahir</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={profile.birth_date || ""}
                      max={new Date().toISOString().split("T")[0]}
                      onChange={(e) =>
                        updateField("birth_date", e.target.value)
                      }
                      className={inputClass}
                    />
                  ) : (
                    <p className="rounded-2xl border border-pink-100 bg-pink-50/80 px-4 py-3.5 text-sm font-bold text-slate-700">
                      🎂 {formatBirthDate(profile.birth_date)}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Usia</label>
                  <div className="flex items-center justify-between rounded-2xl border border-purple-100 bg-gradient-to-r from-violet-50 to-pink-50 px-4 py-3.5">
                    <p className="text-sm font-black text-violet-700">
                      {age !== null ? `${age} tahun` : "Belum tersedia"}
                    </p>
                    <span className="rounded-lg bg-white/80 px-3 py-1 text-[10px] font-extrabold text-violet-500">
                      OTOMATIS
                    </span>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Program Studi</label>
                  {isEditing ? (
                    <input
                      value={profile.study_program || ""}
                      onChange={(e) =>
                        updateField("study_program", e.target.value)
                      }
                      placeholder="Masukkan program studi"
                      className={inputClass}
                    />
                  ) : (
                    <p className="rounded-2xl border border-sky-100 bg-sky-50/80 px-4 py-3.5 text-sm font-bold text-slate-700">
                      🎓 {profile.study_program || "Belum diisi"}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Pendidikan */}
            <section className="rounded-[2rem] border border-white bg-white/85 p-6 shadow-lg shadow-pink-100/50 backdrop-blur-sm md:p-8">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-100 to-rose-100 text-2xl">
                  🎓
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[2px] text-pink-400">
                    Educational Background
                  </p>
                  <h2 className="mt-1 text-xl font-black text-slate-800">
                    Latar Belakang Pendidikan
                  </h2>
                </div>
              </div>

              {isEditing ? (
                <textarea
                  value={profile.education || ""}
                  onChange={(e) =>
                    updateField("education", e.target.value)
                  }
                  placeholder="Tuliskan riwayat pendidikan..."
                  rows={4}
                  className={textareaClass}
                />
              ) : (
                <div className="rounded-2xl border border-pink-100 bg-gradient-to-r from-pink-50/80 to-white p-5">
                  <p className="whitespace-pre-line text-sm leading-8 text-slate-600">
                    {profile.education ||
                      "Informasi pendidikan belum diisi."}
                  </p>
                </div>
              )}
            </section>

            {/* Cerita pengembangan */}
            <section className="rounded-[2rem] border border-white bg-white/85 p-6 shadow-lg shadow-sky-100/50 backdrop-blur-sm md:p-8">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-cyan-100 text-2xl">
                  🚀
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[2px] text-sky-500">
                    NEXORA Story
                  </p>
                  <h2 className="mt-1 text-xl font-black text-slate-800">
                    Perjalanan Pengembangan NEXORA
                  </h2>
                </div>
              </div>

              {isEditing ? (
                <textarea
                  value={profile.development_background || ""}
                  onChange={(e) =>
                    updateField("development_background", e.target.value)
                  }
                  placeholder="Ceritakan latar belakang atau alasan pengembangan NEXORA..."
                  rows={5}
                  className={textareaClass}
                />
              ) : (
                <div className="rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-50/80 to-white p-5">
                  <p className="whitespace-pre-line text-sm leading-8 text-slate-600">
                    {profile.development_background ||
                      "Cerita pengembangan NEXORA belum diisi."}
                  </p>
                </div>
              )}
            </section>

            {/* Tujuan */}
            <section className="rounded-[2rem] border border-white bg-white/85 p-6 shadow-lg shadow-emerald-100/50 backdrop-blur-sm md:p-8">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 text-2xl">
                  ✨
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[2px] text-emerald-500">
                    Vision & Mission
                  </p>
                  <h2 className="mt-1 text-xl font-black text-slate-800">
                    Tujuan Pengembangan
                  </h2>
                </div>
              </div>

              {isEditing ? (
                <textarea
                  value={profile.development_goals || ""}
                  onChange={(e) =>
                    updateField("development_goals", e.target.value)
                  }
                  placeholder="Tuliskan tujuan dan harapan pengembangan NEXORA..."
                  rows={5}
                  className={textareaClass}
                />
              ) : (
                <div className="rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50/80 to-white p-5">
                  <p className="whitespace-pre-line text-sm leading-8 text-slate-600">
                    {profile.development_goals ||
                      "Tujuan pengembangan belum diisi."}
                  </p>
                </div>
              )}
            </section>

            {/* Pesan pengembang */}
            <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl shadow-violet-200 md:p-10">
              <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border-[30px] border-white/10" />
              <div className="pointer-events-none absolute bottom-0 right-40 h-32 w-32 rounded-full bg-white/10 blur-2xl" />

              <div className="relative">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-2xl backdrop-blur-sm">
                  💌
                </div>

                <p className="mt-6 text-[10px] font-black uppercase tracking-[3px] text-white/70">
                  A Message from Developer
                </p>

                <h2 className="mt-2 text-2xl font-black md:text-3xl">
                  Pesan dari Pengembang
                </h2>

                <div className="my-6 h-px w-20 bg-white/50" />

                {isEditing ? (
                  <textarea
                    value={profile.developer_message || ""}
                    onChange={(e) =>
                      updateField("developer_message", e.target.value)
                    }
                    placeholder="Tuliskan pesan penutup untuk pengguna NEXORA..."
                    rows={4}
                    className="w-full resize-y rounded-2xl border border-white/30 bg-white/15 px-4 py-4 text-sm leading-8 text-white outline-none placeholder:text-white/60 focus:border-white focus:ring-4 focus:ring-white/10"
                  />
                ) : (
                  <p className="whitespace-pre-line text-sm leading-8 text-white/90">
                    {profile.developer_message ||
                      "Pesan dari pengembang belum diisi."}
                  </p>
                )}

                <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-6">
                  <p className="text-[10px] font-extrabold tracking-[2px] text-white/70">
                    MADE WITH PURPOSE
                  </p>
                  <p className="text-xs font-black tracking-widest text-white">
                    NEXORA LEARNING SPACE ✦
                  </p>
                </div>
              </div>
            </section>

            {/* Tombol edit */}
            {isEditing && (
              <div className="flex flex-wrap justify-end gap-3 rounded-[2rem] border border-white bg-white/80 p-5 shadow-lg shadow-violet-100/50">
                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={saving}
                  className="rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-extrabold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={saveProfile}
                  disabled={saving}
                  className="rounded-2xl bg-gradient-to-r from-violet-600 to-pink-500 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-1 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "💾 Simpan Identitas"}
                </button>
              </div>
            )}
          </>
        )}

        {/* Footer */}
        <footer className="pb-5 pt-2 text-center">
          <div className="mx-auto mb-3 h-1 w-16 rounded-full bg-gradient-to-r from-violet-400 to-pink-400" />
          <p className="text-xs font-bold text-violet-400">
            © NEXORA Learning Space
          </p>
          <p className="mt-1 text-[10px] font-medium tracking-wider text-slate-400">
            LEARN · EXPLORE · DISCOVER
          </p>
        </footer>
      </div>
    </main>
  );
}
