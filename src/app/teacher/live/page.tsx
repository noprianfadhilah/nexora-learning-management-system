
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TeacherSidebar from "@/components/TeacherSidebar";
import ModeSwitcher from "@/components/ModeSwitcher";

type LiveSession = {
  id: number;
  teacher_id: string;
  title: string;
  description: string | null;
  meeting_room: string;
  scheduled_at: string;
  duration_minutes: number;
  status: "scheduled" | "live" | "finished" | "cancelled";
};

export default function TeacherLivePage() {
  const router = useRouter();

  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeAction, setActiveAction] = useState<number | null>(null);

  useEffect(() => {
    loadSessions();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  async function loadSessions() {
    setLoading(true);
    setMessage("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      router.replace("/login");
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || profile?.role !== "teacher") {
      setMessage("Halaman ini hanya dapat diakses oleh akun guru.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("live_sessions")
      .select(
        "id, teacher_id, title, description, meeting_room, scheduled_at, duration_minutes, status"
      )
      .eq("teacher_id", user.id)
      .order("scheduled_at", { ascending: true });

    if (error) {
      setMessage("Gagal mengambil jadwal: " + error.message);
      setLoading(false);
      return;
    }

    setSessions((data || []) as LiveSession[]);
    setLoading(false);
  }

  async function handleCreateSession(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setMessage("");

    if (!title.trim() || !date || !time) {
      setMessage("Lengkapi nama kelas, tanggal, dan waktu.");
      return;
    }

    const scheduledDate = new Date(`${date}T${time}:00`);

    if (Number.isNaN(scheduledDate.getTime())) {
      setMessage("Tanggal atau waktu tidak valid.");
      return;
    }

    if (scheduledDate.getTime() < Date.now()) {
      setMessage("Jadwal tidak boleh menggunakan waktu yang sudah lewat.");
      return;
    }

    setSaving(true);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setMessage("Sesi login berakhir. Silakan login kembali.");
      setSaving(false);
      return;
    }

    const roomName =
      "nexora-" +
      Date.now() +
      "-" +
      Math.random().toString(36).slice(2, 8);

    const { data, error } = await supabase
      .from("live_sessions")
      .insert({
        teacher_id: user.id,
        title: title.trim(),
        description: description.trim() || null,
        meeting_room: roomName,
        scheduled_at: scheduledDate.toISOString(),
        duration_minutes: 60,
        status: "scheduled",
      })
      .select(
        "id, teacher_id, title, description, meeting_room, scheduled_at, duration_minutes, status"
      )
      .single();

    if (error) {
      setMessage("Gagal membuat ruang kelas: " + error.message);
      setSaving(false);
      return;
    }

    setSessions((current) =>
      [...current, data as LiveSession].sort(
        (a, b) =>
          new Date(a.scheduled_at).getTime() -
          new Date(b.scheduled_at).getTime()
      )
    );

    setTitle("");
    setDate("");
    setTime("");
    setDescription("");
    setMessage("Ruang kelas berhasil disimpan!");
    setSaving(false);
  }

  async function handleStartSession(session: LiveSession) {
    setMessage("");
    setActiveAction(session.id);

    const { error } = await supabase
      .from("live_sessions")
      .update({ status: "live" })
      .eq("id", session.id)
      .eq("teacher_id", session.teacher_id);

    if (error) {
      setMessage("Gagal memulai sesi: " + error.message);
      setActiveAction(null);
      return;
    }

    setSessions((current) =>
      current.map((item) =>
        item.id === session.id ? { ...item, status: "live" } : item
      )
    );

    router.push(`/live/${session.meeting_room}`);
  }

  async function handleFinishSession(session: LiveSession) {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin mengakhiri sesi Live Learning ini?"
    );

    if (!confirmed) return;

    setMessage("");
    setActiveAction(session.id);

    const { error } = await supabase
      .from("live_sessions")
      .update({ status: "finished" })
      .eq("id", session.id)
      .eq("teacher_id", session.teacher_id);

    if (error) {
      setMessage("Gagal mengakhiri sesi: " + error.message);
      setActiveAction(null);
      return;
    }

    setSessions((current) =>
      current.map((item) =>
        item.id === session.id ? { ...item, status: "finished" } : item
      )
    );

    setMessage("Sesi Live Learning berhasil diakhiri.");
    setActiveAction(null);
  }

  async function handleDelete(session: LiveSession) {
    const confirmed = window.confirm(
      `Hapus jadwal "${session.title}"?`
    );

    if (!confirmed) return;

    setMessage("");
    setActiveAction(session.id);

    const { error } = await supabase
      .from("live_sessions")
      .delete()
      .eq("id", session.id)
      .eq("teacher_id", session.teacher_id);

    if (error) {
      setMessage("Gagal menghapus jadwal: " + error.message);
      setActiveAction(null);
      return;
    }

    setSessions((current) =>
      current.filter((item) => item.id !== session.id)
    );

    setMessage("Jadwal berhasil dihapus.");
    setActiveAction(null);
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function formatTime(value: string) {
    return new Date(value).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function statusLabel(status: LiveSession["status"]) {
    switch (status) {
      case "live":
        return "Sedang Berlangsung";
      case "finished":
        return "Selesai";
      case "cancelled":
        return "Dibatalkan";
      default:
        return "Terjadwal";
    }
  }

  function statusStyle(status: LiveSession["status"]) {
    switch (status) {
      case "live":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "finished":
        return "bg-slate-100 text-slate-600 border-slate-200";
      case "cancelled":
        return "bg-rose-100 text-rose-600 border-rose-200";
      default:
        return "bg-violet-100 text-violet-700 border-violet-200";
    }
  }

  const liveCount = sessions.filter(
    (session) => session.status === "live"
  ).length;

  const scheduledCount = sessions.filter(
    (session) => session.status === "scheduled"
  ).length;

  const finishedCount = sessions.filter(
    (session) => session.status === "finished"
  ).length;

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f4efff] via-[#fff5fa] to-[#edf8ff] text-slate-800">
      <TeacherSidebar onLogout={handleLogout} />

      <section className="min-h-screen min-w-0 p-4 sm:p-6 xl:p-9 md:ml-64">
        {/* HEADER */}
        <header className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[2px] text-purple-500">
              ✦ TEACHER WORKSPACE
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
              Live Learning 🎥
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Kelola kelas virtual dan selenggarakan pembelajaran langsung
              bersama siswa.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ModeSwitcher />
          </div>
        </header>

        {/* WELCOME BANNER */}
        <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6541c5] via-[#9460dc] to-[#f08db8] p-7 text-white shadow-xl shadow-purple-200/50 sm:p-10">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-1/3 h-52 w-52 rounded-full bg-pink-200/10" />
          <div className="pointer-events-none absolute right-20 top-10 h-16 w-16 rounded-full border border-white/20" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-[10px] font-bold tracking-[1.5px] text-purple-50">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
              NEXORA VIRTUAL CLASSROOM
            </span>

            <h2 className="mt-5 text-2xl font-extrabold leading-tight sm:text-3xl">
              Satu ruang untuk belajar bersama! ✨
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-purple-50">
              Buat ruang kelas virtual, atur jadwal pertemuan, dan mulai
              pembelajaran langsung. Siswa dapat bergabung melalui ruang
              meeting yang sama.
            </p>

            <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold">
              <span className="rounded-xl border border-white/20 bg-white/15 px-4 py-2.5">
                🎥 Kelas Virtual
              </span>
              <span className="rounded-xl border border-white/20 bg-white/15 px-4 py-2.5">
                📅 Jadwal Terstruktur
              </span>
              <span className="rounded-xl border border-white/20 bg-white/15 px-4 py-2.5">
                👥 Belajar Bersama
              </span>
            </div>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="mb-9">
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
              LIVE LEARNING OVERVIEW
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-slate-800">
              Ringkasan Kelas
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Informasi berdasarkan jadwal kelas yang tersimpan.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <div className="relative overflow-hidden rounded-2xl border border-violet-100 bg-gradient-to-br from-white to-violet-100 p-5 shadow-sm">
              <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-violet-200/50" />
              <div className="relative">
                <span className="text-2xl">🎥</span>
                <p className="mt-3 text-xs font-semibold text-violet-600">
                  Total Kelas
                </p>
                <p className="mt-1 text-3xl font-black text-violet-800">
                  {loading ? "—" : sessions.length}
                </p>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br from-white to-emerald-100 p-5 shadow-sm">
              <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-emerald-200/50" />
              <div className="relative">
                <span className="text-2xl">🟢</span>
                <p className="mt-3 text-xs font-semibold text-emerald-600">
                  Sedang Berlangsung
                </p>
                <p className="mt-1 text-3xl font-black text-emerald-800">
                  {loading ? "—" : liveCount}
                </p>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-sky-100 bg-gradient-to-br from-white to-sky-100 p-5 shadow-sm">
              <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-sky-200/50" />
              <div className="relative">
                <span className="text-2xl">📅</span>
                <p className="mt-3 text-xs font-semibold text-sky-600">
                  Terjadwal
                </p>
                <p className="mt-1 text-3xl font-black text-sky-800">
                  {loading ? "—" : scheduledCount}
                </p>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-pink-100 bg-gradient-to-br from-white to-pink-100 p-5 shadow-sm">
              <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-pink-200/50" />
              <div className="relative">
                <span className="text-2xl">✅</span>
                <p className="mt-3 text-xs font-semibold text-pink-600">
                  Selesai
                </p>
                <p className="mt-1 text-3xl font-black text-pink-800">
                  {loading ? "—" : finishedCount}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* MAIN CONTENT */}
        <section className="grid items-start gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          {/* CREATE SESSION */}
          <div className="overflow-hidden rounded-[26px] border border-purple-100 bg-white shadow-sm">
            <div className="border-b border-purple-50 bg-gradient-to-r from-[#f4efff] to-[#fff3fa] p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-pink-400 text-xl text-white shadow-md shadow-purple-200">
                  +
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-800">
                    Buat Kelas Virtual
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Siapkan ruang pertemuan baru.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Nama Kelas
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Diskusi Hukum Ohm"
                  required
                  className="w-full rounded-xl border border-purple-100 bg-[#FCFAFF] px-4 py-3.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full min-w-0 rounded-xl border border-purple-100 bg-[#FCFAFF] px-3 py-3.5 text-sm text-slate-700 outline-none transition focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Waktu
                  </label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                    className="w-full rounded-xl border border-purple-100 bg-[#FCFAFF] px-3 py-3.5 text-sm text-slate-700 outline-none transition focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Deskripsi Kelas
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Materi atau kegiatan yang akan dibahas..."
                  rows={4}
                  className="w-full resize-none rounded-xl border border-purple-100 bg-[#FCFAFF] px-4 py-3.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-purple-400 focus:ring-4 focus:ring-purple-100"
                />
              </div>

              {message && (
                <div className="rounded-xl border border-purple-100 bg-purple-50 p-3 text-sm leading-6 text-purple-700">
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-gradient-to-r from-[#7955C8] to-[#A16DDB] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : "Buat Ruang Kelas →"}
              </button>

              <p className="text-center text-[11px] leading-5 text-slate-400">
                Ruang kelas akan tersimpan dan dapat diakses melalui jadwal
                Live Learning.
              </p>
            </form>
          </div>

          {/* SESSION LIST */}
          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[1.5px] text-purple-600">
                  CLASS SCHEDULE
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-slate-800">
                  Jadwal Kelas
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {sessions.length} ruang kelas tersimpan.
                </p>
              </div>

              <button
                onClick={loadSessions}
                disabled={loading}
                className="rounded-xl border border-purple-100 bg-white px-4 py-2.5 text-xs font-bold text-purple-700 shadow-sm transition hover:bg-purple-50 disabled:opacity-50"
              >
                ↻ {loading ? "Memuat..." : "Muat Ulang"}
              </button>
            </div>

            {loading ? (
              <div className="rounded-[26px] border border-purple-100 bg-white p-10 text-center shadow-sm">
                <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-purple-100 border-t-purple-500" />
                <p className="text-sm font-semibold text-slate-600">
                  Memuat jadwal kelas...
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Mengambil data dari NEXORA.
                </p>
              </div>
            ) : sessions.length === 0 ? (
              <div className="rounded-[26px] border-2 border-dashed border-purple-200 bg-white p-10 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-100 to-pink-100 text-4xl">
                  🎥
                </div>
                <h3 className="mt-5 font-extrabold text-slate-800">
                  Belum Ada Kelas Virtual
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-400">
                  Jadwal kelas yang kamu buat akan muncul di sini. Mulai
                  dengan membuat ruang kelas pertamamu.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {sessions.map((session) => (
                  <article
                    key={session.id}
                    className="group relative overflow-hidden rounded-[24px] border border-purple-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-purple-100/70 sm:p-6"
                  >
                    <div className="absolute right-0 top-0 h-28 w-28 rounded-bl-full bg-gradient-to-bl from-purple-50 to-transparent" />

                    <div className="relative">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="inline-flex rounded-full bg-violet-50 px-3 py-1 text-[10px] font-extrabold tracking-wider text-violet-700">
                            🎥 VIRTUAL CLASS
                          </span>

                          <h3 className="mt-3 break-words text-lg font-extrabold text-slate-800">
                            {session.title}
                          </h3>

                          <span
                            className={`mt-2 inline-flex rounded-full border px-3 py-1 text-[10px] font-bold ${statusStyle(
                              session.status
                            )}`}
                          >
                            {session.status === "live" && (
                              <span className="mr-1.5 mt-0.5 h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                            )}
                            {statusLabel(session.status)}
                          </span>
                        </div>

                        <button
                          onClick={() => handleDelete(session)}
                          disabled={activeAction === session.id}
                          className="relative z-10 shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-rose-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                        >
                          Hapus
                        </button>
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl bg-gradient-to-r from-[#f8f5ff] to-[#fff6fa] p-4 sm:grid-cols-2">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-lg shadow-sm">
                            📅
                          </span>
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              Tanggal
                            </p>
                            <p className="text-xs font-bold leading-5 text-slate-700">
                              {formatDate(session.scheduled_at)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-lg shadow-sm">
                            🕒
                          </span>
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              Waktu
                            </p>
                            <p className="text-xs font-bold text-slate-700">
                              {formatTime(session.scheduled_at)} WIB
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-lg shadow-sm">
                            ⏱️
                          </span>
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              Durasi
                            </p>
                            <p className="text-xs font-bold text-slate-700">
                              {session.duration_minutes} menit
                            </p>
                          </div>
                        </div>
                      </div>

                      {session.description && (
                        <div className="mt-4">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Deskripsi
                          </p>
                          <p className="mt-1 text-sm leading-6 text-slate-500">
                            {session.description}
                          </p>
                        </div>
                      )}

                      <div className="mt-4 rounded-xl border border-dashed border-purple-200 bg-purple-50/70 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-purple-500">
                            Kode Ruang Meeting
                          </p>
                          <span className="text-xs">🔑</span>
                        </div>
                        <p className="mt-1 break-all font-mono text-xs font-bold text-purple-800">
                          {session.meeting_room}
                        </p>
                      </div>

                      {session.status === "scheduled" && (
                        <button
                          onClick={() => handleStartSession(session)}
                          disabled={activeAction === session.id}
                          className="mt-4 block w-full rounded-xl bg-gradient-to-r from-[#7955C8] to-[#A16DDB] px-5 py-3.5 text-center text-sm font-extrabold text-white shadow-md shadow-purple-200 transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60"
                        >
                          {activeAction === session.id
                            ? "Memulai..."
                            : "Mulai Live Learning →"}
                        </button>
                      )}

                      {session.status === "live" && (
                        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                          <Link
                            href={`/live/${session.meeting_room}`}
                            className="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-3.5 text-center text-sm font-extrabold text-white shadow-md shadow-emerald-100 transition hover:-translate-y-0.5 hover:shadow-lg"
                          >
                            Masuk Kembali ke Meeting →
                          </Link>

                          <button
                            onClick={() => handleFinishSession(session)}
                            disabled={activeAction === session.id}
                            className="rounded-xl border border-rose-100 bg-rose-50 px-5 py-3.5 text-sm font-bold text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
                          >
                            {activeAction === session.id
                              ? "Memproses..."
                              : "Akhiri Sesi"}
                          </button>
                        </div>
                      )}

                      {(session.status === "finished" ||
                        session.status === "cancelled") && (
                        <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs font-medium text-slate-500">
                          <span>ℹ️</span>
                          Sesi ini sudah tidak aktif.
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {message && !loading && sessions.length > 0 && (
              <p className="mt-4 rounded-xl border border-purple-100 bg-purple-50 p-3 text-sm text-purple-700">
                {message}
              </p>
            )}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-12 pb-3">
          <div className="h-px bg-gradient-to-r from-transparent via-purple-200 to-transparent" />
          <p className="pt-5 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} NEXORA. Learning beyond boundaries.
          </p>
        </footer>
      </section>
    </main>
  );
}
