
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import StudentSidebar from "@/components/StudentSidebar";

type Attachment = {
  id: number;
  material_id: number;
  file_name: string | null;
  file_url: string | null;
  file_path: string | null;
  file_type: string | null;
  file_size: number | null;
};

type Resource = {
  id: number;
  subchapter_id: number;
  title: string;
  description: string | null;
  resource_type: string | null;
  content: string | null;
  file_name: string | null;
  file_url: string | null;
  file_path: string | null;
};

type Subchapter = {
  id: number;
  chapter_id: number;
  title: string;
  description: string | null;
  content: string | null;
  subchapter_order: number;
  resources: Resource[];
};

type Chapter = {
  id: number;
  material_id: number;
  title: string;
  description: string | null;
  chapter_order: number;
  subchapters: Subchapter[];
};

type Material = {
  id: number;
  title: string;
  subject: string | null;
  description: string | null;
  content: string | null;
  created_at: string;
  attachments: Attachment[];
  chapters: Chapter[];
};

type Progress = {
  id?: number;
  student_id: string;
  course_id: string | number;
  lesson_title: string;
  is_completed: boolean;
};

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) return error.message;

  if (typeof error === "object" && error !== null && "message" in error) {
    return String(error.message);
  }

  return "Terjadi kesalahan. Silakan coba kembali.";
};

const resourceIcon = (type: string | null) => {
  const value = (type || "").toLowerCase();

  if (value.includes("video")) return "🎬";
  if (value.includes("image") || value.includes("gambar")) return "🖼️";
  if (value.includes("lkpd")) return "📝";
  if (value.includes("link")) return "🔗";
  if (value.includes("document") || value.includes("dokumen")) return "📄";
  if (value.includes("reading") || value.includes("bacaan")) return "📖";

  return "📚";
};

