import React from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { ServicesClient } from "@/components/public/ServicesClient";

export default function ServicesPage() {
  return (
    <PublicLayout>
      <ServicesClient />
    </PublicLayout>
  );
}
