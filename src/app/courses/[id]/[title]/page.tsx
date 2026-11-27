
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

const questions = [
  {
    question: "Atom tersusun atas beberapa partikel. Partikel yang memiliki muatan listrik negatif adalah ...",
    options: ["Proton", "Neutron", "Elektron", "Inti atom"],
    answer: 2,
    explanation: "Elektron merupakan partikel penyusun atom yang memiliki muatan negatif.",
  },
  {
    question: "Dua benda yang sama-sama memiliki muatan listrik positif jika didekatkan akan ...",
    options: ["Saling menarik", "Saling menolak", "Tidak berinteraksi", "Menjadi netral secara langsung"],
    answer: 1,
    explanation: "Muatan sejenis saling tolak-menolak, sedangkan muatan berbeda jenis saling tarik-menarik.",
  },
  {
    question: "Ketika penggaris plastik digosokkan pada rambut kering, penggaris dapat menarik potongan kertas kecil. Peristiwa ini berkaitan dengan ...",
    options: ["Perubahan wujud benda", "Gejala listrik statis", "Perubahan energi kimia", "Perpindahan kalor"],
    answer: 1,
    explanation: "Gesekan dapat menyebabkan perpindahan elektron sehingga benda mengalami gejala listrik statis.",
  },
  {
    question: "Benda yang dapat menghantarkan listrik dengan baik umumnya disebut ...",
    options: ["Isolator", "Konduktor", "Generator", "Resistor"],
    answer: 1,
    explanation: "Konduktor memiliki elektron yang relatif mudah bergerak sehingga dapat menghantarkan muatan listrik.",
  },
  {
    question: "Di antara benda berikut, yang termasuk bahan isolator adalah ...",
    options: ["Tembaga", "Aluminium", "Besi", "Karet"],
    answer: 3,
    explanation: "Karet merupakan bahan isolator yang menghambat perpindahan muatan listrik.",
  },
  {
    question: "Baterai pada senter berfungsi sebagai ...",
    options: ["Penghasil energi bunyi", "Sumber energi listrik", "Penghambat cahaya", "Pengukur suhu"],
    answer: 1,
    explanation: "Baterai mengubah energi kimia menjadi energi listrik yang dapat digunakan oleh komponen senter.",
  },
  {
    question: "Sebuah lampu senter tidak menyala karena baterainya tidak terpasang dengan benar. Hal tersebut menunjukkan bahwa komponen listrik perlu ...",
    options: ["Dihubungkan dengan tepat", "Diletakkan berjauhan", "Diberi warna yang sama", "Didinginkan terlebih dahulu"],
    answer: 0,
    explanation: "Komponen harus terhubung dengan tepat agar jalur rangkaian dapat terbentuk.",
  },
  {
    question: "Ketika lampu menyala, energi listrik terutama diubah menjadi ...",
    options: ["Energi cahaya dan kalor", "Energi gerak dan bunyi", "Energi kimia dan gerak", "Energi potensial dan bunyi"],
    answer: 0,
    explanation: "Lampu mengubah energi listrik menjadi energi cahaya dan sebagian energi kalor.",
  },
  {
    question: "Alat ukur yang digunakan untuk mengetahui besar tegangan pada sebuah baterai adalah ...",
    options: ["Termometer", "Neraca", "Voltmeter", "Stopwatch"],
    answer: 2,
    explanation: "Voltmeter merupakan alat ukur beda potensial listrik atau tegangan.",
  },
  {
    question: "Ketika sebuah kabel penghubung dilepas dari rangkaian senter, lampu menjadi padam. Penyebab paling tepat adalah ...",
    options: ["Energi cahaya berubah menjadi bunyi", "Jalur penghantar menjadi terputus", "Baterai berubah menjadi isolator", "Lampu kehilangan massa"],
    answer: 1,
    explanation: "Jalur penghantar yang terputus menyebabkan rangkaian tidak lagi memiliki lintasan tertutup.",
  },
];

