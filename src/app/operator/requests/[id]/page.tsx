"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  Scale,
  MapPin,
  User,
  CheckCircle2,
  Recycle,
} from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import type { CollectionRequest } from "@/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { DashboardSkeleton } from "@/components/ui/Skeleton";

const TIME_SLOTS = [
  "08:00 - 11:00 (Morning)",
  "11:00 - 14:00 (Midday)",
  "14:00 - 17:00 (Afternoon)",
];

export default function OperatorManageRequestPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);

  // Step 2: Schedule state
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTimeSlot, setScheduledTimeSlot] = useState(TIME_SLOTS[0]);
  const [savingSchedule, setSavingSchedule] = useState(false);

  // Step 3: On-Site Weighing state
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [collectedAt, setCollectedAt] = useState(() => new Date().toISOString().split("T")[0]);
  const [collectionProofImage, setCollectionProofImage] = useState("");
  const [collectionNotes, setCollectionNotes] = useState("");
  const [savingCollection, setSavingCollection] = useState(false);

  const loadRequest = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await apiRequest<{ request: CollectionRequest }>(
        `/api/operator/requests/${id}`
      );
      const req = res.request;
      setRequest(req);

      const defaultDate = req.scheduledDate || req.preferredDate;
      if (defaultDate) {
        setScheduledDate(new Date(defaultDate).toISOString().split("T")[0]);
      }
      setScheduledTimeSlot(req.scheduledTimeSlot || req.preferredTimeSlot || TIME_SLOTS[0]);

      const initialWeights: Record<string, string> = {};
      req.items.forEach((item) => {
        initialWeights[item.categoryId] = String(
          item.actualWeight ?? item.estimatedWeight ?? ""
        );
      });
      setWeights(initialWeights);
      setCollectionProofImage(req.collectionProofImage || "");
      setCollectionNotes(req.collectionNotes || "");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load assigned request");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRequest();
  }, [loadRequest]);

  const previewFinalFee = useMemo(() => {
    if (!request) return 0;
    return request.items.reduce((sum, item) => {
      const w = parseFloat(weights[item.categoryId] || "0") || 0;
      return sum + w * item.unitPrice;
    }, 0);
  }, [request, weights]);

  const handleConfirmSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request) return;
    setSavingSchedule(true);
    try {
      const res = await apiRequest<{ request: CollectionRequest }>(
        `/api/operator/requests/${request._id}/schedule`,
        {
          method: "PATCH",
          body: { scheduledDate, scheduledTimeSlot },
        }
      );
      setRequest(res.request);
      toast.success("Pickup schedule confirmed (SCHEDULED)");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to confirm schedule");
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleRecordCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request) return;

    const itemsPayload = request.items.map((item) => ({
      categoryId: item.categoryId,
      actualWeight: parseFloat(weights[item.categoryId] || "0"),
    }));

    for (const entry of itemsPayload) {
      if (!entry.actualWeight || entry.actualWeight <= 0) {
        toast.error("Please enter a valid positive actual weight for every category");
        return;
      }
    }

    setSavingCollection(true);
    try {
      const res = await apiRequest<{ request: CollectionRequest }>(
        `/api/operator/requests/${request._id}/collect`,
        {
          method: "PATCH",
          body: {
            items: itemsPayload,
            collectedAt,
            collectionProofImage,
            collectionNotes: collectionNotes.trim(),
          },
        }
      );
      setRequest(res.request);
      toast.success("Actual weight recorded and Stripe invoice sent to customer!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to record collection");
    } finally {
      setSavingCollection(false);
    }
  };

  if (loading) return <DashboardSkeleton cards={4} />;

  if (!request) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-[#5a655e]">Assigned request not found.</p>
        <Link href="/operator/requests" className="mt-4 inline-block">
          <Button variant="outline" size="sm">
            Back to Assigned Pickups
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/operator/requests"
        className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e] hover:text-[#063b27]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Assigned Pickups
      </Link>

      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-mono text-2xl font-extrabold text-[#063b27]">
              {request.requestNumber}
            </h1>
            <StatusBadge status={request.status} />
            <StatusBadge status={request.paymentStatus} />
          </div>
          <p className="mt-1 text-sm text-[#5a655e]">
            {request.customerName} · {request.areaName}, {request.cityOrDistrict}
          </p>
        </div>

        {request.status === "PAID" && (
          <Link href="/operator/recycling">
            <Button>
              <Recycle className="h-4 w-4" />
              Proceed to Sorting &amp; Recycling
            </Button>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Request Information */}
        <Card className="lg:col-span-6 p-6 space-y-5">
          <h2 className="font-bold text-[#161b18]">Step 1 · Request Information</h2>

          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <User className="mt-0.5 h-4 w-4 text-[#063b27]" />
              <div>
                <p className="font-semibold text-[#161b18]">{request.customerName}</p>
                <p className="text-xs text-[#5a655e]">
                  {request.customerEmail}
                  {request.customerPhone ? ` · ${request.customerPhone}` : ""}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 text-[#063b27]" />
              <div>
                <p className="font-semibold text-[#161b18]">
                  {request.areaName}, {request.cityOrDistrict}
                </p>
                <p className="text-xs text-[#5a655e]">{request.pickupAddress}</p>
              </div>
            </div>

            <div className="rounded-xl bg-[#f7f8f5] p-3.5 text-xs text-[#5a655e]">
              <p>
                <strong className="text-[#161b18]">Preferred slot:</strong>{" "}
                {formatDate(request.preferredDate)} · {request.preferredTimeSlot}
              </p>
              {request.scheduledDate && (
                <p className="mt-1 text-[#063b27]">
                  <strong>Confirmed slot:</strong> {formatDate(request.scheduledDate)} ·{" "}
                  {request.scheduledTimeSlot}
                </p>
              )}
              {request.instructions && (
                <p className="mt-1.5">
                  <strong className="text-[#161b18]">Customer notes:</strong>{" "}
                  {request.instructions}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-[#edf0ec] pt-4 space-y-2.5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              Selected Waste Categories
            </p>
            {request.items.map((item) => (
              <div
                key={item.categoryId}
                className="flex items-center justify-between rounded-xl border border-[#e3e7e2] bg-[#f7f8f5] px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[#161b18]">{item.categoryName}</p>
                  <p className="font-mono text-[#5a655e]">
                    Est: {item.estimatedWeight} kg · Locked rate: ৳{item.unitPrice}/kg
                  </p>
                  {item.description && (
                    <p className="mt-0.5 text-[#5a655e]">{item.description}</p>
                  )}
                </div>
                {item.actualWeight != null && (
                  <span className="font-mono font-bold text-[#063b27]">
                    Actual: {item.actualWeight} kg
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Right: Step 2 (Schedule) & Step 3 (On-Site Weighing) */}
        <div className="space-y-6 lg:col-span-6">
          {/* Step 2: Confirm Pickup Schedule */}
          {["APPROVED", "SCHEDULED"].includes(request.status) && (
            <Card className="p-6">
              <div className="flex items-center gap-2">
                <CalendarCheck className="h-5 w-5 text-[#063b27]" />
                <h2 className="font-bold text-[#161b18]">Step 2 · Confirm Pickup Schedule</h2>
              </div>
              <p className="mt-1 text-xs text-[#5a655e]">
                Confirm the pickup date and time window to notify the customer.
              </p>

              <form onSubmit={handleConfirmSchedule} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                      Confirmed Date
                    </label>
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      required
                      className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 font-mono text-sm text-[#161b18] focus:border-[#063b27] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                      Time Slot
                    </label>
                    <select
                      value={scheduledTimeSlot}
                      onChange={(e) => setScheduledTimeSlot(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm text-[#161b18] focus:border-[#063b27] focus:outline-none"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <Button type="submit" variant="secondary" loading={savingSchedule}>
                  {request.status === "SCHEDULED" ? "Update Schedule" : "Confirm Pickup Schedule"}
                </Button>
              </form>
            </Card>
          )}

          {/* Step 3: On-Site Scale Weight & Final Fee */}
          {request.status === "SCHEDULED" && (
            <Card className="p-6">
              <div className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-[#063b27]" />
                <h2 className="font-bold text-[#161b18]">
                  Step 3 · On-Site Scale Weight
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#5a655e]">
                Enter actual collected weight per category. Final fee is calculated automatically on
                the backend from locked per-kg rates.
              </p>

              <form onSubmit={handleRecordCollection} className="mt-5 space-y-4">
                <div className="space-y-3">
                  {request.items.map((item) => (
                    <div
                      key={item.categoryId}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#e3e7e2] bg-[#f7f8f5] p-3.5"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#161b18]">{item.categoryName}</p>
                        <p className="font-mono text-xs text-[#5a655e]">
                          Locked rate: ৳{item.unitPrice}/kg (Est: {item.estimatedWeight} kg)
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          required
                          value={weights[item.categoryId] || ""}
                          onChange={(e) =>
                            setWeights((prev) => ({
                              ...prev,
                              [item.categoryId]: e.target.value,
                            }))
                          }
                          className="w-24 rounded-lg border border-[#d8ddd7] bg-white px-3 py-1.5 font-mono text-sm font-semibold text-[#161b18] focus:border-[#063b27] focus:outline-none"
                        />
                        <span className="font-mono text-xs text-[#5a655e]">kg</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                    Collection Date
                  </label>
                  <input
                    type="date"
                    value={collectedAt}
                    onChange={(e) => setCollectedAt(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 font-mono text-sm text-[#161b18] focus:border-[#063b27] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                    Collection Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Weighed on digital truck scale..."
                    value={collectionNotes}
                    onChange={(e) => setCollectionNotes(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm text-[#161b18] focus:border-[#063b27] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                    Collection Proof Photo (Optional)
                  </label>
                  <ImageUpload
                    folder="proofs"
                    compact
                    label="Upload collection proof photo"
                    value={collectionProofImage}
                    onChange={setCollectionProofImage}
                  />
                </div>

                {/* Read-only Final Fee Preview */}
                <div className="flex items-center justify-between rounded-xl bg-[#f1f4ef] px-4 py-3.5">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
                    Final Stripe Fee (Auto)
                  </span>
                  <span className="font-mono text-2xl font-extrabold text-[#063b27] tabular-nums">
                    {formatBDT(previewFinalFee)}
                  </span>
                </div>

                <Button type="submit" size="lg" className="w-full" loading={savingCollection}>
                  Confirm Weight &amp; Send Invoice
                </Button>
              </form>
            </Card>
          )}

          {/* Post-Collection Summary */}
          {["COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"].includes(request.status) && (
            <Card className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#0e6b3f]">
                <CheckCircle2 className="h-5 w-5" />
                <h2 className="font-bold text-[#161b18]">Collection Recorded</h2>
              </div>
              <p className="text-sm text-[#5a655e]">
                Actual collected weight:{" "}
                <strong className="font-mono text-[#161b18]">
                  {request.totalActualWeight} kg
                </strong>
                . Final fee:{" "}
                <strong className="font-mono text-[#063b27]">
                  {formatBDT(request.finalFee)}
                </strong>
                .
              </p>
              {request.status === "AWAITING_PAYMENT" && (
                <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                  Waiting for customer to complete Stripe payment before recycling can be logged.
                </p>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
