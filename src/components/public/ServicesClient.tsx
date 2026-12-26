"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Home,
  Building2,
  Cpu,
  Recycle,
  Scale,
  ShieldCheck,
  Truck,
  ArrowRight,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import type { WasteCategory } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

const CORE_SERVICES = [
  {
    icon: Home,
    title: "Household Doorstep Collection",
    desc: "Scheduled morning, midday, or afternoon pickups for separated dry recyclables right from your apartment or residence.",
    highlights: ["Calibrated gate scale weighing", "Flexible time slots", "Zero hidden fees"],
  },
  {
    icon: Building2,
    title: "Commercial & Office Bulk Pickup",
    desc: "Reliable paper, cardboard, and packaging collection tailored for offices, studios, and retail hubs across active districts.",
    highlights: ["Multi-category single dispatch", "Stripe BDT receipts", "Tracked monthly tonnage"],
  },
  {
    icon: Cpu,
    title: "Responsible E-Waste Recovery",
    desc: "Safe handling of end-of-life laptops, chargers, UPS batteries, and circuit boards routed to certified recovery facilities.",
    highlights: ["Isolated battery handling", "Verified chain of custody", "Transparent per-kg rate"],
  },
  {
    icon: Recycle,
    title: "Material Sorting & Recovery Logs",
    desc: "Every paid collection is sorted at our recovery centers into recyclable and non-recyclable weights, visible directly on your dashboard.",
    highlights: ["Exact recyclable vs. residue split", "Facility attribution", "Downloadable summary"],
  },
];

export function ServicesClient() {
  const { data: session } = useSession();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const userRole = String(
    (session?.user as { role?: string } | undefined)?.role || ""
  ).toLowerCase();
  const requestPickupHref =
    userRole === "customer" ? "/dashboard/request-pickup" : "/login";

  useEffect(() => {
    let active = true;
    apiRequest<{ categories: WasteCategory[] }>("/api/categories", { auth: false })
      .then((data) => {
        if (active) setCategories(data.categories || []);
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
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#e3e7e2] pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
            Platform Services
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#161b18] sm:text-4xl">
            Smart Waste Collection &amp; Recycling Services
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5a655e]">
            From residential dry-waste pickups to verified recovery center sorting,
            Nirmol makes responsible disposal transparent and effortless.
          </p>
        </div>

        <Link href={requestPickupHref}>
          <Button size="lg">
            <Truck className="h-4 w-4" />
            Request Pickup
          </Button>
        </Link>
      </div>

      {/* Core Service Cards */}
      <section className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
        {CORE_SERVICES.map((service) => {
          const Icon = service.icon;
          return (
            <Card key={service.title} className="flex flex-col justify-between p-6">
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#e6f2ec] text-[#063b27]">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-lg font-bold text-[#161b18]">{service.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#5a655e]">{service.desc}</p>
              </div>
              <ul className="mt-5 flex flex-wrap gap-2 border-t border-[#edf0ec] pt-4">
                {service.highlights.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full bg-[#f4f6f2] px-3 py-1 font-mono text-[11px] text-[#161b18]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </section>

      {/* Dynamic Category-Based Collection Services */}
      <section className="mt-14">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#161b18]">
              Available Collection Streams
            </h2>
            <p className="mt-1 text-sm text-[#5a655e]">
              Dynamically synced with Admin-managed waste categories and live per-kg pricing.
            </p>
          </div>
          <Link
            href="/waste-categories"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#063b27] hover:underline"
          >
            Full Rate Schedule
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-72 w-full rounded-2xl" />
            ))
          ) : (
            categories.map((cat) => (
              <Card key={cat._id} className="flex flex-col overflow-hidden">
                <div className="h-36 w-full overflow-hidden bg-[#e6ebe5]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-[#161b18]">{cat.name}</h3>
                      <span className="font-mono text-xs font-semibold text-[#063b27]">
                        ৳{cat.pricePerKg}/kg
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#5a655e]">
                      {cat.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#edf0ec]">
                    <Link
                      href={
                        userRole === "customer"
                          ? `/dashboard/request-pickup?category=${cat._id}`
                          : "/login"
                      }
                    >
                      <Button variant="secondary" size="sm" className="w-full">
                        Request Pickup
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </section>

      {/* Quality Guarantee Strip */}
      <Card className="mt-14 bg-[#063b27] p-8 text-white">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="flex items-center gap-3 text-[#b7d5c6]">
              <Scale className="h-5 w-5" />
              <ShieldCheck className="h-5 w-5" />
              <span className="font-mono text-xs uppercase tracking-wider">
                Verified Billing &amp; Recovery
              </span>
            </div>
            <h3 className="text-xl font-bold sm:text-2xl">
              Pay only for actual weighed kilograms — never estimates.
            </h3>
            <p className="max-w-xl text-sm text-[#c5ded2]">
              Unit prices lock when you submit your request. Final billing is computed on
              the backend after on-site weighing and paid securely via Stripe.
            </p>
          </div>
          <Link href={requestPickupHref}>
            <Button variant="secondary" size="lg" className="shrink-0">
              Schedule a Pickup
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
