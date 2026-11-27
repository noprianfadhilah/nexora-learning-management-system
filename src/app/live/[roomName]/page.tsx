
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type JitsiOptions = {
  roomName: string;
  width: string;
  height: string;
  parentNode: HTMLElement;
  configOverwrite?: Record<string, unknown>;
  userInfo?: {
    displayName: string;
  };
};

type JitsiInstance = {
  dispose: () => void;
  addEventListener: (
    event: string,
    callback: () => void
  ) => void;
};

declare global {
  interface Window {
    JitsiMeetExternalAPI?: new (
      domain: string,
      options: JitsiOptions
    ) => JitsiInstance;
  }
}

function LiveMeetingContent() {
  const params = useParams();
  const router = useRouter();

  const roomName = String(params.roomName || "");
  const meetingRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<JitsiInstance | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function startMeeting() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (cancelled) return;

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", user.id)
        .maybeSingle();

      if (cancelled) return;

      if (profileError || !profile) {
        setError("Profil akun tidak dapat ditemukan.");
        setLoading(false);
        return;
      }

      if (profile.role !== "teacher" && profile.role !== "student") {
        setError("Akun tidak memiliki akses ke ruang meeting.");
        setLoading(false);
        return;
      }

      setDisplayName(profile.full_name || "Pengguna NEXORA");
      setRole(profile.role);

      try {
        if (!window.JitsiMeetExternalAPI) {
          await new Promise<void>((resolve, reject) => {
            const existing = document.getElementById(
              "jitsi-external-api"
            ) as HTMLScriptElement | null;

            if (existing) {
              if (existing.dataset.loaded === "true") {
                resolve();
                return;
              }

              existing.addEventListener("load", () => resolve(), {
                once: true,
              });

              existing.addEventListener(
                "error",
                () => reject(new Error("Gagal memuat Jitsi.")),
                { once: true }
              );

              return;
            }

            const script = document.createElement("script");
            script.id = "jitsi-external-api";
            script.src = "https://meet.jit.si/external_api.js";
            script.async = true;
            script.onload = () => {
              script.dataset.loaded = "true";
              resolve();
            };
            script.onerror = () =>
              reject(new Error("Gagal memuat layanan Jitsi."));

            document.body.appendChild(script);
          });
        }

        if (cancelled) return;

        if (!window.JitsiMeetExternalAPI || !meetingRef.current) {
          throw new Error("Jitsi belum berhasil dimuat.");
        }

        apiRef.current?.dispose();

        const api = new window.JitsiMeetExternalAPI("meet.jit.si", {
          roomName,
          width: "100%",
          height: "100%",
          parentNode: meetingRef.current,
          userInfo: {
            displayName: profile.full_name || "Pengguna NEXORA",
          },
          configOverwrite: {
            prejoinPageEnabled: false,
            disableDeepLinking: true,
            startWithAudioMuted: true,
            startWithVideoMuted: true,
          },
        });

        apiRef.current = api;

        api.addEventListener("readyToClose", () => {
          api.dispose();

          if (apiRef.current === api) {
            apiRef.current = null;
          }

          router.push(
            profile.role === "teacher"
              ? "/teacher/live"
              : "/student/live"
          );
        });

        setLoading(false);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat membuka meeting."
        );

        setLoading(false);
      }
    }

    startMeeting();

    return () => {
      cancelled = true;
      apiRef.current?.dispose();
      apiRef.current = null;
    };
  }, [roomName, router]);

  function leaveMeeting() {
    apiRef.current?.dispose();
    apiRef.current = null;

    router.push(
      role === "teacher" ? "/teacher/live" : "/student/live"
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F6FF] p-4 md:p-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-100 bg-white p-4">
          <div>
            <Link
              href={role === "teacher" ? "/teacher/live" : "/student/live"}
              className="text-xl font-black text-[#7955C8]"
            >
              nexora<span className="text-[#F29BC3]">.</span>
            </Link>

            <p className="mt-1 text-xs text-gray-400">
              {displayName || "Memuat akun..."} · Live Learning
            </p>
          </div>

          <button
            onClick={leaveMeeting}
            className="rounded-xl bg-red-50 px-5 py-3 text-sm font-bold text-red-600 hover:bg-red-100"
          >
            Keluar dari Meeting
          </button>
        </header>

        <section className="overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm">
          <div className="border-b border-purple-100 p-4">
            <h1 className="font-bold text-[#35264F]">
              Ruang Live Learning
            </h1>

            <p className="mt-1 break-all text-xs text-gray-400">
              Kode ruang: {roomName}
            </p>
          </div>

          {loading && (
            <div className="flex h-[650px] items-center justify-center text-sm text-gray-500">
              Menghubungkan ke ruang meeting...
            </div>
          )}

          {error && (
            <div className="p-10 text-center text-sm text-red-600">
              {error}
            </div>
          )}

          <div
            ref={meetingRef}
            className={`w-full ${loading || error ? "hidden" : "block"}`}
            style={{ height: "min(75vh, 750px)", minHeight: "500px" }}
          />
        </section>
      </div>
    </main>
  );
}

export default function LiveMeetingPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F8F6FF]">
          <div className="rounded-2xl bg-white px-6 py-4 text-sm text-[#7955C8] shadow-sm">
            Memuat ruang Live Learning...
          </div>
        </main>
      }
    >
      <LiveMeetingContent />
    </Suspense>
  );
}
