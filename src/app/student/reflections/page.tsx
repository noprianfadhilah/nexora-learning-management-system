
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import StudentSidebar from "@/components/StudentSidebar";

type Material = {
  id: number;
  title: string;
  subject: string | null;
};

type Reflection = {
  id: number;
  material_id: number;
  learned: string;
  discovered: string;
  difficulties: string;
  solutions: string;
  feeling: string;
  teacher_feedback: string | null;
  reviewed_at: string | null;
  created_at: string;
};

const initialForm = {
  material_id: "",
  learned: "",
  discovered: "",
  difficulties: "",
  solutions: "",
  feeling: "",
};

const feelingOptions = [
  "Sangat paham",
  "Paham",
  "Cukup paham",
  "Masih bingung",
  "Memerlukan bantuan guru",
];

export default function StudentReflectionsPage() {
  const router = useRouter();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [studentId, setStudentId] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      router.replace("/login");
      return;
    }

    setStudentId(user.id);

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile || profile.role !== "student") {
      router.replace("/login");
      return;
    }

    const [materialResult, reflectionResult] = await Promise.all([
      supabase
        .from("materials")
        .select("id, title, subject")
        .order("created_at", { ascending: false }),

      supabase
        .from("student_reflections")
        .select(
          "id, material_id, learned, discovered, difficulties, solutions, feeling, teacher_feedback, reviewed_at, created_at"
        )
        .eq("student_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

    if (materialResult.error) {
      setErrorMessage(
        "Materi belum dapat dimuat: " + materialResult.error.message
      );
    } else {
      setMaterials(materialResult.data || []);
    }

    if (reflectionResult.error) {
      setErrorMessage(
        "Riwayat refleksi belum dapat dimuat: " +
          reflectionResult.error.message
      );
    } else {
      setReflections(reflectionResult.data || []);
    }

    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    sessionStorage.removeItem("nexora_teacher_preview");
    router.replace("/login");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!studentId) return;

    if (
      !form.material_id ||
      !form.learned.trim() ||
      !form.discovered.trim() ||
      !form.difficulties.trim() ||
      !form.solutions.trim() ||
      !form.feeling
    ) {
      setErrorMessage("Lengkapi seluruh bagian refleksi terlebih dahulu.");
      return;
    }

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    const { error } = await supabase
      .from("student_reflections")
      .insert({
        student_id: studentId,
        material_id: Number(form.material_id),
        learned: form.learned.trim(),
        discovered: form.discovered.trim(),
        difficulties: form.difficulties.trim(),
        solutions: form.solutions.trim(),
        feeling: form.feeling,
      });

    if (error) {
      setErrorMessage("Refleksi gagal disimpan: " + error.message);
      setSaving(false);
      return;
    }

    setForm(initialForm);
    setMessage("Refleksi pembelajaran berhasil dikirim!");
    await loadData();
    setSaving(false);
  }

  function getMaterialTitle(materialId: number) {
    return (
      materials.find((material) => material.id === materialId)?.title ||
      "Materi tidak ditemukan"
    );
  }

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
            Memuat refleksi pembelajaran...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-slate-800">
      <StudentSidebar onLogout={handleLogout} />

      <section className="min-h-screen min-w-0 p-4 sm:p-6 xl:p-9 md:ml-64">
        <header className="mb-8">
          <p className="text-xs font-bold tracking-[1.5px] text-purple-600">
            STUDENT WORKSPACE
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
            Refleksi Pembelajaran
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Kenali perkembangan pemahamanmu dan ceritakan pengalaman belajarmu.
          </p>
        </header>

        <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 sm:p-9 text-white shadow-xl shadow-purple-200/70 mb-8">
          <div className="absolute -right-12 -top-16 w-64 h-64 rounded-full bg-white/10" />
          <div className="relative max-w-2xl">
            <span className="text-4xl">🪞</span>
            <p className="text-xs font-bold tracking-widest text-purple-100 mt-4">
              LEARN · REFLECT · GROW
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">
              Yuk, refleksikan pengalaman belajarmu!
            </h2>
            <p className="text-sm text-white/90 mt-3 leading-relaxed">
              Refleksi membantumu mengenali hal yang sudah dipahami,
              menemukan hal baru, dan mengetahui bagian yang masih perlu
              dipelajari.
            </p>
          </div>
        </section>

        {errorMessage && (
          <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
            {message}
          </div>
        )}

        <section className="bg-white/90 border border-purple-100 rounded-3xl p-5 sm:p-8 shadow-sm mb-10">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-purple-600">
              Reflection Form
            </p>
            <h2 className="text-xl font-extrabold mt-1">
              Ceritakan Pengalaman Belajarmu
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Pilih materi yang sudah kamu pelajari, kemudian jawab pertanyaan
              berikut dengan jujur.
            </p>
          </div>

          {materials.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-purple-200 bg-purple-50 p-8 text-center">
              <span className="text-4xl">📚</span>
              <h3 className="font-bold text-slate-800 mt-3">
                Belum ada materi pembelajaran
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                Refleksi dapat diisi setelah guru menambahkan materi.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-bold mb-2">
                  Materi yang Dipelajari
                </label>
                <select
                  value={form.material_id}
                  onChange={(event) =>
                    setForm({ ...form, material_id: event.target.value })
                  }
                  className="w-full rounded-xl border border-purple-200 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-purple-300"
                  required
                >
                  <option value="">Pilih materi pembelajaran</option>
                  {materials.map((material) => (
                    <option key={material.id} value={material.id}>
                      {material.title}
                    </option>
                  ))}
                </select>
              </div>

              {[
                {
                  key: "learned",
                  title: "1. Apa yang saya pelajari?",
                  description:
                    "Ceritakan konsep atau pengetahuan yang kamu dapatkan.",
                  placeholder:
                    "Saya mempelajari tentang ...",
                },
                {
                  key: "discovered",
                  title: "2. Hal baru apa yang saya temukan?",
                  description:
                    "Tuliskan hal menarik atau pengetahuan baru yang kamu temukan.",
                  placeholder:
                    "Hal baru yang saya temukan adalah ...",
                },
                {
                  key: "difficulties",
                  title: "3. Bagian mana yang masih sulit saya pahami?",
                  description:
                    "Ceritakan materi atau konsep yang masih membingungkan.",
                  placeholder:
                    "Bagian yang masih sulit saya pahami adalah ...",
                },
                {
                  key: "solutions",
                  title: "4. Bagaimana cara saya mengatasi kesulitan tersebut?",
                  description:
                    "Ceritakan usaha yang kamu lakukan untuk memahami materi.",
                  placeholder:
                    "Untuk mengatasinya, saya akan ...",
                },
              ].map((item) => (
                <div key={item.key}>
                  <label className="block text-sm font-bold">
                    {item.title}
                  </label>
                  <p className="text-xs text-gray-500 mt-1 mb-2">
                    {item.description}
                  </p>
                  <textarea
                    value={form[item.key as keyof typeof form]}
                    onChange={(event) =>
                      setForm({ ...form, [item.key]: event.target.value })
                    }
                    rows={3}
                    maxLength={3000}
                    placeholder={item.placeholder}
                    className="w-full rounded-xl border border-purple-200 bg-white px-4 py-3 outline-none resize-y focus:ring-2 focus:ring-purple-300"
                    required
                  />
                </div>
              ))}

              <div>
                <label className="block text-sm font-bold mb-2">
                  5. Bagaimana perasaan saya setelah belajar?
                </label>
                <p className="text-xs text-gray-500 mb-3">
                  Pilih kondisi yang paling menggambarkan pemahamanmu.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {feelingOptions.map((option) => (
                    <label
                      key={option}
                      className={`flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition ${
                        form.feeling === option
                          ? "border-purple-400 bg-purple-50 ring-2 ring-purple-200"
                          : "border-gray-200 hover:border-purple-200"
                      }`}
                    >
                      <input
                        type="radio"
                        name="feeling"
                        value={option}
                        checked={form.feeling === option}
                        onChange={(event) =>
                          setForm({ ...form, feeling: event.target.value })
                        }
                        className="accent-purple-600"
                      />
                      <span className="text-sm font-medium">{option}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-purple-200 hover:-translate-y-0.5 transition disabled:opacity-50"
              >
                {saving ? "Mengirim refleksi..." : "Kirim Refleksi →"}
              </button>
            </form>
          )}
        </section>

        <section className="mb-10">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-widest text-purple-600">
              Reflection History
            </p>
            <h2 className="text-xl font-extrabold mt-1">
              Riwayat Refleksiku
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Lihat refleksi yang pernah kamu kirim dan tanggapan dari guru.
            </p>
          </div>

          {reflections.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-purple-200 bg-white/80 p-10 text-center">
              <span className="text-4xl">📝</span>
              <h3 className="font-bold mt-3">
                Belum ada refleksi yang dikirim
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                Refleksi pertamamu akan muncul di sini setelah dikirim.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reflections.map((reflection) => (
                <article
                  key={reflection.id}
                  className="bg-white/90 border border-purple-100 rounded-2xl p-5 sm:p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold text-slate-800">
                        {getMaterialTitle(reflection.material_id)}
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDate(reflection.created_at)}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        reflection.reviewed_at
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {reflection.reviewed_at
                        ? "Sudah ditinjau"
                        : "Menunggu tinjauan"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                    <div className="rounded-xl bg-violet-50 p-4">
                      <p className="text-xs font-bold text-violet-700">
                        Yang saya pelajari
                      </p>
                      <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">
                        {reflection.learned}
                      </p>
                    </div>
                    <div className="rounded-xl bg-pink-50 p-4">
                      <p className="text-xs font-bold text-pink-700">
                        Hal baru yang ditemukan
                      </p>
                      <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">
                        {reflection.discovered}
                      </p>
                    </div>
                    <div className="rounded-xl bg-amber-50 p-4">
                      <p className="text-xs font-bold text-amber-700">
                        Bagian yang sulit
                      </p>
                      <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">
                        {reflection.difficulties}
                      </p>
                    </div>
                    <div className="rounded-xl bg-cyan-50 p-4">
                      <p className="text-xs font-bold text-cyan-700">
                        Cara mengatasi kesulitan
                      </p>
                      <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">
                        {reflection.solutions}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-purple-50 p-4">
                    <p className="text-xs font-bold text-purple-700">
                      Perasaan setelah belajar
                    </p>
                    <p className="text-sm text-slate-700 mt-1">
                      {reflection.feeling}
                    </p>
                  </div>

                  {reflection.teacher_feedback && (
                    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <p className="text-xs font-bold text-emerald-700">
                        💬 Tanggapan Guru
                      </p>
                      <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">
                        {reflection.teacher_feedback}
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
