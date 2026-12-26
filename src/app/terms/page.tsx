import React from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card } from "@/components/ui/Card";

export default function TermsPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
          Legal · Effective 2026
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#161b18]">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-sm text-[#5a655e]">
          Platform rules for scheduling pickups, on-site weighing, Stripe billing, and cancellations.
        </p>

        <Card className="mt-8 space-y-6 p-6 sm:p-8 text-sm leading-relaxed text-[#5a655e]">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#161b18]">1. Pickup Requests &amp; Pricing</h2>
            <p>
              Per-kilogram BDT rates are locked at the time you submit a pickup request. Estimated
              weights provide an initial quote only; final collection fees are calculated strictly
              from actual weights recorded on-site by your assigned Operator.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#161b18]">2. Cancellations &amp; Rejections</h2>
            <p>
              Customers may cancel a collection request while its status is REQUESTED, APPROVED, or
              SCHEDULED. Once collection has started, requests can no longer be cancelled directly.
              Admins may reject requests before collection if materials are unsupported or outside
              active service hours.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#161b18]">3. Payment Verification</h2>
            <p>
              Collection fees are due once your request enters AWAITING_PAYMENT. Only server-side
              verified Stripe payments mark a request as PAID and move collected materials into
              recycling processing.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#161b18]">4. Material Separation</h2>
            <p>
              Customers agree to keep dry recyclables free of organic moisture and isolate batteries
              in a separate pouch for safe Operator handling.
            </p>
          </section>
        </Card>
      </div>
    </PublicLayout>
  );
}
