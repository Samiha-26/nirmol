import React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#e3e7e2] bg-white shadow-[0_1px_2px_rgba(6,59,39,0.03)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  icon,
  accent = "default",
  subtext,
}: {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  accent?: "default" | "forest" | "amber" | "green";
  subtext?: string;
}) {
  const isForest = accent === "forest";
  return (
    <Card
      className={cn(
        "p-5 flex flex-col justify-between gap-3",
        isForest && "bg-[#063b27] text-white border-[#063b27]"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "font-mono text-[11px] font-medium uppercase tracking-wider",
            isForest ? "text-[#b7d5c6]" : "text-[#5a655e]"
          )}
        >
          {label}
        </span>
        {icon && (
          <span className={cn(isForest ? "text-[#b7d5c6]" : "text-[#5a655e]")}>
            {icon}
          </span>
        )}
      </div>
      <div>
        <p
          className={cn(
            "text-2xl sm:text-3xl font-bold tracking-tight tabular-nums",
            accent === "amber" && "text-[#9c6400]",
            accent === "green" && "text-[#0e6b3f]",
            isForest && "text-white"
          )}
        >
          {value}
        </p>
        {subtext && (
          <p
            className={cn(
              "mt-1 text-xs",
              isForest ? "text-[#c5ded2]" : "text-[#5a655e]"
            )}
          >
            {subtext}
          </p>
        )}
      </div>
    </Card>
  );
}
