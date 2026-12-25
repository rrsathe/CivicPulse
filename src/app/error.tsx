"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-20">
      <div className="card-hairline p-8 space-y-4">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#ffd7cf] text-[#661d2d]">
          <AlertCircle className="h-5 w-5" />
        </div>
        <span className="eyebrow-label block text-[#661d2d]">
          Runtime Exception
        </span>
        <h1 className="display-md text-[#1f2023]">
          Unable to render civic intelligence view
        </h1>
        <p className="text-sm text-[#797979]">
          {error.message || "An unexpected error occurred while aggregating municipal project records."}
        </p>
        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="btn-mixpanel-primary cursor-pointer"
          >
            Try Again
          </button>
          <Link href="/" className="btn-mixpanel-secondary">
            Return to Overview
          </Link>
        </div>
      </div>
    </div>
  );
}
