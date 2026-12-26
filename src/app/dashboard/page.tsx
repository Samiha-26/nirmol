"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Hourglass,
  CalendarCheck,
  CheckCircle2,
  Scale,
  Banknote,
  Plus,
  Receipt,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import type { CollectionRequest } from "@/types";
import { formatBDT } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card, KpiCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DashboardSkeleton } from "@/components/ui/Skeleton";

interface CustomerOverviewResponse {
  summary: {
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedCollections: number;
    totalWasteCollected: number;
    totalAmountPaid: number;
  };
  statusBreakdown: Record<string, number>;
  awaitingPayment: CollectionRequest | null;
  recentRequests: CollectionRequest[];
}

export default function CustomerOverviewPage() {
  const [data, setData] = useState<CustomerOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiRequest<CustomerOverviewResponse>("/api/customer/overview")
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : "Failed to load dashboard");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handlePayWithStripe = async (requestId: string) => {
    setPayingId(requestId);
    try {
      const res = await apiRequest<{ url: string }>(
        "/api/payments/create-checkout-session",
        {
          method: "POST",
          body: { requestId },
        }
      );
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start Stripe checkout");
      setPayingId(null);
    }
  };

  if (loading) {
    return <DashboardSkeleton cards={6} />;
  }

  const summary = data?.summary || {
    totalRequests: 0,
    pendingRequests: 0,
    scheduledPickups: 0,
    completedCollections: 0,
    totalWasteCollected: 0,
    totalAmountPaid: 0,
  };
  const breakdown = data?.statusBreakdown || {};
  const awaiting = data?.awaitingPayment;
  const recentRequests = data?.recentRequests || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
            Customer Portal
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#161b18] sm:text-3xl">
            Collection Overview
          </h1>
        </div>
        <Link href="/dashboard/request-pickup">
          <Button>
            <Plus className="h-4 w-4" />
            Request Waste Pickup
          </Button>
        </Link>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          label="Total Requests"
          value={summary.totalRequests}
          icon={<ClipboardList className="h-4 w-4" />}
        />
        <KpiCard
          label="Pending Approval"
          value={summary.pendingRequests}
          accent="amber"
          icon={<Hourglass className="h-4 w-4 text-[#9c6400]" />}
        />
        <KpiCard
          label="Scheduled Pickups"
          value={summary.scheduledPickups}
          icon={<CalendarCheck className="h-4 w-4" />}
        />
        <KpiCard
          label="Completed Collections"
          value={summary.completedCollections}
          accent="green"
          icon={<CheckCircle2 className="h-4 w-4 text-[#0e6b3f]" />}
        />
        <KpiCard
          label="Total Waste Collected"
          value={`${summary.totalWasteCollected} kg`}
          icon={<Scale className="h-4 w-4" />}
        />
        <KpiCard
          label="Total Amount Paid (Stripe)"
          value={formatBDT(summary.totalAmountPaid)}
          icon={<Banknote className="h-4 w-4" />}
        />
      </div>

      {/* Awaiting Payment Invoice Banner */}
      {awaiting && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#b9d9c8] bg-[#dcefe4] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 text-[#063b27]">
              <Receipt className="h-5 w-5" />
            </span>
            <div>
              <p className="font-bold text-[#161b18]">
                Invoice ready for {awaiting.requestNumber}
              </p>
              <p className="mt-0.5 text-sm text-[#355244]">
                Actual collected weight verified at{" "}
                <strong className="font-mono">{awaiting.totalActualWeight} kg</strong>. Final fee:{" "}
                <strong className="font-mono">{formatBDT(awaiting.finalFee)}</strong>
              </p>
            </div>
          </div>
          <Button
            onClick={() => handlePayWithStripe(awaiting._id)}
            loading={payingId === awaiting._id}
            className="shrink-0"
          >
            Pay with Stripe
          </Button>
        </div>
      )}

      {/* Recent Requests & Status Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Requests Table */}
        <Card className="lg:col-span-8 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#edf0ec] px-5 py-4">
            <h2 className="font-bold text-[#161b18]">Recent Requests</h2>
            <Link
              href="/dashboard/requests"
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#063b27] hover:underline"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5a655e]">
              You haven&apos;t submitted any waste collection requests yet.{" "}
              <Link
                href="/dashboard/request-pickup"
                className="font-semibold text-[#063b27] underline"
              >
                Request your first pickup
              </Link>
              .
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead className="border-b border-[#edf0ec] bg-[#f7f8f5] font-mono text-[11px] uppercase tracking-wider text-[#5a655e]">
                  <tr>
                    <th className="px-5 py-3">Request</th>
                    <th className="px-5 py-3">Categories</th>
                    <th className="px-5 py-3">Weight</th>
                    <th className="px-5 py-3">Fee</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf0ec]">
                  {recentRequests.map((req) => {
                    const hasActual = req.totalActualWeight > 0;
                    return (
                      <tr key={req._id} className="hover:bg-[#f7f8f5]">
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#063b27]">
                          <Link
                            href={`/dashboard/requests/${req._id}`}
                            className="hover:underline"
                          >
                            {req.requestNumber}
                          </Link>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#161b18]">
                          {req.items.map((i) => i.categoryName).join(", ")}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-[#5a655e] tabular-nums">
                          {hasActual
                            ? `${req.totalActualWeight} kg`
                            : `${req.totalEstimatedWeight} kg (est)`}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#161b18] tabular-nums">
                          {req.finalFee > 0
                            ? formatBDT(req.finalFee)
                            : `${formatBDT(req.estimatedFee)} (est)`}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <StatusBadge status={req.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Request Status Breakdown */}
        <Card className="lg:col-span-4 p-5">
          <h2 className="font-bold text-[#161b18]">Request Status Breakdown</h2>
          <div className="mt-4 divide-y divide-[#edf0ec] text-sm">
            {[
              { label: "Completed", key: "COMPLETED", accent: "text-[#0e6b3f]" },
              { label: "Paid (In Recycling)", key: "PAID", accent: "text-[#063b27]" },
              { label: "Awaiting Payment", key: "AWAITING_PAYMENT", accent: "text-[#9c6400]" },
              { label: "Scheduled", key: "SCHEDULED", accent: "text-[#161b18]" },
              { label: "Approved", key: "APPROVED", accent: "text-[#161b18]" },
              { label: "Requested (Pending)", key: "REQUESTED", accent: "text-[#5a655e]" },
            ].map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between py-3"
              >
                <span className="text-xs text-[#5a655e]">{row.label}</span>
                <span className={`font-mono text-sm font-bold tabular-nums ${row.accent}`}>
                  {breakdown[row.key] || 0}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
