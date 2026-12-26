import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBDT(amount: number | undefined | null): string {
  const num = Number(amount || 0);
  return `৳${num.toLocaleString("en-BD", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(dateStr?: string | Date | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getDashboardPathByRole(role?: string): string {
  const normalized = String(role || "customer").toLowerCase();
  if (normalized === "admin") return "/admin/dashboard";
  if (normalized === "operator") return "/operator/dashboard";
  return "/dashboard";
}
