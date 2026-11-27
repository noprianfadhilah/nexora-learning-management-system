
import type { ReactNode } from "react";
import RoleGuard from "@/components/RoleGuard";

export default function TeacherLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard allowedRole="teacher">
      {children}
    </RoleGuard>
  );
}
