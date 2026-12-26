import React from "react";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  REQUESTED: "bg-amber-100 text-amber-900 border-amber-200",
  APPROVED: "bg-sky-100 text-sky-900 border-sky-200",
  SCHEDULED: "bg-[#e6f2ec] text-[#063b27] border-[#c8e0d3]",
  COLLECTED: "bg-indigo-100 text-indigo-900 border-indigo-200",
  AWAITING_PAYMENT: "bg-[#8f5b00] text-white border-[#8f5b00]",
  PAID: "bg-[#0e6b3f] text-white border-[#0e6b3f]",
  COMPLETED: "bg-[#063b27] text-white border-[#063b27]",
  REJECTED: "bg-red-100 text-red-800 border-red-200",
  CANCELLED: "bg-stone-200 text-stone-700 border-stone-300",
  UNPAID: "bg-amber-50 text-amber-800 border-amber-200",
  PENDING: "bg-amber-100 text-amber-900 border-amber-200",
  PROCESSED: "bg-[#0e6b3f] text-white border-[#0e6b3f]",
  FAILED: "bg-red-100 text-red-800 border-red-200",
  ACTIVE: "bg-[#e6f2ec] text-[#063b27] border-[#c8e0d3]",
  INACTIVE: "bg-stone-200 text-stone-600 border-stone-300",
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const key = String(status || "").toUpperCase();
  const style = STATUS_STYLES[key] || "bg-stone-100 text-stone-700 border-stone-200";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide whitespace-nowrap",
        style,
        className
      )}
    >
      {key}
    </span>
  );
}
