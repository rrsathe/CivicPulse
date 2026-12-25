"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, Download, RotateCcw, Search } from "lucide-react";
import type { Contractor } from "@/types/domain";
import {
  COMPLIANCE_STATUSES,
  DEPARTMENTS,
  MUNICIPALITIES,
  REGISTRATION_CLASSES,
} from "@/types/domain";
import type { ContractorFilters, ContractorSortKey } from "@/types/filters";
import { filterContractors } from "@/lib/data/selectors";
import { exportToCsv, exportToJson } from "@/lib/export";
import { formatInrCompact, formatInrExact, formatPct } from "@/lib/format";
import {
  buildSearchQuery,
  readQueryEnum,
  readQueryString,
} from "@/lib/url-params";
import { ComplianceStatusBadge, MunicipalityBadge } from "@/components/ui/badges";
import { EmptyState } from "@/components/ui/empty-state";
import { ChartCardSkeleton } from "@/components/ui/skeleton";

const ContractorRiskMatrix = dynamic(
  () =>
    import("@/components/charts/contractor-risk-matrix").then(
      (m) => m.ContractorRiskMatrix
    ),
  { loading: () => <ChartCardSkeleton heightClass="h-[340px]" /> }
);

interface ContractorsExplorerProps {
  contractors: Contractor[];
}

const columnHelper = createColumnHelper<Contractor>();

