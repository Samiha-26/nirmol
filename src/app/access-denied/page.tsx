import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function AccessDeniedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f8f5] px-4 py-12">
      <Card className="w-full max-w-md p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-700">
          <ShieldAlert className="h-7 w-7" />
        </span>
        <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-wider text-red-700">
          Error 403 · Access Denied
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#161b18]">
          Restricted Portal
        </h1>
        <p className="mt-2 text-sm text-[#5a655e]">
          Your account role does not have permission to view this page.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
          <Link href="/login">
            <Button variant="outline">Switch Account</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
