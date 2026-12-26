"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  CreditCard,
  User,
  Truck,
  Recycle,
  Layers,
  Users,
  MapPin,
  LogOut,
  Menu,
  X,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSession, signOut } from "@/lib/auth-client";
import { clearAuthTokenCache } from "@/lib/api";
import type { UserRole } from "@/types";
import { cn } from "@/lib/utils";
import { NotificationBell } from "./NotificationBell";
import { DashboardSkeleton } from "@/components/ui/Skeleton";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  customer: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/request-pickup", label: "Request Pickup", icon: PlusCircle },
    { href: "/dashboard/requests", label: "My Requests", icon: ClipboardList },
    { href: "/dashboard/payments", label: "Payment History", icon: CreditCard },
    { href: "/assistant", label: "Recycling AI", icon: Sparkles },
    { href: "/dashboard/profile", label: "Profile", icon: User },
  ],
  operator: [
    { href: "/operator/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/operator/requests", label: "Assigned Pickups", icon: Truck },
    { href: "/operator/recycling", label: "Sorting & Recycling", icon: Recycle },
    { href: "/operator/profile", label: "Profile", icon: User },
  ],
  admin: [
    { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/requests", label: "Collection Requests", icon: ClipboardList },
    { href: "/admin/categories", label: "Waste Categories", icon: Layers },
    { href: "/admin/operators", label: "Operators", icon: Users },
    { href: "/admin/areas", label: "Service Areas", icon: MapPin },
  ],
};

interface DashboardShellProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

export function DashboardShell({ allowedRole, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = session?.user as
    | { name?: string; email?: string; image?: string | null; role?: string }
    | undefined;
  const userRole = String(user?.role || "customer").toLowerCase() as UserRole;

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (userRole !== allowedRole) {
      router.replace("/access-denied");
    }
  }, [isPending, user, userRole, allowedRole, router]);

  const handleLogout = async () => {
    try {
      await signOut();
      clearAuthTokenCache();
      toast.success("Signed out");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  };

  if (isPending || !user || userRole !== allowedRole) {
    return (
      <div className="min-h-screen bg-[#f7f8f5] p-6 sm:p-10">
        <div className="mx-auto max-w-6xl">
          <DashboardSkeleton cards={6} />
        </div>
      </div>
    );
  }

  const navItems = ROLE_NAV[allowedRole];
  const initials = (user.name || user.email || "U")
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-[#e3e7e2] px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#063b27] font-bold text-sm text-[#063b27]">
            N
          </span>
          <span className="text-lg font-bold tracking-tight text-[#161b18]">Nirmol</span>
          <span className="rounded-full bg-[#e6f2ec] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#063b27]">
            {allowedRole}
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1 text-[#5a655e] hover:bg-[#f2f4f0] lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              item.href !== "/operator/dashboard" &&
              item.href !== "/admin/dashboard" &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#063b27] text-white"
                  : "text-[#5a655e] hover:bg-[#f2f4f0] hover:text-[#161b18]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Profile & Public Link */}
      <div className="border-t border-[#e3e7e2] p-3 space-y-2">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#5a655e] hover:bg-[#f2f4f0] hover:text-[#161b18]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Site
        </Link>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#e3e7e2] bg-[#f7f8f5] p-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={user.name || "User"}
                className="h-8 w-8 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#063b27] text-xs font-bold text-white">
                {initials}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#161b18]">
                {user.name || "Account"}
              </p>
              <p className="truncate text-[11px] text-[#5a655e]">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="rounded-lg p-1.5 text-[#5a655e] hover:bg-red-50 hover:text-red-600 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f7f8f5]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#e3e7e2] lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#e3e7e2] bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="rounded-lg p-2 text-[#161b18] hover:bg-[#f2f4f0] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
              {allowedRole} Portal · Bangladesh
            </span>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <button
              type="button"
              onClick={handleLogout}
              className="hidden items-center gap-1.5 rounded-full border border-[#d8ddd7] bg-white px-3.5 py-1.5 text-xs font-medium text-[#161b18] hover:bg-[#f2f4f0] sm:inline-flex cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 text-[#5a655e]" />
              Logout
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
