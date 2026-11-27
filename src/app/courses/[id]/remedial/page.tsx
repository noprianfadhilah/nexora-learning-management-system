
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

const questions = [
  {
    question: "Partikel atom yang memiliki muatan negatif adalah ...",
    options: ["Proton", "Elektron", "Neutron", "Inti atom"],
    answer: 1,
    explanation: "Elektron merupakan partikel atom yang memiliki muatan negatif.",
    concept: "Struktur atom",
  },
  {
    question: "Bahan yang dapat menghantarkan listrik dengan baik disebut ...",
    options: ["Isolator", "Konduktor", "Generator", "Dielektrik"],
    answer: 1,
    explanation: "Konduktor merupakan bahan yang dapat menghantarkan muatan listrik dengan baik.",
    concept: "Konduktor dan isolator",
  },
  {
    question: "Sumber energi listrik pada senter adalah ...",
    options: ["Lampu", "Kabel", "Baterai", "Saklar"],
    answer: 2,
    explanation: "Baterai menyediakan energi listrik untuk mengoperasikan senter.",
    concept: "Sumber energi listrik",
  },
  {
    question: "Alat yang digunakan untuk mengukur tegangan listrik adalah ...",
    options: ["Amperemeter", "Voltmeter", "Termometer", "Neraca"],
    answer: 1,
    explanation: "Voltmeter digunakan untuk mengukur beda potensial atau tegangan listrik.",
    concept: "Pengukuran listrik",
  },
  {
    question: "Lampu pada rangkaian sederhana dapat menyala apabila ...",
    options: [
      "Kabel terputus",
      "Saklar terbuka",
      "Rangkaian tertutup",
      "Baterai dilepas",
    ],
    answer: 2,
    explanation: "Rangkaian tertutup menyediakan jalur lengkap bagi arus listrik.",
    concept: "Rangkaian listrik sederhana",
  },
];

