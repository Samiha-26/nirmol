"use client";

import React, { useEffect, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Recycle } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import type { CollectionRequest, RecyclingCenter } from "@/types";
import { formatBDT } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DashboardSkeleton } from "@/components/ui/Skeleton";

interface ItemFormState {
  recyclableWeight: string;
  nonRecyclableWeight: string;
  recyclingCenterId: string;
  processingNotes: string;
}

export default function OperatorRecyclingPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [forms, setForms] = useState<Record<string, ItemFormState>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, centerRes] = await Promise.all([
        apiRequest<{ requests: CollectionRequest[] }>("/api/operator/recycling"),
        apiRequest<{ centers: RecyclingCenter[] }>("/api/recycling-centers"),
      ]);

      const reqList = recRes.requests || [];
      const centerList = centerRes.centers || [];
      setRequests(reqList);
      setCenters(centerList);

      const initialForms: Record<string, ItemFormState> = {};
      reqList
        .filter((r) => r.status === "PAID")
        .forEach((req) => {
          req.items.forEach((item) => {
            const key = `${req._id}_${item.categoryId}`;
            const actual = item.actualWeight || 0;
            initialForms[key] = {
              recyclableWeight:
                item.recyclableWeight != null ? String(item.recyclableWeight) : String(actual),
              nonRecyclableWeight:
                item.nonRecyclableWeight != null ? String(item.nonRecyclableWeight) : "0",
              recyclingCenterId: item.recyclingCenterId || centerList[0]?._id || "",
              processingNotes: item.processingNotes || "",
            };
          });
        });
      setForms(initialForms);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load recycling queue");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateForm = (key: string, field: keyof ItemFormState, value: string) => {
    setForms((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || {
          recyclableWeight: "0",
          nonRecyclableWeight: "0",
          recyclingCenterId: centers[0]?._id || "",
          processingNotes: "",
        }),
        [field]: value,
      },
    }));
  };

  const handleSaveItem = async (requestId: string, categoryId: string, actualWeight: number) => {
    const key = `${requestId}_${categoryId}`;
    const entry = forms[key];
    if (!entry) return;

    const rec = parseFloat(entry.recyclableWeight) || 0;
    const nonRec = parseFloat(entry.nonRecyclableWeight) || 0;

    if (Math.abs(rec + nonRec - actualWeight) > 0.01) {
      toast.error(
        `Recyclable (${rec} kg) + Non-recyclable (${nonRec} kg) must equal ${actualWeight} kg`
      );
      return;
    }

    setSavingKey(key);
    try {
      await apiRequest(`/api/operator/requests/${requestId}/recycling`, {
        method: "PATCH",
        body: {
          categoryId,
          recyclableWeight: rec,
          nonRecyclableWeight: nonRec,
          recyclingCenterId: entry.recyclingCenterId || null,
          processingNotes: entry.processingNotes.trim(),
        },
      });
      toast.success("Recycling breakdown saved (PROCESSED)");
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save recycling data");
    } finally {
      setSavingKey(null);
    }
  };

  const handleCompleteRequest = async (requestId: string) => {
    setCompletingId(requestId);
    try {
      await apiRequest(`/api/operator/requests/${requestId}/complete`, {
        method: "PATCH",
      });
      toast.success("Collection request marked as COMPLETED!");
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to complete request");
    } finally {
      setCompletingId(null);
    }
  };

  if (loading) return <DashboardSkeleton cards={3} />;

  const paidQueue = requests.filter((r) => r.status === "PAID");
  const completedLogs = requests.filter((r) => r.status === "COMPLETED");

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
          Material Recovery Log
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#161b18] sm:text-3xl">
          Waste Sorting &amp; Recycling
        </h1>
        <p className="mt-1 text-sm text-[#5a655e]">
          Record recyclable and non-recyclable weights for Stripe-paid collections. Sum must equal
          actual collected weight.
        </p>
      </div>

      {/* Pending Sorting Queue (PAID requests) */}
      {paidQueue.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[#5a655e]">
          No Stripe-paid collections waiting for recycling logs right now.
        </Card>
      ) : (
        <div className="space-y-5">
          {paidQueue.map((req) => {
            const allProcessed = req.items.every((i) => i.processingStatus === "PROCESSED");

            return (
              <Card key={req._id} className="p-6 space-y-5">
                <div className="flex flex-col justify-between gap-3 border-b border-[#edf0ec] pb-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-base font-extrabold text-[#063b27]">
                        {req.requestNumber}
                      </span>
                      <StatusBadge status={allProcessed ? "PROCESSED" : "PENDING"} />
                    </div>
                    <p className="mt-1 text-xs text-[#5a655e]">
                      {req.customerName} · {req.areaName}, {req.cityOrDistrict} · Stripe Paid:{" "}
                      <strong className="font-mono text-[#161b18]">
                        {formatBDT(req.finalFee)}
                      </strong>
                    </p>
                  </div>

                  {allProcessed && (
                    <Button
                      onClick={() => handleCompleteRequest(req._id)}
                      loading={completingId === req._id}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Mark Request Completed
                    </Button>
                  )}
                </div>

                {/* Per-Category Sorting Forms */}
                <div className="space-y-4">
                  {req.items.map((item) => {
                    const key = `${req._id}_${item.categoryId}`;
                    const form = forms[key] || {
                      recyclableWeight: String(item.actualWeight || 0),
                      nonRecyclableWeight: "0",
                      recyclingCenterId: centers[0]?._id || "",
                      processingNotes: "",
                    };

                    const actual = item.actualWeight || 0;
                    const rec = parseFloat(form.recyclableWeight) || 0;
                    const nonRec = parseFloat(form.nonRecyclableWeight) || 0;
                    const sum = Math.round((rec + nonRec) * 100) / 100;
                    const isValid = Math.abs(sum - actual) <= 0.01;
                    const recoveryPct = actual > 0 ? ((rec / actual) * 100).toFixed(1) : "0.0";

                    return (
                      <div
                        key={item.categoryId}
                        className="rounded-2xl border border-[#e3e7e2] bg-[#f7f8f5] p-4 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Recycle className="h-4 w-4 text-[#063b27]" />
                            <h3 className="font-bold text-sm text-[#161b18]">
                              {item.categoryName}
                            </h3>
                            <StatusBadge status={item.processingStatus} />
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] uppercase text-[#5a655e]">
                              Facility:
                            </span>
                            <select
                              value={form.recyclingCenterId}
                              onChange={(e) =>
                                updateForm(key, "recyclingCenterId", e.target.value)
                              }
                              className="rounded-lg border border-[#d8ddd7] bg-white px-3 py-1.5 text-xs text-[#161b18] focus:border-[#063b27] focus:outline-none"
                            >
                              <option value="">None (Direct sorting)</option>
                              {centers.map((c) => (
                                <option key={c._id} value={c._id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div>
                            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a655e]">
                              Actual Collected
                            </label>
                            <input
                              type="text"
                              value={`${actual.toFixed(1)} kg`}
                              disabled
                              className="mt-1 w-full rounded-xl border border-[#e3e7e2] bg-[#edf0ec] px-3.5 py-2 font-mono text-sm font-bold text-[#161b18]"
                            />
                          </div>
                          <div>
                            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a655e]">
                              Recyclable Weight (kg)
                            </label>
                            <input
                              type="number"
                              step="0.1"
                              min="0"
                              value={form.recyclableWeight}
                              onChange={(e) =>
                                updateForm(key, "recyclableWeight", e.target.value)
                              }
                              className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 font-mono text-sm font-semibold text-[#161b18] focus:border-[#063b27] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a655e]">
                              Non-Recyclable Weight (kg)
                            </label>
                            <input
                              type="number"
                              step="0.1"
                              min="0"
                              value={form.nonRecyclableWeight}
                              onChange={(e) =>
                                updateForm(key, "nonRecyclableWeight", e.target.value)
                              }
                              className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 font-mono text-sm font-semibold text-[#161b18] focus:border-[#063b27] focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Live Validation Strip */}
                        <div
                          className={`flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-xs font-semibold ${
                            isValid
                              ? "bg-[#d5ebd9] text-[#063b27]"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {isValid ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                          ) : (
                            <AlertCircle className="h-4 w-4 shrink-0" />
                          )}
                          <span>
                            {isValid
                              ? `VALIDATED: ${rec.toFixed(1)} kg + ${nonRec.toFixed(1)} kg = ${actual.toFixed(1)} kg (${recoveryPct}% recovery)`
                              : `MISMATCH: ${rec.toFixed(1)} kg + ${nonRec.toFixed(1)} kg = ${sum.toFixed(1)} kg (must equal ${actual.toFixed(1)} kg)`}
                          </span>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                          <input
                            type="text"
                            placeholder="Processing notes (e.g. aluminum cans baled, contaminated labels removed)"
                            value={form.processingNotes}
                            onChange={(e) =>
                              updateForm(key, "processingNotes", e.target.value)
                            }
                            className="flex-1 rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-xs text-[#161b18] focus:border-[#063b27] focus:outline-none"
                          />
                          <Button
                            size="sm"
                            disabled={!isValid}
                            loading={savingKey === key}
                            onClick={() => handleSaveItem(req._id, item.categoryId, actual)}
                          >
                            {item.processingStatus === "PROCESSED"
                              ? "Update Processed Log"
                              : "Save & Mark Processed"}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Recent Processed Logs */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#edf0ec] px-5 py-4">
          <h2 className="font-bold text-[#161b18]">Recent Processed Logs</h2>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a655e]">
            Status: Processed
          </span>
        </div>

        {completedLogs.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5a655e]">
            No completed recycling logs yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[#e3e7e2] bg-[#f4f6f2] font-mono text-[11px] uppercase tracking-wider text-[#5a655e]">
                <tr>
                  <th className="px-5 py-3">Request</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Actual</th>
                  <th className="px-5 py-3">Recyclable</th>
                  <th className="px-5 py-3">Non-Recyclable</th>
                  <th className="px-5 py-3">Facility</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0ec]">
                {completedLogs.flatMap((req) =>
                  req.items.map((item, idx) => (
                    <tr key={`${req._id}_${idx}`} className="hover:bg-[#f7f8f5]">
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#063b27]">
                        {req.requestNumber}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#161b18]">
                        {item.categoryName}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-[#161b18] tabular-nums">
                        {item.actualWeight} kg
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#0e6b3f] tabular-nums">
                        {item.recyclableWeight} kg
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-[#5a655e] tabular-nums">
                        {item.nonRecyclableWeight} kg
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#5a655e]">
                        {item.recyclingCenterName || "—"}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <StatusBadge status={item.processingStatus} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
