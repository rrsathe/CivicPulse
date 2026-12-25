"use client";

import React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { DEPARTMENTS, FISCAL_YEARS } from "@/types/domain";
import type {
  DepartmentFilter,
  FiscalYearFilter,
  MunicipalityFilter,
} from "@/types/filters";
import { buildSearchQuery } from "@/lib/url-params";

interface OverviewFiltersProps {
  municipality: MunicipalityFilter;
  fy: FiscalYearFilter;
  department: DepartmentFilter;
}

const MUNICIPALITY_TABS: MunicipalityFilter[] = ["All", "PMC", "PCMC"];

export function OverviewFilters({
  municipality,
  fy,
  department,
}: OverviewFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const updateFilter = (updates: Record<string, string>) => {
    const qs = buildSearchQuery(updates, new URLSearchParams(searchParams.toString()));
    router.push(`${pathname}${qs}`, { scroll: false });
  };

  const resetAll = () => {
    router.push(pathname, { scroll: false });
  };

  const hasFilters = municipality !== "All" || fy !== "All" || department !== "All";

  return (
    <div className="card-hairline p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
      {/* Municipality Pill Switcher */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-xs text-[#797979] mr-1">Corporation:</span>
        {MUNICIPALITY_TABS.map((tab) => {
          const active = municipality === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => updateFilter({ municipality: tab })}
              className={`h-7 rounded-[100px] px-3.5 text-xs font-normal transition-colors cursor-pointer ${
                active
                  ? "bg-[#15003f] text-white"
                  : "border border-[#cacaca] bg-white text-[#1f2023] hover:border-[#7856ff]"
              }`}
            >
              {tab === "All" ? "All (PMC + PCMC)" : tab}
            </button>
          );
        })}
      </div>

      {/* Fiscal Year + Department Selects */}
      <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5">
        <select
          aria-label="Filter by Fiscal Year"
          value={fy}
          onChange={(e) => updateFilter({ fy: e.target.value })}
          className="text-input-mixpanel h-9 w-full sm:w-auto px-3 text-xs cursor-pointer"
        >
          <option value="All">All Fiscal Years</option>
          {FISCAL_YEARS.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Department"
          value={department}
          onChange={(e) => updateFilter({ department: e.target.value })}
          className="text-input-mixpanel h-9 w-full sm:w-auto px-3 text-xs cursor-pointer"
        >
          <option value="All">All Departments</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>

        {hasFilters ? (
          <button
            type="button"
            onClick={resetAll}
            className="btn-mixpanel-secondary w-full sm:w-auto cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
