"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Truck,
  ClipboardList,
  Hourglass,
  CalendarCheck,
  CheckCircle2,
  Scale,
  Recycle,
  Banknote,
  ArrowRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card, KpiCard } from "@/components/ui/Card";
import { DashboardSkeleton } from "@/components/ui/Skeleton";

interface AdminOverviewResponse {
  summary: {
    totalCustomers: number;
    totalOperators: number;
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollected: number;
    totalRecycledWaste: number;
    totalRevenue: number;
  };
  charts: {
    monthlyRequests: { month: string; requests: number; weight: number }[];
    monthlyRevenue: { month: string; revenue: number; transactions: number }[];
    categoryDistribution: {
      name: string;
      weight: number;
      percentage: number;
      requestCount: number;
    }[];
    recycledVsNonRecycled: {
      recycled: number;
      nonRecycled: number;
      recoveryRate: number;
    };
    statusDistribution: { status: string; count: number }[];
    areaStats: { area: string; requests: number; weight: number }[];
    recyclingCenterPerformance: {
      center: string;
      recyclableWeight: number;
      nonRecyclableWeight: number;
      recoveryRate: number;
      processedItems: number;
    }[];
  };
}

const STATUS_COLORS = ["#063b27", "#0e6b3f", "#9c6400", "#0284c7", "#6366f1", "#b91c1c", "#64748b"];

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest<AdminOverviewResponse>("/api/admin/overview")
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : "Failed to load platform analytics");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <DashboardSkeleton cards={9} />;

  const s = data?.summary || {
    totalCustomers: 0,
    totalOperators: 0,
    totalRequests: 0,
    pendingRequests: 0,
    scheduledPickups: 0,
    completedRequests: 0,
    totalWasteCollected: 0,
    totalRecycledWaste: 0,
    totalRevenue: 0,
  };
  const c = data?.charts || {
    monthlyRequests: [],
    monthlyRevenue: [],
    categoryDistribution: [],
    recycledVsNonRecycled: { recycled: 0, nonRecycled: 0, recoveryRate: 0 },
    statusDistribution: [],
    areaStats: [],
    recyclingCenterPerformance: [],
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
            Nationwide Operations · All Districts
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#161b18] sm:text-3xl">
            Platform Overview
          </h1>
        </div>
        <Link href="/admin/requests">
          <Button>
            Manage Requests Queue
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* 9 Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          label="Total Customers"
          value={s.totalCustomers.toLocaleString()}
          icon={<Users className="h-4 w-4" />}
        />
        <KpiCard
          label="Active Operators"
          value={s.totalOperators.toLocaleString()}
          icon={<Truck className="h-4 w-4" />}
        />
        <KpiCard
          label="Total Requests"
          value={s.totalRequests.toLocaleString()}
          icon={<ClipboardList className="h-4 w-4" />}
        />
        <KpiCard
          label="Pending Approval"
          value={s.pendingRequests.toLocaleString()}
          accent="amber"
          icon={<Hourglass className="h-4 w-4 text-[#9c6400]" />}
        />
        <KpiCard
          label="Scheduled Pickups"
          value={s.scheduledPickups.toLocaleString()}
          icon={<CalendarCheck className="h-4 w-4" />}
        />
        <KpiCard
          label="Completed Requests"
          value={s.completedRequests.toLocaleString()}
          accent="green"
          icon={<CheckCircle2 className="h-4 w-4 text-[#0e6b3f]" />}
        />
        <KpiCard
          label="Total Waste Collected"
          value={`${s.totalWasteCollected.toLocaleString()} kg`}
          icon={<Scale className="h-4 w-4" />}
        />
        <KpiCard
          label="Total Recycled Waste"
          value={`${s.totalRecycledWaste.toLocaleString()} kg`}
          accent="green"
          icon={<Recycle className="h-4 w-4 text-[#0e6b3f]" />}
        />
        <KpiCard
          label="Total Revenue (Stripe)"
          value={formatBDT(s.totalRevenue)}
          accent="forest"
          icon={<Banknote className="h-4 w-4" />}
        />
      </div>

      {/* Category Distribution & Recycled vs Non-Recycled (Mockup Signature Cards) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[#161b18]">Waste Category Distribution</h2>
            <span className="font-mono text-xs text-[#5a655e]">
              {s.totalWasteCollected.toLocaleString()} KG TOTAL
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {c.categoryDistribution.length === 0 ? (
              <p className="text-xs text-[#5a655e]">No collected waste recorded yet.</p>
            ) : (
              c.categoryDistribution.map((item, idx) => (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="font-semibold text-[#161b18]">{item.name}</span>
                    <span className="text-[#5a655e] tabular-nums">
                      {item.weight.toLocaleString()} kg ({item.percentage}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#edf0ec]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.max(4, item.percentage)}%`,
                        backgroundColor: STATUS_COLORS[idx % STATUS_COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="lg:col-span-6 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#161b18]">Recycled vs. Non-Recycled</h2>
              <span className="font-mono text-xs font-semibold text-[#0e6b3f]">
                {c.recycledVsNonRecycled.recoveryRate}% RECOVERY
              </span>
            </div>

            <div className="mt-6 h-5 w-full overflow-hidden rounded-full bg-[#edf0ec] flex">
              <div
                className="h-full bg-[#0e6b3f] transition-all"
                style={{ width: `${c.recycledVsNonRecycled.recoveryRate}%` }}
              />
              <div
                className="h-full bg-[#c83232] transition-all"
                style={{
                  width: `${
                    c.recycledVsNonRecycled.recycled + c.recycledVsNonRecycled.nonRecycled > 0
                      ? 100 - c.recycledVsNonRecycled.recoveryRate
                      : 0
                  }%`,
                }}
              />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0e6b3f]">
                  Recycled
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#161b18] tabular-nums">
                  {c.recycledVsNonRecycled.recycled.toLocaleString()} kg
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#c83232]">
                  Non-Recyclable
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#161b18] tabular-nums">
                  {c.recycledVsNonRecycled.nonRecycled.toLocaleString()} kg
                </p>
              </div>
            </div>
          </div>

          <p className="mt-6 border-t border-[#edf0ec] pt-4 text-xs text-[#5a655e]">
            Computed directly from verified MongoDB recycling records across processed collections.
          </p>
        </Card>
      </div>

      {/* Monthly Requests & Monthly Revenue Recharts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6 p-6">
          <h2 className="font-bold text-[#161b18]">Monthly Collection Requests</h2>
          <p className="text-xs text-[#5a655e]">Total pickup requests submitted per month</p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={c.monthlyRequests}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e3e7e2" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#5a655e" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#5a655e" }} />
                <Tooltip />
                <Bar dataKey="requests" name="Requests" fill="#063b27" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-6">
          <h2 className="font-bold text-[#161b18]">Monthly Revenue (BDT)</h2>
          <p className="text-xs text-[#5a655e]">Verified Stripe payments settled per month</p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={c.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e3e7e2" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#5a655e" }} />
                <YAxis tick={{ fontSize: 11, fill: "#5a655e" }} />
                <Tooltip formatter={(v) => formatBDT(Number(v))} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#0e6b3f"
                  fill="#d5e6dc"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Status Distribution, Area Stats & Recycling Center Performance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 p-6">
          <h2 className="font-bold text-[#161b18]">Request Status Distribution</h2>
          <p className="text-xs text-[#5a655e]">Live breakdown across all workflow states</p>

          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={c.statusDistribution}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {c.statusDistribution.map((_, idx) => (
                    <Cell key={idx} fill={STATUS_COLORS[idx % STATUS_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            {c.statusDistribution.map((entry, idx) => (
              <span
                key={entry.status}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f6f2] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#161b18]"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: STATUS_COLORS[idx % STATUS_COLORS.length] }}
                />
                {entry.status}: {entry.count}
              </span>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-7 p-6">
          <h2 className="font-bold text-[#161b18]">Area-Wise Collection Statistics</h2>
          <p className="text-xs text-[#5a655e]">Top active service areas by request volume</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={c.areaStats} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e3e7e2" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#5a655e" }} />
                <YAxis
                  dataKey="area"
                  type="category"
                  width={130}
                  tick={{ fontSize: 11, fill: "#161b18" }}
                />
                <Tooltip />
                <Bar dataKey="requests" name="Requests" fill="#063b27" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recycling Center Performance (Challenge 3) */}
      {c.recyclingCenterPerformance.length > 0 && (
        <Card className="overflow-hidden">
          <div className="border-b border-[#edf0ec] px-6 py-4">
            <h2 className="font-bold text-[#161b18]">Recycling Center Performance</h2>
            <p className="text-xs text-[#5a655e]">
              Verified recyclable vs. non-recyclable tonnage processed per recovery facility
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-[#e3e7e2] bg-[#f4f6f2] font-mono text-[11px] uppercase tracking-wider text-[#5a655e]">
                <tr>
                  <th className="px-6 py-3">Facility</th>
                  <th className="px-6 py-3">Items Processed</th>
                  <th className="px-6 py-3">Recycled (kg)</th>
                  <th className="px-6 py-3">Non-Recyclable (kg)</th>
                  <th className="px-6 py-3 text-right">Recovery Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0ec]">
                {c.recyclingCenterPerformance.map((row) => (
                  <tr key={row.center} className="hover:bg-[#f7f8f5]">
                    <td className="px-6 py-3.5 font-semibold text-[#161b18]">{row.center}</td>
                    <td className="px-6 py-3.5 font-mono text-xs text-[#5a655e]">
                      {row.processedItems}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs font-semibold text-[#0e6b3f]">
                      {row.recyclableWeight} kg
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs text-[#5a655e]">
                      {row.nonRecyclableWeight} kg
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono text-xs font-bold text-[#063b27]">
                      {row.recoveryRate}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
