"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Scale,
  CreditCard,
  ShieldCheck,
  CalendarClock,
  ClipboardList,
  UserCheck,
  Truck,
  Recycle,
  CheckCircle2,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import type { WasteCategory } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

const WHY_CHOOSE_US = [
  {
    icon: Scale,
    title: "Digital gate scales",
    desc: "Every pickup is weighed in front of you on calibrated scales before final billing.",
  },
  {
    icon: CreditCard,
    title: "Stripe checkout",
    desc: "Pay verified BDT invoices securely online with instant receipts and full history.",
  },
  {
    icon: ShieldCheck,
    title: "Tracked sorting proof",
    desc: "Operators log recyclable vs. non-recyclable weights so recovery is never guesswork.",
  },
  {
    icon: CalendarClock,
    title: "District time slots",
    desc: "Choose morning, midday, or afternoon windows across active service areas.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "STEP 01",
    icon: ClipboardList,
    title: "Submit Request",
    desc: "Pick categories, estimate weight, and choose a pickup slot.",
  },
  {
    step: "STEP 02",
    icon: UserCheck,
    title: "Admin Approves",
    desc: "Dispatch reviews your request and assigns an active operator.",
  },
  {
    step: "STEP 03",
    icon: Truck,
    title: "Operator Collects",
    desc: "Operator confirms the slot and records actual weight on-site.",
  },
  {
    step: "STEP 04",
    icon: CreditCard,
    title: "Pay via Stripe",
    desc: "System locks per-kg rates and sends your final Stripe invoice.",
  },
  {
    step: "STEP 05",
    icon: Recycle,
    title: "Sorted & Recycled",
    desc: "Materials are sorted at recovery centers and logged to your account.",
  },
];

const DISTRICT_CLUSTERS = [
  { region: "Dhaka & Mymensingh", count: "17 districts covered" },
  { region: "Chattogram & Sylhet", count: "15 districts covered" },
  { region: "Rajshahi & Rangpur", count: "16 districts covered" },
  { region: "Khulna & Barishal", count: "16 districts covered" },
];

