import React from "react";
import { DashboardSkeleton } from "@/components/ui/Skeleton";

export default function OperatorDashboardLoading() {
  return <DashboardSkeleton cards={6} />;
}
