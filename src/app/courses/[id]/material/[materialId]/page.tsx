
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Material = {
  id: number;
  title: string;
  subject: string;
  description: string | null;
  content: string | null;
  created_at: string;
};

export default function MaterialDetailPage() {
  const params = useParams();
  const courseId = String(params.id);
  const materialId = String(params.materialId);

  const [material, setMaterial] = useState<Material | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchMaterial() {
      const { data, error } = await supabase
        .from("materials")
        .select("id, title, subject, description, content, created_at")
        .eq("id", materialId)
        .maybeSingle();

      if (!active) return;

      if (error) {
        setErrorMessage("Materi gagal dimuat. Silakan coba lagi.");
      } else if (!data) {
        setErrorMessage("Materi tidak ditemukan.");
      } else {
        setMaterial(data as Material);
      }

      setLoading(false);
    }

    fetchMaterial();

    return () => {
      active = false;
    };
  }, [materialId]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf8ff]">
        <p className="font-semibold text-[#8060c8]">
          Sedang memuat materi...
        </p>
      </main>
    );
  }

  if (errorMessage || !material) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf8ff] p-6">
        <div className="text-center">
          <div className="text-5xl">📚</div>
          <h1 className="mt-5 text-2xl font-extrabold text-[#30264b]">
            Materi tidak tersedia
          </h1>
          <p className="mt-3 text-sm text-[#968ba6]">
            {errorMessage || "Materi yang kamu cari tidak ditemukan."}
          </p>
          <Link
            href={`/courses/${courseId}`}
            className="mt-6 inline-block rounded-xl bg-[#8060c8] px-6 py-3 font-bold text-white hover:bg-[#6d4db5]"
          >
            Kembali ke Daftar Materi
          </Link>
        </div>
      </main>
    );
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

        <section className="mt-8 overflow-hidden rounded-[32px] bg-gradient-to-r from-[#8060c8] to-[#b49ae9] p-8 text-white md:p-12">
          <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            📖 MATERI PEMBELAJARAN
          </span>

          <h1 className="mt-7 text-3xl font-extrabold leading-tight md:text-4xl">
            {material.title}
          </h1>

          <p className="mt-4 text-purple-100">
            {material.subject || "Fisika"} · Materi dari guru
          </p>
        </section>

        <section className="mt-8 rounded-[28px] border border-[#eee7f8] bg-white p-6 shadow-sm md:p-10">
          {material.description && (
            <div className="mb-8 rounded-2xl bg-[#f7f3ff] p-5">
              <h2 className="font-extrabold text-[#8060c8]">
                Deskripsi Materi
              </h2>
              <p className="mt-2 leading-7 text-[#716783]">
                {material.description}
              </p>
            </div>
          )}

          <h2 className="text-xl font-extrabold">
            Isi Pembelajaran
          </h2>

          <div className="mt-5 whitespace-pre-wrap break-words text-[15px] leading-8 text-[#514866]">
            {material.content || "Belum ada isi materi yang ditambahkan oleh guru."}
          </div>
        </section>

        <div className="mt-8 flex justify-center">
          <Link
            href={`/courses/${courseId}`}
            className="rounded-2xl bg-[#8060c8] px-8 py-4 font-bold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#6d4db5]"
          >
            Selesai Membaca →
          </Link>
        </div>
      </div>
    </main>
  );
}
