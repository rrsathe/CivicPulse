"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { withBasePath } from "@/lib/base-path";

const NAV_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/projects", label: "Projects" },
  { href: "/contractors", label: "Contractors" },
  { href: "/map", label: "Geo Map" },
  { href: "/analytics", label: "Analytics" },
] as const;

export function TopNav() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const openCommandPalette = () => {
    window.dispatchEvent(new CustomEvent("civicpulse:open-command-palette"));
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#cacaca]">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6 gap-4">
        {/* Brand Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#1f2023] shrink-0 group"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full overflow-hidden border border-[#cacaca]/80 bg-[#fff0ed] shrink-0">
            <Image
              src={withBasePath("/logo.webp")}
              alt="CivicPulse PMC · PCMC Emblem"
              width={36}
              height={36}
              priority
              className="h-full w-full object-cover scale-[1.08]"
            />
          </span>
          <span className="text-[15px] font-normal tracking-[-0.01em] text-[#1f2023] group-hover:text-[#7856ff] transition-colors">
            CivicPulse
          </span>
          <span className="hidden sm:inline-block rounded-[4px] border border-[#cacaca] px-1.5 py-0.5 text-[10px] text-[#472ba0] tracking-wider uppercase">
            PMC · PCMC
          </span>
        </Link>

        {/* Center Nav Links — Cobalt #0000ee per mixpanel.design.md */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex h-7 items-center rounded-[100px] px-3 text-xs font-normal transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-[#dad0ff]/55 text-[#15003f]"
                    : "text-[#0000ee] hover:bg-[#dad0ff]/25"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Cmd+K Secondary Pill + Ink Pill Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openCommandPalette}
            className="btn-mixpanel-secondary cursor-pointer"
            aria-label="Open global search"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden lg:inline-flex items-center rounded-[4px] border border-[#cacaca] px-1 text-[10px] text-[#797979]">
              Ctrl K
            </kbd>
          </button>

          <Link href="/projects" className="btn-mixpanel-primary hidden sm:inline-flex">
            Explore Tenders
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-8 w-8 items-center justify-center rounded-[8px] border border-[#cacaca] text-[#1f2023]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="md:hidden border-t border-[#cacaca] bg-white px-4 py-3 space-y-1.5">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex h-9 items-center rounded-[8px] px-3 text-sm font-normal ${
                  isActive
                    ? "bg-[#dad0ff]/45 text-[#15003f]"
                    : "text-[#0000ee]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-[#cacaca]/60">
            <Link
              href="/projects"
              onClick={() => setMobileOpen(false)}
              className="btn-mixpanel-primary w-full justify-center"
            >
              Explore Tenders
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
