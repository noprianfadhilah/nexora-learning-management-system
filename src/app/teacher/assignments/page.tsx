
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TeacherSidebar from "@/components/TeacherSidebar";

type Material = {
  id: number;
  title: string;
  subject: string;
};

type Assignment = {
  id: number;
  title: string;
  instructions: string;
  material_id: number;
  due_at: string | null;
  attachment_name: string | null;
  attachment_path: string | null;
  max_score: number;
  created_at: string;
};

export default function TeacherAssignmentsPage() {
  const router = useRouter();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const [title, setTitle] = useState("");
  const [materialId, setMaterialId] = useState("");
  const [instructions, setInstructions] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    initialize();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("nexora_teacher_preview");
    router.replace("/login");
  };

  const initialize = async () => {
    setLoading(true);

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      router.replace("/login");
      return;
    }

    setUserId(authData.user.id);

    await Promise.all([
      fetchMaterials(authData.user.id),
      fetchAssignments(authData.user.id),
    ]);

    setLoading(false);
  };

  const fetchMaterials = async (teacherId: string) => {
    const { data, error } = await supabase
      .from("materials")
      .select("id, title, subject")
      .eq("teacher_id", teacherId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal mengambil materi:", error.message);
      return;
    }

    setMaterials(data || []);
  };

  const fetchAssignments = async (teacherId: string) => {
    const { data, error } = await supabase
      .from("assignments")
      .select(`
        id,
        title,
        instructions,
        material_id,
        due_at,
        attachment_name,
        attachment_path,
        max_score,
        created_at
      `)
      .eq("teacher_id", teacherId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal mengambil tugas:", error.message);
      setError("Tugas belum dapat dimuat: " + error.message);
      return;
    }

    setAssignments(data || []);
  };

  const resetForm = () => {
    setTitle("");
    setMaterialId("");
    setInstructions("");
    setDueAt("");
    setAttachment(null);
    setShowForm(false);
  };

  const handleCreateAssignment = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!title.trim() || !materialId || !instructions.trim()) {
      setError("Lengkapi judul, materi, dan instruksi tugas.");
      return;
    }

    if (!userId) {
      setError("Sesi login tidak ditemukan. Silakan login kembali.");
      return;
    }

    if (attachment && attachment.size > 100 * 1024 * 1024) {
      setError("Ukuran lampiran maksimal 100 MB.");
      return;
    }

    setSaving(true);

    const { data: assignment, error: insertError } = await supabase
      .from("assignments")
      .insert({
        teacher_id: userId,
        material_id: Number(materialId),
        title: title.trim(),
        instructions: instructions.trim(),
        due_at: dueAt ? new Date(dueAt).toISOString() : null,
        max_score: 100,
      })
      .select()
      .single();

    if (insertError || !assignment) {
      setError(insertError?.message || "Tugas gagal dibuat.");
      setSaving(false);
      return;
    }

    if (attachment) {
      const safeName = attachment.name.replace(
        /[^a-zA-Z0-9._-]/g,
        "_"
      );

      const filePath = `${assignment.id}/${userId}/${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("assignment-files")
        .upload(filePath, attachment);

      if (uploadError) {
        await supabase.from("assignments").delete().eq("id", assignment.id);

        setError(
          "Tugas belum berhasil disimpan karena lampiran gagal diunggah: " +
            uploadError.message
        );

        setSaving(false);
        return;
      }

      const { error: updateError } = await supabase
        .from("assignments")
        .update({
          attachment_name: attachment.name,
          attachment_path: filePath,
        })
        .eq("id", assignment.id);

      if (updateError) {
        setError(
          "Tugas dibuat, tetapi informasi lampiran gagal disimpan: " +
            updateError.message
        );
        setSaving(false);
        await fetchAssignments(userId);
        return;
      }
    }

    await fetchAssignments(userId);
    resetForm();
    setMessage("Tugas berhasil dibuat!");
    setSaving(false);
  };

  const handleDelete = async (assignment: Assignment) => {
    const confirmed = window.confirm(
      `Hapus tugas "${assignment.title}"? Seluruh pengumpulan siswa untuk tugas ini juga akan terhapus.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    if (assignment.attachment_path) {
      const { error: storageError } = await supabase.storage
        .from("assignment-files")
        .remove([assignment.attachment_path]);

      if (storageError) {
        setError("Lampiran gagal dihapus: " + storageError.message);
        return;
      }
    }

    const { error } = await supabase
      .from("assignments")
      .delete()
      .eq("id", assignment.id)
      .eq("teacher_id", userId);

    if (error) {
      setError("Tugas gagal dihapus: " + error.message);
      return;
    }

    setAssignments((previous) =>
      previous.filter((item) => item.id !== assignment.id)
    );

    setMessage("Tugas berhasil dihapus.");
  };

  const handleDownload = async (path: string) => {
    const { data, error } = await supabase.storage
      .from("assignment-files")
      .createSignedUrl(path, 60);

    if (error || !data?.signedUrl) {
      setError("Lampiran tidak dapat dibuka.");
      return;
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  const getMaterialTitle = (id: number) => {
    return materials.find((material) => material.id === id)?.title ||
      "Materi tidak ditemukan";
  };

  const filteredAssignments = assignments.filter((assignment) => {
    const query = search.toLowerCase();

    return (
      assignment.title.toLowerCase().includes(query) ||
      getMaterialTitle(assignment.material_id).toLowerCase().includes(query)
    );
  });

  const formatDate = (date: string | null) => {
    if (!date) return "Tidak ada tenggat";

    return new Date(date).toLocaleString("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
    });
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff]">
      <TeacherSidebar onLogout={handleLogout} />

      <section className="min-h-screen px-5 py-8 md:ml-64 md:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-8">

          {/* HERO */}
          <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-r from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl md:p-10">
            <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-20 right-1/3 h-52 w-52 rounded-full bg-pink-200/20 blur-3xl" />

            <div className="relative z-10">
              <p className="mb-3 text-xs font-bold tracking-[0.25em] text-white/75">
                TEACHER WORKSPACE
              </p>

              <h1 className="text-3xl font-extrabold md:text-4xl">
                Kelola Tugas Siswa
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 md:text-base">
                Buat tugas berdasarkan materi pembelajaran, tentukan tenggat,
                dan pantau pengumpulan tugas siswa melalui NEXORA.
              </p>

              <button
                onClick={() => {
                  setShowForm(!showForm);
                  setError("");
                  setMessage("");
                }}
                className="mt-7 rounded-2xl bg-white px-6 py-3 font-bold text-[#754bc6] shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
              >
                {showForm ? "Tutup Formulir" : "+ Buat Tugas Baru"}
              </button>
            </div>
          </div>

          {/* NOTIFICATION */}
          {message && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-700">
              {message}
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-600">
              {error}
            </div>
          )}

          {/* CREATE FORM */}
          {showForm && (
            <div className="rounded-[28px] border border-purple-100 bg-white p-6 shadow-lg md:p-8">
              <div className="mb-7">
                <p className="text-xs font-bold tracking-widest text-purple-500">
                  CREATE ASSIGNMENT
                </p>
                <h2 className="mt-2 text-2xl font-extrabold text-gray-800">
                  Buat Tugas Pembelajaran
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Hubungkan tugas dengan materi yang telah dibuat sebelumnya.
                </p>
              </div>

              <form onSubmit={handleCreateAssignment} className="space-y-5">

                <div>
                  <label className="mb-2 block text-sm font-bold text-gray-700">
                    Judul Tugas
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Analisis Rangkaian Listrik Seri"
                    className="w-full rounded-2xl border border-purple-100 bg-purple-50/40 px-4 py-3 text-gray-800 outline-none transition focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-gray-700">
                    Materi Pembelajaran
                  </label>
                  <select
                    value={materialId}
                    onChange={(e) => setMaterialId(e.target.value)}
                    className="w-full rounded-2xl border border-purple-100 bg-purple-50/40 px-4 py-3 text-gray-800 outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                    required
                  >
                    <option value="">Pilih materi pembelajaran</option>
                    {materials.map((material) => (
                      <option key={material.id} value={material.id}>
                        {material.title} {material.subject ? `- ${material.subject}` : ""}
                      </option>
                    ))}
                  </select>

                  {materials.length === 0 && (
                    <p className="mt-2 text-xs text-orange-600">
                      Belum ada materi. Buat materi pembelajaran terlebih dahulu.
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-gray-700">
                    Instruksi Tugas
                  </label>
                  <textarea
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Tuliskan petunjuk pengerjaan tugas secara jelas..."
                    rows={6}
                    className="w-full resize-y rounded-2xl border border-purple-100 bg-purple-50/40 px-4 py-3 text-gray-800 outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                    required
                  />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-bold text-gray-700">
                      Tenggat Pengumpulan
                    </label>
                    <input
                      type="datetime-local"
                      value={dueAt}
                      onChange={(e) => setDueAt(e.target.value)}
                      className="w-full rounded-2xl border border-purple-100 bg-purple-50/40 px-4 py-3 text-gray-800 outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                    />
                    <p className="mt-2 text-xs text-gray-400">
                      Boleh dikosongkan jika tidak ada tenggat.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-gray-700">
                      Lampiran Tugas (Opsional)
                    </label>
                    <input
                      type="file"
                      onChange={(e) =>
                        setAttachment(e.target.files?.[0] || null)
                      }
                      className="w-full rounded-2xl border border-purple-100 bg-purple-50/40 px-4 py-3 text-sm text-gray-600 file:mr-3 file:rounded-xl file:border-0 file:bg-purple-100 file:px-3 file:py-2 file:font-semibold file:text-purple-700"
                    />
                    <p className="mt-2 text-xs text-gray-400">
                      Maksimal 100 MB.
                    </p>
                  </div>
                </div>

                {attachment && (
                  <div className="flex items-center gap-3 rounded-xl bg-purple-50 p-3 text-sm text-purple-700">
                    <span>📎</span>
                    <span className="min-w-0 flex-1 truncate">
                      {attachment.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="font-bold text-red-500"
                    >
                      Hapus
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 pt-3">
                  <button
                    type="submit"
                    disabled={saving || materials.length === 0}
                    className="rounded-2xl bg-gradient-to-r from-[#7955c8] to-[#ed8db7] px-7 py-3 font-bold text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Menyimpan..." : "Simpan Tugas"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                    className="rounded-2xl bg-gray-100 px-7 py-3 font-bold text-gray-600 transition hover:bg-gray-200"
                  >
                    Batal
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* STATISTICS */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[24px] border border-purple-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Total Tugas
                  </p>
                  <h3 className="mt-2 text-3xl font-extrabold text-purple-700">
                    {assignments.length}
                  </h3>
                </div>
                <div className="rounded-2xl bg-purple-100 p-4 text-2xl">
                  📝
                </div>
              </div>
            </div>

            <div className="rounded-[24px] border border-pink-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Materi Tersedia
                  </p>
                  <h3 className="mt-2 text-3xl font-extrabold text-pink-600">
                    {materials.length}
                  </h3>
                </div>
                <div className="rounded-2xl bg-pink-100 p-4 text-2xl">
                  📚
                </div>
              </div>
            </div>
          </div>

          {/* ASSIGNMENT LIST */}
          <div className="rounded-[28px] border border-purple-100 bg-white p-6 shadow-sm md:p-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="text-xs font-bold tracking-widest text-purple-500">
                  ASSIGNMENT COLLECTION
                </p>
                <h2 className="mt-2 text-2xl font-extrabold text-gray-800">
                  Daftar Tugas
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Semua tugas yang telah dibuat untuk siswa.
                </p>
              </div>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari tugas atau materi..."
                className="w-full rounded-2xl border border-purple-100 bg-purple-50/40 px-4 py-3 text-sm text-gray-700 outline-none focus:border-purple-400 md:max-w-xs"
              />
            </div>

            <div className="mt-7 space-y-4">
              {loading ? (
                <div className="py-16 text-center text-gray-400">
                  Memuat data tugas...
                </div>
              ) : filteredAssignments.length === 0 ? (
                <div className="rounded-3xl border-2 border-dashed border-purple-100 bg-purple-50/30 px-5 py-14 text-center">
                  <div className="text-5xl">📋</div>
                  <h3 className="mt-4 text-lg font-bold text-gray-700">
                    {search ? "Tugas tidak ditemukan" : "Belum Ada Tugas"}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                    {search
                      ? "Coba gunakan kata kunci pencarian yang berbeda."
                      : "Tugas yang kamu buat akan muncul di sini. Mulai dengan membuat tugas baru."}
                  </p>
                </div>
              ) : (
                filteredAssignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="rounded-3xl border border-purple-100 bg-gradient-to-r from-white to-purple-50/50 p-5 transition hover:border-purple-200 hover:shadow-md md:p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 md:flex-row">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">
                            TUGAS
                          </span>
                          <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-700">
                            {getMaterialTitle(assignment.material_id)}
                          </span>
                        </div>

                        <h3 className="mt-4 text-xl font-extrabold text-gray-800">
                          {assignment.title}
                        </h3>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-600">
                          {assignment.instructions}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
                          <span>
                            📅 Tenggat: {formatDate(assignment.due_at)}
                          </span>
                          <span>
                            ⭐ Nilai maksimal: {assignment.max_score}
                          </span>
                        </div>

                        {assignment.attachment_path && (
                          <button
                            onClick={() =>
                              handleDownload(assignment.attachment_path!)
                            }
                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-100"
                          >
                            📎 {assignment.attachment_name || "Lihat Lampiran"}
                          </button>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-wrap items-start gap-2">
                        <button
                          onClick={() =>
                            router.push(`/teacher/assignments/${assignment.id}`)
                          }
                          className="rounded-xl bg-purple-100 px-4 py-2 text-sm font-bold text-purple-700 transition hover:bg-purple-200"
                        >
                          📋 Periksa Pengumpulan
                        </button>

                        <button
                          onClick={() => handleDelete(assignment)}
                          className="rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-100"
                        >
                          🗑 Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}
