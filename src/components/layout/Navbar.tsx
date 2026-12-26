"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ChevronDown, LayoutDashboard, User, LogOut } from "lucide-react";
import toast from "react-hot-toast";
import { useSession, signOut } from "@/lib/auth-client";
import { clearAuthTokenCache } from "@/lib/api";
import { cn, getDashboardPathByRole } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const user = session?.user as
    | { name?: string; email?: string; image?: string | null; role?: string }
    | undefined;
  const role = String(user?.role || "customer").toLowerCase();
  const dashboardHref = getDashboardPathByRole(role);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
      clearAuthTokenCache();
      setDropdownOpen(false);
      setMobileOpen(false);
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  };

  const initials = (user?.name || user?.email || "U")
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-[#e3e7e2] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#063b27] font-bold text-sm text-[#063b27]">
            N
          </span>
          <span className="text-lg font-bold tracking-tight text-[#161b18]">
            Nirmol
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors",
                  active
                    ? "text-[#063b27] font-semibold"
                    : "text-[#5a655e] hover:text-[#161b18]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <div className="h-9 w-32 animate-pulse rounded-full bg-[#e6ebe5]" />
          ) : user ? (
            <>
              <Link href={dashboardHref}>
                <Button variant="secondary" size="sm">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-[#e3e7e2] bg-white py-1 pl-1.5 pr-3 text-sm hover:bg-[#f7f8f5] cursor-pointer"
                >
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt={user.name || "Profile"}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e6f2ec] text-xs font-bold text-[#063b27]">
                      {initials}
                    </span>
                  )}
                  <span className="max-w-[120px] truncate font-medium text-[#161b18]">
                    {user.name || "Account"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-[#5a655e]" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#e3e7e2] bg-white p-2 shadow-lg">
                    <div className="border-b border-[#edf0ec] px-3 py-2">
                      <p className="truncate text-sm font-semibold text-[#161b18]">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-[#5a655e]">{user.email}</p>
                      <span className="mt-1 inline-block rounded-full bg-[#e6f2ec] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#063b27]">
                        {role}
                      </span>
                    </div>
                    <Link
                      href={
                        role === "customer"
                          ? "/dashboard/profile"
                          : role === "operator"
                            ? "/operator/profile"
                            : dashboardHref
                      }
                      onClick={() => setDropdownOpen(false)}
                      className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-[#161b18] hover:bg-[#f7f8f5]"
                    >
                      <User className="h-4 w-4 text-[#5a655e]" />
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="outline" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm">
                  Register
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="rounded-lg p-2 text-[#161b18] hover:bg-[#f2f4f0] md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#e3e7e2] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-xl px-3 py-2 text-sm font-medium",
                  pathname === link.href
                    ? "bg-[#e6f2ec] text-[#063b27]"
                    : "text-[#5a655e] hover:bg-[#f7f8f5]"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 border-t border-[#edf0ec] pt-4">
            {user ? (
              <div className="flex flex-col gap-2">
                <Link href={dashboardHref} onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" className="w-full">
                    <LayoutDashboard className="h-4 w-4" />
                    Go to Dashboard
                  </Button>
                </Link>
                {role === "customer" && (
                  <Link href="/dashboard/profile" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full">
                      <User className="h-4 w-4" />
                      Profile
                    </Button>
                  </Link>
                )}
                <Button variant="ghost" className="w-full text-red-600" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
