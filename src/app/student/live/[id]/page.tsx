
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

function StudentLiveRedirectContent() {
  const params = useParams();
  const router = useRouter();

  const [message, setMessage] = useState(
    "Menghubungkan ke ruang meeting..."
  );

  const id = String(params.id || "");

  useEffect(() => {
    let cancelled = false;

    async function redirectToMeeting() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (cancelled) return;

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (cancelled) return;

      if (profile?.role !== "student") {
        setMessage("Halaman ini hanya dapat diakses oleh akun siswa.");
        return;
      }

      const { data: session, error } = await supabase
        .from("live_sessions")
        .select("meeting_room, status")
        .eq("id", id)
        .maybeSingle();

      if (cancelled) return;

      if (error || !session) {
        setMessage("Jadwal Live Learning tidak ditemukan.");
        return;
      }

      if (session.status !== "live") {
        setMessage("Pembelajaran belum dimulai oleh guru.");
        return;
      }

      router.replace(
        `/live/${encodeURIComponent(session.meeting_room)}`
      );
    }

    redirectToMeeting();

    return () => {
      cancelled = true;
    };
  }, [id, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf8ff] p-6">
      <div className="rounded-2xl border border-purple-100 bg-white p-8 text-center shadow-sm">
        <div className="mb-4 text-4xl">🎥</div>

        <h1 className="text-lg font-bold text-[#493960]">
          NEXORA Live Learning
        </h1>

        <p className="mt-3 text-sm text-[#9287a0]">
          {message}
        </p>
      </div>
    </main>
  );
}

export default function StudentLiveRedirectPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#faf8ff] p-6">
          <div className="rounded-2xl border border-purple-100 bg-white p-8 text-center shadow-sm">
            <div className="mb-4 text-4xl">🎥</div>
            <h1 className="text-lg font-bold text-[#493960]">
              NEXORA Live Learning
            </h1>
            <p className="mt-3 text-sm text-[#9287a0]">
              Menghubungkan ke ruang meeting...
            </p>
          </div>
        </main>
      }
    >
      <StudentLiveRedirectContent />
    </Suspense>
  );
}