export default function LessonPage() {
  const params = useParams();
  const courseId = String(params.id);
  const title = decodeURIComponent(String(params.title));

  const [answers, setAnswers] = useState<number[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const totalCorrect = questions.reduce(
    (total, question, index) =>
      total + (answers[index] === question.answer ? 1 : 0),
    0
  );

  const score = Math.round((totalCorrect / questions.length) * 100);

  const answeredCount = questions.filter(
    (_, index) => answers[index] !== undefined
  ).length;

  const understoodQuestions = questions.filter(
    (question, index) => answers[index] === question.answer
  );

  const reviewQuestions = questions.filter(
    (question, index) => answers[index] !== question.answer
  );

  function handleSubmit() {
    if (answeredCount !== questions.length) {
      alert("Silakan jawab semua pertanyaan terlebih dahulu.");
      return;
    }

    setSubmitted(true);
  }

  function resetDiagnostic() {
    setAnswers([]);
    setCurrentQuestion(0);
    setSubmitted(false);
  }

  return (
    <main className="min-h-screen bg-[#faf8ff] px-6 py-8 text-[#30264b] md:px-12">
      <div className="mx-auto max-w-4xl">
        <Link
          href={`/courses/${courseId}`}
          className="font-semibold text-[#8060c8] hover:underline"
        >
          ← Kembali ke Daftar Materi
        </Link>

        <section className="mt-8 rounded-[32px] bg-gradient-to-r from-[#8060c8] to-[#b49ae9] p-8 text-white md:p-10">
          <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            ⚡ PEMBELAJARAN FISIKA
          </span>
          <h1 className="mt-7 text-3xl font-extrabold md:text-4xl">
            {title}
          </h1>
          <p className="mt-4 leading-7 text-purple-100">
            Selamat belajar! Kenali kemampuan awalmu sebelum memulai pembelajaran.
          </p>
        </section>

        <section className="mt-8 rounded-[28px] border border-[#eee7f8] bg-white p-7 shadow-sm md:p-9">
          <span className="rounded-full bg-[#f1eaff] px-4 py-2 text-sm font-bold text-[#8060c8]">
            ✨ SEBELUM BELAJAR
          </span>

          <h2 className="mt-5 text-2xl font-extrabold">🧠 Tes Diagnostik</h2>
          <p className="mt-3 leading-7 text-[#756b84]">
            Jawablah 10 pertanyaan berikut berdasarkan pengetahuan yang sudah kamu miliki.
            Tes ini digunakan untuk mengetahui pemahaman awal tentang konsep-konsep
            prasyarat listrik dinamis.
          </p>

          {!submitted ? (
            <>
              <div className="mt-7 flex justify-between text-sm font-bold">
                <span className="text-[#8060c8]">
                  Pertanyaan {currentQuestion + 1} dari {questions.length}
                </span>
                <span className="text-[#968ba6]">
                  {answeredCount}/{questions.length} terjawab
                </span>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#eee8f8]">
                <div
                  className="h-full rounded-full bg-[#8060c8] transition-all"
                  style={{
                    width: `${(answeredCount / questions.length) * 100}%`,
                  }}
                />
              </div>

              <div className="mt-7 rounded-2xl bg-[#faf8ff] p-6">
                <h3 className="text-lg font-bold leading-8">
                  {questions[currentQuestion].question}
                </h3>

                <div className="mt-5 space-y-3">
                  {questions[currentQuestion].options.map((option, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => {
                        const updated = [...answers];
                        updated[currentQuestion] = index;
                        setAnswers(updated);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
                        answers[currentQuestion] === index
                          ? "border-[#8060c8] bg-[#f0eaff] text-[#6845ad]"
                          : "border-[#eee7f8] bg-white hover:border-[#b49ae9]"
                      }`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eee8f8] text-sm font-bold">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="font-medium">{option}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentQuestion((prev) => Math.max(0, prev - 1))
                  }
                  disabled={currentQuestion === 0}
                  className="rounded-full border border-[#d9ccef] px-6 py-3 font-bold text-[#8060c8] disabled:opacity-40"
                >
                  ← Sebelumnya
                </button>

                {currentQuestion < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentQuestion((prev) =>
                        Math.min(questions.length - 1, prev + 1)
                      )
                    }
                    className="rounded-full bg-[#8060c8] px-6 py-3 font-bold text-white hover:bg-[#6c4db0]"
                  >
                    Selanjutnya →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={answeredCount !== questions.length}
                    className="rounded-full bg-[#8060c8] px-6 py-3 font-bold text-white hover:bg-[#6c4db0] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Kumpulkan Jawaban
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="mt-7 rounded-2xl bg-[#f5f0ff] p-7">
              <h3 className="text-xl font-extrabold">
                Hasil Tes Diagnostik
              </h3>

              <p className="mt-4 text-4xl font-extrabold text-[#8060c8]">
                {score}
                <span className="text-lg">/100</span>
              </p>

              <p className="mt-2 text-[#756b84]">
                Kamu menjawab benar {totalCorrect} dari {questions.length} pertanyaan.
              </p>

              <div className="mt-6 rounded-2xl bg-white p-5">
                <h3 className="text-lg font-extrabold">
                  🤖 Feedback Hasil Pembelajaran
                </h3>

                <p className="mt-3 leading-7 text-[#756b84]">
                  {score >= 75
                    ? "Bagus! Kamu sudah menunjukkan pemahaman awal yang baik. Pertahankan pemahamanmu dan lanjutkan pembelajaran."
                    : score >= 50
                    ? "Kamu sudah memahami beberapa konsep dasar, tetapi masih ada beberapa materi prasyarat yang perlu diperkuat."
                    : "Kamu perlu memperkuat pemahaman konsep-konsep dasar terlebih dahulu. Jangan khawatir, kamu dapat mempelajarinya kembali melalui pembelajaran remedial."}
                </p>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-green-50 p-4">
                    <h4 className="font-bold text-green-700">
                      ✓ Konsep yang Sudah Dipahami
                    </h4>
                    <p className="mt-2 text-sm leading-7 text-green-800">
                      {understoodQuestions.length > 0
                        ? understoodQuestions
                            .map((question) => question.explanation)
                            .join(" ")
                        : "Belum ada konsep yang terjawab dengan benar. Tetap semangat belajar!"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-orange-50 p-4">
                    <h4 className="font-bold text-orange-700">
                      ✎ Konsep yang Perlu Dipelajari
                    </h4>
                    <p className="mt-2 text-sm leading-7 text-orange-800">
                      {reviewQuestions.length > 0
                        ? reviewQuestions
                            .map((question) => question.explanation)
                            .join(" ")
                        : "Semua konsep dalam tes diagnostik sudah kamu jawab dengan benar!"}
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl bg-[#eee8ff] p-4">
                  <h4 className="font-bold text-[#8060c8]">
                    Rekomendasi Pembelajaran
                  </h4>
                  <p className="mt-2 text-sm leading-7 text-[#756b84]">
                    {score >= 75
                      ? "Kamu dapat melanjutkan pembelajaran listrik dinamis dan mengeksplorasi simulasi rangkaian listrik."
                      : "Pelajari kembali konsep muatan listrik, konduktor dan isolator, sumber listrik, serta rangkaian listrik sederhana."}
                  </p>
                </div>
              </div>

              {score < 75 && (
                <div className="mt-6 rounded-2xl border border-orange-200 bg-orange-50 p-5">
                  <h3 className="font-extrabold text-orange-700">
                    🌱 Yuk, Perkuat Pemahamanmu!
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-orange-700">
                    Nilaimu belum mencapai KKM 75. Ikuti pembelajaran remedial
                    untuk memperkuat konsep yang masih perlu kamu pelajari.
                  </p>
                  <Link
                    href={`/courses/${courseId}/remedial`}
                    className="mt-4 inline-block rounded-full bg-[#8060c8] px-6 py-3 text-sm font-bold text-white hover:bg-[#6c4db0]"
                  >
                    Mulai Pembelajaran Remedial →
                  </Link>
                </div>
              )}

              {score >= 75 && (
                <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-5">
                  <h3 className="font-extrabold text-green-700">
                    🎉 Kamu Siap Melanjutkan!
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-green-700">
                    Nilaimu sudah mencapai KKM 75. Kamu dapat melanjutkan
                    pembelajaran listrik dinamis.
                  </p>
                  <Link
                    href={`/courses/${courseId}`}
                    className="mt-4 inline-block rounded-full bg-green-600 px-6 py-3 text-sm font-bold text-white hover:bg-green-700"
                  >
                    Kembali ke Daftar Materi →
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={resetDiagnostic}
                className="mt-6 rounded-full bg-[#8060c8] px-6 py-3 font-bold text-white"
              >
                Ulangi Tes
              </button>
            </div>
          )}
        </section>

        <section className="mt-8 rounded-[28px] border border-[#eee7f8] bg-white p-7 shadow-sm md:p-10">
          <h2 className="text-2xl font-extrabold">📖 Pendahuluan</h2>

          <p className="mt-5 leading-8 text-[#756b84]">
            Fisika merupakan ilmu yang mempelajari berbagai fenomena alam,
            termasuk gejala kelistrikan yang sering kita temukan dalam kehidupan sehari-hari.
          </p>

          <p className="mt-4 leading-8 text-[#756b84]">
            Dalam pembelajaran ini, kamu akan mempelajari konsep-konsep listrik dinamis,
            memahami hubungan antarbesaran listrik, serta menghubungkannya dengan
            penerapan dalam kehidupan sehari-hari.
          </p>

          <div className="my-8 rounded-2xl bg-[#f5f0ff] p-6">
            <h3 className="text-lg font-extrabold text-[#8060c8]">
              💡 Tahukah Kamu?
            </h3>
            <p className="mt-3 leading-7 text-[#756b84]">
              Peralatan elektronik seperti televisi, lampu, dan kipas angin
              dapat bekerja karena adanya aliran energi listrik.
            </p>
          </div>

          <h2 className="text-2xl font-extrabold">🎯 Tujuan Pembelajaran</h2>
          <ul className="mt-5 list-inside list-disc space-y-3 leading-7 text-[#756b84]">
            <li>Memahami konsep dasar listrik dinamis.</li>
            <li>Mengenali besaran-besaran listrik.</li>
            <li>Menghubungkan konsep Fisika dengan fenomena sehari-hari.</li>
          </ul>

          <div className="mt-9 rounded-2xl border border-dashed border-[#cbb8ef] p-6 text-center">
            <span className="text-4xl">📝</span>
            <h3 className="mt-3 font-extrabold">Aktivitas Pembelajaran</h3>
            <p className="mt-2 text-sm leading-6 text-[#968ba6]">
              Bagian aktivitas, gambar, video, dan simulasi akan tersedia
              setelah guru mengunggah materi.
            </p>
          </div>
        </section>

        <div className="mt-6 flex justify-end">
          <Link
            href={`/courses/${courseId}`}
            className="rounded-full bg-[#8060c8] px-7 py-4 font-bold text-white transition hover:bg-[#6c4db0]"
          >
            Kembali ke Kelas →
          </Link>
        </div>
      </div>
    </main>
  );
}
