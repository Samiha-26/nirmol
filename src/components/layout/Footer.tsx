import React from "react";
import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#e3e7e2] bg-[#f4f6f2] text-[#5a655e]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#063b27] font-bold text-sm text-[#063b27]">
                N
              </span>
              <span className="text-lg font-bold tracking-tight text-[#161b18]">
                Nirmol
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#5a655e]">
              Scheduled waste collection and verified recycling across Bangladesh.
              Weighed on-site with transparent per-kg BDT pricing.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#161b18]">
              Navigation
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-[#063b27]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#063b27]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-[#063b27]">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/waste-categories" className="hover:text-[#063b27]">
                  Categories
                </Link>
              </li>
            </ul>
          </div>

          {/* Waste Categories */}
          <div>
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#161b18]">
              Waste Categories
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/waste-categories" className="hover:text-[#063b27]">
                  HDPE &amp; Plastics
                </Link>
              </li>
              <li>
                <Link href="/waste-categories" className="hover:text-[#063b27]">
                  Paper &amp; Board
                </Link>
              </li>
              <li>
                <Link href="/waste-categories" className="hover:text-[#063b27]">
                  E-Waste &amp; Tech
                </Link>
              </li>
              <li>
                <Link href="/waste-categories" className="hover:text-[#063b27]">
                  Metal &amp; Glass
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#161b18]">
              Contact
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#063b27]" />
                <a href="mailto:dispatch@nirmol.com.bd" className="hover:text-[#063b27]">
                  dispatch@nirmol.com.bd
                </a>
              </li>
              <li className="flex items-center gap-2 font-mono text-xs">
                <Phone className="h-4 w-4 text-[#063b27]" />
                <span>+880 1711-004829</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#063b27]" />
                <span>House 42, Dhanmondi, Dhaka 1209</span>
              </li>
            </ul>

            <div className="mt-4 flex items-center gap-3">
              {/* Latest X logo */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Nirmol on X"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d8ddd7] bg-white text-[#161b18] transition hover:border-[#063b27] hover:text-[#063b27]"
              >
                <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Nirmol on LinkedIn"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d8ddd7] bg-white font-mono text-xs font-bold text-[#161b18] transition hover:border-[#063b27] hover:text-[#063b27]"
              >
                in
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#e3e7e2] pt-6 text-xs sm:flex-row">
          <p className="font-mono text-[#5a655e]">
            &copy; {new Date().getFullYear()} Nirmol Bangladesh. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-[#063b27]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#063b27]">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
