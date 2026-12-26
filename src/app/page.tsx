import React from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { HomeClient } from "@/components/home/HomeClient";

export default function HomePage() {
  return (
    <PublicLayout>
      <HomeClient />
    </PublicLayout>
  );
}
