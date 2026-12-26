"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Truck } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import type { WasteCategory } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Skeleton } from "@/components/ui/Skeleton";

export function WasteCategoriesClient() {
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<WasteCategory | null>(null);

  const userRole = String(
    (session?.user as { role?: string } | undefined)?.role || ""
  ).toLowerCase();

  const getPickupHref = (categoryId?: string) => {
    if (userRole === "customer") {
      return categoryId
        ? `/dashboard/request-pickup?category=${categoryId}`
        : "/dashboard/request-pickup";
    }
    return "/login";
  };

  useEffect(() => {
    let active = true;
    apiRequest<{ categories: WasteCategory[] }>("/api/categories", { auth: false })
      .then((data) => {
        if (!active) return;
        const list = data.categories || [];
        setCategories(list);
        const targetId = searchParams.get("category");
        if (targetId) {
          const found = list.find((c) => c._id === targetId);
          if (found) setSelectedCategory(found);
        }
      })
      .catch(() => {
        if (active) setCategories([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [searchParams]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#e3e7e2] pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
            Active Collection Streams
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#161b18] sm:text-4xl">
            Waste Categories &amp; Rates
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[#5a655e]">
            Live per-kilogram BDT rates managed by platform dispatch. Only active
            categories available for pickup are shown.
          </p>
        </div>

        <Link href={getPickupHref()}>
          <Button size="lg">
            <Truck className="h-4 w-4" />
            Request Waste Pickup
          </Button>
        </Link>
      </div>

      {/* Category Cards Grid */}
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-96 w-full rounded-2xl" />
          ))
        ) : categories.length === 0 ? (
          <Card className="col-span-full p-10 text-center text-sm text-[#5a655e]">
            No active waste categories found. Please ensure the backend server is running.
          </Card>
        ) : (
          categories.map((cat) => (
            <Card
              key={cat._id}
              className="flex flex-col overflow-hidden transition hover:border-[#063b27]/40 hover:shadow-md"
            >
              <div className="h-44 w-full overflow-hidden bg-[#e6ebe5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-bold text-[#161b18]">{cat.name}</h2>
                    <span className="shrink-0 font-mono text-xs font-semibold text-[#063b27]">
                      ৳{cat.pricePerKg}/kg
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#5a655e]">
                    {cat.description}
                  </p>

                  {cat.examples && cat.examples.length > 0 && (
                    <div className="mt-4 border-t border-[#edf0ec] pt-3">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a655e]">
                        Examples
                      </p>
                      <p className="mt-1 text-xs text-[#161b18] leading-relaxed">
                        {cat.examples.join(", ")}.
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#edf0ec] pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className="inline-flex items-center gap-1 font-semibold text-[#161b18] hover:text-[#063b27] cursor-pointer"
                  >
                    Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <Link
                    href={getPickupHref(cat._id)}
                    className="font-semibold text-[#063b27] hover:underline"
                  >
                    Select
                  </Link>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Rate Schedule Table */}
      <section className="mt-14">
        <h2 className="text-2xl font-bold tracking-tight text-[#161b18]">
          Rate Schedule
        </h2>
        <p className="mt-1 text-sm text-[#5a655e]">
          Unit prices are locked when a pickup request is submitted and settled via Stripe.
        </p>

        <Card className="mt-5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-[#e3e7e2] bg-[#f4f6f2] font-mono text-[11px] uppercase tracking-wider text-[#5a655e]">
                <tr>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Unit Rate</th>
                  <th className="px-5 py-3.5">Preparation Rule</th>
                  <th className="px-5 py-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0ec]">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-[#f7f8f5]">
                    <td className="px-5 py-4 font-semibold text-[#161b18]">{cat.name}</td>
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-[#063b27] tabular-nums">
                      ৳{cat.pricePerKg.toFixed(2)} / kg
                    </td>
                    <td className="px-5 py-4 text-xs text-[#5a655e]">
                      {cat.preparationRule || "Keep dry and separated from organic waste"}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <StatusBadge status="ACTIVE" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* Category Details Modal */}
      <Modal
        open={Boolean(selectedCategory)}
        onClose={() => setSelectedCategory(null)}
        title={selectedCategory?.name || "Category Details"}
        description={
          selectedCategory
            ? `Active collection rate: ৳${selectedCategory.pricePerKg.toFixed(2)} / kg`
            : undefined
        }
      >
        {selectedCategory && (
          <div className="space-y-4">
            <div className="h-48 w-full overflow-hidden rounded-xl bg-[#e6ebe5]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedCategory.image}
                alt={selectedCategory.name}
                className="h-full w-full object-cover"
              />
            </div>

            <p className="text-sm leading-relaxed text-[#5a655e]">
              {selectedCategory.description}
            </p>

            {selectedCategory.preparationRule && (
              <div className="rounded-xl bg-[#e6f2ec]/70 p-3.5 text-xs text-[#063b27]">
                <span className="font-mono font-semibold uppercase">Preparation rule: </span>
                {selectedCategory.preparationRule}
              </div>
            )}

            {selectedCategory.examples && selectedCategory.examples.length > 0 && (
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
                  Accepted Items
                </p>
                <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {selectedCategory.examples.map((ex) => (
                    <li key={ex} className="flex items-center gap-2 text-xs text-[#161b18]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0e6b3f]" />
                      {ex}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 border-t border-[#edf0ec] pt-4">
              <Button variant="outline" size="sm" onClick={() => setSelectedCategory(null)}>
                Close
              </Button>
              <Link href={getPickupHref(selectedCategory._id)}>
                <Button size="sm">Request Pickup for This Category</Button>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
