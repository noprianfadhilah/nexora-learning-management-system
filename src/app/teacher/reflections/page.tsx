
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TeacherSidebar from "@/components/TeacherSidebar";

type Reflection = {
  id: number;
  student_id: string;
  material_id: number;
  learned: string;
  discovered: string;
  difficulties: string;
  solutions: string;
  feeling: string;
  teacher_feedback: string | null;
  reviewed_at: string | null;
  created_at: string;
  student_name: string;
  material_title: string;
};

export default function TeacherReflectionsPage() {
  const router = useRouter();

  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Reflection | null>(null);
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [materialFilter, setMaterialFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    loadReflections();
  }, []);

  async function loadReflections() {
    setLoading(true);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      router.replace("/login");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile || profile.role !== "teacher") {
      router.replace("/login");
      return;
    }

    const { data, error } = await supabase
      .from("student_reflections")
      .select(
        "id, student_id, material_id, learned, discovered, difficulties, solutions, feeling, teacher_feedback, reviewed_at, created_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Gagal memuat refleksi: " + error.message);
      setLoading(false);
      return;
    }

    const rawReflections = data || [];

    if (rawReflections.length === 0) {
      setReflections([]);
      setLoading(false);
      return;
    }

    const studentIds = [
      ...new Set(rawReflections.map((item) => item.student_id)),
    ];

    const materialIds = [
      ...new Set(rawReflections.map((item) => item.material_id)),
    ];

    const [studentsResult, materialsResult] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", studentIds),

      supabase
        .from("materials")
        .select("id, title")
        .in("id", materialIds)
        .eq("teacher_id", user.id),
    ]);

    const students = studentsResult.data || [];
    const materials = materialsResult.data || [];

    const formatted: Reflection[] = rawReflections
      .map((item) => {
        const student = students.find((s) => s.id === item.student_id);
        const material = materials.find((m) => m.id === item.material_id);

        return {
          ...item,
          student_name: student?.full_name || "Siswa",
          material_title: material?.title || "Materi",
        };
      })
      .filter((item) =>
        materials.some((material) => material.id === item.material_id)
      );

    setReflections(formatted);
    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    localStorage.removeItem("nexora_teacher_preview");
    router.replace("/login");
  }

  function openReflection(item: Reflection) {
    setSelected(item);
    setFeedback(item.teacher_feedback || "");
    setMessage("");
  }

  async function saveFeedback() {
    if (!selected) return;

    setSaving(true);
    setMessage("");

    const trimmedFeedback = feedback.trim();

    const { error } = await supabase
      .from("student_reflections")
      .update({
        teacher_feedback: trimmedFeedback || null,
        reviewed_at: trimmedFeedback ? new Date().toISOString() : null,
      })
      .eq("id", selected.id);

    if (error) {
      setMessage("Gagal menyimpan tanggapan: " + error.message);
      setSaving(false);
      return;
    }

    setReflections((previous) =>
      previous.map((item) =>
        item.id === selected.id
          ? {
              ...item,
              teacher_feedback: trimmedFeedback || null,
              reviewed_at: trimmedFeedback
                ? new Date().toISOString()
                : null,
            }
          : item
      )
    );

    setSelected({
      ...selected,
      teacher_feedback: trimmedFeedback || null,
      reviewed_at: trimmedFeedback ? new Date().toISOString() : null,
    });

    setMessage("Tanggapan berhasil disimpan!");
    setSaving(false);
  }

  const materials = useMemo(
    () => [
      ...new Map(
        reflections.map((item) => [
          item.material_id,
          {
            id: item.material_id,
            title: item.material_title,
          },
        ])
      ).values(),
    ],
    [reflections]
  );

  const filteredReflections = reflections.filter((item) => {
    const matchesSearch =
      item.student_name.toLowerCase().includes(search.toLowerCase()) ||
      item.material_title.toLowerCase().includes(search.toLowerCase());

    const matchesMaterial =
      materialFilter === "all" ||
      String(item.material_id) === materialFilter;

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "reviewed"
        ? Boolean(item.reviewed_at)
        : !item.reviewed_at);

    return matchesSearch && matchesMaterial && matchesStatus;
  });

  const reviewedCount = reflections.filter(
    (item) => item.reviewed_at
  ).length;

  const pendingCount = reflections.length - reviewedCount;

  function formatDate(date: string) {
    return new Date(date).toLocaleString("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
    });
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-100 via-pink-50 to-cyan-100">
        <div className="text-center bg-white/80 p-10 rounded-3xl shadow-xl">
          <div className="w-14 h-14 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-purple-700 font-semibold">
            Memuat refleksi siswa...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-slate-800">
      <TeacherSidebar onLogout={handleLogout} />

      <section className="min-h-screen min-w-0 p-4 sm:p-6 xl:p-9 md:ml-64">
        <header className="mb-8">
          <p className="text-xs font-bold tracking-[1.5px] text-purple-600">
            TEACHER WORKSPACE
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
            Refleksi Siswa
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Pantau pengalaman belajar siswa dan berikan tanggapan untuk
            mendukung proses pembelajaran.
          </p>
        </header>

        <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 sm:p-9 text-white shadow-xl shadow-purple-200/70 mb-8">
          <div className="absolute -right-12 -top-16 w-64 h-64 rounded-full bg-white/10" />
          <div className="relative max-w-2xl">
            <span className="text-4xl">💬</span>
            <p className="text-xs font-bold tracking-widest text-purple-100 mt-4">
              STUDENT REFLECTION
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">
              Dengarkan pengalaman belajar siswa
            </h2>
            <p className="text-sm text-white/90 mt-3 leading-relaxed">
              Pelajari pemahaman, temuan baru, dan kesulitan yang dialami
              siswa melalui refleksi pembelajaran.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-100 via-white to-purple-100 p-5">
            <p className="text-sm font-semibold text-violet-700">
              Total Refleksi
            </p>
            <p className="text-3xl font-extrabold mt-2">
              {reflections.length}
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-100 via-white to-orange-100 p-5">
            <p className="text-sm font-semibold text-amber-700">
              Menunggu Tinjauan
            </p>
            <p className="text-3xl font-extrabold mt-2">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-100 via-white to-teal-100 p-5">
            <p className="text-sm font-semibold text-emerald-700">
              Sudah Ditinjau
            </p>
            <p className="text-3xl font-extrabold mt-2">
              {reviewedCount}
            </p>
          </div>
        </section>

        {message && !selected && (
          <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
            {message}
          </div>
        )}

        <section className="bg-white/90 border border-purple-100 rounded-3xl p-5 sm:p-7 shadow-sm">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-purple-600">
              Reflection Management
            </p>
            <h2 className="text-xl font-extrabold mt-1">
              Daftar Refleksi Siswa
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama siswa atau materi..."
              className="rounded-xl border border-purple-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-purple-300"
            />

            <select
              value={materialFilter}
              onChange={(event) => setMaterialFilter(event.target.value)}
              className="rounded-xl border border-purple-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-purple-300"
            >
              <option value="all">Semua Materi</option>
              {materials.map((material) => (
                <option key={material.id} value={material.id}>
                  {material.title}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-purple-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-purple-300"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Menunggu Tinjauan</option>
              <option value="reviewed">Sudah Ditinjau</option>
            </select>
          </div>

          {filteredReflections.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-purple-200 bg-purple-50/70 p-10 text-center">
              <span className="text-4xl">📝</span>
              <h3 className="font-bold mt-3">
                {reflections.length === 0
                  ? "Belum ada refleksi siswa"
                  : "Refleksi tidak ditemukan"}
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                {reflections.length === 0
                  ? "Refleksi yang dikirim siswa akan muncul di halaman ini."
                  : "Coba ubah kata pencarian atau filter yang digunakan."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredReflections.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-purple-100 bg-white p-5 hover:border-purple-300 hover:shadow-md transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center text-xl">
                          👨‍🎓
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-extrabold text-slate-800 truncate">
                            {item.student_name}
                          </h3>
                          <p className="text-xs text-purple-600 mt-0.5">
                            {item.material_title}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 mt-3">
                        Dikirim {formatDate(item.created_at)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                          item.reviewed_at
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {item.reviewed_at
                          ? "Sudah ditinjau"
                          : "Menunggu tinjauan"}
                      </span>

                      <button
                        onClick={() => openReflection(item)}
                        className="rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-4 py-2.5 text-xs font-bold text-white hover:shadow-lg transition"
                      >
                        Tinjau Refleksi →
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="text-center mt-12 pb-4">
          <div className="w-12 h-1 rounded-full bg-gradient-to-r from-violet-500 via-pink-400 to-cyan-400 mx-auto mb-4" />
          <p className="text-xs text-gray-500">
            © 2026 NEXORA. Learning beyond boundaries.
          </p>
        </footer>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm overflow-y-auto p-4 flex items-start sm:items-center justify-center"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white w-full max-w-3xl max-h-[90vh] rounded-[28px] shadow-2xl flex flex-col overflow-hidden my-auto"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="shrink-0 bg-gradient-to-r from-violet-600 via-purple-500 to-pink-400 p-6 text-white">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wider uppercase text-white/80">
                    Student Reflection
                  </p>
                  <h2 className="text-xl font-extrabold mt-1">
                    Detail Refleksi Siswa
                  </h2>
                  <p className="text-xs text-white/90 mt-1">
                    {selected.student_name} · {selected.material_title}
                  </p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="w-9 h-9 shrink-0 rounded-xl bg-white/20 hover:bg-white/30"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7 space-y-4">
              {[
                {
                  title: "1. Apa yang dipelajari siswa?",
                  value: selected.learned,
                  color: "bg-violet-50",
                  accent: "text-violet-700",
                },
                {
                  title: "2. Hal baru yang ditemukan",
                  value: selected.discovered,
                  color: "bg-pink-50",
                  accent: "text-pink-700",
                },
                {
                  title: "3. Bagian yang masih sulit dipahami",
                  value: selected.difficulties,
                  color: "bg-amber-50",
                  accent: "text-amber-700",
                },
                {
                  title: "4. Cara mengatasi kesulitan",
                  value: selected.solutions,
                  color: "bg-cyan-50",
                  accent: "text-cyan-700",
                },
                {
                  title: "5. Perasaan setelah belajar",
                  value: selected.feeling,
                  color: "bg-emerald-50",
                  accent: "text-emerald-700",
                },
              ].map((item) => (
                <div key={item.title} className={`${item.color} rounded-2xl p-4`}>
                  <p className={`text-xs font-extrabold ${item.accent}`}>
                    {item.title}
                  </p>
                  <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap leading-relaxed">
                    {item.value}
                  </p>
                </div>
              ))}

              <div className="border-t border-purple-100 pt-5">
                <label className="block text-sm font-extrabold text-slate-800">
                  💬 Tanggapan dan Umpan Balik Guru
                </label>
                <p className="text-xs text-gray-500 mt-1 mb-3">
                  Berikan apresiasi, arahan, atau saran belajar kepada siswa.
                </p>
                <textarea
                  value={feedback}
                  onChange={(event) => setFeedback(event.target.value)}
                  rows={5}
                  maxLength={3000}
                  placeholder="Tuliskan tanggapan untuk siswa..."
                  className="w-full rounded-xl border border-purple-200 px-4 py-3 text-sm outline-none resize-y focus:ring-2 focus:ring-purple-300"
                />
                <p className="text-right text-xs text-gray-400 mt-1">
                  {feedback.length}/3000 karakter
                </p>
              </div>

              {message && (
                <div className="rounded-xl bg-purple-50 border border-purple-100 p-3 text-sm text-purple-700">
                  {message}
                </div>
              )}
            </div>

            <div className="shrink-0 border-t border-purple-100 p-5 bg-gradient-to-r from-violet-50 to-pink-50 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setSelected(null)}
                className="flex-1 rounded-xl border border-gray-200 bg-white py-3 text-sm font-bold text-gray-600 hover:bg-gray-100"
              >
                Tutup
              </button>
              <button
                onClick={saveFeedback}
                disabled={saving}
                className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 py-3 text-sm font-bold text-white shadow-md hover:shadow-lg disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan Tanggapan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
