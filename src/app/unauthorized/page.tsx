import React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f8f5] px-4 py-12">
      <Card className="w-full max-w-md p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
          <Lock className="h-7 w-7" />
        </span>
        <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-wider text-amber-800">
          Error 401 · Unauthorized
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#161b18]">
          Sign In Required
        </h1>
        <p className="mt-2 text-sm text-[#5a655e]">
          You need to be signed in to access this dashboard page.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/login">
            <Button>Sign In</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Back to Home</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
