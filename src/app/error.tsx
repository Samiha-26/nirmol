"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f8f5] px-4 py-12">
      <Card className="w-full max-w-md p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-700">
          <AlertTriangle className="h-7 w-7" />
        </span>
        <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-wider text-red-700">
          Error 500
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#161b18]">
          Something Went Wrong
        </h1>
        <p className="mt-2 text-sm text-[#5a655e]">
          {error?.message || "An unexpected server or rendering error occurred."}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={reset}>
            <RotateCcw className="h-4 w-4" />
            Try Again
          </Button>
          <Link href="/">
            <Button variant="outline">Back to Home</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
