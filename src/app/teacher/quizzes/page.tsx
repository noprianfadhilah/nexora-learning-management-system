"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TeacherSidebar from "@/components/TeacherSidebar";

type Question = {
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  option_e: string;
  correct_answer: string;
  explanation: string;
  imageFile: File | null;
  imagePreview: string;
};

type SavedQuestion = {
  id: number;
  quiz_id: number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  option_e: string;
  correct_answer: string;
  explanation: string | null;
  image_url: string | null;
};

type Quiz = {
  id: number;
  title: string;
  description: string | null;
  created_at: string;
  quiz_questions: SavedQuestion[];
};

const newQuestion = (): Question => ({
  question: "",
  option_a: "",
  option_b: "",
  option_c: "",
  option_d: "",
  option_e: "",
  correct_answer: "A",
  explanation: "",
  imageFile: null,
  imagePreview: "",
});

export default function TeacherQuizzesPage() {
  const router = useRouter();

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<Question[]>([newQuestion()]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchQuizzes();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    localStorage.removeItem("nexora_teacher_preview");
    router.replace("/login");
  }

  async function fetchQuizzes() {
    setLoading(true);
    setError("");

    const { data, error: quizError } = await supabase
      .from("quizzes")
      .select("id, title, description, created_at")
      .order("created_at", { ascending: false });

    if (quizError) {
      setError("Gagal mengambil kuis: " + quizError.message);
      setLoading(false);
      return;
    }

    const ids = (data || []).map((quiz) => quiz.id);
    let allQuestions: SavedQuestion[] = [];

    if (ids.length > 0) {
      const { data: questionData, error: questionError } = await supabase
        .from("quiz_questions")
        .select(
          "id, quiz_id, question, option_a, option_b, option_c, option_d, option_e, correct_answer, explanation, image_url"
        )
        .in("quiz_id", ids)
        .order("id", { ascending: true });

      if (questionError) {
        setError("Gagal mengambil soal: " + questionError.message);
        setLoading(false);
        return;
      }

      allQuestions = (questionData || []) as SavedQuestion[];
    }

    setQuizzes(
      (data || []).map((quiz) => ({
        ...quiz,
        quiz_questions: allQuestions.filter(
          (question) => question.quiz_id === quiz.id
        ),
      }))
    );

    setLoading(false);
  }

  function updateQuestion(
    index: number,
    field: keyof Question,
    value: string | File | null
  ) {
    setQuestions((previous) =>
      previous.map((question, i) =>
        i === index ? { ...question, [field]: value } : question
      )
    );
  }

  function addQuestion() {
    setQuestions((previous) => [...previous, newQuestion()]);
  }

  function removeQuestion(index: number) {
    if (questions.length === 1) {
      setError("Kuis minimal harus memiliki satu soal.");
      return;
    }

    setQuestions((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  function selectImage(index: number, file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("File yang dipilih harus berupa gambar.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 5 MB.");
      return;
    }

    const preview = URL.createObjectURL(file);

    setQuestions((previous) =>
      previous.map((question, i) => {
        if (i !== index) return question;

        if (question.imagePreview) {
          URL.revokeObjectURL(question.imagePreview);
        }

        return {
          ...question,
          imageFile: file,
          imagePreview: preview,
        };
      })
    );

    setError("");
  }

  function removeImage(index: number) {
    setQuestions((previous) =>
      previous.map((question, i) => {
        if (i !== index) return question;

        if (question.imagePreview) {
          URL.revokeObjectURL(question.imagePreview);
        }

        return {
          ...question,
          imageFile: null,
          imagePreview: "",
        };
      })
    );
  }

  async function saveQuiz() {
    setError("");
    setMessage("");

    if (!title.trim()) {
      setError("Judul kuis harus diisi.");
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];

      if (
        !q.question.trim() ||
        !q.option_a.trim() ||
        !q.option_b.trim() ||
        !q.option_c.trim() ||
        !q.option_d.trim() ||
        !q.option_e.trim()
      ) {
        setError(
          `Lengkapi pertanyaan dan pilihan jawaban A–E pada soal ${i + 1}.`
        );
        return;
      }
    }

    setSaving(true);

    const uploadedPaths: string[] = [];
    let createdQuizId: number | null = null;

    try {
      const { data: userResult, error: userError } =
        await supabase.auth.getUser();

      if (userError) throw userError;

      const user = userResult.user;

      if (!user) {
        throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
      }

      // Simpan data kuis
      const { data: quiz, error: quizError } = await supabase
        .from("quizzes")
        .insert({
          teacher_id: user.id,
          title: title.trim(),
          description: description.trim(),
          subject: "Fisika",
        })
        .select("id")
        .single();

      if (quizError) throw quizError;

      createdQuizId = quiz.id;

      // Upload gambar dan siapkan soal
      const rows = [];

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        let imageUrl: string | null = null;

        if (q.imageFile) {
          const extension = q.imageFile.name.split(".").pop() || "jpg";
          const filePath = `${user.id}/${Date.now()}-${i + 1}-${crypto.randomUUID()}.${extension}`;

          const { error: uploadError } = await supabase.storage
            .from("quiz-images")
            .upload(filePath, q.imageFile, {
              cacheControl: "3600",
              upsert: false,
            });

          if (uploadError) {
            throw new Error(
              `Upload gambar soal ${i + 1} gagal: ${uploadError.message}`
            );
          }

          uploadedPaths.push(filePath);

          const { data: publicData } = supabase.storage
            .from("quiz-images")
            .getPublicUrl(filePath);

          imageUrl = publicData.publicUrl;
        }

        rows.push({
          quiz_id: quiz.id,
          question: q.question.trim(),
          option_a: q.option_a.trim(),
          option_b: q.option_b.trim(),
          option_c: q.option_c.trim(),
          option_d: q.option_d.trim(),
          option_e: q.option_e.trim(),
          correct_answer: q.correct_answer,
          explanation: q.explanation.trim(),
          image_url: imageUrl,
        });
      }

      // Simpan semua pertanyaan
      const { error: questionError } = await supabase
        .from("quiz_questions")
        .insert(rows);

      if (questionError) throw questionError;

      // Bersihkan form setelah berhasil
      questions.forEach((q) => {
        if (q.imagePreview) URL.revokeObjectURL(q.imagePreview);
      });

      setTitle("");
      setDescription("");
      setQuestions([newQuestion()]);
      setMessage("Kuis berhasil disimpan!");

      await fetchQuizzes();
    } catch (err: unknown) {
      console.error("DETAIL ERROR SIMPAN KUIS:", err);

      // Bersihkan gambar yang sudah sempat diunggah
      if (uploadedPaths.length > 0) {
        await supabase.storage
          .from("quiz-images")
          .remove(uploadedPaths);
      }

      // Hapus kuis jika proses penyimpanan soal gagal
      if (createdQuizId !== null) {
        await supabase
          .from("quizzes")
          .delete()
          .eq("id", createdQuizId);
      }

      const detail =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null
            ? JSON.stringify(err)
            : String(err);

      setError("Gagal menyimpan kuis: " + detail);
    } finally {
      setSaving(false);
    }
  }

  async function deleteQuiz(quiz: Quiz) {
    if (!window.confirm(`Hapus kuis "${quiz.title}" beserta seluruh soalnya?`)) {
      return;
    }

    setError("");
    setMessage("");

    const paths = quiz.quiz_questions
      .map((q) => q.image_url)
      .filter((url): url is string => Boolean(url))
      .map((url) => {
        const marker = "/quiz-images/";
        const position = url.indexOf(marker);
        return position >= 0
          ? decodeURIComponent(
              url.slice(position + marker.length).split("?")[0]
            )
          : "";
      })
      .filter(Boolean);

    if (paths.length > 0) {
      const { error: imageError } = await supabase.storage
        .from("quiz-images")
        .remove(paths);

      if (imageError) {
        setError("Gagal menghapus gambar: " + imageError.message);
        return;
      }
    }

    const { error: deleteError } = await supabase
      .from("quizzes")
      .delete()
      .eq("id", quiz.id);

    if (deleteError) {
      setError("Gagal menghapus kuis: " + deleteError.message);
      return;
    }

    setMessage("Kuis berhasil dihapus.");
    await fetchQuizzes();
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-[#30264b]">
      <TeacherSidebar onLogout={handleLogout} />

      <section className="min-h-screen min-w-0 p-4 sm:p-6 xl:p-9 md:ml-64">
        <div className="mx-auto max-w-[1500px]">
          {/* HERO */}
          <div className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-6 text-white shadow-xl shadow-purple-200/40 sm:p-8">
            <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute right-12 top-8 text-4xl opacity-30">
              ✦
            </div>
            <div className="pointer-events-none absolute bottom-8 right-20 text-2xl opacity-30">
              ✧
            </div>

            <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-xs font-semibold text-white">
                  <span>📝</span>
                  <span>Teacher Workspace</span>
                </div>

                <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Kelola Kuis
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85 sm:text-base">
                  Buat dan kelola kuis pembelajaran fisika dengan pertanyaan,
                  pilihan jawaban, gambar, serta pembahasan.
                </p>
              </div>

              <div className="flex h-24 w-24 shrink-0 items-center justify-center self-start rounded-[28px] border border-white/20 bg-white/15 text-5xl shadow-inner lg:self-center">
                📝
              </div>
            </div>
          </div>

          {/* NOTIFICATION */}
          {message && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700 shadow-sm">
              <span className="text-lg">✓</span>
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div className="mb-6 flex items-start gap-3 whitespace-pre-wrap break-words rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700 shadow-sm">
              <span className="text-lg">!</span>
              <span>{error}</span>
            </div>
          )}

          {/* FORM BUAT KUIS */}
          <section className="mb-9 overflow-hidden rounded-[28px] border border-[#eee7f8] bg-white shadow-[0_8px_30px_rgba(92,65,145,0.07)]">
            <div className="border-b border-[#eee7f8] bg-gradient-to-r from-[#f8f4ff] via-[#fff7fb] to-[#f1f9ff] px-6 py-6 sm:px-8">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8060c8] to-[#b49ae9] text-2xl text-white shadow-md">
                  ✏️
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[#30264b]">
                    Buat Kuis Baru
                  </h2>
                  <p className="mt-1 text-sm text-[#968ba6]">
                    Lengkapi informasi kuis dan susun pertanyaannya.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-8">
              <div className="mb-8 grid gap-5">
                <div>
                  <label className="mb-2 block text-sm font-bold text-[#514568]">
                    Judul Kuis
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Kuis Hukum Ohm"
                    className="w-full rounded-2xl border border-[#e9e1f5] bg-[#fdfcff] p-4 text-sm text-[#30264b] outline-none transition placeholder:text-[#b4aabd] focus:border-[#a78bdf] focus:ring-4 focus:ring-purple-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-[#514568]">
                    Deskripsi
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tuliskan petunjuk atau deskripsi kuis..."
                    rows={3}
                    className="w-full resize-y rounded-2xl border border-[#e9e1f5] bg-[#fdfcff] p-4 text-sm text-[#30264b] outline-none transition placeholder:text-[#b4aabd] focus:border-[#a78bdf] focus:ring-4 focus:ring-purple-100"
                  />
                </div>
              </div>

              {/* DAFTAR SOAL */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold text-[#30264b]">
                    Daftar Soal
                  </h3>
                  <p className="mt-1 text-xs text-[#968ba6]">
                    {questions.length} soal ditambahkan
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addQuestion}
                  className="rounded-xl bg-gradient-to-r from-[#8060c8] to-[#a78bdf] px-5 py-3 text-sm font-bold text-white shadow-md shadow-purple-200 transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  + Tambah Soal
                </button>
              </div>

              <div className="space-y-6">
                {questions.map((q, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-[24px] border border-[#e9e1f5] bg-gradient-to-br from-[#fdfbff] via-white to-[#f9f7ff] shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee7f8] bg-gradient-to-r from-[#f0eaff] to-[#fff0f7] px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sm font-extrabold text-[#8060c8] shadow-sm">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-extrabold text-[#40345d]">
                            Soal {index + 1}
                          </h4>
                          <p className="text-xs text-[#968ba6]">
                            Pertanyaan dan pilihan jawaban
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeQuestion(index)}
                        className="rounded-xl border border-red-100 bg-white px-4 py-2 text-xs font-bold text-red-500 transition hover:bg-red-50"
                      >
                        Hapus Soal
                      </button>
                    </div>

                    <div className="space-y-5 p-5 sm:p-6">
                      <div>
                        <label className="mb-2 block text-sm font-bold text-[#514568]">
                          Pertanyaan
                        </label>
                        <textarea
                          value={q.question}
                          onChange={(e) =>
                            updateQuestion(index, "question", e.target.value)
                          }
                          placeholder="Tuliskan pertanyaan..."
                          rows={3}
                          className="w-full rounded-2xl border border-[#e9e1f5] bg-white p-4 text-sm text-[#30264b] outline-none transition placeholder:text-[#b4aabd] focus:border-[#a78bdf] focus:ring-4 focus:ring-purple-100"
                        />
                      </div>

                      {/* GAMBAR SOAL */}
                      <div>
                        <label className="mb-3 block text-sm font-bold text-[#514568]">
                          Gambar Soal (Opsional)
                        </label>

                        {q.imagePreview ? (
                          <div className="rounded-2xl border border-[#e9e1f5] bg-white p-4">
                            <img
                              src={q.imagePreview}
                              alt={`Preview soal ${index + 1}`}
                              className="max-h-64 max-w-full rounded-xl object-contain"
                            />

                            <div className="mt-4 flex flex-wrap gap-3">
                              <label className="cursor-pointer rounded-xl bg-[#eee8ff] px-4 py-2.5 text-sm font-bold text-[#7955C8] transition hover:bg-[#e4d9ff]">
                                Ganti Gambar
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) =>
                                    selectImage(index, e.target.files?.[0])
                                  }
                                />
                              </label>

                              <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-500 transition hover:bg-red-100"
                              >
                                Hapus Gambar
                              </button>
                            </div>
                          </div>
                        ) : (
                          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d9c9f5] bg-gradient-to-br from-[#faf7ff] to-[#fff8fc] p-8 text-center transition hover:border-[#a78bdf] hover:bg-[#f6f0ff]">
                            <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                              🖼️
                            </span>
                            <span className="text-sm font-bold text-[#7955C8]">
                              Klik untuk mengunggah gambar
                            </span>
                            <span className="mt-2 text-xs text-[#968ba6]">
                              Format gambar, maksimal 5 MB
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                selectImage(index, e.target.files?.[0])
                              }
                            />
                          </label>
                        )}
                      </div>

                      {/* PILIHAN JAWABAN A-E */}
                      <div className="grid gap-4 md:grid-cols-2">
                        {(
                          [
                            "option_a",
                            "option_b",
                            "option_c",
                            "option_d",
                            "option_e",
                          ] as const
                        ).map((field, optionIndex) => {
                          const letter = String.fromCharCode(65 + optionIndex);

                          const optionColors = [
                            "border-[#cbb8f2] bg-[#f8f4ff]",
                            "border-[#f2c4d9] bg-[#fff5f9]",
                            "border-[#b9d9f5] bg-[#f2f9ff]",
                            "border-[#bce8dc] bg-[#f1fbf7]",
                            "border-[#f5d7a8] bg-[#fffaf0]",
                          ];

                          return (
                            <div
                              key={field}
                              className={`rounded-2xl border p-4 ${optionColors[optionIndex]}`}
                            >
                              <label className="mb-2 flex items-center gap-2 text-sm font-bold text-[#514568]">
                                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-xs font-extrabold shadow-sm">
                                  {letter}
                                </span>
                                Pilihan {letter}
                              </label>
                              <input
                                value={q[field]}
                                onChange={(e) =>
                                  updateQuestion(index, field, e.target.value)
                                }
                                placeholder={`Jawaban ${letter}`}
                                className="w-full rounded-xl border border-white bg-white p-3 text-sm text-[#30264b] outline-none transition placeholder:text-[#b4aabd] focus:border-[#a78bdf] focus:ring-4 focus:ring-purple-100"
                              />
                            </div>
                          );
                        })}
                      </div>

                      {/* KUNCI JAWABAN */}
                      <div>
                        <label className="mb-2 block text-sm font-bold text-[#514568]">
                          Kunci Jawaban
                        </label>
                        <select
                          value={q.correct_answer}
                          onChange={(e) =>
                            updateQuestion(
                              index,
                              "correct_answer",
                              e.target.value
                            )
                          }
                          className="w-full rounded-2xl border border-[#e9e1f5] bg-white p-4 text-sm font-semibold text-[#30264b] outline-none transition focus:border-[#a78bdf] focus:ring-4 focus:ring-purple-100"
                        >
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                          <option value="E">E</option>
                        </select>
                      </div>

                      {/* PEMBAHASAN */}
                      <div>
                        <label className="mb-2 block text-sm font-bold text-[#514568]">
                          Pembahasan Jawaban
                        </label>
                        <textarea
                          value={q.explanation}
                          onChange={(e) =>
                            updateQuestion(index, "explanation", e.target.value)
                          }
                          placeholder="Tuliskan penjelasan jawaban..."
                          rows={2}
                          className="w-full rounded-2xl border border-[#e9e1f5] bg-white p-4 text-sm text-[#30264b] outline-none transition placeholder:text-[#b4aabd] focus:border-[#a78bdf] focus:ring-4 focus:ring-purple-100"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={saveQuiz}
                disabled={saving}
                className="mt-8 w-full rounded-2xl bg-gradient-to-r from-[#7955C8] via-[#9460dc] to-[#d477a1] px-6 py-4 font-extrabold text-white shadow-lg shadow-purple-200/60 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Menyimpan Kuis..." : "Simpan Kuis"}
              </button>
            </div>
          </section>

          {/* KUIS YANG SUDAH DIBUAT */}
          <section>
            <div className="mb-6 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f3d8e8] to-[#f9eaf2] text-2xl shadow-sm">
                📚
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-[#30264b]">
                  Kuis yang Sudah Dibuat
                </h2>
                <p className="mt-1 text-sm text-[#968ba6]">
                  Daftar kuis yang tersimpan di NEXORA.
                </p>
              </div>
            </div>

            {loading ? (
              <div className="rounded-[24px] border border-[#eee7f8] bg-white p-10 text-center shadow-sm">
                <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-[#e9e1f5] border-t-[#8060c8]" />
                <p className="text-sm font-medium text-[#968ba6]">
                  Memuat data kuis...
                </p>
              </div>
            ) : quizzes.length === 0 ? (
              <div className="rounded-[24px] border border-[#eee7f8] bg-white p-10 text-center shadow-sm">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f0eaff] to-[#fff0f7] text-3xl">
                  📝
                </div>
                <h3 className="font-bold text-[#514568]">
                  Belum Ada Kuis
                </h3>
                <p className="mt-2 text-sm text-[#968ba6]">
                  Kuis yang kamu buat akan muncul di bagian ini.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 xl:grid-cols-2">
                {quizzes.map((quiz) => (
                  <div
                    key={quiz.id}
                    className="overflow-hidden rounded-[26px] border border-[#eee7f8] bg-white shadow-[0_8px_30px_rgba(92,65,145,0.06)] transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="border-b border-[#eee7f8] bg-gradient-to-r from-[#f4efff] via-[#fff5fa] to-[#edf8ff] p-5 sm:p-6">
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-xl shadow-sm">
                          📋
                        </div>
                        <span className="rounded-full bg-white/80 px-3 py-1.5 text-xs font-bold text-[#8060c8]">
                          {quiz.quiz_questions.length} Soal
                        </span>
                      </div>

                      <h3 className="break-words text-lg font-extrabold text-[#30264b]">
                        {quiz.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-[#81758f]">
                        {quiz.description || "Tidak ada deskripsi"}
                      </p>
                    </div>

                    <div className="p-5 sm:p-6">
                      <div className="mb-4 flex items-center justify-between">
                        <h4 className="text-sm font-extrabold text-[#514568]">
                          Daftar Pertanyaan
                        </h4>
                        <span className="text-xs text-[#968ba6]">
                          {quiz.quiz_questions.length} pertanyaan
                        </span>
                      </div>

                      <div className="mb-5 max-h-72 space-y-3 overflow-y-auto pr-1">
                        {quiz.quiz_questions.map((q, i) => (
                          <div
                            key={q.id}
                            className="rounded-2xl border border-[#eee7f8] bg-gradient-to-r from-[#faf8ff] to-[#fffafd] p-4"
                          >
                            <div className="flex items-start gap-3">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#eee8ff] text-xs font-extrabold text-[#7955C8]">
                                {i + 1}
                              </span>
                              <p className="min-w-0 break-words pt-1 text-sm font-semibold leading-6 text-[#514568]">
                                {q.question}
                              </p>
                            </div>

                            {q.image_url && (
                              <img
                                src={q.image_url}
                                alt={`Gambar soal ${i + 1}`}
                                className="mt-3 max-h-32 max-w-full rounded-xl border border-[#eee7f8] object-contain"
                              />
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end border-t border-[#f0ebf7] pt-4">
                        <button
                          type="button"
                          onClick={() => deleteQuiz(quiz)}
                          className="rounded-xl border border-red-100 bg-red-50 px-5 py-2.5 text-sm font-bold text-red-500 transition hover:bg-red-100"
                        >
                          🗑 Hapus Kuis
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="mt-10 pb-4 text-center text-xs text-[#a69ab5]">
            NEXORA Learning Management System
          </div>
        </div>
      </section>
    </main>
  );
}