const formatFileSize = (size: number | null) => {
  if (!size) return "";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileIcon = (name: string | null, type: string | null) => {
  const value = `${name || ""} ${type || ""}`.toLowerCase();

  if (value.includes("pdf")) return "📕";
  if (value.includes("video") || /\.(mp4|mov|webm)$/i.test(value)) return "🎬";
  if (/\.(png|jpg|jpeg|webp)$/i.test(value)) return "🖼️";
  if (/\.(doc|docx)$/i.test(value)) return "📝";
  if (/\.(ppt|pptx)$/i.test(value)) return "📊";
  if (/\.(xls|xlsx)$/i.test(value)) return "📈";

  return "📎";
};

export default function StudentMaterialsPage() {
  const router = useRouter();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [selectedMaterialId, setSelectedMaterialId] = useState<number | null>(null);
  const [selectedSubchapterId, setSelectedSubchapterId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchMaterials = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        router.push("/login");
        return;
      }

      setStudentId(user.id);

      const [
        materialsResult,
        attachmentsResult,
        chaptersResult,
        subchaptersResult,
        resourcesResult,
        progressResult,
      ] = await Promise.all([
        supabase
          .from("materials")
          .select("id,title,subject,description,content,created_at")
          .order("created_at", { ascending: false }),

        supabase
          .from("material_attachments")
          .select("id,material_id,file_name,file_url,file_path,file_type,file_size"),

        supabase
          .from("material_chapters")
          .select("id,material_id,title,description,chapter_order")
          .order("chapter_order", { ascending: true }),

        supabase
          .from("material_subchapters")
          .select("id,chapter_id,title,description,content,subchapter_order")
          .order("subchapter_order", { ascending: true }),

        supabase
          .from("learning_resources")
          .select("id,subchapter_id,title,description,resource_type,content,file_name,file_url,file_path"),

        supabase
          .from("lesson_progress")
          .select("id,student_id,course_id,lesson_title,is_completed")
          .eq("student_id", user.id),
      ]);

      if (materialsResult.error) throw materialsResult.error;
      if (attachmentsResult.error) throw attachmentsResult.error;
      if (chaptersResult.error) throw chaptersResult.error;
      if (subchaptersResult.error) throw subchaptersResult.error;
      if (resourcesResult.error) throw resourcesResult.error;
      if (progressResult.error) throw progressResult.error;

      const attachmentData = (attachmentsResult.data || []) as Attachment[];
      const chapterData = chaptersResult.data || [];
      const subchapterData = subchaptersResult.data || [];
      const resourceData = (resourcesResult.data || []) as Resource[];

      const formattedMaterials: Material[] = (materialsResult.data || []).map((material) => {
        const materialChapters: Chapter[] = chapterData
          .filter((chapter) => Number(chapter.material_id) === Number(material.id))
          .map((chapter) => {
            const chapterSubchapters: Subchapter[] = subchapterData
              .filter((subchapter) => Number(subchapter.chapter_id) === Number(chapter.id))
              .map((subchapter) => ({
                ...subchapter,
                resources: resourceData.filter(
                  (resource) => Number(resource.subchapter_id) === Number(subchapter.id)
                ),
              }));

            return {
              ...chapter,
              subchapters: chapterSubchapters,
            };
          });

        return {
          ...material,
          attachments: attachmentData.filter(
            (attachment) => Number(attachment.material_id) === Number(material.id)
          ),
          chapters: materialChapters,
        } as Material;
      });

      setMaterials(formattedMaterials);

      // Normalisasi course_id agar konsisten saat dibandingkan dengan ID materi.
      const savedProgress = (progressResult.data || []).map((item) => ({
        ...item,
        course_id: String(item.course_id),
      })) as Progress[];

      setProgress(savedProgress);

      if (formattedMaterials.length > 0) {
        setSelectedMaterialId((current) =>
          current && formattedMaterials.some((item) => item.id === current)
            ? current
            : formattedMaterials[0].id
        );
      } else {
        setSelectedMaterialId(null);
        setSelectedSubchapterId(null);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const selectedMaterial = useMemo(
    () => materials.find((item) => item.id === selectedMaterialId) || null,
    [materials, selectedMaterialId]
  );

  const allSubchapters = useMemo(
    () => selectedMaterial?.chapters.flatMap((chapter) => chapter.subchapters) || [],
    [selectedMaterial]
  );

  const selectedSubchapter = useMemo(
    () => allSubchapters.find((item) => item.id === selectedSubchapterId) || null,
    [allSubchapters, selectedSubchapterId]
  );

  useEffect(() => {
    if (!selectedMaterial) {
      setSelectedSubchapterId(null);
      return;
    }

    const exists = allSubchapters.some(
      (item) => item.id === selectedSubchapterId
    );

    if (!exists) {
      setSelectedSubchapterId(allSubchapters[0]?.id ?? null);
    }
  }, [selectedMaterial, allSubchapters, selectedSubchapterId]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  // Format judul harus sama dengan format yang dibaca dashboard.
  const makeLessonTitle = (subchapter: Subchapter) => {
    const chapter = selectedMaterial?.chapters.find(
      (item) => Number(item.id) === Number(subchapter.chapter_id)
    );

    return chapter
      ? `${chapter.title} - ${subchapter.title}`
      : subchapter.title;
  };

  const isCompleted = (subchapter: Subchapter) => {
    if (!selectedMaterial || !studentId) return false;

    const lessonTitle = makeLessonTitle(subchapter);
    const courseId = String(selectedMaterial.id);

    return progress.some(
      (item) =>
        item.student_id === studentId &&
        String(item.course_id) === courseId &&
        item.lesson_title === lessonTitle &&
        item.is_completed === true
    );
  };

  // Simpan progres tanpa bergantung pada unique constraint untuk upsert.
  const toggleProgress = async (subchapter: Subchapter) => {
    if (!studentId || !selectedMaterial || saving) return;

    setSaving(true);
    setError("");

    const lessonTitle = makeLessonTitle(subchapter);
    const courseId = String(selectedMaterial.id);
    const currentlyCompleted = isCompleted(subchapter);
    const nextValue = !currentlyCompleted;

    try {
      // Cari data progres yang sudah ada untuk siswa, materi, dan subbab ini.
      const { data: existingProgress, error: findError } = await supabase
        .from("lesson_progress")
        .select("id,student_id,course_id,lesson_title,is_completed")
        .eq("student_id", studentId)
        .eq("course_id", courseId)
        .eq("lesson_title", lessonTitle)
        .maybeSingle();

      if (findError) throw findError;

      let savedData: Progress;

      if (existingProgress) {
        // Jika data sudah ada, cukup perbarui statusnya.
        const { data, error: updateError } = await supabase
          .from("lesson_progress")
          .update({
            is_completed: nextValue,
          })
          .eq("id", existingProgress.id)
          .eq("student_id", studentId)
          .select("id,student_id,course_id,lesson_title,is_completed")
          .single();

        if (updateError) throw updateError;
        savedData = data as Progress;
      } else {
        // Jika belum ada, buat data progres baru.
        const { data, error: insertError } = await supabase
          .from("lesson_progress")
          .insert({
            student_id: studentId,
            course_id: courseId,
            lesson_title: lessonTitle,
            is_completed: nextValue,
          })
          .select("id,student_id,course_id,lesson_title,is_completed")
          .single();

        if (insertError) throw insertError;
        savedData = data as Progress;
      }

      // Perbarui state hanya setelah Supabase berhasil menyimpan data.
      setProgress((current) => {
        const existingIndex = current.findIndex(
          (item) =>
            item.student_id === studentId &&
            String(item.course_id) === courseId &&
            item.lesson_title === lessonTitle
        );

        const normalizedData = {
          ...savedData,
          course_id: String(savedData.course_id),
        };

        if (existingIndex !== -1) {
          return current.map((item, index) =>
            index === existingIndex ? normalizedData : item
          );
        }

        return [...current, normalizedData];
      });
    } catch (err) {
      setError(`Gagal menyimpan progres: ${getErrorMessage(err)}`);
    } finally {
      setSaving(false);
    }
  };

  const completedCount = selectedMaterial
    ? allSubchapters.filter((item) => isCompleted(item)).length
    : 0;

  const totalLessons = allSubchapters.length;

  const percentage =
    totalLessons > 0
      ? Math.round((completedCount / totalLessons) * 100)
      : 0;

  const openResource = (resource: Resource) => {
    if (resource.file_url) {
      window.open(resource.file_url, "_blank", "noopener,noreferrer");
      return;
    }

    if (resource.file_path) {
      const { data } = supabase.storage
        .from("learning-resources")
        .getPublicUrl(resource.file_path);

      if (data.publicUrl) {
        window.open(data.publicUrl, "_blank", "noopener,noreferrer");
      }
    }
  };

  const openAttachment = (attachment: Attachment) => {
    if (attachment.file_url) {
      window.open(attachment.file_url, "_blank", "noopener,noreferrer");
      return;
    }

    if (attachment.file_path) {
      const { data } = supabase.storage
        .from("material-attachments")
        .getPublicUrl(attachment.file_path);

      if (data.publicUrl) {
        window.open(data.publicUrl, "_blank", "noopener,noreferrer");
      }
    }
  };

  const colorStyles = [
    "from-violet-500 to-purple-600",
    "from-pink-500 to-rose-500",
    "from-sky-500 to-blue-600",
    "from-emerald-400 to-teal-600",
    "from-orange-400 to-rose-500",
    "from-cyan-400 to-blue-500",
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-br from-[#f1edff] via-[#fff0f7] to-[#e8f6ff] text-slate-800">
      <StudentSidebar onLogout={handleLogout} />

      <main className="relative min-h-screen px-4 pb-12 pt-6 sm:px-6 lg:ml-64 lg:px-9 lg:pt-9">
        <div className="pointer-events-none fixed -right-24 top-10 h-80 w-80 rounded-full bg-fuchsia-300/30 blur-3xl" />
        <div className="pointer-events-none fixed -left-24 top-[45%] h-72 w-72 rounded-full bg-sky-300/30 blur-3xl" />
        <div className="pointer-events-none fixed bottom-0 right-[20%] h-72 w-72 rounded-full bg-violet-300/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-4 py-2 text-xs font-bold tracking-wide text-violet-600 shadow-sm">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                RUANG BELAJAR NEXORA
              </div>
              <h1 className="text-3xl font-black tracking-tight text-slate-800 sm:text-4xl">
                Materi{" "}
                <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-sky-500 bg-clip-text text-transparent">
                  Pembelajaran
                </span>
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">
                Jelajahi materi, pelajari setiap subbab, dan pantau perkembangan belajarmu di sini.
              </p>
            </div>

            <div className="flex h-16 w-16 rotate-3 items-center justify-center rounded-[22px] bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-400 text-3xl shadow-xl shadow-fuchsia-200/70 sm:h-20 sm:w-20 sm:text-4xl">
              📚
            </div>
          </div>

          <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-r from-[#6845d8] via-[#9560e9] to-[#e779bd] p-6 text-white shadow-2xl shadow-violet-200/70 sm:p-9">
            <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
            <div className="pointer-events-none absolute -bottom-24 right-[28%] h-52 w-52 rounded-full bg-pink-300/20 blur-2xl" />
            <div className="pointer-events-none absolute right-32 top-8 text-5xl opacity-20">✦</div>
            <div className="pointer-events-none absolute bottom-8 right-16 text-3xl opacity-30">✧</div>

            <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold backdrop-blur-sm">
                  ✨ SEMANGAT BELAJAR HARI INI
                </div>
                <h2 className="text-2xl font-black leading-tight sm:text-3xl">
                  Satu langkah kecil,
                  <br />
                  menuju pemahaman yang lebih besar!
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/85 sm:text-base">
                  Pilih materi yang ingin kamu pelajari. Baca setiap subbab dan tandai pembelajaran yang sudah selesai.
                </p>
              </div>

              <div className="hidden h-36 w-36 shrink-0 items-center justify-center rounded-[35px] border border-white/30 bg-white/15 text-7xl shadow-inner backdrop-blur-md md:flex">
                🚀
              </div>
            </div>
          </section>

          {error && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              <span className="text-xl">⚠️</span>
              <div className="flex-1">{error}</div>
              <button
                onClick={() => setError("")}
                className="font-bold text-rose-500"
              >
                ✕
              </button>
            </div>
          )}

          {loading ? (
            <div className="rounded-[28px] border border-white/80 bg-white/80 p-12 text-center shadow-xl shadow-violet-100/50 backdrop-blur">
              <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
              <p className="font-bold text-slate-600">Menyiapkan ruang belajarmu...</p>
              <p className="mt-1 text-sm text-slate-400">Mohon tunggu sebentar</p>
            </div>
          ) : materials.length === 0 ? (
            <div className="overflow-hidden rounded-[30px] border border-white bg-white/80 p-10 text-center shadow-xl shadow-violet-100/60 backdrop-blur">
              <div className="mx-auto mb-5 flex h-28 w-28 items-center justify-center rounded-[35px] bg-gradient-to-br from-violet-100 via-pink-100 to-sky-100 text-6xl">
                📭
              </div>
              <h2 className="text-xl font-black text-slate-700">
                Belum Ada Materi Pembelajaran
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                Materi yang ditambahkan oleh guru akan muncul di halaman ini. Silakan kembali lagi nanti.
              </p>
              <button
                onClick={fetchMaterials}
                className="mt-6 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-1 hover:shadow-xl"
              >
                ↻ Muat Ulang
              </button>
            </div>
          ) : (
            <>
              <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="relative overflow-hidden rounded-[25px] bg-gradient-to-br from-violet-500 to-purple-700 p-5 text-white shadow-lg shadow-violet-200">
                  <div className="absolute -right-5 -top-7 h-24 w-24 rounded-full bg-white/10" />
                  <div className="relative flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white/80">Total Materi</p>
                      <p className="mt-2 text-4xl font-black">{materials.length}</p>
                      <p className="mt-1 text-xs text-white/75">Materi tersedia</p>
                    </div>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl">📚</div>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-[25px] bg-gradient-to-br from-pink-400 to-rose-600 p-5 text-white shadow-lg shadow-pink-200">
                  <div className="absolute -right-5 -top-7 h-24 w-24 rounded-full bg-white/10" />
                  <div className="relative flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white/80">Total Bab</p>
                      <p className="mt-2 text-4xl font-black">
                        {materials.reduce((sum, item) => sum + item.chapters.length, 0)}
                      </p>
                      <p className="mt-1 text-xs text-white/75">Seluruh materi</p>
                    </div>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl">📖</div>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-[25px] bg-gradient-to-br from-sky-400 to-blue-600 p-5 text-white shadow-lg shadow-sky-200">
                  <div className="absolute -right-5 -top-7 h-24 w-24 rounded-full bg-white/10" />
                  <div className="relative flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white/80">Total Subbab</p>
                      <p className="mt-2 text-4xl font-black">
                        {materials.reduce(
                          (sum, item) =>
                            sum +
                            item.chapters.reduce(
                              (chapterSum, chapter) =>
                                chapterSum + chapter.subchapters.length,
                              0
                            ),
                          0
                        )}
                      </p>
                      <p className="mt-1 text-xs text-white/75">Bagian pembelajaran</p>
                    </div>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl">📝</div>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-[25px] bg-gradient-to-br from-emerald-400 to-teal-600 p-5 text-white shadow-lg shadow-emerald-200">
                  <div className="absolute -right-5 -top-7 h-24 w-24 rounded-full bg-white/10" />
                  <div className="relative flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white/80">Progres Materi</p>
                      <p className="mt-2 text-4xl font-black">{percentage}%</p>
                      <p className="mt-1 text-xs text-white/75">{completedCount} subbab selesai</p>
                    </div>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl">🏆</div>
                  </div>
                </div>
              </section>

              <section className="mb-8">
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-violet-500">
                      PILIH PEMBELAJARAN
                    </p>
                    <h2 className="mt-1 text-2xl font-black text-slate-800">
                      Materi yang Tersedia
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Pilih salah satu materi untuk mulai belajar.
                    </p>
                  </div>
                  <span className="rounded-full border border-violet-100 bg-white/80 px-4 py-2 text-xs font-bold text-violet-600 shadow-sm">
                    {materials.length} Materi
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {materials.map((material, index) => {
                    const active = selectedMaterialId === material.id;
                    const chapterCount = material.chapters.length;
                    const subchapterCount = material.chapters.reduce(
                      (sum, chapter) => sum + chapter.subchapters.length,
                      0
                    );

                    return (
                      <button
                        key={material.id}
                        onClick={() => setSelectedMaterialId(material.id)}
                        className={`group relative overflow-hidden rounded-[25px] border-2 p-5 text-left transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
                          active
                            ? "border-violet-400 bg-white shadow-xl shadow-violet-200/70"
                            : "border-white bg-white/75 shadow-md shadow-violet-100/50 hover:border-violet-200"
                        }`}
                      >
                        <div className={`absolute inset-x-0 top-0 h-2 bg-gradient-to-r ${colorStyles[index % colorStyles.length]}`} />

                        <div className="mb-4 flex items-start justify-between pt-1">
                          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${colorStyles[index % colorStyles.length]} text-3xl shadow-lg`}>
                            {["📘", "📗", "📙", "📕", "📒", "📚"][index % 6]}
                          </div>
                          {active && (
                            <span className="rounded-full bg-violet-100 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-violet-700">
                              ✓ Dipilih
                            </span>
                          )}
                        </div>

                        <h3 className="text-lg font-black leading-snug text-slate-800 transition group-hover:text-violet-700">
                          {material.title}
                        </h3>
                        <p className="mt-1 text-xs font-bold text-violet-500">
                          {material.subject || "Materi Pembelajaran"}
                        </p>
                        <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-relaxed text-slate-500">
                          {material.description || "Pelajari materi ini untuk menambah pemahamanmu."}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-2">
                          <span className="rounded-xl bg-violet-50 px-3 py-2 text-xs font-bold text-violet-600">
                            📖 {chapterCount} Bab
                          </span>
                          <span className="rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-sky-600">
                            📝 {subchapterCount} Subbab
                          </span>
                        </div>

                        <div className={`mt-5 flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition ${
                          active
                            ? "bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white"
                            : "bg-slate-50 text-slate-500 group-hover:bg-violet-50 group-hover:text-violet-600"
                        }`}>
                          <span>{active ? "Sedang dipelajari" : "Buka materi"}</span>
                          <span>→</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {selectedMaterial && (
                <section className="overflow-hidden rounded-[30px] border border-white/80 bg-white/80 shadow-xl shadow-violet-100/60 backdrop-blur">
                  <div className="relative overflow-hidden bg-gradient-to-r from-[#5141c9] via-[#8158df] to-[#c66bc5] p-6 text-white sm:p-8">
                    <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full border-[30px] border-white/10" />
                    <div className="pointer-events-none absolute bottom-2 right-28 text-4xl opacity-20">✦</div>

                    <div className="relative z-10">
                      <div className="mb-3 inline-flex rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold backdrop-blur">
                        📚 MATERI TERPILIH
                      </div>
                      <h2 className="max-w-3xl text-2xl font-black sm:text-3xl">
                        {selectedMaterial.title}
                      </h2>
                      {selectedMaterial.subject && (
                        <p className="mt-2 text-sm font-semibold text-white/80">
                          {selectedMaterial.subject}
                        </p>
                      )}
                      {selectedMaterial.description && (
                        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/85">
                          {selectedMaterial.description}
                        </p>
                      )}

                      <div className="mt-6 max-w-xl rounded-2xl border border-white/20 bg-white/15 p-4 backdrop-blur-sm">
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="font-bold">Progres pembelajaran</span>
                          <span className="font-black">{percentage}%</span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-white/25">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-yellow-300 to-white transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <p className="mt-2 text-xs text-white/80">
                          {completedCount} dari {totalLessons} subbab telah diselesaikan
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:p-7">
                    <aside>
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-500">
                            DAFTAR ISI
                          </p>
                          <h3 className="mt-1 text-lg font-black text-slate-800">
                            Bab Pembelajaran
                          </h3>
                        </div>
                        <span className="rounded-xl bg-violet-100 px-3 py-2 text-xs font-black text-violet-600">
                          {selectedMaterial.chapters.length} Bab
                        </span>
                      </div>

                      {selectedMaterial.chapters.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/70 p-5 text-center">
                          <div className="text-3xl">📂</div>
                          <p className="mt-2 text-sm font-bold text-slate-600">Belum ada bab</p>
                          <p className="mt-1 text-xs text-slate-400">
                            Bab akan muncul setelah ditambahkan guru.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {selectedMaterial.chapters.map((chapter, chapterIndex) => {
                            const chapterColors = [
                              "border-violet-200 bg-violet-50",
                              "border-pink-200 bg-pink-50",
                              "border-sky-200 bg-sky-50",
                              "border-emerald-200 bg-emerald-50",
                              "border-orange-200 bg-orange-50",
                            ];

                            const chapterDone = chapter.subchapters.filter(
                              (item) => isCompleted(item)
                            ).length;

                            return (
                              <div
                                key={chapter.id}
                                className={`overflow-hidden rounded-[22px] border ${chapterColors[chapterIndex % chapterColors.length]}`}
                              >
                                <div className="flex items-start gap-3 p-4">
                                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${colorStyles[chapterIndex % colorStyles.length]} text-sm font-black text-white shadow-md`}>
                                    {String(chapter.chapter_order || chapterIndex + 1).padStart(2, "0")}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <h4 className="font-black leading-snug text-slate-800">
                                      {chapter.title}
                                    </h4>
                                    <p className="mt-1 text-xs text-slate-500">
                                      {chapterDone}/{chapter.subchapters.length} subbab selesai
                                    </p>
                                  </div>
                                </div>

                                {chapter.description && (
                                  <p className="px-4 pb-3 text-xs leading-relaxed text-slate-500">
                                    {chapter.description}
                                  </p>
                                )}

                                <div className="space-y-1 px-2 pb-2">
                                  {chapter.subchapters.map((subchapter, subIndex) => {
                                    const active = selectedSubchapterId === subchapter.id;
                                    const done = isCompleted(subchapter);

                                    return (
                                      <button
                                        key={subchapter.id}
                                        onClick={() => setSelectedSubchapterId(subchapter.id)}
                                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                                          active
                                            ? "bg-white text-violet-700 shadow-sm"
                                            : "text-slate-600 hover:bg-white/80"
                                        }`}
                                      >
                                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
                                          done
                                            ? "bg-emerald-100 text-emerald-600"
                                            : active
                                              ? "bg-violet-100 text-violet-600"
                                              : "bg-white/80 text-slate-400"
                                        }`}>
                                          {done ? "✓" : subIndex + 1}
                                        </span>
                                        <span className="min-w-0 flex-1 text-xs font-bold leading-relaxed">
                                          {subchapter.title}
                                        </span>
                                        {active && <span className="text-violet-500">›</span>}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {selectedMaterial.attachments.length > 0 && (
                        <div className="mt-6 rounded-[22px] border border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50 p-4">
                          <div className="mb-3 flex items-center gap-2">
                            <span className="text-xl">📎</span>
                            <h4 className="font-black text-slate-800">Lampiran Materi</h4>
                          </div>
                          <div className="space-y-2">
                            {selectedMaterial.attachments.map((attachment) => (
                              <button
                                key={attachment.id}
                                onClick={() => openAttachment(attachment)}
                                className="flex w-full items-center gap-3 rounded-xl border border-orange-100 bg-white/90 p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md"
                              >
                                <span className="text-2xl">
                                  {getFileIcon(attachment.file_name, attachment.file_type)}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-xs font-bold text-slate-700">
                                    {attachment.file_name || "Lampiran"}
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    {formatFileSize(attachment.file_size)}
                                  </span>
                                </span>
                                <span className="text-orange-500">↗</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </aside>

                    <div className="min-w-0">
                      {selectedSubchapter ? (
                        <div>
                          <div className="mb-5 rounded-[24px] bg-gradient-to-r from-sky-50 via-violet-50 to-pink-50 p-5 sm:p-6">
                            <div className="mb-3 flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-violet-100 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-violet-600">
                                MATERI PEMBELAJARAN
                              </span>
                              {isCompleted(selectedSubchapter) && (
                                <span className="rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-black text-emerald-700">
                                  ✓ SELESAI DIPELAJARI
                                </span>
                              )}
                            </div>
                            <h3 className="text-2xl font-black leading-tight text-slate-800 sm:text-3xl">
                              {selectedSubchapter.title}
                            </h3>
                            {selectedSubchapter.description && (
                              <p className="mt-3 text-sm leading-relaxed text-slate-500">
                                {selectedSubchapter.description}
                              </p>
                            )}
                          </div>

                          <div className="rounded-[24px] border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
                            <div className="mb-5 flex items-center gap-3">
                              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xl text-white shadow-md">
                                📖
                              </div>
                              <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-500">
                                  ISI PEMBELAJARAN
                                </p>
                                <h4 className="font-black text-slate-800">
                                  Yuk, pahami materi berikut!
                                </h4>
                              </div>
                            </div>

                            {selectedSubchapter.content ? (
                              <div className="whitespace-pre-wrap break-words text-sm leading-[1.95] text-slate-600 sm:text-base">
                                {selectedSubchapter.content}
                              </div>
                            ) : (
                              <div className="rounded-2xl border border-dashed border-sky-200 bg-sky-50/70 p-6 text-center">
                                <div className="text-4xl">📘</div>
                                <p className="mt-3 font-bold text-slate-600">Konten belum tersedia</p>
                                <p className="mt-1 text-xs text-slate-400">
                                  Guru belum menambahkan isi untuk subbab ini.
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="mt-6">
                            <div className="mb-4 flex items-center gap-3">
                              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-400 to-rose-500 text-xl text-white shadow-md">
                                🎯
                              </div>
                              <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-pink-500">
                                  PENDUKUNG BELAJAR
                                </p>
                                <h4 className="text-lg font-black text-slate-800">
                                  Sumber Belajar
                                </h4>
                              </div>
                            </div>

                            {selectedSubchapter.resources.length === 0 ? (
                              <div className="rounded-2xl border border-dashed border-pink-200 bg-pink-50/60 p-5 text-center">
                                <span className="text-3xl">🗂️</span>
                                <p className="mt-2 text-sm font-bold text-slate-600">
                                  Belum ada sumber belajar
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                  Sumber belajar tambahan akan ditampilkan di sini.
                                </p>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {selectedSubchapter.resources.map((resource, index) => (
                                  <button
                                    key={resource.id}
                                    onClick={() => openResource(resource)}
                                    className={`group flex min-w-0 items-center gap-3 rounded-[20px] border p-4 text-left transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                                      [
                                        "border-violet-100 bg-gradient-to-br from-violet-50 to-purple-50 hover:shadow-violet-100",
                                        "border-pink-100 bg-gradient-to-br from-pink-50 to-rose-50 hover:shadow-pink-100",
                                        "border-sky-100 bg-gradient-to-br from-sky-50 to-blue-50 hover:shadow-sky-100",
                                        "border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50 hover:shadow-emerald-100",
                                      ][index % 4]
                                    }`}
                                  >
                                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm transition group-hover:scale-110">
                                      {resourceIcon(resource.resource_type)}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className="block break-words text-sm font-black text-slate-700 group-hover:text-violet-700">
                                        {resource.title}
                                      </span>
                                      {resource.description && (
                                        <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-slate-500">
                                          {resource.description}
                                        </span>
                                      )}
                                      <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wide text-violet-500">
                                        Buka sumber belajar ↗
                                      </span>
                                    </span>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="mt-7 rounded-[24px] border border-emerald-100 bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50 p-5 sm:p-6">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                              <div className="flex items-start gap-3">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                                  {isCompleted(selectedSubchapter) ? "🏆" : "🌱"}
                                </div>
                                <div>
                                  <h4 className="font-black text-slate-800">
                                    {isCompleted(selectedSubchapter)
                                      ? "Hebat! Subbab ini sudah selesai."
                                      : "Sudah selesai mempelajari subbab ini?"}
                                  </h4>
                                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                    Tandai sebagai selesai untuk memperbarui progres belajarmu.
                                  </p>
                                </div>
                              </div>

                              <button
                                onClick={() => toggleProgress(selectedSubchapter)}
                                disabled={saving}
                                className={`shrink-0 rounded-2xl px-5 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 ${
                                  isCompleted(selectedSubchapter)
                                    ? "bg-gradient-to-r from-slate-500 to-slate-600 shadow-slate-200"
                                    : "bg-gradient-to-r from-emerald-500 to-teal-600 shadow-emerald-200"
                                }`}
                              >
                                {saving
                                  ? "Menyimpan..."
                                  : isCompleted(selectedSubchapter)
                                    ? "↻ Batalkan Selesai"
                                    : "✓ Tandai Selesai"}
                              </button>
                            </div>
                          </div>

                          <div className="mt-5 flex flex-wrap justify-between gap-3">
                            {(() => {
                              const currentIndex = allSubchapters.findIndex(
                                (item) => item.id === selectedSubchapter.id
                              );

                              const previous =
                                currentIndex > 0
                                  ? allSubchapters[currentIndex - 1]
                                  : null;

                              const next =
                                currentIndex < allSubchapters.length - 1
                                  ? allSubchapters[currentIndex + 1]
                                  : null;

                              return (
                                <>
                                  <button
                                    disabled={!previous}
                                    onClick={() =>
                                      previous && setSelectedSubchapterId(previous.id)
                                    }
                                    className="rounded-xl border border-violet-200 bg-white px-4 py-3 text-xs font-bold text-violet-600 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    ← Subbab Sebelumnya
                                  </button>
                                  <button
                                    disabled={!next}
                                    onClick={() =>
                                      next && setSelectedSubchapterId(next.id)
                                    }
                                    className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-3 text-xs font-bold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    Subbab Selanjutnya →
                                  </button>
                                </>
                              );
                            })()}
                          </div>
                        </div>
                      ) : (
                        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-[25px] border border-dashed border-violet-200 bg-gradient-to-br from-violet-50 via-pink-50 to-sky-50 p-8 text-center">
                          <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-[30px] bg-white text-5xl shadow-lg shadow-violet-100">
                            📖
                          </div>
                          <h3 className="text-xl font-black text-slate-700">
                            Pilih Subbab untuk Mulai Belajar
                          </h3>
                          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
                            Pilih salah satu subbab dari daftar isi di sebelah kiri untuk melihat materi dan sumber belajarnya.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              )}
            </>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/60 px-5 py-4 text-xs text-slate-500 shadow-sm backdrop-blur">
            <p className="font-semibold">✨ NEXORA Learning Management System</p>
            <p>Belajar aktif, berkembang kreatif.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
