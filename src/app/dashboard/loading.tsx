import React from "react";
import { DashboardSkeleton } from "@/components/ui/Skeleton";

export default function CustomerDashboardLoading() {
  return <DashboardSkeleton cards={6} />;
}
