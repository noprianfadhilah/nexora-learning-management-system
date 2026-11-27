
"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Material = {
  id: number;
  title: string;
  description: string | null;
  subject: string | null;
  created_at: string;
};

type Chapter = {
  id: number;
  material_id: number;
  title: string;
};

type Subchapter = {
  id: number;
  chapter_id: number;
  title: string;
};

export default function StudentClassDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = String(params.id);

  const [material, setMaterial] = useState<Material | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [subchapters, setSubchapters] = useState<Subchapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchClassDetail() {
      setLoading(true);
      setError("");

      const numericId = Number(courseId);

      if (!Number.isInteger(numericId) || numericId <= 0) {
        setError("ID kelas tidak valid.");
        setLoading(false);
        return;
      }

      const { data: materialData, error: materialError } =
        await supabase
          .from("materials")
          .select("id, title, description, subject, created_at")
          .eq("id", numericId)
          .maybeSingle();

      if (materialError) {
        setError("Gagal memuat kelas: " + materialError.message);
        setLoading(false);
        return;
      }

      if (!materialData) {
        setError("Kelas tidak ditemukan atau belum tersedia.");
        setLoading(false);
        return;
      }

      setMaterial(materialData as Material);

      const { data: chapterData, error: chapterError } =
        await supabase
          .from("material_chapters")
          .select("id, material_id, title")
          .eq("material_id", numericId)
          .order("id", { ascending: true });

      if (chapterError) {
        setError("Gagal memuat bab: " + chapterError.message);
        setLoading(false);
        return;
      }

      const chapterRows = (chapterData || []) as Chapter[];
      setChapters(chapterRows);

      const chapterIds = chapterRows.map((chapter) => chapter.id);

      if (chapterIds.length > 0) {
        const { data: subchapterData, error: subchapterError } =
          await supabase
            .from("material_subchapters")
            .select("id, chapter_id, title")
            .in("chapter_id", chapterIds)
            .order("id", { ascending: true });

        if (subchapterError) {
          setError(
            "Gagal memuat subbab: " + subchapterError.message
          );
          setLoading(false);
          return;
        }

        setSubchapters((subchapterData || []) as Subchapter[]);
      } else {
        setSubchapters([]);
      }

      setLoading(false);
    }

    fetchClassDetail();
  }, [courseId]);

  const totalSubchapters = subchapters.length;

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-100 via-pink-50 to-cyan-100">
        <div className="rounded-3xl bg-white/90 p-10 text-center shadow-xl">
          <div className="mx-auto mb-4 h-14 w-14 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
          <p className="font-bold text-purple-700">
            Memuat kelas pembelajaran...
          </p>
        </div>
      </main>
    );
  }

  if (error || !material) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-violet-50 via-pink-50 to-cyan-50 px-4 py-10">
        <div className="mx-auto max-w-3xl rounded-3xl border border-rose-200 bg-white p-8 shadow-lg">
          <div className="text-5xl">⚠️</div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-800">
            Kelas tidak dapat dibuka
          </h1>
          <p className="mt-2 text-sm text-rose-600">
            {error || "Data kelas tidak tersedia."}
          </p>
          <button
            onClick={() => router.push("/courses")}
            className="mt-6 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-700"
          >
            ← Kembali ke Dashboard
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] px-4 py-8 text-slate-800 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 text-sm font-bold text-violet-700 transition hover:text-pink-600"
        >
          ← Kembali ke Dashboard
        </Link>

        <section className="relative mt-6 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl shadow-purple-200/60 sm:p-10">
          <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full bg-white/15" />
          <div className="pointer-events-none absolute -bottom-24 right-32 h-64 w-64 rounded-full bg-pink-200/20" />

          <div className="relative z-10">
            <span className="inline-flex rounded-full border border-white/30 bg-white/20 px-4 py-2 text-xs font-bold">
              📚 NEXORA · KELAS PEMBELAJARAN
            </span>

            <h1 className="mt-6 text-3xl font-extrabold sm:text-4xl">
              {material.title}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
              {material.description ||
                "Pelajari materi dan konsep fisika melalui pembelajaran yang telah disediakan oleh guru."}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-full border border-white/30 bg-white/20 px-4 py-2 text-xs font-semibold">
                📖 {material.subject || "Fisika"}
              </span>
              <span className="rounded-full border border-white/30 bg-white/20 px-4 py-2 text-xs font-semibold">
                📑 {chapters.length} Bab
              </span>
              <span className="rounded-full border border-white/30 bg-white/20 px-4 py-2 text-xs font-semibold">
                📝 {totalSubchapters} Subbab
              </span>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-5">
            <p className="text-xs font-extrabold uppercase tracking-[1.5px] text-violet-600">
              Learning Materials
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-800">
              Daftar Bab dan Subbab
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Pilih subbab untuk memulai kegiatan pembelajaran.
            </p>
          </div>

          {chapters.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-violet-200 bg-white/80 p-10 text-center shadow-sm">
              <div className="text-5xl">📚</div>
              <h3 className="mt-4 text-lg font-extrabold text-slate-800">
                Belum ada bab pembelajaran
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Bab pembelajaran akan muncul setelah guru menambahkannya
                ke kelas ini.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {chapters.map((chapter, index) => {
                const chapterSubchapters = subchapters.filter(
                  (subchapter) => subchapter.chapter_id === chapter.id
                );

                const colors = [
                  {
                    bg: "bg-violet-100",
                    border: "border-violet-200",
                    text: "text-violet-700",
                    number: "from-violet-500 to-purple-500",
                  },
                  {
                    bg: "bg-pink-100",
                    border: "border-pink-200",
                    text: "text-pink-700",
                    number: "from-pink-500 to-rose-400",
                  },
                  {
                    bg: "bg-cyan-100",
                    border: "border-cyan-200",
                    text: "text-cyan-700",
                    number: "from-cyan-500 to-blue-400",
                  },
                  {
                    bg: "bg-emerald-100",
                    border: "border-emerald-200",
                    text: "text-emerald-700",
                    number: "from-emerald-500 to-teal-400",
                  },
                ];

                const style = colors[index % colors.length];

                return (
                  <article
                    key={chapter.id}
                    className={`overflow-hidden rounded-3xl border ${style.border} bg-white shadow-sm transition hover:shadow-lg`}
                  >
                    <div className="flex items-center gap-4 p-5 sm:p-6">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${style.number} text-lg font-extrabold text-white shadow-md`}
                      >
                        {index + 1}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-bold ${style.text}`}>
                          BAB {index + 1}
                        </p>
                        <h3 className="mt-1 text-lg font-extrabold text-slate-800">
                          {chapter.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {chapterSubchapters.length} subbab pembelajaran
                        </p>
                      </div>

                      <span className="text-2xl">📖</span>
                    </div>

                    <div className="border-t border-slate-100 bg-slate-50/70 p-5 sm:p-6">
                      {chapterSubchapters.length === 0 ? (
                        <p className="rounded-xl bg-white p-4 text-sm text-slate-500">
                          Belum ada subbab pada bab ini.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {chapterSubchapters.map(
                            (subchapter, subIndex) => (
                              <div
                                key={subchapter.id}
                                className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4"
                              >
                                <div
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.bg} text-sm font-extrabold ${style.text}`}
                                >
                                  {index + 1}.{subIndex + 1}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-bold text-slate-800">
                                    {subchapter.title}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-500">
                                    Subbab pembelajaran
                                  </p>
                                </div>

                                <span className="text-violet-500">
                                  📄
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-100 via-white to-purple-100 p-6">
            <div className="text-3xl">📝</div>
            <h3 className="mt-3 font-extrabold text-slate-800">
              Kuis Pembelajaran
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Kerjakan kuis untuk mengukur pemahamanmu terhadap materi.
            </p>
            <Link
              href={`/courses/${courseId}/quiz`}
              className="mt-5 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-700"
            >
              Lihat Kuis →
            </Link>
          </div>

          <div className="rounded-3xl border border-pink-200 bg-gradient-to-br from-pink-100 via-white to-orange-100 p-6">
            <div className="text-3xl">📚</div>
            <h3 className="mt-3 font-extrabold text-slate-800">
              Materi Pembelajaran
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Lihat seluruh materi yang tersedia di ruang belajar NEXORA.
            </p>
            <Link
              href="/student/materials"
              className="mt-5 inline-flex rounded-xl bg-pink-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-pink-600"
            >
              Lihat Semua Materi →
            </Link>
          </div>
        </section>

        <footer className="mt-12 pb-4 text-center">
          <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-gradient-to-r from-violet-500 via-pink-400 to-cyan-400" />
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} NEXORA. Learning beyond boundaries.
          </p>
        </footer>
      </div>
    </main>
  );
}
