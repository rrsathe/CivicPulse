import React from "react";
import Link from "next/link";
import { FilterX } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  onReset?: () => void;
  resetHref?: string;
  resetLabel?: string;
}

export function EmptyState({
  title = "No matching records found",
  description = "Adjust or clear your active municipality, department, or search filters to view all civic records.",
  onReset,
  resetHref,
  resetLabel = "Reset Filters",
}: EmptyStateProps) {
  return (
    <div className="card-hairline p-10 text-center flex flex-col items-center justify-center gap-3">
      <div className="h-11 w-11 rounded-full bg-[#dad0ff]/40 text-[#472ba0] flex items-center justify-center">
        <FilterX className="h-5 w-5" />
      </div>
      <h3 className="heading-md text-[#1f2023] font-normal">{title}</h3>
      <p className="text-sm text-[#797979] max-w-md">{description}</p>
      {onReset ? (
        <button
          type="button"
          onClick={onReset}
          className="btn-mixpanel-primary mt-1 cursor-pointer"
        >
          {resetLabel}
        </button>
      ) : resetHref ? (
        <Link href={resetHref} className="btn-mixpanel-primary mt-1">
          {resetLabel}
        </Link>
      ) : null}
    </div>
  );
}
