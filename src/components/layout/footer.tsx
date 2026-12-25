import React from "react";
import Image from "next/image";
import Link from "next/link";
import { withBasePath } from "@/lib/base-path";

export function Footer() {
  return (
    <footer className="footer-gradient border-t border-[#cacaca] text-[#1f2023]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4 max-w-xl">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full overflow-hidden border border-[#cacaca]/80 bg-[#fff0ed] shrink-0 mt-0.5">
            <Image
              src={withBasePath("/logo.webp")}
              alt="CivicPulse PMC · PCMC Emblem"
              width={48}
              height={48}
              className="h-full w-full object-cover scale-[1.08]"
            />
          </span>
          <div className="space-y-1.5">
            <span className="eyebrow-label text-[#472ba0] block">
              Civic Infrastructure Intelligence
            </span>
            <p className="text-sm text-[#1f2023]">
              CivicPulse tracks public works, municipal tenders, contractor compliance, and
              ward-level capital expenditure across PMC (Pune Municipal Corporation) and PCMC
              (Pimpri-Chinchwad Municipal Corporation).
            </p>
            <p className="text-xs text-[#797979]">
              All figures formatted in Indian Rupees (INR Lakhs / Crores). Press{" "}
              <kbd className="rounded-[4px] border border-[#cacaca] bg-white px-1.5 py-0.5 text-[10px] text-[#1f2023]">
                Ctrl + K
              </kbd>{" "}
              anywhere to jump to a tender, contractor, or ward.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <Link href="/" className="text-[#0000ee] hover:underline">
            Executive Overview
          </Link>
          <Link href="/projects" className="text-[#0000ee] hover:underline">
            Projects Explorer
          </Link>
          <Link href="/contractors" className="text-[#0000ee] hover:underline">
            Contractors
          </Link>
          <Link href="/map" className="text-[#0000ee] hover:underline">
            Geo Map
          </Link>
          <Link href="/analytics" className="text-[#0000ee] hover:underline">
            Analytics
          </Link>
        </div>
      </div>
    </footer>
  );
}