export default function RemedialPage() {
  const params = useParams();
  const courseId = String(params.id);

  const [answers, setAnswers] = useState<number[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const totalCorrect = questions.filter(
    (question, index) => answers[index] === question.answer
  ).length;

  const score = Math.round((totalCorrect / questions.length) * 100);

  const improvements = questions
    .filter((question, index) => answers[index] !== question.answer)
    .map((question) => question.concept);

  const uniqueImprovements = [...new Set(improvements)];

  const feedback =
    score >= 80
      ? "Bagus! Kamu sudah menunjukkan peningkatan pemahaman terhadap konsep dasar listrik. Terus pertahankan hasil belajarmu."
      : score >= 60
      ? "Kamu mulai memahami beberapa konsep, tetapi masih ada bagian yang perlu diperkuat. Pelajari kembali pembahasan jawaban yang belum tepat."
      : "Kamu masih perlu memperkuat pemahaman konsep dasar listrik. Jangan menyerah, gunakan materi penguatan berikut untuk belajar kembali.";

  const recommendation =
    uniqueImprovements.length === 0
      ? "Kamu dapat melanjutkan ke pembelajaran berikutnya dan mencoba soal dengan tingkat kesulitan lebih tinggi."
      : `Pelajari kembali konsep ${uniqueImprovements.join(", ")}. Perhatikan pembahasan setiap soal sebelum mencoba evaluasi kembali.`;

  function resetQuiz() {
    setAnswers([]);
    setCurrentQuestion(0);
    setSubmitted(false);
  }

  return (
    <main className="min-h-screen bg-[#F8F6FF] px-5 py-8 text-[#292442] md:px-12">
      <div className="mx-auto max-w-4xl">
        <Link
          href={`/courses/${courseId}`}
          className="font-semibold text-[#7955C8] hover:underline"
        >
          ← Kembali ke Kelas
        </Link>

        <section className="mt-8 rounded-[30px] bg-gradient-to-r from-[#7955C8] to-[#B49AE9] p-8 text-white md:p-10">
          <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-bold">
            🌱 NEXORA REMEDIAL LEARNING
          </span>

          <h1 className="mt-6 text-3xl font-black md:text-4xl">
            Belajar Lagi, Jadi Lebih Paham!
          </h1>

          <p className="mt-4 leading-7 text-purple-100">
            Perkuat pemahamanmu melalui materi penguatan dan latihan
            sebelum mencoba evaluasi kembali.
          </p>
        </section>

        <section className="mt-7 rounded-3xl border border-purple-100 bg-white p-7 shadow-sm md:p-9">
          <h2 className="text-2xl font-black">📚 Materi Penguatan</h2>
          <p className="mt-2 text-sm leading-7 text-gray-500">
            Pelajari kembali beberapa konsep dasar yang menjadi prasyarat
            untuk memahami listrik dinamis.
          </p>

          <div className="mt-6 space-y-5">
            <article className="rounded-2xl bg-[#F8F5FF] p-5">
              <h3 className="font-extrabold text-[#7955C8]">
                1. Struktur Atom dan Muatan Listrik
              </h3>
              <p className="mt-3 text-sm leading-7 text-gray-600">
                Atom tersusun atas proton, neutron, dan elektron. Proton
                memiliki muatan positif, elektron bermuatan negatif,
                sedangkan neutron tidak memiliki muatan listrik.
              </p>
            </article>

            <article className="rounded-2xl bg-[#F8F5FF] p-5">
              <h3 className="font-extrabold text-[#7955C8]">
                2. Konduktor dan Isolator
              </h3>
              <p className="mt-3 text-sm leading-7 text-gray-600">
                Konduktor merupakan bahan yang dapat menghantarkan listrik,
                seperti tembaga dan aluminium. Isolator menghambat
                penghantaran listrik, seperti karet dan plastik.
              </p>
            </article>

            <article className="rounded-2xl bg-[#F8F5FF] p-5">
              <h3 className="font-extrabold text-[#7955C8]">
                3. Sumber Energi Listrik
              </h3>
              <p className="mt-3 text-sm leading-7 text-gray-600">
                Baterai merupakan salah satu sumber energi listrik.
                Di dalam baterai, energi kimia diubah menjadi energi listrik
                yang dapat digunakan oleh perangkat elektronik.
              </p>
            </article>

            <article className="rounded-2xl bg-[#F8F5FF] p-5">
              <h3 className="font-extrabold text-[#7955C8]">
                4. Rangkaian Listrik Sederhana
              </h3>
              <p className="mt-3 text-sm leading-7 text-gray-600">
                Rangkaian sederhana terdiri atas sumber listrik,
                kabel penghantar, saklar, dan beban seperti lampu.
                Agar lampu menyala, komponen harus membentuk jalur tertutup.
              </p>
            </article>

            <article className="rounded-2xl bg-[#F8F5FF] p-5">
              <h3 className="font-extrabold text-[#7955C8]">
                5. Besaran dan Pengukuran Listrik
              </h3>
              <p className="mt-3 text-sm leading-7 text-gray-600">
                Tegangan listrik diukur menggunakan voltmeter,
                sedangkan kuat arus listrik diukur menggunakan amperemeter.
                Setiap besaran memiliki satuan pengukuran masing-masing.
              </p>
            </article>
          </div>
        </section>

        <section className="mt-7 rounded-3xl border border-purple-100 bg-white p-7 shadow-sm md:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#7955C8]">
                ✏️ REMEDIAL ASSESSMENT
              </p>
              <h2 className="mt-2 text-2xl font-black">
                Latihan Remedial
              </h2>
            </div>

            <span className="rounded-full bg-[#F1EBFF] px-4 py-2 text-xs font-bold text-[#7955C8]">
              5 Pertanyaan
            </span>
          </div>

          {!submitted ? (
            <>
              <div className="mt-7 flex justify-between text-sm font-bold">
                <span className="text-[#7955C8]">
                  Soal {currentQuestion + 1} dari {questions.length}
                </span>
                <span className="text-gray-400">
                  {answers.filter((a) => a !== undefined).length}/5 terjawab
                </span>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-purple-100">
                <div
                  className="h-full rounded-full bg-[#7955C8] transition-all"
                  style={{
                    width: `${((currentQuestion + 1) / questions.length) * 100}%`,
                  }}
                />
              </div>

              <div className="mt-7 rounded-2xl bg-[#FAF8FF] p-6">
                <h3 className="font-bold leading-7">
                  {questions[currentQuestion].question}
                </h3>

                <div className="mt-5 space-y-3">
                  {questions[currentQuestion].options.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        const updated = [...answers];
                        updated[currentQuestion] = index;
                        setAnswers(updated);
                      }}
                      className={`w-full rounded-xl border p-4 text-left text-sm font-medium transition ${
                        answers[currentQuestion] === index
                          ? "border-[#7955C8] bg-[#EEE8FF] text-[#6844B8]"
                          : "border-purple-100 bg-white hover:border-purple-300"
                      }`}
                    >
                      <span className="mr-3 font-bold">
                        {String.fromCharCode(65 + index)}.
                      </span>
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-between gap-3">
                <button
                  onClick={() =>
                    setCurrentQuestion((prev) => Math.max(0, prev - 1))
                  }
                  disabled={currentQuestion === 0}
                  className="rounded-full border border-purple-200 px-6 py-3 font-bold text-[#7955C8] disabled:opacity-40"
                >
                  ← Sebelumnya
                </button>

                {currentQuestion < questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentQuestion((prev) => prev + 1)}
                    className="rounded-full bg-[#7955C8] px-6 py-3 font-bold text-white"
                  >
                    Selanjutnya →
                  </button>
                ) : (
                  <button
                    onClick={() => setSubmitted(true)}
                    disabled={answers.filter((a) => a !== undefined).length !== questions.length}
                    className="rounded-full bg-[#7955C8] px-6 py-3 font-bold text-white disabled:opacity-40"
                  >
                    Kumpulkan Jawaban
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="mt-7 space-y-6">
              <div className="rounded-2xl bg-[#F5F0FF] p-6">
                <h3 className="font-bold">Hasil Tes Remedial</h3>
                <p className="mt-3 text-4xl font-black text-[#7955C8]">
                  {score}/100
                </p>
                <p className="mt-2 text-sm text-gray-500">
                  {totalCorrect} dari {questions.length} jawaban benar.
                </p>
              </div>

              <div className="rounded-2xl border border-purple-100 p-5">
                <h3 className="text-lg font-black">🤖 AI Learning Feedback</h3>

                <div className="mt-5">
                  <h4 className="font-bold text-[#7955C8]">
                    🧠 Analisis Pembelajaran
                  </h4>
                  <p className="mt-2 text-sm leading-7 text-gray-600">
                    {feedback}
                  </p>
                </div>

                <div className="mt-5">
                  <h4 className="font-bold text-orange-500">
                    📌 Perlu Ditingkatkan
                  </h4>
                  {uniqueImprovements.length > 0 ? (
                    <ul className="mt-2 space-y-2 text-sm text-gray-600">
                      {uniqueImprovements.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-gray-600">
                      Semua konsep pada latihan ini berhasil kamu jawab dengan benar.
                    </p>
                  )}
                </div>

                <div className="mt-5 rounded-xl bg-green-50 p-4">
                  <h4 className="font-bold text-green-700">
                    🚀 Rekomendasi Belajar
                  </h4>
                  <p className="mt-2 text-sm leading-7 text-gray-600">
                    {recommendation}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-black">📖 Pembahasan Jawaban</h3>
                <div className="mt-4 space-y-3">
                  {questions.map((question, index) => (
                    <div key={index} className="rounded-xl bg-[#FAF8FF] p-4">
                      <p className="font-bold">
                        {index + 1}. {question.question}
                      </p>
                      <p className={`mt-2 text-sm font-bold ${
                        answers[index] === question.answer
                          ? "text-green-600"
                          : "text-red-500"
                      }`}>
                        {answers[index] === question.answer
                          ? "✓ Jawaban benar"
                          : "✗ Jawaban belum tepat"}
                      </p>
                      <p className="mt-2 text-sm text-gray-600">
                        Jawaban benar: {question.options[question.answer]}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-gray-500">
                        {question.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={resetQuiz}
                className="w-full rounded-full bg-[#7955C8] px-6 py-3 font-bold text-white"
              >
                ↻ Ulangi Tes Remedial
              </button>
            </div>
          )}
        </section>

        <div className="mt-7 flex justify-end">
          <Link
            href={`/courses/${courseId}`}
            className="rounded-full bg-[#7955C8] px-7 py-4 font-bold text-white hover:bg-[#6844B8]"
          >
            Kembali ke Kelas →
          </Link>
        </div>
      </div>
    </main>
  );
}
