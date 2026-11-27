"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import StudentSidebar from "@/components/StudentSidebar";

type Feedback = {
  id: number;
  category: string;
  subject: string;
  message: string;
  is_anonymous: boolean;
  status: string;
  teacher_reply: string | null;
  replied_at: string | null;
  created_at: string;
};

const TEACHER_ID = "e881cd08-dbf7-458a-947c-777630ec75d8";

const categories = [
  {
    name: "Kritik",
    description: "Sampaikan hal yang perlu diperbaiki",
    icon: "💬",
    color: "bg-pink-50",
    border: "border-pink-200",
    active: "border-pink-500 bg-pink-100",
    iconBg: "bg-pink-100",
  },
  {
    name: "Saran",
    description: "Berikan ide untuk pengembangan",
    icon: "💡",
    color: "bg-amber-50",
    border: "border-amber-200",
    active: "border-amber-500 bg-amber-100",
    iconBg: "bg-amber-100",
  },
  {
    name: "Kendala Teknis",
    description: "Laporkan masalah penggunaan NEXORA",
    icon: "🛠️",
    color: "bg-sky-50",
    border: "border-sky-200",
    active: "border-sky-500 bg-sky-100",
    iconBg: "bg-sky-100",
  },
];

export default function StudentFeedbackPage() {
  const router = useRouter();

  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [category, setCategory] = useState("Kritik");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [studentName, setStudentName] = useState("Siswa");

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const loadData = async () => {
    setLoading(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Sesi login tidak ditemukan. Silakan login kembali.");
        setLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        console.error("Profile error:", profileError);
        setError("Gagal mengambil profil siswa.");
        setLoading(false);
        return;
      }

      if (!profile || profile.role !== "student") {
        setError("Halaman ini hanya dapat diakses oleh akun siswa.");
        setLoading(false);
        return;
      }

      setStudentName(profile.full_name || "Siswa");

      const { data, error: feedbackError } = await supabase
        .from("feedback")
        .select("*")
        .eq("student_id", user.id)
        .order("created_at", { ascending: false });

      if (feedbackError) {
        console.error("Feedback error:", feedbackError);
        setError("Gagal memuat riwayat masukan.");
        setLoading(false);
        return;
      }

      setFeedbacks((data || []) as Feedback[]);
    } catch (err) {
      console.error("Load error:", err);
      setError("Terjadi kesalahan saat memuat halaman.");
    }

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!subject.trim() || !message.trim()) {
      setError("Judul dan isi masukan harus diisi.");
      return;
    }

    setSubmitting(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Sesi login tidak ditemukan. Silakan login kembali.");
        setSubmitting(false);
        return;
      }

      const { data: student, error: studentError } = await supabase
        .from("profiles")
        .select("id, role")
        .eq("id", user.id)
        .maybeSingle();

      if (studentError || !student || student.role !== "student") {
        console.error("Student profile error:", studentError);
        setError("Gagal memverifikasi akun siswa.");
        setSubmitting(false);
        return;
      }

      // ID akun guru NEXORA
      const { error: insertError } = await supabase
        .from("feedback")
        .insert({
          student_id: user.id,
          teacher_id: TEACHER_ID,
          category,
          subject: subject.trim(),
          message: message.trim(),
          is_anonymous: isAnonymous,
        });

      if (insertError) {
        console.error("Insert feedback error:", insertError);
        setError(`Masukan gagal dikirim: ${insertError.message}`);
        setSubmitting(false);
        return;
      }

      setSuccess("Masukan berhasil dikirim kepada guru!");
      setSubject("");
      setMessage("");
      setCategory("Kritik");
      setIsAnonymous(false);

      await loadData();
    } catch (err) {
      console.error("Submit error:", err);
      setError("Terjadi kesalahan saat mengirim masukan.");
    }

    setSubmitting(false);
  };

  const getStatus = (status: string) => {
    switch (status?.toLowerCase()) {
      case "replied":
      case "dibalas":
        return {
          label: "Sudah Dibalas",
          style: "bg-green-100 text-green-700",
          icon: "✓",
        };
      case "read":
      case "dibaca":
        return {
          label: "Sudah Dibaca",
          style: "bg-blue-100 text-blue-700",
          icon: "●",
        };
      default:
        return {
          label: "Menunggu Respons",
          style: "bg-amber-100 text-amber-700",
          icon: "◷",
        };
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const totalReplied = feedbacks.filter(
    (item) =>
      item.teacher_reply ||
      item.status?.toLowerCase() === "replied" ||
      item.status?.toLowerCase() === "dibalas"
  ).length;

  const totalWaiting = feedbacks.length - totalReplied;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0edff] via-[#eff6ff] to-[#fff1e9]">
      <StudentSidebar onLogout={handleLogout} />

      <main className="min-h-screen px-4 py-6 sm:px-6 lg:ml-72 lg:px-10">
        <div className="mx-auto max-w-7xl space-y-8">

          {/* HERO */}
          <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-r from-violet-600 via-purple-600 to-pink-500 p-7 text-white shadow-xl shadow-purple-200/60 sm:p-10">
            <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-white/10" />
            <div className="absolute -bottom-24 right-1/3 h-56 w-56 rounded-full bg-pink-300/20" />

            <div className="relative z-10 max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-sm font-medium">
                💌 Ruang Aspirasi Siswa
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Kritik & Saran
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-purple-50 sm:text-base">
                Halo, {studentName}! Sampaikan kritik, saran, atau kendala
                yang kamu alami selama menggunakan NEXORA. Masukanmu membantu
                kami menciptakan pengalaman belajar yang lebih baik.
              </p>
            </div>

            <div className="absolute bottom-5 right-8 hidden text-7xl opacity-20 sm:block">
              💬
            </div>
          </section>

          {/* STATISTIK */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-violet-200 bg-violet-50 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-violet-700">
                    Total Masukan
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-violet-900">
                    {feedbacks.length}
                  </p>
                </div>
                <div className="rounded-2xl bg-violet-200 p-3 text-2xl">
                  📝
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-amber-700">
                    Menunggu Respons
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-amber-900">
                    {totalWaiting}
                  </p>
                </div>
                <div className="rounded-2xl bg-amber-200 p-3 text-2xl">
                  ⏳
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-green-200 bg-green-50 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-700">
                    Sudah Dibalas
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-green-900">
                    {totalReplied}
                  </p>
                </div>
                <div className="rounded-2xl bg-green-200 p-3 text-2xl">
                  ✓
                </div>
              </div>
            </div>
          </section>

          {/* FORM MASUKAN */}
          <section
            id="form-masukan"
            className="overflow-hidden rounded-[28px] border border-violet-200 bg-white shadow-xl shadow-violet-200/40"
          >
            <div className="relative overflow-hidden bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 px-6 py-7 text-white sm:px-8">
              <div className="absolute -right-8 -top-12 h-40 w-40 rounded-full bg-white/10" />
              <div className="absolute -bottom-16 right-1/3 h-36 w-36 rounded-full bg-pink-300/20" />

              <div className="relative z-10 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/20 text-3xl shadow-inner">
                  ✨
                </div>

                <div>
                  <h2 className="text-xl font-extrabold sm:text-2xl">
                    Kirim Masukan
                  </h2>
                  <p className="mt-1 text-sm text-violet-100">
                    Bagikan pendapat dan pengalamanmu bersama NEXORA
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
              {success && (
                <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
                  ✓ {success}
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
                  ⚠️ {error}
                </div>
              )}

              <div>
                <label className="mb-3 block text-sm font-bold text-slate-700">
                  Pilih Jenis Masukan
                </label>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {categories.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setCategory(item.name)}
                      className={`rounded-2xl border-2 p-4 text-left transition hover:-translate-y-1 hover:shadow-md ${
                        category === item.name
                          ? item.active + " shadow-md"
                          : item.color + " " + item.border
                      }`}
                    >
                      <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl text-2xl ${item.iconBg}`}>
                        {item.icon}
                      </div>

                      <p className="font-bold text-slate-800">{item.name}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        {item.description}
                      </p>

                      {category === item.name && (
                        <p className="mt-3 text-xs font-bold text-violet-700">
                          ✓ Dipilih
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Judul Masukan
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Tuliskan judul masukanmu..."
                  maxLength={150}
                  className="w-full rounded-xl border border-violet-200 bg-violet-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Isi Masukan
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ceritakan kritik, saran, atau kendala yang kamu alami..."
                  rows={6}
                  className="w-full resize-y rounded-xl border border-violet-200 bg-violet-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                />
                <p className="mt-2 text-xs text-slate-400">
                  Sampaikan masukan dengan jelas dan sopan.
                </p>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-pink-200 bg-pink-50 p-4 transition hover:bg-pink-100/70">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-pink-600"
                />
                <span>
                  <span className="block text-sm font-bold text-pink-900">
                    Kirim secara anonim
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-pink-700">
                    Namamu tidak ditampilkan sebagai pengirim masukan kepada
                    penerima. Akun tetap tercatat untuk keperluan sistem.
                  </span>
                </span>
              </label>

              <div className="flex flex-col justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                <p className="text-xs leading-relaxed text-slate-400">
                  Masukanmu akan diteruskan kepada guru untuk ditinjau.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Mengirim..." : "✉️ Kirim Masukan"}
                </button>
              </div>
            </form>
          </section>

          {/* RIWAYAT MASUKAN */}
          <section className="overflow-hidden rounded-[28px] border border-sky-200 bg-white shadow-xl shadow-sky-100/60">
            <div className="bg-gradient-to-r from-cyan-600 via-sky-600 to-blue-600 px-6 py-7 text-white sm:px-8">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/20 text-3xl">
                  📬
                </div>
                <div>
                  <h2 className="text-xl font-extrabold sm:text-2xl">
                    Riwayat Masukan
                  </h2>
                  <p className="mt-1 text-sm text-sky-100">
                    Pantau status dan tanggapan guru terhadap masukanmu
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              {loading ? (
                <div className="py-12 text-center">
                  <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-sky-100 border-t-sky-600" />
                  <p className="mt-4 text-sm text-slate-500">
                    Memuat riwayat masukan...
                  </p>
                </div>
              ) : feedbacks.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/70 px-5 py-12 text-center">
                  <div className="text-5xl">📭</div>
                  <h3 className="mt-4 font-bold text-slate-700">
                    Belum Ada Masukan
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                    Kamu belum pernah mengirim kritik atau saran. Yuk,
                    sampaikan pendapatmu melalui formulir di atas!
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {feedbacks.map((item) => {
                    const status = getStatus(item.status);

                    const categoryStyle =
                      item.category === "Kritik"
                        ? "border-l-pink-500"
                        : item.category === "Saran"
                        ? "border-l-amber-500"
                        : "border-l-sky-500";

                    return (
                      <article
                        key={item.id}
                        className={`rounded-2xl border border-slate-200 border-l-4 ${categoryStyle} bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6`}
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
                                {item.category}
                              </span>

                              <span className={`rounded-full px-3 py-1 text-xs font-bold ${status.style}`}>
                                {status.icon} {status.label}
                              </span>

                              {item.is_anonymous && (
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                                  🔒 Anonim
                                </span>
                              )}
                            </div>

                            <h3 className="mt-3 text-lg font-extrabold text-slate-800">
                              {item.subject}
                            </h3>

                            <p className="mt-1 text-xs text-slate-400">
                              📅 {formatDate(item.created_at)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 rounded-xl bg-slate-50 p-4">
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                            {item.message}
                          </p>
                        </div>

                        {item.teacher_reply ? (
                          <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">👩‍🏫</span>
                              <p className="text-sm font-bold text-green-800">
                                Tanggapan Guru
                              </p>
                            </div>

                            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-green-900">
                              {item.teacher_reply}
                            </p>

                            {item.replied_at && (
                              <p className="mt-3 text-xs text-green-700">
                                Dibalas pada {formatDate(item.replied_at)}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="mt-4 text-xs text-slate-400">
                            Guru belum memberikan tanggapan untuk masukan ini.
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* FOOTER */}
          <section className="rounded-2xl bg-gradient-to-r from-orange-400 via-pink-500 to-violet-500 p-6 text-center text-white shadow-lg shadow-pink-200/50">
            <p className="text-lg font-extrabold">
              🌈 Suaramu Berarti untuk NEXORA!
            </p>
            <p className="mt-2 text-sm text-white/90">
              Bersama-sama kita ciptakan pengalaman belajar yang lebih baik.
            </p>
          </section>

        </div>
      </main>
    </div>
  );
}