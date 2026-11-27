
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Role = "student" | "teacher";

export default function RoleGuard({
  allowedRole,
  children,
}: {
  allowedRole: Role;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkAccess() {
      setChecking(true);
      setAuthorized(false);

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          if (active) router.replace("/login");
          return;
        }

        const { data: profile, error } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();

        if (error || !profile) {
          console.error("Gagal mengambil profil:", error);

          if (active) router.replace("/login");
          return;
        }

        const actualRole = profile.role as Role;

        const previewMode =
          typeof window !== "undefined" &&
          sessionStorage.getItem("nexora_teacher_preview") === "true";

        // Halaman guru hanya boleh dibuka akun guru.
        if (allowedRole === "teacher") {
          if (actualRole !== "teacher") {
            if (active) router.replace("/courses");
            return;
          }

          // Saat kembali ke dashboard guru, matikan mode preview.
          if (previewMode) {
            sessionStorage.removeItem("nexora_teacher_preview");
          }
        }

        // Halaman siswa dapat dibuka oleh siswa dan guru dalam mode preview.
        if (allowedRole === "student") {
          if (actualRole === "student") {
            // Siswa masuk seperti biasa.
          } else if (actualRole === "teacher" && previewMode) {
            // Guru diizinkan melihat halaman siswa.
          } else if (actualRole === "teacher") {
            if (active) router.replace("/teacher");
            return;
          } else {
            if (active) router.replace("/login");
            return;
          }
        }

        if (active) {
          setAuthorized(true);
          setChecking(false);
        }
      } catch (error) {
        console.error("Gagal memeriksa akses:", error);

        if (active) router.replace("/login");
      }
    }

    checkAccess();

    return () => {
      active = false;
    };
  }, [allowedRole, router]);

  if (checking || !authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F6FF]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#E7DFFF] border-t-[#7955C8]" />
          <p className="font-semibold text-[#7955C8]">
            Memeriksa akses akun...
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