export function HomeClient() {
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
    <div>
      {/* Section 1: Hero */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-[#e6f2ec] px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#063b27]">
              <span className="h-2 w-2 rounded-full bg-[#0e6b3f]" />
              Bangladesh · All 64 Districts
            </span>

            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-[#161b18] sm:text-5xl">
              Nationwide waste pickup with verified recycling.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#5a655e]">
              Schedule home or office collection anywhere in Bangladesh. Weighed
              on digital scales at the doorstep, transparent BDT per-kg rates, and
              full material recovery logs.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href={requestPickupHref}>
                <Button size="lg">
                  <Truck className="h-4 w-4" />
                  Request Waste Pickup
                </Button>
              </Link>
              <Link href="/services">
                <Button variant="outline" size="lg">
                  Explore Services
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-3xl border border-[#e3e7e2] bg-[#e6ebe5] shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=85"
                alt="Sorted recyclable materials ready for eco-friendly pickup"
                className="h-[320px] w-full object-cover sm:h-[400px]"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Additional Section 1: Metrics Strip */}
      <section className="bg-[#063b27] text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-bold tracking-tight tabular-nums">64 Districts</span>
            <span className="font-mono text-xs uppercase tracking-wider text-[#b7d5c6]">
              Nationwide coverage
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-bold tracking-tight tabular-nums">৳12 / kg</span>
            <span className="font-mono text-xs uppercase tracking-wider text-[#b7d5c6]">
              Starting dry rate
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-bold tracking-tight tabular-nums">93.8%</span>
            <span className="font-mono text-xs uppercase tracking-wider text-[#b7d5c6]">
              Verified recovery
            </span>
          </div>
        </div>
      </section>

      {/* Section 2: Dynamic Waste Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#161b18] sm:text-3xl">
              Accepted Waste Categories
            </h2>
            <p className="mt-1.5 text-sm text-[#5a655e]">
              Active collection streams loaded live from platform dispatch with per-kg BDT rates.
            </p>
          </div>
          <Link
            href="/waste-categories"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#063b27] hover:underline"
          >
            View All Streams
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-80 w-full rounded-2xl" />
            ))
          ) : categories.length === 0 ? (
            <Card className="col-span-full p-8 text-center text-sm text-[#5a655e]">
              No active waste categories available yet. Check back soon or start the backend server.
            </Card>
          ) : (
            categories.slice(0, 4).map((cat) => (
              <Card
                key={cat._id}
                className="flex flex-col overflow-hidden transition hover:border-[#063b27]/40 hover:shadow-md"
              >
                <div className="h-44 w-full overflow-hidden bg-[#e6ebe5]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-[#161b18]">{cat.name}</h3>
                      <span className="shrink-0 font-mono text-xs font-semibold text-[#063b27]">
                        ৳{cat.pricePerKg}/kg
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#5a655e]">
                      {cat.description}
                    </p>
                  </div>
                  <div className="mt-4 border-t border-[#edf0ec] pt-3">
                    <Link
                      href={`/waste-categories?category=${cat._id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#063b27] hover:underline"
                    >
                      Learn More
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </section>

      {/* Section 3: Why Choose Us */}
      <section className="border-y border-[#e3e7e2] bg-[#eff2ed]/70 py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-2xl font-bold tracking-tight text-[#161b18] sm:text-3xl">
              Built for predictable collection.
            </h2>
            <p className="text-sm leading-relaxed text-[#5a655e]">
              Every pickup across Bangladesh is weighed transparently, billed on
              actual kilograms via Stripe, and logged through material recovery so
              households and offices know their waste is actually recycled.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {WHY_CHOOSE_US.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="p-5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#e6f2ec] text-[#063b27]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3.5 font-bold text-[#161b18]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5a655e]">
                    {item.desc}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#161b18] sm:text-3xl">
            How It Works
          </h2>
          <p className="mt-1.5 text-sm text-[#5a655e]">
            Five clear steps from pickup request to verified recycling.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="flex flex-col justify-between p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-[#5a655e]">
                    {item.step}
                  </span>
                  <Icon className="h-4 w-4 text-[#063b27]" />
                </div>
                <div className="mt-4">
                  <h3 className="font-bold text-[#161b18]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5a655e]">
                    {item.desc}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Section 5: Recycling Awareness */}
      <section className="border-y border-[#e3e7e2] bg-[#eff2ed]/70 py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6 overflow-hidden rounded-3xl border border-[#e3e7e2] bg-[#e6ebe5]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=1000&q=80"
              alt="Clean dry plastic bottles prepared for recycling"
              className="h-[300px] w-full object-cover sm:h-[360px]"
            />
          </div>

          <div className="lg:col-span-6 space-y-5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#063b27]">
              Recycling Awareness
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-[#161b18] sm:text-3xl">
              Dry separation keeps recovery lines moving.
            </h2>
            <p className="text-sm leading-relaxed text-[#5a655e]">
              Keeping food moisture out of paper and plastics preserves material
              value at local mills and dramatically boosts verifiable recovery
              rates.
            </p>
            <ul className="space-y-3 text-sm text-[#161b18]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0e6b3f]" />
                <span>Rinse food residue from PET bottles, tubs, and metal cans.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0e6b3f]" />
                <span>Keep corrugated cartons dry, flattened, and away from damp surfaces.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0e6b3f]" />
                <span>Isolate batteries and small e-waste in a separate pouch before pickup.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Additional Section 2: Nationwide District Coverage */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#161b18] sm:text-3xl">
              Nationwide District Coverage
            </h2>
            <p className="mt-1 text-sm text-[#5a655e]">
              Active collection hubs managed across Bangladesh.
            </p>
          </div>
          <span className="font-mono text-xs text-[#5a655e]">
            SAT – THU · 08:00 – 18:00
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DISTRICT_CLUSTERS.map((cluster) => (
            <Card key={cluster.region} className="p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-[#161b18]">{cluster.region}</h3>
                <span className="rounded-full bg-[#e6f2ec] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#063b27]">
                  ACTIVE
                </span>
              </div>
              <p className="mt-2 text-xs text-[#5a655e]">{cluster.count}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="bg-[#1b221e] text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Book your next pickup in under two minutes.
            </h2>
            <p className="mt-1.5 text-sm text-[#b8c4bc]">
              Register once and schedule recurring or one-time dry recyclable collections.
            </p>
          </div>
          <Link href={requestPickupHref}>
            <Button variant="secondary" size="lg" className="shrink-0">
              Request Waste Pickup
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
