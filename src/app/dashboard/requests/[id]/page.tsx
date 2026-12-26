"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  MapPin,
  Calendar,
  UserCheck,
  Recycle,
  XCircle,
  AlertTriangle,
  Check,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import type { CollectionRequest, RequestStatus } from "@/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/Modal";
import { DashboardSkeleton } from "@/components/ui/Skeleton";

const TIMELINE_STEPS: { num: string; label: string; statuses: RequestStatus[] }[] = [
  { num: "01", label: "REQUESTED", statuses: ["REQUESTED", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"] },
  { num: "02", label: "APPROVED", statuses: ["APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"] },
  { num: "03", label: "SCHEDULED", statuses: ["SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"] },
  { num: "04", label: "COLLECTED", statuses: ["COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"] },
  { num: "05", label: "PAY STRIPE", statuses: ["PAID", "COMPLETED"] },
  { num: "06", label: "RECYCLED", statuses: ["COMPLETED"] },
];

const CANCELLABLE = ["REQUESTED", "APPROVED", "SCHEDULED"];

export default function CustomerRequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadRequest = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await apiRequest<{ request: CollectionRequest }>(`/api/requests/${id}`);
      setRequest(res.request);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load request details");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRequest();
  }, [loadRequest]);

  const handlePayWithStripe = async () => {
    if (!request) return;
    setPaying(true);
    try {
      const res = await apiRequest<{ url: string }>(
        "/api/payments/create-checkout-session",
        {
          method: "POST",
          body: { requestId: request._id },
        }
      );
      if (res.url) window.location.href = res.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start Stripe checkout");
      setPaying(false);
    }
  };

  const handleCancel = async () => {
    if (!request) return;
    setCancelling(true);
    try {
      await apiRequest(`/api/requests/${request._id}/cancel`, {
        method: "PATCH",
        body: { reason: "Cancelled by customer" },
      });
      toast.success("Collection request cancelled");
      setCancelOpen(false);
      loadRequest();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel request");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <DashboardSkeleton cards={4} />;

  if (!request) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-[#5a655e]">Collection request not found.</p>
        <Link href="/dashboard/requests" className="mt-4 inline-block">
          <Button variant="outline" size="sm">
            Back to My Requests
          </Button>
        </Link>
      </Card>
    );
  }

  const getStepDate = (statusName: string) => {
    const entry = request.statusHistory?.find((h) => h.status === statusName);
    return entry ? formatDate(entry.updatedAt) : null;
  };

  return (
    <div className="space-y-6">
      {/* Back Link */}
      <Link
        href="/dashboard/requests"
        className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e] hover:text-[#063b27]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to My Requests
      </Link>

      {/* Main Header & Timeline Card */}
      <Card className="p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#edf0ec] pb-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-mono text-xl font-extrabold text-[#063b27]">
                {request.requestNumber}
              </h1>
              <StatusBadge status={request.status} />
              <StatusBadge status={request.paymentStatus} />
            </div>
            <p className="mt-1.5 text-sm text-[#5a655e]">
              {request.pickupAddress} · {request.areaName}, {request.cityOrDistrict}
              {request.assignedOperatorName && (
                <>
                  {" "}
                  · Operator:{" "}
                  <strong className="text-[#161b18]">{request.assignedOperatorName}</strong>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {request.status === "AWAITING_PAYMENT" && request.paymentStatus !== "PAID" && (
              <Button onClick={handlePayWithStripe} loading={paying}>
                <CreditCard className="h-4 w-4" />
                Pay {formatBDT(request.finalFee)} via Stripe
              </Button>
            )}
            {CANCELLABLE.includes(request.status) && (
              <Button variant="outline" onClick={() => setCancelOpen(true)}>
                <XCircle className="h-4 w-4 text-red-600" />
                Cancel Request
              </Button>
            )}
          </div>
        </div>

        {/* Rejected / Cancelled Notice */}
        {(request.status === "REJECTED" || request.status === "CANCELLED") && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">
                This request was {request.status.toLowerCase()}.
              </p>
              <p className="mt-0.5 text-xs">
                Reason: {request.rejectionReason || request.cancellationReason || "Not specified"}
              </p>
            </div>
          </div>
        )}

        {/* 6-Step Connected Status Timeline */}
        <div className="mt-6 rounded-2xl border border-[#edf0ec] bg-[#f7f8f5] p-5">
          <div className="relative grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6 lg:gap-0">
            {TIMELINE_STEPS.map((step, index) => {
              const done = step.statuses.includes(request.status);
              const isPayActive =
                step.num === "05" &&
                request.status === "AWAITING_PAYMENT" &&
                request.paymentStatus !== "PAID";
              const nextStepDone =
                index < TIMELINE_STEPS.length - 1 &&
                TIMELINE_STEPS[index + 1].statuses.includes(request.status);

              let subtext = "Pending";
              if (step.num === "01")
                subtext = getStepDate("REQUESTED") || formatDate(request.createdAt);
              if (step.num === "02" && done) subtext = getStepDate("APPROVED") || "Approved";
              if (step.num === "03" && done)
                subtext = request.scheduledDate
                  ? formatDate(request.scheduledDate)
                  : getStepDate("SCHEDULED") || "Scheduled";
              if (step.num === "04" && done) subtext = `${request.totalActualWeight} kg`;
              if (step.num === "05") {
                if (done) subtext = `${formatBDT(request.finalFee)} paid`;
                else if (isPayActive) subtext = `${formatBDT(request.finalFee)} due`;
              }
              if (step.num === "06" && done) subtext = getStepDate("COMPLETED") || "Completed";

              return (
                <div
                  key={step.num}
                  className="relative flex items-start gap-3.5 lg:flex-col lg:items-center lg:text-center"
                >
                  {/* Horizontal connector line on desktop */}
                  {index < TIMELINE_STEPS.length - 1 && (
                    <div
                      aria-hidden="true"
                      className={`hidden lg:block absolute top-4 left-[calc(50%+18px)] right-[calc(-50%+18px)] h-[2px] ${
                        nextStepDone ? "bg-[#063b27]" : "bg-[#d8ddd7]"
                      }`}
                    />
                  )}

                  {/* Step Circle */}
                  <div
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition ${
                      done
                        ? "border-[#063b27] bg-[#063b27] text-white"
                        : isPayActive
                          ? "border-[#9c6400] bg-amber-50 text-[#9c6400] ring-4 ring-amber-100"
                          : "border-[#cfd6ce] bg-white text-[#7c8780]"
                    }`}
                  >
                    {done ? (
                      <Check className="h-4 w-4" />
                    ) : isPayActive ? (
                      <Clock className="h-4 w-4" />
                    ) : (
                      step.num
                    )}
                  </div>

                  {/* Step Labels */}
                  <div className="lg:mt-3">
                    <p
                      className={`font-mono text-[11px] font-bold tracking-wide ${
                        done
                          ? "text-[#063b27]"
                          : isPayActive
                            ? "text-[#9c6400]"
                            : "text-[#7c8780]"
                      }`}
                    >
                      {step.label}
                    </p>
                    <p
                      className={`mt-0.5 text-xs ${
                        done || isPayActive
                          ? "font-medium text-[#161b18]"
                          : "text-[#8c9790]"
                      }`}
                    >
                      {subtext}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Summary Metrics Row */}
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#edf0ec] pt-5 sm:grid-cols-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#5a655e]">
              Estimated Weight
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-[#161b18] tabular-nums">
              {request.totalEstimatedWeight} kg
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#5a655e]">
              Actual Collected
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-[#161b18] tabular-nums">
              {request.totalActualWeight > 0 ? `${request.totalActualWeight} kg` : "Awaiting scale"}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#5a655e]">
              Estimated / Final Fee
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-[#063b27] tabular-nums">
              {request.finalFee > 0
                ? formatBDT(request.finalFee)
                : `${formatBDT(request.estimatedFee)} (est)`}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#5a655e]">
              Payment Status
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-[#9c6400]">
              {request.paymentStatus}
            </p>
          </div>
        </div>
      </Card>

      {/* Details Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Pickup & Operator Info */}
        <Card className="lg:col-span-5 p-6 space-y-5">
          <h2 className="font-bold text-[#161b18]">Pickup &amp; Operator Details</h2>

          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 text-[#063b27]" />
              <div>
                <p className="font-semibold text-[#161b18]">
                  {request.areaName}, {request.cityOrDistrict}
                </p>
                <p className="text-xs text-[#5a655e]">{request.pickupAddress}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 text-[#063b27]" />
              <div>
                <p className="font-semibold text-[#161b18]">
                  {request.scheduledDate
                    ? `Confirmed: ${formatDate(request.scheduledDate)} (${request.scheduledTimeSlot})`
                    : `Preferred: ${formatDate(request.preferredDate)} (${request.preferredTimeSlot})`}
                </p>
                {request.instructions && (
                  <p className="mt-0.5 text-xs text-[#5a655e]">Note: {request.instructions}</p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2.5 border-t border-[#edf0ec] pt-3">
              <UserCheck className="mt-0.5 h-4 w-4 text-[#063b27]" />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#5a655e]">
                  Assigned Operator
                </p>
                {request.assignedOperatorName ? (
                  <>
                    <p className="font-semibold text-[#161b18]">
                      {request.assignedOperatorName}
                    </p>
                    <p className="text-xs text-[#5a655e]">
                      {request.assignedOperatorEmail}
                      {request.assignedOperatorPhone ? ` · ${request.assignedOperatorPhone}` : ""}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-[#5a655e]">Pending admin assignment</p>
                )}
              </div>
            </div>
          </div>

          {request.collectionNotes && (
            <div className="rounded-xl bg-[#f7f8f5] p-3.5 text-xs text-[#5a655e]">
              <p className="font-mono text-[10px] font-semibold uppercase text-[#161b18]">
                Operator Collection Notes
              </p>
              <p className="mt-1">{request.collectionNotes}</p>
            </div>
          )}

          {request.collectionProofImage && (
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Collection Proof Photo
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={request.collectionProofImage}
                alt="Collection proof"
                className="mt-2 h-40 w-full rounded-xl border border-[#e3e7e2] object-cover"
              />
            </div>
          )}
        </Card>

        {/* Waste Categories & Recycling Summary */}
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[#161b18]">
              Waste Categories &amp; Recycling Summary
            </h2>
            <Recycle className="h-4 w-4 text-[#063b27]" />
          </div>

          <div className="space-y-4">
            {request.items.map((item, idx) => {
              const hasRecycling = item.processingStatus === "PROCESSED";
              const recoveryPct =
                hasRecycling && item.actualWeight && item.actualWeight > 0
                  ? Math.round(((item.recyclableWeight || 0) / item.actualWeight) * 100)
                  : null;

              return (
                <div
                  key={item._id || idx}
                  className="rounded-2xl border border-[#e3e7e2] bg-[#f7f8f5] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-sm text-[#161b18]">{item.categoryName}</p>
                      <p className="font-mono text-xs text-[#5a655e]">
                        Locked rate: ৳{item.unitPrice}/kg · Est: {item.estimatedWeight} kg
                        {item.actualWeight != null && ` · Actual: ${item.actualWeight} kg`}
                      </p>
                    </div>
                    <StatusBadge status={item.processingStatus} />
                  </div>

                  {item.description && (
                    <p className="text-xs text-[#5a655e]">Customer note: {item.description}</p>
                  )}

                  {item.wasteImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.wasteImage}
                      alt={item.categoryName}
                      className="h-28 w-40 rounded-lg border border-[#e3e7e2] object-cover"
                    />
                  )}

                  {hasRecycling && (
                    <div className="rounded-xl border border-[#c7dfd2] bg-white p-3.5 text-xs space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#063b27]">
                          Recycled: {item.recyclableWeight} kg
                        </span>
                        <span className="text-[#5a655e]">
                          Non-recyclable: {item.nonRecyclableWeight} kg
                        </span>
                        {recoveryPct !== null && (
                          <span className="rounded-full bg-[#e6f2ec] px-2 py-0.5 font-mono font-semibold text-[#063b27]">
                            {recoveryPct}% recovery
                          </span>
                        )}
                      </div>
                      {item.recyclingCenterName && (
                        <p className="text-[#5a655e]">
                          Facility: <strong className="text-[#161b18]">{item.recyclingCenterName}</strong>
                        </p>
                      )}
                      {item.processingNotes && (
                        <p className="text-[#5a655e]">Notes: {item.processingNotes}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel Collection Request"
        message={`Are you sure you want to cancel ${request.requestNumber}?`}
        confirmLabel="Yes, Cancel Request"
      />
    </div>
  );
}
