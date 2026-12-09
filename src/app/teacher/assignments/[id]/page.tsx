
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TeacherSidebar from "@/components/TeacherSidebar";

type Assignment = {
  id: number;
  title: string;
  instructions: string;
  due_at: string | null;
  max_score: number;
  material_id: number;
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

type StudentProfile = {
  id: string;
  full_name: string | null;
};

type GradeForm = {
  score: string;
  feedback: string;
};

export default function ReviewAssignmentPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const assignmentId = Number(params.id);

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [profiles, setProfiles] = useState<Record<string, string>>({});
  const [gradeForms, setGradeForms] = useState<Record<number, GradeForm>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [userId, setUserId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
      setError("ID tugas tidak valid.");
      setLoading(false);
      return;
    }

    initialize();
  }, [assignmentId]);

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

    const currentUserId = authData.user.id;
    setUserId(currentUserId);

    await fetchAssignment(currentUserId);
    setLoading(false);
  };

  const fetchAssignment = async (teacherId: string) => {
    const { data, error: assignmentError } = await supabase
      .from("assignments")
      .select("id, title, instructions, due_at, max_score, material_id")
      .eq("id", assignmentId)
      .eq("teacher_id", teacherId)
      .maybeSingle();

    if (assignmentError) {
      setError("Tugas gagal dimuat: " + assignmentError.message);
      return;
    }

    if (!data) {
      setError("Tugas tidak ditemukan atau bukan milik akun ini.");
      return;
    }

    setAssignment(data);

    const { data: submissionData, error: submissionError } =
      await supabase
        .from("assignment_submissions")
        .select(`
          id,
          assignment_id,
          student_id,
          answer,
          file_name,
          file_path,
          submitted_at,
          score,
          feedback,
          graded_at
        `)
        .eq("assignment_id", assignmentId)
        .order("submitted_at", { ascending: false });

    if (submissionError) {
      setError("Pengumpulan siswa gagal dimuat: " + submissionError.message);
      return;
    }

    const rows = (submissionData || []) as Submission[];
    setSubmissions(rows);

    const forms: Record<number, GradeForm> = {};

    rows.forEach((submission) => {
      forms[submission.id] = {
        score:
          submission.score !== null && submission.score !== undefined
            ? String(submission.score)
            : "",
        feedback: submission.feedback || "",
      };
    });

    setGradeForms(forms);

    const studentIds = [...new Set(rows.map((item) => item.student_id))];

    if (studentIds.length > 0) {
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", studentIds);

      if (profileError) {
        console.error("Gagal mengambil profil siswa:", profileError.message);
      }

      const profileMap: Record<string, string> = {};

      (profileData || []).forEach((profile: StudentProfile) => {
        profileMap[profile.id] =
          profile.full_name?.trim() || "Nama belum diisi";
      });

      setProfiles(profileMap);
    } else {
      setProfiles({});
    }
  };

  const updateGradeForm = (
    submissionId: number,
    field: keyof GradeForm,
    value: string
  ) => {
    setGradeForms((previous) => ({
      ...previous,
      [submissionId]: {
        score: previous[submissionId]?.score || "",
        feedback: previous[submissionId]?.feedback || "",
        [field]: value,
      },
    }));
  };

  const handleSaveGrade = async (submission: Submission) => {
    setError("");
    setMessage("");

    const form = gradeForms[submission.id];

    if (!form || form.score.trim() === "") {
      setError("Masukkan nilai terlebih dahulu.");
      return;
    }

    const score = Number(form.score);

    if (!Number.isFinite(score) || score < 0) {
      setError("Nilai harus berupa angka yang valid dan tidak boleh negatif.");
      return;
    }

    if (score > Number(assignment?.max_score || 100)) {
      setError(
        `Nilai tidak boleh melebihi ${assignment?.max_score || 100}.`
      );
      return;
    }

    setSavingId(submission.id);

    const { error: updateError } = await supabase
      .from("assignment_submissions")
      .update({
        score,
        feedback: form.feedback.trim() || null,
        graded_at: new Date().toISOString(),
        graded_by: userId,
      })
      .eq("id", submission.id)
      .eq("assignment_id", assignmentId);

    if (updateError) {
      setError("Nilai gagal disimpan: " + updateError.message);
      setSavingId(null);
      return;
    }

    setSubmissions((previous) =>
      previous.map((item) =>
        item.id === submission.id
          ? {
              ...item,
              score,
              feedback: form.feedback.trim() || null,
              graded_at: new Date().toISOString(),
            }
          : item
      )
    );

    setMessage("Nilai dan umpan balik berhasil disimpan.");
    setSavingId(null);
  };

  const handleOpenFile = async (path: string) => {
    setError("");

    const { data, error: fileError } = await supabase.storage
      .from("assignment-files")
      .createSignedUrl(path, 60);

    if (fileError || !data?.signedUrl) {
      setError("File pengumpulan tidak dapat dibuka.");
      return;
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
    });
  };

  const gradedCount = submissions.filter(
    (item) => item.score !== null && item.score !== undefined
  ).length;

  const pendingCount = submissions.length - gradedCount;

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff]">
      <TeacherSidebar onLogout={handleLogout} />

      <section className="min-h-screen px-5 py-8 md:ml-64 md:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-8">

          {/* HERO */}
          <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-r from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl md:p-10">
            <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />

            <div className="relative z-10">
              <button
                onClick={() => router.push("/teacher/assignments")}
                className="mb-6 rounded-xl bg-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/30"
              >
                ← Kembali ke Daftar Tugas
              </button>

              <p className="mb-3 text-xs font-bold tracking-[0.25em] text-white/75">
                TEACHER WORKSPACE
              </p>

              <h1 className="text-3xl font-extrabold md:text-4xl">
                Pemeriksaan Pengumpulan
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 md:text-base">
                Periksa jawaban siswa, berikan penilaian, dan tuliskan
                umpan balik untuk membantu proses pembelajaran.
              </p>
            </div>
          </div>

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

          {loading ? (
            <div className="rounded-[28px] bg-white p-16 text-center text-gray-400 shadow-sm">
              Memuat data pengumpulan...
            </div>
          ) : assignment ? (
            <>
              {/* ASSIGNMENT INFORMATION */}
              <div className="rounded-[28px] border border-purple-100 bg-white p-6 shadow-sm md:p-8">
                <p className="text-xs font-bold tracking-widest text-purple-500">
                  ASSIGNMENT INFORMATION
                </p>

                <h2 className="mt-3 text-2xl font-extrabold text-gray-800">
                  {assignment.title}
                </h2>

                <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-gray-600">
                  {assignment.instructions}
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <span className="rounded-full bg-purple-100 px-4 py-2 text-xs font-bold text-purple-700">
                    Nilai maksimal: {assignment.max_score}
                  </span>

                  <span className="rounded-full bg-cyan-100 px-4 py-2 text-xs font-bold text-cyan-700">
                    Tenggat:{" "}
                    {assignment.due_at
                      ? formatDate(assignment.due_at)
                      : "Tidak ditentukan"}
                  </span>
                </div>
              </div>

              {/* STATISTICS */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-[24px] border border-purple-100 bg-white p-6 shadow-sm">
                  <p className="text-sm font-medium text-gray-500">
                    Total Pengumpulan
                  </p>
                  <h3 className="mt-2 text-3xl font-extrabold text-purple-700">
                    {submissions.length}
                  </h3>
                </div>

                <div className="rounded-[24px] border border-emerald-100 bg-white p-6 shadow-sm">
                  <p className="text-sm font-medium text-gray-500">
                    Sudah Dinilai
                  </p>
                  <h3 className="mt-2 text-3xl font-extrabold text-emerald-600">
                    {gradedCount}
                  </h3>
                </div>

                <div className="rounded-[24px] border border-orange-100 bg-white p-6 shadow-sm">
                  <p className="text-sm font-medium text-gray-500">
                    Belum Dinilai
                  </p>
                  <h3 className="mt-2 text-3xl font-extrabold text-orange-500">
                    {pendingCount}
                  </h3>
                </div>
              </div>

              {/* SUBMISSIONS */}
              <div className="rounded-[28px] border border-purple-100 bg-white p-6 shadow-sm md:p-8">
                <div>
                  <p className="text-xs font-bold tracking-widest text-purple-500">
                    STUDENT SUBMISSIONS
                  </p>

                  <h2 className="mt-2 text-2xl font-extrabold text-gray-800">
                    Pengumpulan Siswa
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Periksa pekerjaan setiap siswa dan simpan hasil penilaiannya.
                  </p>
                </div>

                {submissions.length === 0 ? (
                  <div className="mt-7 rounded-3xl border-2 border-dashed border-purple-100 bg-purple-50/30 px-5 py-14 text-center">
                    <div className="text-5xl">📭</div>
                    <h3 className="mt-4 text-lg font-bold text-gray-700">
                      Belum Ada Pengumpulan
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                      Pengumpulan tugas dari siswa akan muncul di halaman ini.
                    </p>
                  </div>
                ) : (
                  <div className="mt-7 space-y-6">
                    {submissions.map((submission, index) => {
                      const isGraded =
                        submission.score !== null &&
                        submission.score !== undefined;

                      return (
                        <div
                          key={submission.id}
                          className="rounded-3xl border border-purple-100 bg-gradient-to-br from-white to-purple-50/50 p-5 md:p-7"
                        >
                          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">
                                  SISWA {index + 1}
                                </span>

                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                                    isGraded
                                      ? "bg-emerald-100 text-emerald-700"
                                      : "bg-orange-100 text-orange-700"
                                  }`}
                                >
                                  {isGraded ? "Sudah Dinilai" : "Menunggu Penilaian"}
                                </span>
                              </div>

                              <h3 className="mt-3 text-lg font-extrabold text-gray-800">
                                {profiles[submission.student_id] ||
                                  "Nama siswa belum tersedia"}
                              </h3>

                              <p className="mt-1 text-xs text-gray-500">
                                Dikumpulkan: {formatDate(submission.submitted_at)}
                              </p>
                            </div>

                            {isGraded && (
                              <div className="rounded-2xl bg-emerald-50 px-5 py-3 text-center">
                                <p className="text-xs font-semibold text-emerald-600">
                                  Nilai
                                </p>
                                <p className="text-2xl font-extrabold text-emerald-700">
                                  {submission.score}
                                </p>
                              </div>
                            )}
                          </div>

                          {/* ANSWER */}
                          <div className="mt-6">
                            <p className="mb-2 text-sm font-bold text-gray-700">
                              Jawaban Siswa
                            </p>

                            <div className="min-h-24 whitespace-pre-wrap rounded-2xl border border-gray-100 bg-white p-4 text-sm leading-relaxed text-gray-700">
                              {submission.answer?.trim() ||
                                "Siswa tidak menuliskan jawaban teks."}
                            </div>
                          </div>

                          {/* FILE */}
                          {submission.file_path && (
                            <div className="mt-4">
                              <p className="mb-2 text-sm font-bold text-gray-700">
                                Lampiran Pengumpulan
                              </p>

                              <button
                                onClick={() =>
                                  handleOpenFile(submission.file_path!)
                                }
                                className="inline-flex items-center gap-2 rounded-xl bg-cyan-50 px-4 py-3 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-100"
                              >
                                📎 {submission.file_name || "Buka Lampiran"}
                              </button>
                            </div>
                          )}

                          {/* GRADING FORM */}
                          <div className="mt-6 border-t border-purple-100 pt-6">
                            <p className="mb-4 text-sm font-extrabold text-gray-800">
                              Penilaian dan Umpan Balik
                            </p>

                            <div className="grid gap-5 md:grid-cols-[180px_1fr]">
                              <div>
                                <label className="mb-2 block text-sm font-bold text-gray-700">
                                  Nilai
                                </label>

                                <input
                                  type="number"
                                  min="0"
                                  max={assignment.max_score}
                                  step="0.01"
                                  value={gradeForms[submission.id]?.score || ""}
                                  onChange={(e) =>
                                    updateGradeForm(
                                      submission.id,
                                      "score",
                                      e.target.value
                                    )
                                  }
                                  placeholder="0"
                                  className="w-full rounded-2xl border border-purple-100 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                                />

                                <p className="mt-2 text-xs text-gray-400">
                                  Maksimal {assignment.max_score}
                                </p>
                              </div>

                              <div>
                                <label className="mb-2 block text-sm font-bold text-gray-700">
                                  Umpan Balik
                                </label>

                                <textarea
                                  rows={3}
                                  value={
                                    gradeForms[submission.id]?.feedback || ""
                                  }
                                  onChange={(e) =>
                                    updateGradeForm(
                                      submission.id,
                                      "feedback",
                                      e.target.value
                                    )
                                  }
                                  placeholder="Tuliskan komentar atau saran untuk siswa..."
                                  className="w-full resize-y rounded-2xl border border-purple-100 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                                />
                              </div>
                            </div>

                            {submission.graded_at && (
                              <p className="mt-3 text-xs text-gray-400">
                                Terakhir dinilai: {formatDate(submission.graded_at)}
                              </p>
                            )}

                            <button
                              onClick={() => handleSaveGrade(submission)}
                              disabled={savingId === submission.id}
                              className="mt-5 rounded-2xl bg-gradient-to-r from-[#7955c8] to-[#ed8db7] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {savingId === submission.id
                                ? "Menyimpan..."
                                : isGraded
                                  ? "Perbarui Penilaian"
                                  : "Simpan Penilaian"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="rounded-[28px] bg-white p-10 text-center text-gray-500 shadow-sm">
              Data tugas tidak tersedia.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
