import React from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function OperatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell allowedRole="operator">{children}</DashboardShell>;
}
