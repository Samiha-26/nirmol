import React from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card } from "@/components/ui/Card";

export default function PrivacyPolicyPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
          Legal · Effective 2026
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#161b18]">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-[#5a655e]">
          How Nirmol collects, uses, and protects your household and business waste collection data.
        </p>

        <Card className="mt-8 space-y-6 p-6 sm:p-8 text-sm leading-relaxed text-[#5a655e]">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#161b18]">1. Information We Collect</h2>
            <p>
              When you register as a Customer on Nirmol, we collect your name, email address, phone
              number, and pickup addresses. When you submit a collection request, we store selected
              waste categories, estimated and actual weighed kilograms, optional waste photos, and
              recycling outcomes.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#161b18]">2. Payment &amp; Security</h2>
            <p>
              All online payments are processed exclusively through Stripe Checkout. Nirmol never
              stores your raw card numbers or CVV codes. We store only Stripe session references,
              verified transaction IDs, amounts, and timestamps for your payment history.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#161b18]">3. AI Waste Assistant</h2>
            <p>
              Questions sent to our Recycling AI assistant are used solely to answer waste sorting
              and platform workflow questions. The assistant does not access or disclose private
              collection records or payment data.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-[#161b18]">4. Contact</h2>
            <p>
              For data inquiries or account support, contact us at{" "}
              <strong className="text-[#161b18]">dispatch@nirmol.com.bd</strong>.
            </p>
          </section>
        </Card>
      </div>
    </PublicLayout>
  );
}
