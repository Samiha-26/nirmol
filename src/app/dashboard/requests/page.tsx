"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Eye,
  XCircle,
  CreditCard,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Filter,
} from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import type { CollectionRequest, PaginationInfo } from "@/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";

const STATUS_OPTIONS = [
  "ALL",
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

const CANCELLABLE = ["REQUESTED", "APPROVED", "SCHEDULED"];

export default function CustomerRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);

  const [cancelTarget, setCancelTarget] = useState<CollectionRequest | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        sort,
      });
      if (search.trim()) params.set("search", search.trim());
      if (status !== "ALL") params.set("status", status);

      const res = await apiRequest<{
        requests: CollectionRequest[];
        pagination: PaginationInfo;
      }>(`/api/requests?${params.toString()}`);

      setRequests(res.requests || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load requests");
    } finally {
      setLoading(false);
    }
  }, [page, search, status, sort]);

  useEffect(() => {
    const timer = setTimeout(fetchRequests, 200);
    return () => clearTimeout(timer);
  }, [fetchRequests]);

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiRequest(`/api/requests/${cancelTarget._id}/cancel`, {
        method: "PATCH",
        body: { reason: "Cancelled by customer" },
      });
      toast.success(`Request ${cancelTarget.requestNumber} cancelled`);
      setCancelTarget(null);
      fetchRequests();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel request");
    } finally {
      setCancelling(false);
    }
  };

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
      if (res.url) window.location.href = res.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start Stripe checkout");
      setPayingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
            Collection Tracking
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#161b18] sm:text-3xl">
            My Collection Requests
          </h1>
        </div>
        <Link href="/dashboard/request-pickup">
          <Button>
            <Plus className="h-4 w-4" />
            New Pickup Request
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5a655e]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by request number (e.g. REQ-2026-...)"
              className="w-full rounded-full border border-[#d8ddd7] bg-[#f7f8f5] py-2 pl-10 pr-4 text-sm text-[#161b18] placeholder:text-[#8c9790] transition focus:border-[#063b27] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex items-center">
              <Filter className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#5a655e]" />
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="appearance-none rounded-full border border-[#d8ddd7] bg-white py-2 pl-9 pr-8 text-xs font-medium text-[#161b18] transition hover:border-[#063b27]/50 focus:border-[#063b27] focus:outline-none cursor-pointer"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === "ALL" ? "All Statuses" : opt.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-flex rounded-full border border-[#d8ddd7] bg-[#f4f6f2] p-0.5">
              <button
                type="button"
                onClick={() => {
                  setSort("newest");
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  sort === "newest"
                    ? "bg-[#063b27] text-white shadow-xs"
                    : "text-[#5a655e] hover:text-[#161b18]"
                }`}
              >
                <ArrowDownWideNarrow className="h-3.5 w-3.5" />
                Newest
              </button>
              <button
                type="button"
                onClick={() => {
                  setSort("oldest");
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  sort === "oldest"
                    ? "bg-[#063b27] text-white shadow-xs"
                    : "text-[#5a655e] hover:text-[#161b18]"
                }`}
              >
                <ArrowUpNarrowWide className="h-3.5 w-3.5" />
                Oldest
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Requests Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} />
        ) : requests.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5a655e]">
            No collection requests match your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#e3e7e2] bg-[#f4f6f2] font-mono text-[11px] uppercase tracking-wider text-[#5a655e]">
                <tr>
                  <th className="px-5 py-3.5">Request</th>
                  <th className="px-5 py-3.5">Categories &amp; Area</th>
                  <th className="px-5 py-3.5">Weight</th>
                  <th className="px-5 py-3.5">Fee</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0ec]">
                {requests.map((req) => (
                  <tr key={req._id} className="hover:bg-[#f7f8f5]">
                    <td className="px-5 py-4">
                      <Link
                        href={`/dashboard/requests/${req._id}`}
                        className="font-mono text-xs font-bold text-[#063b27] hover:underline"
                      >
                        {req.requestNumber}
                      </Link>
                      <p className="mt-0.5 text-[11px] text-[#5a655e]">
                        {formatDate(req.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-xs font-semibold text-[#161b18]">
                        {req.items.map((i) => i.categoryName).join(", ")}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5a655e]">
                        {req.areaName}, {req.cityOrDistrict}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-[#5a655e] tabular-nums">
                      {req.totalActualWeight > 0
                        ? `${req.totalActualWeight} kg`
                        : `${req.totalEstimatedWeight} kg (est)`}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-[#161b18] tabular-nums">
                      {req.finalFee > 0
                        ? formatBDT(req.finalFee)
                        : `${formatBDT(req.estimatedFee)} (est)`}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={req.paymentStatus} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {req.status === "AWAITING_PAYMENT" && req.paymentStatus !== "PAID" && (
                          <Button
                            size="sm"
                            loading={payingId === req._id}
                            onClick={() => handlePayWithStripe(req._id)}
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            Pay
                          </Button>
                        )}
                        <Link href={`/dashboard/requests/${req._id}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </Button>
                        </Link>
                        {CANCELLABLE.includes(req.status) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                            onClick={() => setCancelTarget(req)}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={setPage} />
      </Card>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancelConfirm}
        loading={cancelling}
        title="Cancel Collection Request"
        message={`Are you sure you want to cancel ${cancelTarget?.requestNumber}? You can only cancel requests before waste collection starts.`}
        confirmLabel="Yes, Cancel Request"
      />
    </div>
  );
}
