
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import StudentSidebar from "@/components/StudentSidebar";

type Material = {
  id: number;
  title: string;
};

type Assignment = {
  id: number;
  teacher_id: string;
  material_id: number;
  title: string;
  instructions: string;
  due_at: string | null;
  attachment_name: string | null;
  attachment_path: string | null;
  max_score: number;
  created_at: string;
};

type Submission = {
  id: number;
  assignment_id: number;
  student_id: string;
  answer: string | null;
  file_name: string | null;
  file_path: string | null;
  submitted_at: string;
  score: number | null;
  feedback: string | null;
  graded_at: string | null;
};

export default function StudentAssignmentsPage() {
  const router = useRouter();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [selectedFiles, setSelectedFiles] = useState<
    Record<number, File | null>
  >({});

  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState("");
  const [submittingId, setSubmittingId] = useState<number | null>(null);
  const [downloadingPath, setDownloadingPath] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("Semua");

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
    setError("");

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      router.replace("/login");
      return;
    }

    const currentStudentId = authData.user.id;
    setStudentId(currentStudentId);

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", currentStudentId)
      .maybeSingle();

    if (profileError || profile?.role !== "student") {
      setError("Halaman ini hanya dapat diakses melalui akun siswa.");
      setLoading(false);
      return;
    }

    await fetchData(currentStudentId);
    setLoading(false);
  };

  const fetchData = async (currentStudentId: string) => {
    const [assignmentResult, materialResult, submissionResult] =
      await Promise.all([
        supabase
          .from("assignments")
          .select(
            "id, teacher_id, material_id, title, instructions, due_at, attachment_name, attachment_path, max_score, created_at"
          )
          .order("created_at", { ascending: false }),

        supabase
          .from("materials")
          .select("id, title"),

        supabase
          .from("assignment_submissions")
          .select(
            "id, assignment_id, student_id, answer, file_name, file_path, submitted_at, score, feedback, graded_at"
          )
          .eq("student_id", currentStudentId),
      ]);

    if (assignmentResult.error) {
      setError(
        "Tugas gagal dimuat: " + assignmentResult.error.message
      );
      return;
    }

    if (materialResult.error) {
      setError(
        "Materi gagal dimuat: " + materialResult.error.message
      );
      return;
    }

    if (submissionResult.error) {
      setError(
        "Data pengumpulan gagal dimuat: " +
          submissionResult.error.message
      );
      return;
    }

    setAssignments(assignmentResult.data || []);
    setMaterials(materialResult.data || []);
    setSubmissions(submissionResult.data || []);

    const answerMap: Record<number, string> = {};

    (submissionResult.data || []).forEach((submission) => {
      answerMap[submission.assignment_id] = submission.answer || "";
    });

    setAnswers(answerMap);
  };

  const getMaterialTitle = (materialId: number) => {
    return (
      materials.find((material) => material.id === materialId)?.title ||
      "Materi tidak ditemukan"
    );
  };

  const getSubmission = (assignmentId: number) => {
    return submissions.find(
      (submission) => submission.assignment_id === assignmentId
    );
  };

  const isLate = (assignment: Assignment, submittedAt?: string) => {
    if (!assignment.due_at || !submittedAt) return false;

    return (
      new Date(submittedAt).getTime() >
      new Date(assignment.due_at).getTime()
    );
  };

  const isPastDeadline = (assignment: Assignment) => {
    if (!assignment.due_at) return false;

    return new Date().getTime() > new Date(assignment.due_at).getTime();
  };

  const formatDate = (date: string | null) => {
    if (!date) return "Tidak ada tenggat";

    return new Date(date).toLocaleString("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
    });
  };

  const handleDownload = async (path: string) => {
    setError("");
    setDownloadingPath(path);

    const { data, error } = await supabase.storage
      .from("assignment-files")
      .createSignedUrl(path, 60);

    setDownloadingPath("");

    if (error || !data?.signedUrl) {
      setError(
        "File tidak dapat dibuka. " + (error?.message || "")
      );
      return;
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>,
    assignment: Assignment
  ) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const answer = (answers[assignment.id] || "").trim();
    const file = selectedFiles[assignment.id] || null;
    const previousSubmission = getSubmission(assignment.id);

    if (!answer && !file && !previousSubmission?.file_path) {
      setError("Tuliskan jawaban atau unggah file tugas terlebih dahulu.");
      return;
    }

    if (file && file.size > 100 * 1024 * 1024) {
      setError("Ukuran file maksimal 100 MB.");
      return;
    }

    if (!studentId) {
      setError("Sesi siswa tidak ditemukan. Silakan login kembali.");
      return;
    }

    setSubmittingId(assignment.id);

    let uploadedPath = previousSubmission?.file_path || null;
    let uploadedName = previousSubmission?.file_name || null;

    if (file) {
      const safeName = file.name.replace(
        /[^a-zA-Z0-9._-]/g,
        "_"
      );

      const newPath = `${assignment.id}/${studentId}/${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("assignment-files")
        .upload(newPath, file);

      if (uploadError) {
        setError("File gagal diunggah: " + uploadError.message);
        setSubmittingId(null);
        return;
      }

      uploadedPath = newPath;
      uploadedName = file.name;
    }

    const { error: submitError } = await supabase
      .from("assignment_submissions")
      .upsert(
        {
          assignment_id: assignment.id,
          student_id: studentId,
          answer: answer || null,
          file_name: uploadedName,
          file_path: uploadedPath,
          submitted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "assignment_id,student_id",
        }
      );

    if (submitError) {
      if (file && uploadedPath) {
        await supabase.storage
          .from("assignment-files")
          .remove([uploadedPath]);
      }

      setError("Pengumpulan gagal: " + submitError.message);
      setSubmittingId(null);
      return;
    }

    if (
      file &&
      previousSubmission?.file_path &&
      previousSubmission.file_path !== uploadedPath
    ) {
      await supabase.storage
        .from("assignment-files")
        .remove([previousSubmission.file_path]);
    }

    setSelectedFiles((previous) => ({
      ...previous,
      [assignment.id]: null,
    }));

    await fetchData(studentId);

    setMessage(
      isPastDeadline(assignment)
        ? `Tugas "${assignment.title}" berhasil dikumpulkan. Pengumpulan tercatat terlambat.`
        : `Tugas "${assignment.title}" berhasil dikumpulkan!`
    );

    setSubmittingId(null);
  };

  const filteredAssignments = assignments.filter((assignment) => {
    const submission = getSubmission(assignment.id);
    const query = search.toLowerCase();

    const matchesSearch =
      assignment.title.toLowerCase().includes(query) ||
      getMaterialTitle(assignment.material_id)
        .toLowerCase()
        .includes(query);

    let matchesFilter = true;

    if (activeFilter === "Belum dikerjakan") {
      matchesFilter = !submission;
    } else if (activeFilter === "Sudah dikumpulkan") {
      matchesFilter = !!submission;
    } else if (activeFilter === "Sudah dinilai") {
      matchesFilter =
        !!submission && submission.score !== null;
    }

    return matchesSearch && matchesFilter;
  });

  const submittedCount = assignments.filter((assignment) =>
    getSubmission(assignment.id)
  ).length;

  const gradedCount = submissions.filter(
    (submission) => submission.score !== null
  ).length;

  const pendingCount = assignments.length - submittedCount;

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff]">
      <StudentSidebar onLogout={handleLogout} />

      <section className="min-h-screen px-5 py-8 md:ml-64 md:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-8">

          {/* HERO */}
          <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-r from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl md:p-10">
            <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-20 right-1/3 h-52 w-52 rounded-full bg-pink-200/20 blur-3xl" />

            <div className="relative z-10">
              <p className="mb-3 text-xs font-bold tracking-[0.25em] text-white/75">
                STUDENT WORKSPACE
              </p>

              <h1 className="text-3xl font-extrabold md:text-4xl">
                Tugas Saya
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 md:text-base">
                Temukan tugas dari guru, pelajari instruksinya, kerjakan,
                dan kumpulkan hasil pekerjaanmu di sini.
              </p>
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

          {/* STATISTICS */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-[24px] border border-purple-100 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-gray-500">
                Total Tugas
              </p>
              <div className="mt-3 flex items-center justify-between">
                <h3 className="text-3xl font-extrabold text-purple-700">
                  {assignments.length}
                </h3>
                <span className="rounded-2xl bg-purple-100 p-3 text-2xl">
                  📝
                </span>
              </div>
            </div>

            <div className="rounded-[24px] border border-orange-100 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-gray-500">
                Belum Dikumpulkan
              </p>
              <div className="mt-3 flex items-center justify-between">
                <h3 className="text-3xl font-extrabold text-orange-500">
                  {pendingCount}
                </h3>
                <span className="rounded-2xl bg-orange-100 p-3 text-2xl">
                  ⏳
                </span>
              </div>
            </div>

            <div className="rounded-[24px] border border-emerald-100 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-gray-500">
                Sudah Dinilai
              </p>
              <div className="mt-3 flex items-center justify-between">
                <h3 className="text-3xl font-extrabold text-emerald-600">
                  {gradedCount}
                </h3>
                <span className="rounded-2xl bg-emerald-100 p-3 text-2xl">
                  ⭐
                </span>
              </div>
            </div>
          </div>

          {/* FILTER */}
          <div className="rounded-[28px] border border-purple-100 bg-white p-5 shadow-sm md:p-7">
            <div className="flex flex-col gap-4">
              <div>
                <p className="text-xs font-bold tracking-widest text-purple-500">
                  YOUR ASSIGNMENTS
                </p>
                <h2 className="mt-2 text-2xl font-extrabold text-gray-800">
                  Daftar Tugas Pembelajaran
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Pilih tugas untuk membaca instruksi dan mengumpulkan jawaban.
                </p>
              </div>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari judul tugas atau materi..."
                className="w-full rounded-2xl border border-purple-100 bg-purple-50/40 px-4 py-3 text-sm text-gray-700 outline-none focus:border-purple-400 md:max-w-md"
              />

              <div className="flex flex-wrap gap-2">
                {[
                  "Semua",
                  "Belum dikerjakan",
                  "Sudah dikumpulkan",
                  "Sudah dinilai",
                ].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                      activeFilter === filter
                        ? "bg-purple-600 text-white shadow-md"
                        : "bg-purple-50 text-purple-700 hover:bg-purple-100"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {/* ASSIGNMENT LIST */}
            <div className="mt-7 space-y-5">
              {loading ? (
                <div className="py-16 text-center text-gray-400">
                  Memuat daftar tugas...
                </div>
              ) : filteredAssignments.length === 0 ? (
                <div className="rounded-3xl border-2 border-dashed border-purple-100 bg-purple-50/30 px-5 py-14 text-center">
                  <div className="text-5xl">📚</div>
                  <h3 className="mt-4 text-lg font-bold text-gray-700">
                    {assignments.length === 0
                      ? "Belum Ada Tugas"
                      : "Tugas Tidak Ditemukan"}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                    {assignments.length === 0
                      ? "Tugas yang diberikan guru akan muncul di halaman ini."
                      : "Coba ubah kata kunci pencarian atau filter tugas."}
                  </p>
                </div>
              ) : (
                filteredAssignments.map((assignment) => {
                  const submission = getSubmission(assignment.id);
                  const late = submission
                    ? isLate(assignment, submission.submitted_at)
                    : false;

                  const graded =
                    submission?.score !== null &&
                    submission?.score !== undefined;

                  return (
                    <div
                      key={assignment.id}
                      className="overflow-hidden rounded-3xl border border-purple-100 bg-gradient-to-br from-white to-purple-50/40 shadow-sm"
                    >
                      <div className="p-5 md:p-7">
                        <div className="flex flex-col justify-between gap-4 md:flex-row">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">
                                TUGAS
                              </span>

                              {submission ? (
                                late ? (
                                  <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                                    Dikumpulkan Terlambat
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                                    Sudah Dikumpulkan
                                  </span>
                                )
                              ) : isPastDeadline(assignment) ? (
                                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-600">
                                  Melewati Tenggat
                                </span>
                              ) : (
                                <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                                  Belum Dikumpulkan
                                </span>
                              )}
                            </div>

                            <h3 className="mt-4 text-xl font-extrabold text-gray-800 md:text-2xl">
                              {assignment.title}
                            </h3>

                            <p className="mt-2 inline-flex rounded-xl bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-700">
                              📚 {getMaterialTitle(assignment.material_id)}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
                              <span>
                                📅 Tenggat: {formatDate(assignment.due_at)}
                              </span>
                              <span>
                                ⭐ Nilai maksimal: {assignment.max_score}
                              </span>
                            </div>
                          </div>

                          {graded && (
                            <div className="h-fit rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4 text-center">
                              <p className="text-xs font-semibold text-emerald-600">
                                NILAI
                              </p>
                              <p className="mt-1 text-3xl font-extrabold text-emerald-700">
                                {submission.score}
                              </p>
                              <p className="text-xs text-emerald-600">
                                dari {assignment.max_score}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="mt-6 rounded-2xl border border-purple-100 bg-white p-5">
                          <h4 className="font-bold text-gray-800">
                            📖 Instruksi Pengerjaan
                          </h4>
                          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                            {assignment.instructions}
                          </p>
                        </div>

                        {assignment.attachment_path && (
                          <button
                            type="button"
                            disabled={downloadingPath === assignment.attachment_path}
                            onClick={() =>
                              handleDownload(assignment.attachment_path!)
                            }
                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-50 px-4 py-3 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-100 disabled:opacity-50"
                          >
                            📎{" "}
                            {downloadingPath === assignment.attachment_path
                              ? "Membuka lampiran..."
                              : assignment.attachment_name || "Unduh Lampiran Guru"}
                          </button>
                        )}

                        <div className="my-6 border-t border-purple-100" />

                        <form
                          onSubmit={(e) => handleSubmit(e, assignment)}
                          className="space-y-5"
                        >
                          <div>
                            <h4 className="font-bold text-gray-800">
                              ✍️ Jawaban Saya
                            </h4>
                            <p className="mt-1 text-xs text-gray-500">
                              Tuliskan jawaban atau penjelasan hasil pekerjaanmu.
                            </p>

                            <textarea
                              value={answers[assignment.id] || ""}
                              onChange={(e) =>
                                setAnswers((previous) => ({
                                  ...previous,
                                  [assignment.id]: e.target.value,
                                }))
                              }
                              rows={5}
                              placeholder="Tuliskan jawaban tugas di sini..."
                              className="mt-3 w-full resize-y rounded-2xl border border-purple-100 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                            />
                          </div>

                          <div>
                            <label className="block font-bold text-gray-800">
                              📎 Unggah Hasil Pekerjaan
                            </label>
                            <p className="mt-1 text-xs text-gray-500">
                              Opsional jika jawaban sudah ditulis di atas.
                              Maksimal 100 MB.
                            </p>

                            {submission?.file_name && (
                              <div className="mt-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                                File terkumpul: {submission.file_name}
                              </div>
                            )}

                            <input
                              type="file"
                              onChange={(e) =>
                                setSelectedFiles((previous) => ({
                                  ...previous,
                                  [assignment.id]:
                                    e.target.files?.[0] || null,
                                }))
                              }
                              className="mt-3 w-full rounded-2xl border border-purple-100 bg-white px-4 py-3 text-sm text-gray-600 file:mr-3 file:rounded-xl file:border-0 file:bg-purple-100 file:px-3 file:py-2 file:font-semibold file:text-purple-700"
                            />

                            {selectedFiles[assignment.id] && (
                              <p className="mt-2 text-xs text-purple-600">
                                File baru: {selectedFiles[assignment.id]?.name}
                              </p>
                            )}
                          </div>

                          {submission && (
                            <div className="rounded-2xl border border-gray-100 bg-white p-5">
                              <h4 className="font-bold text-gray-800">
                                📋 Riwayat Pengumpulan
                              </h4>

                              <p className="mt-2 text-xs text-gray-500">
                                Dikumpulkan: {formatDate(submission.submitted_at)}
                              </p>

                              {submission.feedback ? (
                                <div className="mt-4 rounded-xl bg-emerald-50 p-4">
                                  <p className="text-xs font-bold text-emerald-700">
                                    FEEDBACK GURU
                                  </p>
                                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
                                    {submission.feedback}
                                  </p>
                                  {submission.graded_at && (
                                    <p className="mt-2 text-xs text-gray-500">
                                      Dinilai: {formatDate(submission.graded_at)}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <p className="mt-3 rounded-xl bg-orange-50 p-4 text-sm text-orange-700">
                                  Tugas sudah dikumpulkan dan menunggu pemeriksaan guru.
                                </p>
                              )}
                            </div>
                          )}

                          <button
                            type="submit"
                            disabled={submittingId === assignment.id}
                            className="w-full rounded-2xl bg-gradient-to-r from-[#7955c8] to-[#ed8db7] px-6 py-3.5 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                          >
                            {submittingId === assignment.id
                              ? "Mengirim..."
                              : submission
                                ? "Kirim Ulang Tugas"
                                : "Kumpulkan Tugas"}
                          </button>

                          <p className="text-xs text-gray-400">
                            Kamu masih dapat memperbarui jawaban dan file
                            pengumpulan melalui tombol kirim ulang.
                          </p>
                        </form>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
