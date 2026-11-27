
"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Quiz = {
  id: number;
  title: string;
  description: string | null;
  subject: string;
  created_at: string;
};

export default function StudentQuizzesPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = String(params.id);

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchQuizzes() {
      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("quizzes")
        .select("id, title, description, subject, created_at")
        .order("created_at", { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setQuizzes(data || []);
      }

      setLoading(false);
    }

    fetchQuizzes();
  }, []);

  function handleBackToClass() {
    window.location.href = "/courses/1";
  }

  return (
    <main className="min-h-screen bg-[#F8F6FF] px-4 py-8 md:px-10">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={handleBackToClass}
          className="text-sm font-semibold text-[#7955C8] hover:underline"
        >
          ← Kembali ke kelas
        </button>

        <section className="mt-6 rounded-3xl bg-gradient-to-r from-[#7955C8] to-[#A58AE8] p-7 md:p-9 text-white">
          <p className="text-sm text-purple-100">
            NEXORA · Ruang Evaluasi
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Daftar Kuis
          </h1>

          <p className="mt-3 text-sm text-purple-100">
            Pilih kuis yang tersedia dan kerjakan untuk mengukur
            pemahamanmu terhadap materi fisika.
          </p>

          <div className="mt-5 inline-block rounded-full bg-white/20 px-4 py-2 text-sm">
            {quizzes.length} kuis tersedia
          </div>
        </section>

        {loading ? (
          <div className="mt-8 rounded-3xl bg-white p-10 text-center">
            <p className="font-semibold text-[#7955C8]">
              Memuat daftar kuis...
            </p>
          </div>
        ) : error ? (
          <div className="mt-8 rounded-3xl border border-red-200 bg-red-50 p-6 text-sm text-red-600">
            Gagal memuat kuis: {error}
          </div>
        ) : quizzes.length === 0 ? (
          <div className="mt-8 rounded-3xl bg-white p-10 text-center shadow-sm">
            <div className="text-5xl">📝</div>

            <h2 className="mt-4 text-xl font-bold text-[#292442]">
              Belum ada kuis
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Kuis dari guru akan muncul di halaman ini setelah
              tersedia.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {quizzes.map((quiz) => (
              <article
                key={quiz.id}
                className="rounded-3xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEE8FF] text-2xl">
                    📝
                  </div>

                  <span className="rounded-full bg-[#F2EDFF] px-3 py-2 text-xs font-bold text-[#7955C8]">
                    {quiz.subject}
                  </span>
                </div>

                <h2 className="mt-5 text-xl font-bold text-[#292442]">
                  {quiz.title}
                </h2>

                <p className="mt-2 min-h-10 text-sm leading-relaxed text-gray-500">
                  {quiz.description || "Kuis evaluasi pembelajaran fisika."}
                </p>

                <p className="mt-4 text-xs text-gray-400">
                  Dibuat:{" "}
                  {new Date(quiz.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>

                <Link
                  href={`/courses/${courseId}/quiz/${quiz.id}`}
                  className="mt-5 block rounded-xl bg-[#7955C8] px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-[#6844B5]"
                >
                  Mulai Kuis →
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
