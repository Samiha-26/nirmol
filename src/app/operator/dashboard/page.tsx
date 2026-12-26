"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Truck,
  BellRing,
  CalendarClock,
  Scale,
  CheckCircle2,
  Recycle,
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
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Card, KpiCard } from "@/components/ui/Card";
import { DashboardSkeleton } from "@/components/ui/Skeleton";

interface OperatorOverviewResponse {
  summary: {
    totalAssigned: number;
    newAssigned: number;
    scheduledPickups: number;
    collectedRequests: number;
    completedRequests: number;
    totalCollectedWeight: number;
  };
  charts: {
    collectionStats: { name: string; value: number }[];
    categoryDistribution: { name: string; weight: number }[];
    monthlyWeight: { month: string; weight: number; collections: number }[];
  };
}

const PIE_COLORS = ["#063b27", "#0e6b3f", "#4a8c6b", "#9c6400", "#64748b"];

export default function OperatorDashboardPage() {
  const [data, setData] = useState<OperatorOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest<OperatorOverviewResponse>("/api/operator/overview")
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : "Failed to load operator overview");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <DashboardSkeleton cards={6} />;

  const summary = data?.summary || {
    totalAssigned: 0,
    newAssigned: 0,
    scheduledPickups: 0,
    collectedRequests: 0,
    completedRequests: 0,
    totalCollectedWeight: 0,
  };
  const charts = data?.charts || {
    collectionStats: [],
    categoryDistribution: [],
    monthlyWeight: [],
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
            Field Dispatch
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#161b18] sm:text-3xl">
            Operator Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/operator/requests">
            <Button>
              <Truck className="h-4 w-4" />
              Assigned Pickups
            </Button>
          </Link>
          <Link href="/operator/recycling">
            <Button variant="outline">
              <Recycle className="h-4 w-4" />
              Sorting &amp; Recycling
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          label="Total Assigned"
          value={summary.totalAssigned}
          icon={<Truck className="h-4 w-4" />}
        />
        <KpiCard
          label="New Assigned"
          value={summary.newAssigned}
          accent="amber"
          icon={<BellRing className="h-4 w-4 text-[#9c6400]" />}
        />
        <KpiCard
          label="Scheduled"
          value={summary.scheduledPickups}
          icon={<CalendarClock className="h-4 w-4" />}
        />
        <KpiCard
          label="Collected"
          value={summary.collectedRequests}
          icon={<Scale className="h-4 w-4" />}
        />
        <KpiCard
          label="Completed"
          value={summary.completedRequests}
          accent="green"
          icon={<CheckCircle2 className="h-4 w-4 text-[#0e6b3f]" />}
        />
        <KpiCard
          label="Total Collected"
          value={`${summary.totalCollectedWeight} kg`}
          accent="forest"
          icon={<Recycle className="h-4 w-4" />}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chart 1: Collection Statistics */}
        <Card className="lg:col-span-6 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-[#161b18]">Collection Statistics</h2>
              <p className="text-xs text-[#5a655e]">Breakdown of your assigned requests by stage</p>
            </div>
            <Link
              href="/operator/requests"
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#063b27] hover:underline"
            >
              Queue <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.collectionStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e3e7e2" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#5a655e" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#5a655e" }} />
                <Tooltip />
                <Bar dataKey="value" name="Requests" fill="#063b27" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Chart 2: Waste Category Distribution */}
        <Card className="lg:col-span-6 p-6">
          <h2 className="font-bold text-[#161b18]">Waste Category Distribution</h2>
          <p className="text-xs text-[#5a655e]">Actual kilograms collected per waste stream</p>

          {charts.categoryDistribution.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-[#5a655e]">
              No collected waste recorded yet.
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={charts.categoryDistribution}
                      dataKey="weight"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {charts.categoryDistribution.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `${v} kg`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2.5 text-xs">
                {charts.categoryDistribution.map((entry, idx) => (
                  <div key={entry.name} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      <span className="font-medium text-[#161b18]">{entry.name}</span>
                    </div>
                    <span className="font-mono font-semibold text-[#063b27] tabular-nums">
                      {entry.weight} kg
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Chart 3: Monthly Collected Waste Weight */}
        <Card className="lg:col-span-12 p-6">
          <h2 className="font-bold text-[#161b18]">Total Collected Waste Weight (Monthly)</h2>
          <p className="text-xs text-[#5a655e]">Kilograms weighed on site across recent months</p>

          {charts.monthlyWeight.length === 0 ? (
            <div className="flex h-56 items-center justify-center text-xs text-[#5a655e]">
              Monthly trend will appear once pickups are weighed.
            </div>
          ) : (
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.monthlyWeight}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e3e7e2" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#5a655e" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#5a655e" }} unit=" kg" />
                  <Tooltip formatter={(v) => `${v} kg`} />
                  <Area
                    type="monotone"
                    dataKey="weight"
                    name="Collected Weight"
                    stroke="#063b27"
                    fill="#d5e6dc"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
