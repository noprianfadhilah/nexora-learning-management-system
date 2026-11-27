
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Question = {
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  explanation: string;
};

type SavedQuestion = Question & {
  id: number;
  created_at?: string;
};

const emptyQuestion = (): Question => ({
  question: "",
  option_a: "",
  option_b: "",
  option_c: "",
  option_d: "",
  correct_answer: "A",
  explanation: "",
});

export default function TeacherDiagnosticPage() {
  const [questions, setQuestions] = useState<Question[]>([emptyQuestion()]);
  const [savedQuestions, setSavedQuestions] = useState<SavedQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadQuestions();
  }, []);

  async function loadQuestions() {
    setLoading(true);

    const { data, error } = await supabase
      .from("diagnostic_questions")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      setError(error.message);
    } else {
      setSavedQuestions(data || []);
    }

    setLoading(false);
  }

  function updateQuestion(
    index: number,
    field: keyof Question,
    value: string
  ) {
    setQuestions((old) =>
      old.map((q, i) =>
        i === index ? { ...q, [field]: value } : q
      )
    );
  }

  async function saveQuestions() {
    setError("");
    setMessage("");

    if (
      questions.some(
        (q) =>
          !q.question.trim() ||
          !q.option_a.trim() ||
          !q.option_b.trim() ||
          !q.option_c.trim() ||
          !q.option_d.trim()
      )
    ) {
      setError("Lengkapi semua pertanyaan dan pilihan jawaban.");
      return;
    }

    setSaving(true);

    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      setError("Silakan login kembali.");
      setSaving(false);
      return;
    }

    const rows = questions.map((q) => ({
      teacher_id: userData.user.id,
      question: q.question.trim(),
      option_a: q.option_a.trim(),
      option_b: q.option_b.trim(),
      option_c: q.option_c.trim(),
      option_d: q.option_d.trim(),
      correct_answer: q.correct_answer,
      explanation: q.explanation.trim(),
    }));

    const { error } = await supabase
      .from("diagnostic_questions")
      .insert(rows);

    if (error) {
      setError(error.message);
    } else {
      setMessage("Pertanyaan diagnostik berhasil disimpan!");
      setQuestions([emptyQuestion()]);
      await loadQuestions();
    }

    setSaving(false);
  }

  async function deleteQuestion(id: number) {
    if (!window.confirm("Hapus pertanyaan diagnostik ini?")) return;

    const { error } = await supabase
      .from("diagnostic_questions")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      setMessage("Pertanyaan berhasil dihapus.");
      await loadQuestions();
    }
  }

  return (
    <main className="min-h-screen bg-[#F8F6FF] p-5 text-[#292442] md:p-9">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/teacher"
          className="text-sm font-semibold text-[#7955C8]"
        >
          ← Kembali ke Dashboard
        </Link>

        <h1 className="mt-5 text-3xl font-black">
          Pertanyaan Diagnostik 🔎
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Buat pertanyaan untuk mengetahui pemahaman awal siswa sebelum
          mempelajari materi.
        </p>

        {message && (
          <p className="mt-5 rounded-xl bg-green-100 p-4 text-sm text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mt-5 break-words rounded-xl bg-red-100 p-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <section className="mt-7 rounded-3xl border border-purple-100 bg-white p-6">
          <h2 className="mb-5 text-xl font-bold">Buat Pertanyaan Baru</h2>

          {questions.map((q, index) => (
            <div
              key={index}
              className="mb-6 rounded-2xl border border-purple-100 bg-[#FCFBFF] p-5"
            >
              <h3 className="mb-4 font-bold">Pertanyaan {index + 1}</h3>

              <textarea
                value={q.question}
                onChange={(e) =>
                  updateQuestion(index, "question", e.target.value)
                }
                placeholder="Tuliskan pertanyaan diagnostik..."
                rows={3}
                className="w-full rounded-xl border p-3"
              />

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {(["option_a", "option_b", "option_c", "option_d"] as const).map(
                  (field, i) => (
                    <input
                      key={field}
                      value={q[field]}
                      onChange={(e) =>
                        updateQuestion(index, field, e.target.value)
                      }
                      placeholder={`Pilihan ${String.fromCharCode(65 + i)}`}
                      className="w-full rounded-xl border p-3"
                    />
                  )
                )}
              </div>

              <label className="mb-2 mt-4 block text-sm font-semibold">
                Kunci Jawaban
              </label>

              <select
                value={q.correct_answer}
                onChange={(e) =>
                  updateQuestion(index, "correct_answer", e.target.value)
                }
                className="w-full rounded-xl border p-3"
              >
                {["A", "B", "C", "D"].map((answer) => (
                  <option key={answer} value={answer}>
                    {answer}
                  </option>
                ))}
              </select>

              <label className="mb-2 mt-4 block text-sm font-semibold">
                Pembahasan
              </label>

              <textarea
                value={q.explanation}
                onChange={(e) =>
                  updateQuestion(index, "explanation", e.target.value)
                }
                placeholder="Penjelasan jawaban..."
                rows={2}
                className="w-full rounded-xl border p-3"
              />

              {questions.length > 1 && (
                <button
                  onClick={() =>
                    setQuestions((old) => old.filter((_, i) => i !== index))
                  }
                  className="mt-4 text-sm font-semibold text-red-500"
                >
                  Hapus dari form
                </button>
              )}
            </div>
          ))}

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setQuestions((old) => [...old, emptyQuestion()])}
              className="rounded-xl bg-[#EEE8FF] px-5 py-3 font-bold text-[#7955C8]"
            >
              + Tambah Pertanyaan
            </button>

            <button
              onClick={saveQuestions}
              disabled={saving}
              className="rounded-xl bg-[#7955C8] px-6 py-3 font-bold text-white disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Simpan Pertanyaan"}
            </button>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold">
            Pertanyaan yang Tersimpan
          </h2>

          {loading ? (
            <p>Memuat pertanyaan...</p>
          ) : savedQuestions.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-center text-gray-500">
              Belum ada pertanyaan diagnostik.
            </div>
          ) : (
            <div className="space-y-3">
              {savedQuestions.map((q, i) => (
                <div key={q.id} className="rounded-2xl bg-white p-5">
                  <div className="flex justify-between gap-3">
                    <p className="font-semibold">
                      {i + 1}. {q.question}
                    </p>
                    <button
                      onClick={() => deleteQuestion(q.id)}
                      className="shrink-0 text-sm text-red-500"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
