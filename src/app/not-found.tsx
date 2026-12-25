import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-20">
      <div className="card-hairline p-8 space-y-4">
        <span className="eyebrow-label block text-[#472ba0]">404 · Record Not Found</span>
        <h1 className="display-md text-[#1f2023]">
          This municipal record does not exist
        </h1>
        <p className="text-sm text-[#797979]">
          The requested tender, contractor profile, or dashboard route could not be located in the PMC / PCMC registry.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link href="/" className="btn-mixpanel-primary">
            Executive Overview
          </Link>
          <Link href="/projects" className="btn-mixpanel-secondary">
            Browse All Projects
          </Link>
        </div>
      </div>
    </div>
  );
}
