import React from "react";
import { Skeleton } from "@/components/ui/Skeleton";

export default function AppLoading() {
  return (
    <div className="min-h-screen bg-[#f7f8f5]">
      <div className="h-16 border-b border-[#e3e7e2] bg-white px-6 flex items-center justify-between">
        <Skeleton className="h-8 w-28" />
        <div className="hidden gap-4 sm:flex">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton className="h-12 w-2/3 max-w-lg" />
        <Skeleton className="h-64 w-full rounded-3xl" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-56 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
