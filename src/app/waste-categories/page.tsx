import React, { Suspense } from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { WasteCategoriesClient } from "@/components/public/WasteCategoriesClient";
import { DashboardSkeleton } from "@/components/ui/Skeleton";

export default function WasteCategoriesPage() {
  return (
    <PublicLayout>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12">
            <DashboardSkeleton cards={4} />
          </div>
        }
      >
        <WasteCategoriesClient />
      </Suspense>
    </PublicLayout>
  );
}