export function ContractorsExplorer({
  contractors,
}: ContractorsExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlFilters: ContractorFilters = useMemo(
    () => ({
      q: readQueryString(searchParams, "q"),
      registrationClass: readQueryEnum(
        searchParams,
        "class",
        ["All", ...REGISTRATION_CLASSES] as const,
        "All"
      ),
      complianceStatus: readQueryEnum(
        searchParams,
        "compliance",
        ["All", ...COMPLIANCE_STATUSES] as const,
        "All"
      ),
      municipality: readQueryEnum(
        searchParams,
        "municipality",
        ["All", ...MUNICIPALITIES] as const,
        "All"
      ),
      specialization: readQueryEnum(
        searchParams,
        "specialization",
        ["All", ...DEPARTMENTS] as const,
        "All"
      ),
      sortBy: readQueryEnum(
        searchParams,
        "sortBy",
        ["value", "onTime", "quality", "delay", "overrun"] as const,
        "value"
      ) as ContractorSortKey,
    }),
    [searchParams]
  );

  const [searchDraft, setSearchDraft] = useState<string | null>(null);
  const searchInput = searchDraft ?? urlFilters.q;
  const [sorting, setSorting] = useState<SortingState>([]);

  const filtered = useMemo(
    () =>
      filterContractors(contractors, {
        ...urlFilters,
        q: searchInput,
      }),
    [contractors, urlFilters, searchInput]
  );

  const updateUrlParams = (updates: Record<string, string>) => {
    if ("q" in updates) {
      setSearchDraft(null);
    }
    const qs = buildSearchQuery(updates, new URLSearchParams(searchParams.toString()));
    router.push(`${pathname}${qs}`, { scroll: false });
  };

  const resetAll = () => {
    setSearchDraft(null);
    router.push(pathname, { scroll: false });
  };

  const hasFilters =
    searchInput.trim() !== "" ||
    urlFilters.registrationClass !== "All" ||
    urlFilters.complianceStatus !== "All" ||
    urlFilters.municipality !== "All" ||
    urlFilters.specialization !== "All";

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: "rank",
        header: "Rank",
        cell: (info) => (
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#dad0ff]/45 text-[11px] text-[#15003f] tabular-nums">
            {info.row.index + 1}
          </span>
        ),
      }),
      columnHelper.accessor("name", {
        header: "Contractor & Class",
        cell: (info) => {
          const c = info.row.original;
          return (
            <div className="min-w-[210px] space-y-1">
              <Link
                href={`/contractors/${c.id}`}
                className="text-sm text-[#1f2023] hover:text-[#0000ee] hover:underline block"
              >
                {c.name}
              </Link>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#797979]">
                <span>{c.registrationClass}</span>
                <span>·</span>
                <span className="tabular-nums">{c.vendorCode}</span>
                {c.municipalities.map((m) => (
                  <MunicipalityBadge key={m} municipality={m} />
                ))}
              </div>
            </div>
          );
        },
      }),
      columnHelper.accessor("complianceStatus", {
        header: "Compliance",
        cell: (info) => <ComplianceStatusBadge status={info.getValue()} />,
      }),
      columnHelper.accessor("totalRevisedValue", {
        header: "Portfolio Value",
        cell: (info) => {
          const c = info.row.original;
          return (
            <div
              title={formatInrExact(c.totalRevisedValue)}
              className="tabular-nums whitespace-nowrap"
            >
              <div className="text-sm text-[#1f2023]">
                {formatInrCompact(c.totalRevisedValue)}
              </div>
              <div className="text-[11px] text-[#797979]">
                {c.totalProjects} projects ({c.activeProjects} active)
              </div>
            </div>
          );
        },
      }),
      columnHelper.accessor("onTimeDeliveryRatePct", {
        header: "On-Time Rate",
        cell: (info) => {
          const val = info.getValue();
          return (
            <span
              className={`text-xs tabular-nums ${
                val < 65 ? "text-[#661d2d]" : "text-[#1f2023]"
              }`}
            >
              {formatPct(val)}
            </span>
          );
        },
      }),
      columnHelper.accessor("avgCostOverrunPct", {
        header: "Avg Overrun",
        cell: (info) => {
          const val = info.getValue();
          return (
            <span
              className={`text-xs tabular-nums ${
                val > 10 ? "text-[#661d2d]" : "text-[#1f2023]"
              }`}
            >
              {val > 0 ? "+" : ""}
              {formatPct(val)}
            </span>
          );
        },
      }),
      columnHelper.accessor("avgDelayDays", {
        header: "Avg Delay",
        cell: (info) => (
          <span className="text-xs text-[#1f2023] tabular-nums">
            {info.getValue()} days
          </span>
        ),
      }),
      columnHelper.accessor("avgQualityScore", {
        header: "Quality",
        cell: (info) => (
          <span className="text-xs text-[#1f2023] tabular-nums">
            {info.getValue().toFixed(1)}/100
          </span>
        ),
      }),
    ],
    []
  );

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const handleExportCsv = () => {
    exportToCsv(
      filtered,
      [
        { header: "Vendor Code", accessor: (r) => r.vendorCode },
        { header: "Name", accessor: (r) => r.name },
        { header: "Class", accessor: (r) => r.registrationClass },
        { header: "Compliance", accessor: (r) => r.complianceStatus },
        { header: "Total Projects", accessor: (r) => r.totalProjects },
        { header: "Revised Value (INR Lakhs)", accessor: (r) => r.totalRevisedValue },
        { header: "On-Time Rate %", accessor: (r) => r.onTimeDeliveryRatePct },
        { header: "Avg Cost Overrun %", accessor: (r) => r.avgCostOverrunPct },
        { header: "Avg Delay Days", accessor: (r) => r.avgDelayDays },
        { header: "Avg Quality Score", accessor: (r) => r.avgQualityScore },
      ],
      "pcmc-pmc-contractors"
    );
  };

  return (
    <div className="space-y-6">
      {/* Filter & Ranking Bar */}
      <div className="card-hairline p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-[#797979] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchDraft(e.target.value)}
              onBlur={() => updateUrlParams({ q: searchInput })}
              onKeyDown={(e) => {
                if (e.key === "Enter") updateUrlParams({ q: searchInput });
              }}
              placeholder="Search contractor name, vendor code, HQ..."
              className="text-input-mixpanel h-9 w-full pl-9 pr-3 text-xs"
            />
          </div>

          <select
            aria-label="Filter by Registration Class"
            value={urlFilters.registrationClass}
            onChange={(e) => updateUrlParams({ class: e.target.value })}
            className="text-input-mixpanel h-9 px-2.5 text-xs cursor-pointer"
          >
            <option value="All">All Classes</option>
            {REGISTRATION_CLASSES.map((rc) => (
              <option key={rc} value={rc}>
                {rc}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Compliance Status"
            value={urlFilters.complianceStatus}
            onChange={(e) => updateUrlParams({ compliance: e.target.value })}
            className="text-input-mixpanel h-9 px-2.5 text-xs cursor-pointer"
          >
            <option value="All">All Compliance</option>
            {COMPLIANCE_STATUSES.map((cs) => (
              <option key={cs} value={cs}>
                {cs}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Municipality"
            value={urlFilters.municipality}
            onChange={(e) => updateUrlParams({ municipality: e.target.value })}
            className="text-input-mixpanel h-9 px-2.5 text-xs cursor-pointer"
          >
            <option value="All">All Corporations</option>
            {MUNICIPALITIES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Specialization"
            value={urlFilters.specialization}
            onChange={(e) => updateUrlParams({ specialization: e.target.value })}
            className="text-input-mixpanel h-9 px-2.5 text-xs cursor-pointer"
          >
            <option value="All">All Specializations</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#797979]">Rank by:</span>
            {(
              [
                ["value", "Contract Value"],
                ["onTime", "On-Time %"],
                ["quality", "Quality Score"],
                ["delay", "Delay Exposure"],
                ["overrun", "Cost Overrun"],
              ] as Array<[ContractorSortKey, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => updateUrlParams({ sortBy: key })}
                className={`h-7 rounded-[100px] px-3 text-xs cursor-pointer transition-colors ${
                  urlFilters.sortBy === key
                    ? "bg-[#15003f] text-white"
                    : "border border-[#cacaca] text-[#1f2023] hover:border-[#7856ff]"
                }`}
              >
                {label}
              </button>
            ))}

            {hasFilters ? (
              <button
                type="button"
                onClick={resetAll}
                className="btn-mixpanel-secondary cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="btn-mixpanel-secondary cursor-pointer"
            >
              <Download className="h-3 w-3" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              onClick={() => exportToJson(filtered, "pcmc-pmc-contractors")}
              className="btn-mixpanel-secondary cursor-pointer"
            >
              <Download className="h-3 w-3" />
              <span>JSON</span>
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState onReset={resetAll} />
      ) : (
        <>
          <ContractorRiskMatrix contractors={filtered} />

          {/* Mobile Card List */}
          <div className="md:hidden space-y-3">
            {filtered.map((c, idx) => (
              <div key={c.id} className="card-hairline p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#dad0ff]/45 text-[11px] text-[#15003f] tabular-nums shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/contractors/${c.id}`}
                        className="text-sm text-[#1f2023] hover:text-[#0000ee] hover:underline block break-words"
                      >
                        {c.name}
                      </Link>
                      <div className="text-[11px] text-[#797979] mt-0.5">
                        {c.registrationClass} · {c.vendorCode}
                      </div>
                    </div>
                  </div>
                  <ComplianceStatusBadge status={c.complianceStatus} />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {c.municipalities.map((m) => (
                    <MunicipalityBadge key={m} municipality={m} />
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs pt-1 border-t border-[#cacaca]/60 tabular-nums">
                  <div>
                    <span className="text-[10px] uppercase tracking-[1.2px] text-[#797979] block">
                      Portfolio
                    </span>
                    <span className="text-[#1f2023]">
                      {formatInrCompact(c.totalRevisedValue)}
                    </span>
                    <span className="text-[11px] text-[#797979] block">
                      {c.totalProjects} works ({c.activeProjects} active)
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-[1.2px] text-[#797979] block">
                      On-Time / Delay
                    </span>
                    <span
                      className={
                        c.onTimeDeliveryRatePct < 65
                          ? "text-[#661d2d]"
                          : "text-[#1f2023]"
                      }
                    >
                      {formatPct(c.onTimeDeliveryRatePct)}
                    </span>
                    <span className="text-[11px] text-[#797979] block">
                      Avg {c.avgDelayDays}d delay
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-[1.2px] text-[#797979] block">
                      Avg Overrun
                    </span>
                    <span
                      className={
                        c.avgCostOverrunPct > 10
                          ? "text-[#661d2d]"
                          : "text-[#1f2023]"
                      }
                    >
                      {c.avgCostOverrunPct > 0 ? "+" : ""}
                      {formatPct(c.avgCostOverrunPct)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-[1.2px] text-[#797979] block">
                      Quality Score
                    </span>
                    <span className="text-[#1f2023]">
                      {c.avgQualityScore.toFixed(1)}/100
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block card-hairline overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  {table.getHeaderGroups().map((hg) => (
                    <tr
                      key={hg.id}
                      className="border-b border-[#cacaca] bg-[#dad0ff]/15"
                    >
                      {hg.headers.map((header) => (
                        <th
                          key={header.id}
                          className="px-4 py-3 text-[11px] uppercase tracking-[1.4px] font-medium text-[#472ba0] whitespace-nowrap"
                        >
                          {header.isPlaceholder ? null : (
                            <button
                              type="button"
                              onClick={header.column.getToggleSortingHandler()}
                              className="inline-flex items-center gap-1 cursor-pointer hover:text-[#15003f]"
                            >
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                              <ArrowUpDown className="h-3 w-3 opacity-60" />
                            </button>
                          )}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody className="divide-y divide-[#cacaca]/60">
                  {table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-[#dad0ff]/12 transition-colors align-top"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-4 py-3.5">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
