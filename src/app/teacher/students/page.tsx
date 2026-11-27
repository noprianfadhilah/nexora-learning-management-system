
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TeacherSidebar from "@/components/TeacherSidebar";

type Student = {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
};

type LessonProgress = {
  id: number;
  lesson_title: string;
  is_completed: boolean;
  updated_at: string;
};

type QuizAttempt = {
  id: number;
  quiz_id: number;
  score: number | null;
  correct_count: number | null;
  total_questions: number | null;
  submitted_at: string | null;
  attempt_type: string | null;
  remedial_number: number | null;
};

type Quiz = {
  id: number;
  title: string;
  subject: string | null;
};

type AIFeedback = {
  id: number;
  attempt_id: number;
  quiz_id: number;
  feedback: string;
  created_at: string;
};

type StudentDetail = {
  progress: LessonProgress[];
  attempts: QuizAttempt[];
  feedbacks: AIFeedback[];
  quizzes: Quiz[];
};

const emptyDetail: StudentDetail = {
  progress: [],
  attempts: [],
  feedbacks: [],
  quizzes: [],
};

export default function TeacherStudentsPage() {
  const router = useRouter();

  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [detail, setDetail] = useState<StudentDetail>(emptyDetail);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStudents();
  }, []);

  async function fetchStudents() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase.rpc("get_teacher_students");

    if (error) {
      console.error("Gagal mengambil data siswa:", error);
      setError(error.message);
      setStudents([]);
      setLoading(false);
      return;
    }

    setStudents((data || []) as Student[]);
    setLoading(false);
  }

  async function fetchStudentDetail(student: Student) {
    setSelectedStudent(student);
    setDetailLoading(true);
    setDetailError("");
    setDetail(emptyDetail);

    const [progressResult, attemptResult, feedbackResult] =
      await Promise.all([
        supabase
          .from("lesson_progress")
          .select("id, lesson_title, is_completed, updated_at")
          .eq("student_id", student.id)
          .order("updated_at", { ascending: false }),

        supabase
          .from("quiz_attempts")
          .select(
            "id, quiz_id, score, correct_count, total_questions, submitted_at, attempt_type, remedial_number"
          )
          .eq("student_id", student.id)
          .order("submitted_at", { ascending: false }),

        supabase
          .from("student_ai_feedback")
          .select("id, attempt_id, quiz_id, feedback, created_at")
          .eq("student_id", student.id)
          .order("created_at", { ascending: false }),
      ]);

    const errors = [
      progressResult.error,
      attemptResult.error,
      feedbackResult.error,
    ].filter(Boolean);

    if (errors.length > 0) {
      setDetailError(errors.map((item) => item?.message).join(" | "));
      setDetailLoading(false);
      return;
    }

    const attempts = (attemptResult.data || []) as QuizAttempt[];
    const feedbacks = (feedbackResult.data || []) as AIFeedback[];

    const quizIds = [
      ...new Set([
        ...attempts.map((item) => item.quiz_id),
        ...feedbacks.map((item) => item.quiz_id),
      ]),
    ];

    let quizzes: Quiz[] = [];

    if (quizIds.length > 0) {
      const { data, error } = await supabase
        .from("quizzes")
        .select("id, title, subject")
        .in("id", quizIds);

      if (error) {
        setDetailError(error.message);
        setDetailLoading(false);
        return;
      }

      quizzes = (data || []) as Quiz[];
    }

    setDetail({
      progress: (progressResult.data || []) as LessonProgress[],
      attempts,
      feedbacks,
      quizzes,
    });

    setDetailLoading(false);
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Gagal keluar:", error.message);
      return;
    }

    router.push("/");
  }

  const filteredStudents = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return students.filter(
      (student) =>
        (student.full_name || "").toLowerCase().includes(keyword) ||
        (student.email || "").toLowerCase().includes(keyword)
    );
  }, [students, search]);

  function formatDate(date: string | null) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function getQuizTitle(quizId: number) {
    return (
      detail.quizzes.find((quiz) => quiz.id === quizId)?.title ||
      `Kuis #${quizId}`
    );
  }

  const completedLessons = detail.progress.filter(
    (item) => item.is_completed
  ).length;

  const totalLessons = detail.progress.length;

  const progressPercentage =
    totalLessons > 0
      ? Math.round((completedLessons / totalLessons) * 100)
      : 0;

  return (
    <main className="min-h-screen bg-[#f8f7fc] text-[#30264b]">
      <TeacherSidebar onLogout={handleLogout} />

      <div className="min-h-screen md:pl-[265px]">
        <div className="mx-auto min-h-screen max-w-[1600px] px-4 py-5 sm:px-6 lg:px-10 lg:py-8">

          {/* Topbar */}
          <header className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#eeeaf5] bg-white px-5 py-4 shadow-[0_3px_15px_rgba(48,36,75,0.03)] sm:px-7">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#a49bb2]">
                <Link href="/teacher" className="transition hover:text-[#8065cb]">
                  Dashboard
                </Link>
                <span>/</span>
                <span className="font-semibold text-[#8065cb]">Data Siswa</span>
              </div>
              <h1 className="mt-1.5 text-xl font-black text-[#30264b] sm:text-2xl">
                Data Siswa
              </h1>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-[#f8f5ff] px-4 py-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-lg shadow-sm">
                👩‍🏫
              </div>
              <div>
                <p className="text-xs font-bold text-[#514568]">
                  Teacher Workspace
                </p>
                <p className="text-[10px] text-[#a49bb2]">
                  NEXORA Learning Space
                </p>
              </div>
            </div>
          </header>

          {/* Intro */}
          <section className="mb-7 flex flex-wrap items-center justify-between gap-5 rounded-[28px] border border-[#eee7f8] bg-gradient-to-r from-[#f1edff] via-[#fff4f8] to-[#eef8ff] p-6 sm:p-8">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-[#8065cb]">
                <span className="h-2 w-2 rounded-full bg-[#9b80df]" />
                STUDENT MANAGEMENT
              </span>
              <h2 className="mt-4 text-2xl font-black tracking-tight text-[#30264b] sm:text-3xl">
                Pantau Aktivitas Siswa
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#887d9b]">
                Kelola informasi siswa dan pantau perkembangan belajar,
                hasil kuis, serta AI Feedback melalui satu halaman.
              </p>
            </div>

            <div className="flex h-[86px] w-[86px] items-center justify-center rounded-[26px] border border-white bg-white/80 text-4xl shadow-sm">
              👨‍🎓
            </div>
          </section>

          {/* Statistik */}
          <section className="mb-7 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[24px] border border-[#eee7f8] bg-white p-5 shadow-[0_3px_15px_rgba(48,36,75,0.03)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#968ba6]">
                    Total Siswa Terdaftar
                  </p>
                  <p className="mt-3 text-3xl font-black text-[#8065cb]">
                    {loading ? "..." : students.length}
                  </p>
                  <p className="mt-1 text-xs text-[#a79bb5]">
                    Akun siswa dari database NEXORA
                  </p>
                </div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0eaff] text-2xl">
                  👥
                </div>
              </div>
            </div>

            <div className="rounded-[24px] border border-[#eee7f8] bg-white p-5 shadow-[0_3px_15px_rgba(48,36,75,0.03)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#968ba6]">
                    Status Koneksi Data
                  </p>
                  <p className={`mt-3 text-2xl font-black ${
                    error ? "text-rose-500" : "text-emerald-600"
                  }`}>
                    {loading
                      ? "Memuat..."
                      : error
                        ? "Gagal dimuat"
                        : "Terhubung"}
                  </p>
                  <p className="mt-1 text-xs text-[#a79bb5]">
                    Data langsung dari Supabase
                  </p>
                </div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f8f2] text-2xl">
                  ☁️
                </div>
              </div>
            </div>
          </section>

          {/* Daftar Siswa */}
          <section className="overflow-hidden rounded-[26px] border border-[#eeeaf5] bg-white shadow-[0_3px_18px_rgba(48,36,75,0.035)]">
            <div className="flex flex-col justify-between gap-4 border-b border-[#f0edf5] p-5 sm:flex-row sm:items-center sm:px-7 sm:py-6">
              <div>
                <h2 className="text-lg font-black text-[#30264b]">
                  Daftar Siswa
                </h2>
                <p className="mt-1 text-sm text-[#a095ad]">
                  Informasi akun siswa yang terdaftar di NEXORA.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a79bb5]">
                    🔎
                  </span>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama atau email..."
                    className="w-full rounded-xl border border-[#eeeaf5] bg-[#fbfaff] py-3 pl-11 pr-4 text-sm text-[#514568] outline-none transition placeholder:text-[#b5aabd] focus:border-[#bba6eb] focus:ring-4 focus:ring-purple-50 sm:w-64"
                  />
                </div>

                <button
                  onClick={fetchStudents}
                  disabled={loading}
                  className="rounded-xl bg-[#8065cb] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#7054b8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Memuat..." : "↻ Refresh"}
                </button>
              </div>
            </div>

            {error ? (
              <div className="px-5 py-14 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-2xl">
                  ⚠️
                </div>
                <p className="mt-4 font-bold text-rose-500">
                  Gagal mengambil data siswa.
                </p>
                <p className="mx-auto mt-2 max-w-xl break-words text-sm text-[#968ba6]">
                  {error}
                </p>
                <button
                  onClick={fetchStudents}
                  className="mt-5 rounded-xl bg-[#8065cb] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#7054b8]"
                >
                  Coba Lagi
                </button>
              </div>
            ) : loading ? (
              <div className="px-5 py-16 text-center">
                <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#eee7f8] border-t-[#8065cb]" />
                <p className="mt-4 text-sm text-[#a095ad]">
                  Sedang mengambil data siswa...
                </p>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f3efff] text-3xl">
                  👥
                </div>
                <h3 className="mt-4 font-bold text-[#514568]">
                  {students.length === 0
                    ? "Belum Ada Siswa Terdaftar"
                    : "Siswa Tidak Ditemukan"}
                </h3>
                <p className="mt-2 text-sm text-[#a095ad]">
                  {students.length === 0
                    ? "Daftar siswa akan muncul setelah akun siswa terdaftar."
                    : "Coba gunakan kata kunci pencarian lainnya."}
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 sm:px-7">
                  <p className="text-xs font-medium text-[#a095ad]">
                    Menampilkan {filteredStudents.length} dari {students.length} siswa
                  </p>
                  <span className="rounded-full bg-[#f2edff] px-3 py-1 text-xs font-bold text-[#8065cb]">
                    Data aktual
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left text-sm">
                    <thead className="bg-[#f8f6fc] text-[#887d9b]">
                      <tr>
                        <th className="px-6 py-4 font-bold">Nama Siswa</th>
                        <th className="px-6 py-4 font-bold">Email</th>
                        <th className="px-6 py-4 font-bold">Tanggal Daftar</th>
                        <th className="px-6 py-4 text-center font-bold">
                          Detail
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredStudents.map((student) => (
                        <tr
                          key={student.id}
                          className="border-t border-[#f2eef7] transition hover:bg-[#fcfaff]"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#eee7ff] to-[#fceaf3] text-lg">
                                👤
                              </div>
                              <span className="font-bold text-[#514568]">
                                {student.full_name || "Nama belum diisi"}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-[#887d9b]">
                            {student.email || "-"}
                          </td>
                          <td className="px-6 py-4 text-[#887d9b]">
                            {formatDate(student.created_at)}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <button
                              onClick={() => fetchStudentDetail(student)}
                              className="rounded-xl bg-[#f0eaff] px-4 py-2 text-xs font-bold text-[#8065cb] transition hover:bg-[#e5dcfa]"
                            >
                              Lihat Detail →
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          <p className="mt-6 text-center text-xs text-[#b0a5bc]">
            NEXORA · Teacher Workspace
          </p>
        </div>
      </div>

      {/* Modal Detail Siswa */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#211735]/40 p-3 backdrop-blur-sm sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedStudent(null);
            }
          }}
        >
          <div className="my-5 max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-[26px] border border-white bg-white p-5 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#a18acb]">
                  Student Profile
                </p>
                <h2 className="mt-1 text-xl font-black text-[#30264b]">
                  Detail Siswa
                </h2>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                aria-label="Tutup detail siswa"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7f3fc] text-lg text-[#968ba6] transition hover:bg-rose-50 hover:text-rose-500"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 rounded-[24px] border border-[#eee7f8] bg-gradient-to-r from-[#f1edff] via-[#fff4f8] to-[#eef8ff] p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white bg-white text-3xl shadow-sm">
                  👤
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-lg font-black text-[#514568]">
                    {selectedStudent.full_name || "Nama belum diisi"}
                  </h3>
                  <p className="mt-1 break-all text-sm text-[#887d9b]">
                    {selectedStudent.email}
                  </p>
                  <p className="mt-2 text-xs text-[#a095ad]">
                    Bergabung: {formatDate(selectedStudent.created_at)}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-white bg-white/70 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#a095ad]">
                  Student ID
                </p>
                <p className="mt-1 break-all text-xs text-[#76698a]">
                  {selectedStudent.id}
                </p>
              </div>
            </div>

            {detailLoading ? (
              <div className="py-14 text-center">
                <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#eee7f8] border-t-[#8065cb]" />
                <p className="mt-4 text-sm text-[#968ba6]">
                  Memuat progres, nilai, dan AI Feedback siswa...
                </p>
              </div>
            ) : detailError ? (
              <div className="mt-5 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
                <p className="font-bold">Gagal memuat detail siswa.</p>
                <p className="mt-2 break-words">{detailError}</p>
              </div>
            ) : (
              <>
                {/* Progres Materi */}
                <section className="mt-6 rounded-[24px] border border-[#eeeaf5] bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#a18acb]">
                        Learning Progress
                      </p>
                      <h3 className="mt-1 font-black text-[#514568]">
                        📚 Progres Materi
                      </h3>
                    </div>
                    <span className="rounded-xl bg-[#f2edff] px-3 py-2 text-sm font-black text-[#8065cb]">
                      {totalLessons > 0
                        ? `${progressPercentage}%`
                        : "Belum ada data"}
                    </span>
                  </div>

                  {totalLessons > 0 ? (
                    <>
                      <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#eee8f7]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#8065cb] to-[#d477a1] transition-all"
                          style={{ width: `${progressPercentage}%` }}
                        />
                      </div>

                      <p className="mt-2 text-xs text-[#968ba6]">
                        {completedLessons} dari {totalLessons} aktivitas materi selesai.
                      </p>

                      <div className="mt-4 space-y-2">
                        {detail.progress.map((item) => (
                          <div
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f1ebf8] bg-[#fcfaff] p-3"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm">
                                📖
                              </span>
                              <span className="text-sm font-semibold text-[#625575]">
                                {item.lesson_title}
                              </span>
                            </div>
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                item.is_completed
                                  ? "bg-emerald-50 text-emerald-600"
                                  : "bg-orange-50 text-orange-600"
                              }`}
                            >
                              {item.is_completed ? "Selesai" : "Belum selesai"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="mt-4 rounded-xl bg-[#fcfaff] p-4 text-sm text-[#a095ad]">
                      Belum ada catatan progres materi untuk siswa ini.
                    </p>
                  )}
                </section>

                {/* Riwayat Kuis */}
                <section className="mt-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#a18acb]">
                        Quiz Performance
                      </p>
                      <h3 className="mt-1 font-black text-[#514568]">
                        ✏️ Riwayat Nilai Kuis
                      </h3>
                    </div>
                    <span className="rounded-full bg-[#f2edff] px-3 py-1.5 text-xs font-bold text-[#8065cb]">
                      {detail.attempts.length} pengerjaan
                    </span>
                  </div>

                  {detail.attempts.length === 0 ? (
                    <div className="rounded-2xl border border-[#eee7f8] bg-[#fcfaff] p-5 text-sm text-[#a095ad]">
                      Siswa belum mengerjakan kuis.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {detail.attempts.map((attempt) => (
                        <div
                          key={attempt.id}
                          className="rounded-2xl border border-[#eee7f8] bg-white p-4 transition hover:shadow-sm"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-bold text-[#514568]">
                                {getQuizTitle(attempt.quiz_id)}
                              </p>
                              <p className="mt-1 text-xs text-[#a095ad]">
                                {formatDate(attempt.submitted_at)}
                              </p>
                              <p className="mt-2 text-xs text-[#887d9b]">
                                {attempt.attempt_type || "Pengerjaan kuis"}
                                {attempt.remedial_number
                                  ? ` · Remedial ${attempt.remedial_number}`
                                  : ""}
                              </p>
                            </div>

                            <div className="rounded-xl bg-[#f2edff] px-4 py-2 text-center">
                              <p className="text-[10px] font-bold text-[#a095ad]">
                                NILAI
                              </p>
                              <p className="text-2xl font-black text-[#8065cb]">
                                {attempt.score ?? "-"}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 rounded-xl bg-[#fcfaff] px-3 py-2 text-xs text-[#887d9b]">
                            Jawaban benar:{" "}
                            <strong className="text-[#625575]">
                              {attempt.correct_count ?? "-"} dari{" "}
                              {attempt.total_questions ?? "-"} soal
                            </strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Riwayat AI Feedback */}
                <section className="mt-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#a18acb]">
                        AI Learning Support
                      </p>
                      <h3 className="mt-1 font-black text-[#514568]">
                        🤖 Riwayat AI Feedback
                      </h3>
                    </div>
                    <span className="rounded-full bg-[#f2edff] px-3 py-1.5 text-xs font-bold text-[#8065cb]">
                      {detail.feedbacks.length} feedback
                    </span>
                  </div>

                  {detail.feedbacks.length === 0 ? (
                    <div className="rounded-2xl border border-[#eee7f8] bg-[#fcfaff] p-5 text-sm text-[#a095ad]">
                      Belum ada AI Feedback untuk siswa ini.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {detail.feedbacks.map((feedback) => (
                        <article
                          key={feedback.id}
                          className="rounded-2xl border border-[#eee7f8] bg-white p-5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-bold text-[#514568]">
                              {getQuizTitle(feedback.quiz_id)}
                            </h4>
                            <span className="text-xs text-[#a095ad]">
                              {formatDate(feedback.created_at)}
                            </span>
                          </div>
                          <div className="mt-3 whitespace-pre-wrap rounded-xl bg-[#f8f6fc] p-4 text-sm leading-6 text-[#625575]">
                            {feedback.feedback}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            <button
              onClick={() => setSelectedStudent(null)}
              className="mt-7 w-full rounded-xl bg-[#8065cb] py-3.5 text-sm font-bold text-white transition hover:bg-[#7054b8]"
            >
              Tutup Detail
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
