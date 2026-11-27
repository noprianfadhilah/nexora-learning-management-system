
import type { ReactNode } from "react";
import RoleGuard from "@/components/RoleGuard";

export default function CoursesLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard allowedRole="student">
      {children}
    </RoleGuard>
  );
}
