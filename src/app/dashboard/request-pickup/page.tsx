"use client";

import React, { useEffect, useState, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Info, MapPin, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import type { WasteCategory, ServiceArea, CollectionRequest } from "@/types";
import { formatBDT } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { DashboardSkeleton } from "@/components/ui/Skeleton";

const TIME_SLOTS = [
  "08:00 - 11:00 (Morning)",
  "11:00 - 14:00 (Midday)",
  "14:00 - 17:00 (Afternoon)",
];

interface SelectedCategoryInput {
  estimatedWeight: string;
  description: string;
  wasteImage: string;
}

function RequestPickupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selected, setSelected] = useState<Record<string, SelectedCategoryInput>>({});
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [serviceAreaId, setServiceAreaId] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split("T")[0];
  });
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(TIME_SLOTS[0]);
  const [instructions, setInstructions] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<{ categories: WasteCategory[] }>("/api/categories", { auth: false }),
      apiRequest<{ areas: ServiceArea[] }>("/api/areas", { auth: false }),
    ])
      .then(([catRes, areaRes]) => {
        if (!active) return;
        const cats = catRes.categories || [];
        const activeAreas = areaRes.areas || [];
        setCategories(cats);
        setAreas(activeAreas);

        if (activeAreas.length > 0) {
          setSelectedDistrict(activeAreas[0].cityOrDistrict);
          setServiceAreaId(activeAreas[0]._id);
        }

        const preselected = searchParams.get("category");
        if (preselected && cats.some((c) => c._id === preselected)) {
          setSelected({
            [preselected]: { estimatedWeight: "5", description: "", wasteImage: "" },
          });
        }
      })
      .catch(() => {
        toast.error("Failed to load active categories or service areas");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchParams]);

  const districts = useMemo(
    () => Array.from(new Set(areas.map((a) => a.cityOrDistrict))).sort(),
    [areas]
  );

  const filteredAreas = useMemo(
    () =>
      selectedDistrict
        ? areas.filter((a) => a.cityOrDistrict === selectedDistrict)
        : areas,
    [areas, selectedDistrict]
  );

  const toggleCategory = (catId: string) => {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[catId]) {
        delete next[catId];
      } else {
        next[catId] = { estimatedWeight: "5", description: "", wasteImage: "" };
      }
      return next;
    });
  };

  const updateCategoryField = (
    catId: string,
    field: keyof SelectedCategoryInput,
    value: string
  ) => {
    setSelected((prev) => ({
      ...prev,
      [catId]: {
        ...(prev[catId] || { estimatedWeight: "5", description: "", wasteImage: "" }),
        [field]: value,
      },
    }));
  };

  const summaryItems = useMemo(() => {
    return Object.entries(selected)
      .map(([catId, info]) => {
        const cat = categories.find((c) => c._id === catId);
        if (!cat) return null;
        const weight = parseFloat(info.estimatedWeight) || 0;
        return {
          cat,
          weight,
          subtotal: weight * cat.pricePerKg,
          description: info.description,
          wasteImage: info.wasteImage,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [selected, categories]);

  const totalEstimatedFee = summaryItems.reduce((sum, item) => sum + item.subtotal, 0);
  const selectedAreaObj = areas.find((a) => a._id === serviceAreaId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (summaryItems.length === 0) {
      toast.error("Please select at least one waste category");
      return;
    }

    for (const item of summaryItems) {
      if (item.weight <= 0) {
        toast.error(`Enter a valid weight (> 0 kg) for ${item.cat.name}`);
        return;
      }
    }

    if (!serviceAreaId) {
      toast.error("Please select an active service area");
      return;
    }

    if (pickupAddress.trim().length < 5) {
      toast.error("Please enter a complete street pickup address");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ request: CollectionRequest }>("/api/requests", {
        method: "POST",
        body: {
          items: summaryItems.map((item) => ({
            categoryId: item.cat._id,
            estimatedWeight: item.weight,
            description: item.description.trim(),
            wasteImage: item.wasteImage,
          })),
          serviceAreaId,
          pickupAddress: pickupAddress.trim(),
          preferredDate,
          preferredTimeSlot,
          instructions: instructions.trim(),
        },
      });

      toast.success(`Pickup request ${res.request.requestNumber} submitted!`);
      router.push(`/dashboard/requests/${res.request._id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit pickup request");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton cards={4} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
          New Collection Request
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#161b18] sm:text-3xl">
          Schedule a Waste Pickup
        </h1>
        <p className="mt-1 text-sm text-[#5a655e]">
          Estimated weight sets the initial quote. Final billing is verified on-site and paid via Stripe.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Step 1, 2 & 3 */}
        <div className="space-y-6 lg:col-span-8">
          {/* Section 1: Categories & Estimated Weight */}
          <Card className="p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-[#161b18]">
                1. Waste Categories &amp; Estimated Weight
              </h2>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Multi-Select
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {categories.map((cat) => {
                const isChecked = Boolean(selected[cat._id]);
                const entry = selected[cat._id];

                return (
                  <div
                    key={cat._id}
                    className={`rounded-2xl border p-4 transition ${
                      isChecked
                        ? "border-[#063b27] bg-[#e6f2ec]/35"
                        : "border-[#e3e7e2] bg-white hover:border-[#c2cbc3]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleCategory(cat._id)}
                      className="flex w-full items-start justify-between gap-2 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded border ${
                            isChecked
                              ? "border-[#063b27] bg-[#063b27] text-white"
                              : "border-[#b8c2ba] bg-white"
                          }`}
                        >
                          {isChecked && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <span className="font-bold text-sm text-[#161b18]">{cat.name}</span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#063b27]">
                        ৳{cat.pricePerKg}/kg
                      </span>
                    </button>

                    {isChecked && (
                      <div className="mt-4 space-y-3 border-t border-[#d8e5dd] pt-3">
                        <div className="flex items-center gap-2">
                          <label className="font-mono text-xs text-[#5a655e]">Est. kg:</label>
                          <input
                            type="number"
                            step="0.5"
                            min="0.5"
                            value={entry?.estimatedWeight || ""}
                            onChange={(e) =>
                              updateCategoryField(cat._id, "estimatedWeight", e.target.value)
                            }
                            className="w-24 rounded-lg border border-[#d8ddd7] bg-white px-2.5 py-1.5 font-mono text-sm text-[#161b18] focus:border-[#063b27] focus:outline-none"
                            required
                          />
                        </div>

                        <input
                          type="text"
                          placeholder="Optional note (e.g. 2 bags of PET bottles)"
                          value={entry?.description || ""}
                          onChange={(e) =>
                            updateCategoryField(cat._id, "description", e.target.value)
                          }
                          className="w-full rounded-lg border border-[#d8ddd7] bg-white px-3 py-1.5 text-xs text-[#161b18] placeholder:text-[#8c9790] focus:border-[#063b27] focus:outline-none"
                        />

                        <ImageUpload
                          folder="waste"
                          compact
                          label="Optional waste photo"
                          value={entry?.wasteImage || ""}
                          onChange={(url) => updateCategoryField(cat._id, "wasteImage", url)}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Section 2: Pickup Address & Schedule */}
          <Card className="p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-[#161b18]">2. Pickup Address &amp; Schedule</h2>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Active Service Areas
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                  District
                </label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => {
                    const nextDist = e.target.value;
                    setSelectedDistrict(nextDist);
                    const firstInDistrict = areas.find((a) => a.cityOrDistrict === nextDist);
                    setServiceAreaId(firstInDistrict?._id || "");
                  }}
                  className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 text-sm text-[#161b18] focus:border-[#063b27] focus:outline-none"
                >
                  {districts.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                  Service Area (Admin Managed)
                </label>
                <select
                  value={serviceAreaId}
                  onChange={(e) => setServiceAreaId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 text-sm text-[#161b18] focus:border-[#063b27] focus:outline-none"
                  required
                >
                  {filteredAreas.map((area) => (
                    <option key={area._id} value={area._id}>
                      {area.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                  Street Address
                </label>
                <input
                  type="text"
                  placeholder="House 42, Road 9/A, Dhanmondi, Dhaka 1209"
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 text-sm text-[#161b18] placeholder:text-[#8c9790] focus:border-[#063b27] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                  Preferred Date
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 font-mono text-sm text-[#161b18] focus:border-[#063b27] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                  Time Slot
                </label>
                <select
                  value={preferredTimeSlot}
                  onChange={(e) => setPreferredTimeSlot(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 text-sm text-[#161b18] focus:border-[#063b27] focus:outline-none"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                  Collection Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Gate code, floor number, or separation notes..."
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 text-sm text-[#161b18] placeholder:text-[#8c9790] focus:border-[#063b27] focus:outline-none"
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Section 3 Review & Submit */}
        <div className="lg:col-span-4">
          <Card className="sticky top-24 p-6 space-y-5">
            <h2 className="font-bold text-[#161b18]">3. Request Summary</h2>

            {summaryItems.length === 0 ? (
              <p className="text-xs text-[#5a655e]">
                Select one or more waste categories on the left to calculate your estimated fee.
              </p>
            ) : (
              <div className="space-y-2.5 border-b border-[#edf0ec] pb-4 text-sm">
                {summaryItems.map((item) => (
                  <div key={item.cat._id} className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#161b18]">
                      {item.cat.name}{" "}
                      <span className="font-mono text-[#5a655e]">
                        ({item.weight} kg × ৳{item.cat.pricePerKg})
                      </span>
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#161b18] tabular-nums">
                      {formatBDT(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Estimated Fee
              </span>
              <span className="text-3xl font-extrabold tracking-tight text-[#063b27] tabular-nums">
                {formatBDT(totalEstimatedFee)}
              </span>
            </div>

            {selectedAreaObj && (
              <div className="space-y-1.5 border-t border-[#edf0ec] pt-3 text-xs text-[#5a655e]">
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#063b27]" />
                  <span>
                    {selectedAreaObj.name}, {selectedAreaObj.cityOrDistrict}
                  </span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#063b27]" />
                  <span>
                    {preferredDate} · {preferredTimeSlot}
                  </span>
                </p>
              </div>
            )}

            <div className="flex items-start gap-2 rounded-xl bg-[#f4f6f2] p-3.5 text-xs text-[#5a655e]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#063b27]" />
              <p>
                Status starts as <strong>REQUESTED</strong> and <strong>UNPAID</strong>. You pay
                via Stripe only after the operator weighs the pickup on site.
              </p>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              loading={submitting}
              disabled={summaryItems.length === 0}
            >
              Submit Pickup Request
            </Button>
          </Card>
        </div>
      </div>
    </form>
  );
}

export default function RequestPickupPage() {
  return (
    <Suspense fallback={<DashboardSkeleton cards={4} />}>
      <RequestPickupForm />
    </Suspense>
  );
}
