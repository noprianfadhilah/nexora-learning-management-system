
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import SimulationPage from "@/app/courses/[id]/simulation/page";

export default function StudentSimulationPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function checkAccess() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        router.replace("/login");
        return;
      }

      if (mounted) {
        setAuthenticated(true);
        setChecking(false);
      }
    }

    checkAccess();

    return () => {
      mounted = false;
    };
  }, [router]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB]">
        <p className="font-semibold text-[#7955C8]">
          Memuat Laboratorium Fisika...
        </p>
      </div>
    );
  }

  if (!authenticated) return null;

  return <SimulationPage />;
}
