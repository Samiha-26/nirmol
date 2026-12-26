"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Search,
  Filter,
  Eye,
  XCircle,
  UserCheck,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
} from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import type { CollectionRequest, OperatorUser, PaginationInfo } from "@/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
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

const PAYMENT_OPTIONS = ["ALL", "UNPAID", "PENDING", "PAID", "FAILED"];

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [operators, setOperators] = useState<OperatorUser[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [paymentStatus, setPaymentStatus] = useState("ALL");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);

  const [selectedOpMap, setSelectedOpMap] = useState<Record<string, string>>({});
  const [actionId, setActionId] = useState<string | null>(null);

  const [detailRequest, setDetailRequest] = useState<CollectionRequest | null>(null);
  const [rejectTarget, setRejectTarget] = useState<CollectionRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejecting, setRejecting] = useState(false);

  const fetchOperators = useCallback(async () => {
    try {
      const res = await apiRequest<{ operators: OperatorUser[] }>(
        "/api/admin/operators?status=active&limit=50"
      );
      setOperators(res.operators || []);
    } catch {
      // Ignore
    }
  }, []);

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
      if (paymentStatus !== "ALL") params.set("paymentStatus", paymentStatus);

      const res = await apiRequest<{
        requests: CollectionRequest[];
        pagination: PaginationInfo;
      }>(`/api/admin/requests?${params.toString()}`);

      setRequests(res.requests || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load collection requests");
    } finally {
      setLoading(false);
    }
  }, [page, search, status, paymentStatus, sort]);

  useEffect(() => {
    fetchOperators();
  }, [fetchOperators]);

  useEffect(() => {
    const timer = setTimeout(fetchRequests, 200);
    return () => clearTimeout(timer);
  }, [fetchRequests]);

  const handleApproveAndAssign = async (req: CollectionRequest) => {
    const operatorId = selectedOpMap[req._id];
    if (!operatorId) {
      toast.error("Please select an active operator first");
      return;
    }

    setActionId(req._id);
    try {
      await apiRequest(`/api/admin/requests/${req._id}/approve`, {
        method: "PATCH",
        body: { operatorId },
      });
      toast.success(`Approved ${req.requestNumber} and assigned operator`);
      fetchRequests();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Approval failed");
    } finally {
      setActionId(null);
    }
  };

  const handleReassign = async (req: CollectionRequest) => {
    const operatorId = selectedOpMap[req._id];
    if (!operatorId || operatorId === req.assignedOperatorId) {
      toast.error("Select a different active operator to reassign");
      return;
    }

    setActionId(req._id);
    try {
      await apiRequest(`/api/admin/requests/${req._id}/reassign`, {
        method: "PATCH",
        body: { operatorId },
      });
      toast.success(`Reassigned operator for ${req.requestNumber}`);
      fetchRequests();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reassignment failed");
    } finally {
      setActionId(null);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    if (rejectReason.trim().length < 3) {
      toast.error("Please enter a clear rejection reason");
      return;
    }

    setRejecting(true);
    try {
      await apiRequest(`/api/admin/requests/${rejectTarget._id}/reject`, {
        method: "PATCH",
        body: { reason: rejectReason.trim() },
      });
      toast.success(`Rejected ${rejectTarget.requestNumber}`);
      setRejectTarget(null);
      setRejectReason("");
      fetchRequests();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Rejection failed");
    } finally {
      setRejecting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
          Admin Dispatch Queue
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#161b18] sm:text-3xl">
          Collection Requests
        </h1>
        <p className="mt-1 text-sm text-[#5a655e]">
          Review customer requests, assign or reassign active operators, and monitor payment status.
        </p>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5a655e]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by request number, customer name, or district..."
              className="w-full rounded-full border border-[#d8ddd7] bg-[#f7f8f5] py-2 pl-10 pr-4 text-sm text-[#161b18] placeholder:text-[#8c9790] focus:border-[#063b27] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex items-center">
              <Filter className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#5a655e]" />
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="appearance-none rounded-full border border-[#d8ddd7] bg-white py-2 pl-8 pr-7 text-xs font-medium text-[#161b18] focus:border-[#063b27] focus:outline-none cursor-pointer"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === "ALL" ? "All Request Statuses" : opt.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={paymentStatus}
              onChange={(e) => {
                setPaymentStatus(e.target.value);
                setPage(1);
              }}
              className="rounded-full border border-[#d8ddd7] bg-white px-3.5 py-2 text-xs font-medium text-[#161b18] focus:border-[#063b27] focus:outline-none cursor-pointer"
            >
              {PAYMENT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === "ALL" ? "All Payments" : `Payment: ${opt}`}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-full border border-[#d8ddd7] bg-[#f4f6f2] p-0.5">
              <button
                type="button"
                onClick={() => {
                  setSort("newest");
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  sort === "newest"
                    ? "bg-[#063b27] text-white"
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
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  sort === "oldest"
                    ? "bg-[#063b27] text-white"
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

      {/* Queue Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} />
        ) : requests.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5a655e]">
            No collection requests match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="border-b border-[#e3e7e2] bg-[#f4f6f2] font-mono text-[11px] uppercase tracking-wider text-[#5a655e]">
                <tr>
                  <th className="px-5 py-3.5">Request</th>
                  <th className="px-5 py-3.5">Customer &amp; Area</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5">Assign Operator</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0ec]">
                {requests.map((req) => {
                  const canApprove = req.status === "REQUESTED";
                  const canReassign = ["APPROVED", "SCHEDULED"].includes(req.status);
                  const canReject = ["REQUESTED", "APPROVED", "SCHEDULED"].includes(req.status);

                  return (
                    <tr key={req._id} className="hover:bg-[#f7f8f5]">
                      <td className="px-5 py-4">
                        <p className="font-mono text-xs font-bold text-[#063b27]">
                          {req.requestNumber}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#5a655e]">
                          {formatDate(req.createdAt)}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-xs font-semibold text-[#161b18]">{req.customerName}</p>
                        <p className="mt-0.5 text-[11px] text-[#5a655e]">
                          {req.areaName}, {req.cityOrDistrict}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={req.paymentStatus} />
                      </td>
                      <td className="px-5 py-4">
                        {canApprove || canReassign ? (
                          <select
                            value={selectedOpMap[req._id] ?? req.assignedOperatorId ?? ""}
                            onChange={(e) =>
                              setSelectedOpMap((prev) => ({
                                ...prev,
                                [req._id]: e.target.value,
                              }))
                            }
                            className="w-48 rounded-lg border border-[#d8ddd7] bg-white px-2.5 py-1.5 text-xs text-[#161b18] focus:border-[#063b27] focus:outline-none"
                          >
                            <option value="">Select operator...</option>
                            {operators.map((op) => (
                              <option key={op.id} value={op.id}>
                                {op.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs text-[#161b18]">
                            {req.assignedOperatorName || "—"}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {canApprove && (
                            <Button
                              size="sm"
                              loading={actionId === req._id}
                              onClick={() => handleApproveAndAssign(req)}
                            >
                              <UserCheck className="h-3.5 w-3.5" />
                              Approve &amp; Assign
                            </Button>
                          )}
                          {canReassign && (
                            <Button
                              size="sm"
                              variant="secondary"
                              loading={actionId === req._id}
                              onClick={() => handleReassign(req)}
                            >
                              Reassign
                            </Button>
                          )}
                          {canReject && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() => {
                                setRejectTarget(req);
                                setRejectReason("");
                              }}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDetailRequest(req)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={setPage} />
      </Card>

      {/* Reject Request Modal */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject ${rejectTarget?.requestNumber || "Request"}`}
        description="Provide a clear reason. The customer will be notified immediately."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <textarea
            rows={3}
            required
            placeholder="e.g. Outside active service hours or unsupported hazardous material..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 text-sm text-[#161b18] focus:border-[#063b27] focus:outline-none"
          />
          <div className="flex justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRejectTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="danger" size="sm" loading={rejecting}>
              Confirm Reject
            </Button>
          </div>
        </form>
      </Modal>

      {/* Request Details Modal */}
      <Modal
        open={Boolean(detailRequest)}
        onClose={() => setDetailRequest(null)}
        title={detailRequest?.requestNumber || "Request Details"}
        description={
          detailRequest
            ? `${detailRequest.customerName} (${detailRequest.customerEmail})`
            : undefined
        }
        maxWidth="max-w-2xl"
      >
        {detailRequest && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={detailRequest.status} />
              <StatusBadge status={detailRequest.paymentStatus} />
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl bg-[#f7f8f5] p-4 text-xs sm:grid-cols-2">
              <div>
                <p className="font-mono uppercase text-[#5a655e]">Pickup Address</p>
                <p className="mt-0.5 font-semibold text-[#161b18]">
                  {detailRequest.pickupAddress} ({detailRequest.areaName},{" "}
                  {detailRequest.cityOrDistrict})
                </p>
              </div>
              <div>
                <p className="font-mono uppercase text-[#5a655e]">Operator</p>
                <p className="mt-0.5 font-semibold text-[#161b18]">
                  {detailRequest.assignedOperatorName || "Not assigned yet"}
                </p>
              </div>
              <div>
                <p className="font-mono uppercase text-[#5a655e]">Weight (Est / Actual)</p>
                <p className="mt-0.5 font-mono font-semibold text-[#161b18]">
                  {detailRequest.totalEstimatedWeight} kg /{" "}
                  {detailRequest.totalActualWeight > 0
                    ? `${detailRequest.totalActualWeight} kg`
                    : "Pending"}
                </p>
              </div>
              <div>
                <p className="font-mono uppercase text-[#5a655e]">Fee (Est / Final)</p>
                <p className="mt-0.5 font-mono font-semibold text-[#063b27]">
                  {formatBDT(detailRequest.estimatedFee)} /{" "}
                  {detailRequest.finalFee > 0 ? formatBDT(detailRequest.finalFee) : "Pending"}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Categories &amp; Recycling Status
              </p>
              {detailRequest.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e3e7e2] p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#161b18]">{item.categoryName}</p>
                    <p className="font-mono text-[#5a655e]">
                      Rate: ৳{item.unitPrice}/kg · Est: {item.estimatedWeight} kg
                      {item.actualWeight != null && ` · Actual: ${item.actualWeight} kg`}
                    </p>
                    {item.processingStatus === "PROCESSED" && (
                      <p className="mt-0.5 text-[#0e6b3f]">
                        Recycled: {item.recyclableWeight} kg · Non-recyclable:{" "}
                        {item.nonRecyclableWeight} kg
                        {item.recyclingCenterName ? ` · ${item.recyclingCenterName}` : ""}
                      </p>
                    )}
                  </div>
                  <StatusBadge status={item.processingStatus} />
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
