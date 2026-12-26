import React from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell allowedRole="customer">{children}</DashboardShell>;
}
