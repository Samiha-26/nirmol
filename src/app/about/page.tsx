import React from "react";
import Link from "next/link";
import { Leaf, Scale, Recycle, MapPin, ShieldCheck, Users } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const PILLARS = [
  {
    icon: Scale,
    title: "Honest Digital Weighing",
    desc: "Every collection is weighed on-site in kilograms. Customers never pay inflated flat estimates — final bills match the exact scale reading.",
  },
  {
    icon: Recycle,
    title: "Verified Material Recovery",
    desc: "We close the loop by logging recyclable and non-recyclable weights at partner recovery centers and sharing the split with every customer.",
  },
  {
    icon: ShieldCheck,
    title: "Accountable Operations",
    desc: "Admin-dispatched operators, locked per-kg pricing, and verified Stripe transactions keep households and businesses protected at every step.",
  },
];

export default function AboutPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="grid grid-cols-1 items-center gap-10 border-b border-[#e3e7e2] pb-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#e6f2ec] px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#063b27]">
              <Leaf className="h-3.5 w-3.5" />
              About Nirmol
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#161b18] sm:text-4xl">
              Making responsible waste collection predictable across Bangladesh.
            </h1>
            <p className="text-sm leading-relaxed text-[#5a655e]">
              Nirmol was built to bridge the gap between households, offices, and
              verified recycling facilities. Instead of informal disposal where
              recyclables end up in landfills, our platform coordinates scheduled
              pickups, transparent weighing, digital payments, and documented
              sorting.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/waste-categories">
                <Button>Explore Waste Categories</Button>
              </Link>
              <Link href="/services">
                <Button variant="outline">Our Services</Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 overflow-hidden rounded-3xl border border-[#e3e7e2] bg-[#e6ebe5]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=85"
              alt="Environmental sustainability and community recycling mission"
              className="h-[300px] w-full object-cover sm:h-[360px]"
            />
          </div>
        </div>

        {/* Pillars */}
        <section className="py-14">
          <h2 className="text-2xl font-bold tracking-tight text-[#161b18]">
            How We Operate Differently
          </h2>
          <p className="mt-1.5 text-sm text-[#5a655e]">
            Three principles behind every collection dispatched through Nirmol.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.title} className="p-6">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6f2ec] text-[#063b27]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-bold text-[#161b18]">{pillar.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5a655e]">
                    {pillar.desc}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Three-role ecosystem */}
        <section className="rounded-3xl border border-[#e3e7e2] bg-white p-8">
          <div className="flex items-center gap-2 text-[#063b27]">
            <Users className="h-5 w-5" />
            <span className="font-mono text-xs font-semibold uppercase tracking-wider">
              One Connected Platform
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#161b18]">
            Built around three coordinated roles
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-2xl bg-[#f7f8f5] p-5">
              <p className="font-mono text-xs font-semibold uppercase text-[#063b27]">
                01 · Customers
              </p>
              <p className="mt-2 text-sm text-[#5a655e] leading-relaxed">
                Households and businesses submit multi-category pickup requests,
                track live status timelines, pay verified Stripe invoices, and view
                exact recovery outcomes.
              </p>
            </div>
            <div className="rounded-2xl bg-[#f7f8f5] p-5">
              <p className="font-mono text-xs font-semibold uppercase text-[#063b27]">
                02 · Field Operators
              </p>
              <p className="mt-2 text-sm text-[#5a655e] leading-relaxed">
                Dedicated collectors confirm pickup slots, weigh materials on site,
                upload collection proof, and log recyclable vs. non-recyclable
                splits at recovery centers.
              </p>
            </div>
            <div className="rounded-2xl bg-[#f7f8f5] p-5">
              <p className="font-mono text-xs font-semibold uppercase text-[#063b27]">
                03 · Platform Admins
              </p>
              <p className="mt-2 text-sm text-[#5a655e] leading-relaxed">
                Operations dispatch approves requests, assigns operators, manages
                active waste categories and service areas, and monitors nationwide
                recovery analytics.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#edf0ec] pt-6 text-sm text-[#5a655e]">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#063b27]" />
              <span>Headquartered in Dhanmondi, Dhaka — serving active hubs across Bangladesh.</span>
            </div>
            <Link href="/register">
              <Button size="sm">Create Free Customer Account</Button>
            </Link>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
