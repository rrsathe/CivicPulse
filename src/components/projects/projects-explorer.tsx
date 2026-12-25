"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  type VisibilityState,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  LayoutGrid,
  RotateCcw,
  Search,
  Table2,
} from "lucide-react";
import type { Contractor, PublicProject, WardSummary } from "@/types/domain";
import {
  DEPARTMENTS,
  FISCAL_YEARS,
  MUNICIPALITIES,
  PROJECT_STATUSES,
} from "@/types/domain";
import type { ProjectExplorerFilters } from "@/types/filters";
import { filterProjects } from "@/lib/data/selectors";
import { exportToCsv, exportToJson } from "@/lib/export";
import { formatInrCompact, formatInrExact } from "@/lib/format";
import {
  buildSearchQuery,
  readQueryBool,
  readQueryEnum,
  readQueryString,
} from "@/lib/url-params";
import {
  DelayBadge,
  MunicipalityBadge,
  ProjectStatusBadge,
  VarianceBadge,
} from "@/components/ui/badges";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressPair } from "@/components/ui/progress-pair";

interface ProjectsExplorerProps {
  projects: PublicProject[];
  contractors: Contractor[];
  wards: WardSummary[];
}

const columnHelper = createColumnHelper<PublicProject>();

export function ProjectsExplorer({
  projects,
  contractors,
  wards,
}: ProjectsExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlFilters: ProjectExplorerFilters = useMemo(
    () => ({
      q: readQueryString(searchParams, "q"),
      municipality: readQueryEnum(
        searchParams,
        "municipality",
        ["All", ...MUNICIPALITIES] as const,
        "All"
      ),
      ward: readQueryString(searchParams, "ward", "All"),
      department: readQueryEnum(
        searchParams,
        "department",
        ["All", ...DEPARTMENTS] as const,
        "All"
      ),
      status: readQueryEnum(
        searchParams,
        "status",
        ["All", ...PROJECT_STATUSES] as const,
        "All"
      ),
      contractor: readQueryString(searchParams, "contractor", "All"),
      fy: readQueryEnum(
        searchParams,
        "fy",
        ["All", ...FISCAL_YEARS] as const,
        "All"
      ),
      delayedOnly: readQueryBool(searchParams, "delayedOnly"),
      overrunOnly: readQueryBool(searchParams, "overrunOnly"),
      view: readQueryEnum(searchParams, "view", ["table", "cards"] as const, "table"),
    }),
    [searchParams]
  );

  const [searchDraft, setSearchDraft] = useState<string | null>(null);
  const searchInput = searchDraft ?? urlFilters.q;
  const [sorting, setSorting] = useState<SortingState>([
    { id: "revisedCost", desc: true },
  ]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [showColumnMenu, setShowColumnMenu] = useState(false);

  const contractorsById = useMemo(
    () => new Map(contractors.map((c) => [c.id, c])),
    [contractors]
  );

  const filteredProjects = useMemo(
    () =>
      filterProjects(projects, {
        ...urlFilters,
        q: searchInput,
      }),
    [projects, urlFilters, searchInput]
  );

  const filteredTotals = useMemo(() => {
    const totalRevised = filteredProjects.reduce((acc, p) => acc + p.revisedCost, 0);
    const totalSpent = filteredProjects.reduce((acc, p) => acc + p.expenditureToDate, 0);
    const mismatchCount = filteredProjects.filter(
      (p) => p.financialProgressPct - p.physicalProgressPct >= 15
    ).length;
    return { totalRevised, totalSpent, mismatchCount };
  }, [filteredProjects]);

  const updateUrlParams = (updates: Record<string, string | boolean>) => {
    if ("q" in updates) {
      setSearchDraft(null);
    }
    const qs = buildSearchQuery(updates, new URLSearchParams(searchParams.toString()));
    router.push(`${pathname}${qs}`, { scroll: false });
  };

  const resetAllFilters = () => {
    setSearchDraft(null);
    router.push(pathname, { scroll: false });
  };

  const hasActiveFilters =
    searchInput.trim() !== "" ||
    urlFilters.municipality !== "All" ||
    urlFilters.ward !== "All" ||
    urlFilters.department !== "All" ||
    urlFilters.status !== "All" ||
    urlFilters.contractor !== "All" ||
    urlFilters.fy !== "All" ||
    urlFilters.delayedOnly ||
    urlFilters.overrunOnly;

  const columns = useMemo(
    () => [
      columnHelper.accessor("tenderId", {
        header: "Tender & Project",
        cell: (info) => {
          const p = info.row.original;
          return (
            <div className="min-w-[230px] max-w-[320px] space-y-1">
              <div className="flex items-center gap-2">
                <MunicipalityBadge municipality={p.municipality} />
                <span className="text-[11px] text-[#797979] tabular-nums">
                  {p.tenderId}
                </span>
              </div>
              <Link
                href={`/projects/${p.id}`}
                className="block text-sm text-[#1f2023] hover:text-[#0000ee] hover:underline leading-snug"
              >
                {p.title}
              </Link>
              <div className="text-[11px] text-[#797979]">
                {p.wardName} · {p.department}
              </div>
            </div>
          );
        },
      }),
      columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => <ProjectStatusBadge status={info.getValue()} />,
      }),
      columnHelper.accessor("contractorId", {
        header: "Contractor",
        cell: (info) => {
          const c = contractorsById.get(info.getValue());
          if (!c) return <span className="text-xs text-[#797979]">—</span>;
          return (
            <div className="min-w-[160px] max-w-[210px]">
              <Link
                href={`/contractors/${c.id}`}
                className="text-xs text-[#0000ee] hover:underline block truncate"
              >
                {c.name}
              </Link>
              <span className="text-[11px] text-[#797979]">{c.registrationClass}</span>
            </div>
          );
        },
      }),
      columnHelper.accessor("revisedCost", {
        header: "Budget & Variance",
        cell: (info) => {
          const p = info.row.original;
          return (
            <div
              title={`Sanctioned: ${formatInrExact(p.revisedCost)} | Spent: ${formatInrExact(p.expenditureToDate)}`}
              className="space-y-1 tabular-nums whitespace-nowrap"
            >
              <div className="text-sm text-[#1f2023]">
                {formatInrCompact(p.revisedCost)}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[#797979]">
                <span>Spent {formatInrCompact(p.expenditureToDate)}</span>
                <VarianceBadge revised={p.revisedCost} awarded={p.awardedCost} />
              </div>
            </div>
          );
        },
      }),
      columnHelper.accessor("physicalProgressPct", {
        header: "Physical vs Financial",
        cell: (info) => {
          const p = info.row.original;
          return (
            <ProgressPair
              physicalPct={p.physicalProgressPct}
              financialPct={p.financialProgressPct}
              compact
            />
          );
        },
      }),
      columnHelper.accessor("delayDays", {
        header: "Schedule",
        cell: (info) => <DelayBadge delayDays={info.getValue()} />,
      }),
    ],
    [contractorsById]
  );

  const table = useReactTable({
    data: filteredProjects,
    columns,
    state: {
      sorting,
      columnVisibility,
    },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 12,
      },
    },
  });

  const handleExportCsv = () => {
    exportToCsv(
      filteredProjects,
      [
        { header: "Tender ID", accessor: (r) => r.tenderId },
        { header: "Title", accessor: (r) => r.title },
        { header: "Municipality", accessor: (r) => r.municipality },
        { header: "Ward", accessor: (r) => r.wardName },
        { header: "Department", accessor: (r) => r.department },
        { header: "Status", accessor: (r) => r.status },
        {
          header: "Contractor",
          accessor: (r) => contractorsById.get(r.contractorId)?.name ?? r.contractorId,
        },
        { header: "Awarded Cost (INR Lakhs)", accessor: (r) => r.awardedCost },
        { header: "Revised Cost (INR Lakhs)", accessor: (r) => r.revisedCost },
        { header: "Expenditure (INR Lakhs)", accessor: (r) => r.expenditureToDate },
        { header: "Physical Progress %", accessor: (r) => r.physicalProgressPct },
        { header: "Financial Progress %", accessor: (r) => r.financialProgressPct },
        { header: "Delay Days", accessor: (r) => r.delayDays },
        { header: "Delay Reason", accessor: (r) => r.delayReason ?? "" },
      ],
      "pcmc-pmc-public-projects"
    );
  };

  return (
    <div className="space-y-5">
      {/* Multi-Facet Filter Bar */}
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
              placeholder="Search title, tender ID, ward..."
              className="text-input-mixpanel h-9 w-full pl-9 pr-3 text-xs"
            />
          </div>

          <select
            aria-label="Filter by Municipality"
            value={urlFilters.municipality}
            onChange={(e) => updateUrlParams({ municipality: e.target.value, ward: "All" })}
            className="text-input-mixpanel h-9 px-2.5 text-xs cursor-pointer"
          >
            <option value="All">All Municipalities</option>
            {MUNICIPALITIES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Department"
            value={urlFilters.department}
            onChange={(e) => updateUrlParams({ department: e.target.value })}
            className="text-input-mixpanel h-9 px-2.5 text-xs cursor-pointer"
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Status"
            value={urlFilters.status}
            onChange={(e) => updateUrlParams({ status: e.target.value })}
            className="text-input-mixpanel h-9 px-2.5 text-xs cursor-pointer"
          >
            <option value="All">All Statuses</option>
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Ward"
            value={urlFilters.ward}
            onChange={(e) => updateUrlParams({ ward: e.target.value })}
            className="text-input-mixpanel h-9 px-2.5 text-xs cursor-pointer"
          >
            <option value="All">All Wards ({wards.length})</option>
            {wards
              .filter(
                (w) =>
                  urlFilters.municipality === "All" ||
                  w.municipality === urlFilters.municipality
              )
              .map((w) => (
                <option key={w.id} value={w.id}>
                  {w.municipality} · {w.name}
                </option>
              ))}
          </select>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <select
              aria-label="Filter by Contractor"
              value={urlFilters.contractor}
              onChange={(e) => updateUrlParams({ contractor: e.target.value })}
              className="text-input-mixpanel h-9 sm:h-8 px-2.5 text-xs cursor-pointer w-full sm:w-auto sm:max-w-[220px]"
            >
              <option value="All">All Contractors</option>
              {contractors.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Fiscal Year"
              value={urlFilters.fy}
              onChange={(e) => updateUrlParams({ fy: e.target.value })}
              className="text-input-mixpanel h-9 sm:h-8 px-2.5 text-xs cursor-pointer w-full sm:w-auto"
            >
              <option value="All">All FYs</option>
              {FISCAL_YEARS.map((fy) => (
                <option key={fy} value={fy}>
                  {fy}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => updateUrlParams({ delayedOnly: !urlFilters.delayedOnly })}
              className={`h-7 rounded-[100px] px-3 text-xs cursor-pointer transition-colors ${
                urlFilters.delayedOnly
                  ? "bg-[#661d2d] text-white"
                  : "border border-[#cacaca] text-[#1f2023] hover:border-[#7856ff]"
              }`}
            >
              Delay &gt; 0
            </button>

            <button
              type="button"
              onClick={() => updateUrlParams({ overrunOnly: !urlFilters.overrunOnly })}
              className={`h-7 rounded-[100px] px-3 text-xs cursor-pointer transition-colors ${
                urlFilters.overrunOnly
                  ? "bg-[#472ba0] text-white"
                  : "border border-[#cacaca] text-[#1f2023] hover:border-[#7856ff]"
              }`}
            >
              Cost Overrun &gt; 0
            </button>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetAllFilters}
                className="btn-mixpanel-secondary cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            ) : null}
          </div>

          {/* Right Toolbar: View Toggle, Columns, CSV/JSON Export */}
          <div className="flex flex-wrap items-center gap-2 relative">
            <div className="inline-flex rounded-[100px] border border-[#cacaca] p-0.5 bg-white">
              <button
                type="button"
                onClick={() => updateUrlParams({ view: "table" })}
                className={`inline-flex items-center gap-1 rounded-[100px] px-2.5 h-6 text-xs cursor-pointer ${
                  urlFilters.view === "table"
                    ? "bg-[#15003f] text-white"
                    : "text-[#1f2023]"
                }`}
              >
                <Table2 className="h-3 w-3" />
                <span>Table</span>
              </button>
              <button
                type="button"
                onClick={() => updateUrlParams({ view: "cards" })}
                className={`inline-flex items-center gap-1 rounded-[100px] px-2.5 h-6 text-xs cursor-pointer ${
                  urlFilters.view === "cards"
                    ? "bg-[#15003f] text-white"
                    : "text-[#1f2023]"
                }`}
              >
                <LayoutGrid className="h-3 w-3" />
                <span>Board</span>
              </button>
            </div>

            {urlFilters.view === "table" ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowColumnMenu((prev) => !prev)}
                  className="btn-mixpanel-secondary cursor-pointer"
                >
                  <Columns3 className="h-3.5 w-3.5" />
                  <span>Columns</span>
                </button>
                {showColumnMenu ? (
                  <div className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-48 rounded-[12px] border border-[#cacaca] bg-white p-2.5 shadow-lg z-20 space-y-1.5">
                    {table.getAllLeafColumns().map((column) => (
                      <label
                        key={column.id}
                        className="flex items-center gap-2 text-xs text-[#1f2023] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={column.getIsVisible()}
                          onChange={column.getToggleVisibilityHandler()}
                          className="accent-[#7856ff]"
                        />
                        <span>{String(column.columnDef.header)}</span>
                      </label>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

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
              onClick={() => exportToJson(filteredProjects, "pcmc-pmc-public-projects")}
              className="btn-mixpanel-secondary cursor-pointer"
            >
              <Download className="h-3 w-3" />
              <span>JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-[#797979] px-1">
        <span>
          Showing <strong className="font-normal text-[#1f2023]">{filteredProjects.length}</strong>{" "}
          of {projects.length} public works
        </span>
        <span className="hidden sm:inline">Click any project title for full audit &amp; milestone timeline</span>
      </div>

      {filteredProjects.length === 0 ? (
        <EmptyState onReset={resetAllFilters} />
      ) : urlFilters.view === "cards" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProjects.map((p) => {
            const c = contractorsById.get(p.contractorId);
            return (
              <div key={p.id} className="card-hairline p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <MunicipalityBadge municipality={p.municipality} />
                      <span className="text-[11px] text-[#797979] tabular-nums">
                        {p.tenderId}
                      </span>
                    </div>
                    <ProjectStatusBadge status={p.status} />
                  </div>
                  <Link
                    href={`/projects/${p.id}`}
                    className="block text-[15px] text-[#1f2023] hover:text-[#0000ee] hover:underline leading-snug"
                  >
                    {p.title}
                  </Link>
                  <p className="text-xs text-[#797979]">
                    {p.wardName} · {p.department}
                  </p>
                </div>

                <ProgressPair
                  physicalPct={p.physicalProgressPct}
                  financialPct={p.financialProgressPct}
                />

                <div className="pt-3 border-t border-[#cacaca]/60 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="text-[#1f2023] tabular-nums">
                      {formatInrCompact(p.revisedCost)}
                    </div>
                    {c ? (
                      <Link
                        href={`/contractors/${c.id}`}
                        className="text-[11px] text-[#0000ee] hover:underline truncate block max-w-[170px]"
                      >
                        {c.name}
                      </Link>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <VarianceBadge revised={p.revisedCost} awarded={p.awardedCost} />
                    <DelayBadge delayDays={p.delayDays} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card-hairline overflow-hidden">
          <div className="md:hidden flex items-center justify-between border-b border-[#cacaca]/60 bg-[#dad0ff]/10 px-3 py-2 text-[11px] text-[#797979]">
            <span>Swipe table horizontally →</span>
            <button
              type="button"
              onClick={() => updateUrlParams({ view: "cards" })}
              className="text-[#0000ee] underline cursor-pointer"
            >
              Switch to Board
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr
                    key={headerGroup.id}
                    className="border-b border-[#cacaca] bg-[#dad0ff]/15"
                  >
                    {headerGroup.headers.map((header) => (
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
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-[#cacaca] px-4 py-3 text-xs text-[#797979]">
            <span>
              Page {table.getState().pagination.pageIndex + 1} of{" "}
              {Math.max(1, table.getPageCount())}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
                className="btn-mixpanel-secondary disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
                className="btn-mixpanel-secondary disabled:opacity-40 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filtered Totals Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <div className="rounded-[16px] bg-[#15003f] text-white p-5 space-y-1">
          <span className="eyebrow-label text-[#dad0ff] block">
            Filtered Sanctioned Value
          </span>
          <div className="text-2xl text-white tabular-nums">
            {formatInrCompact(filteredTotals.totalRevised)}
          </div>
          <p className="text-xs text-[#dad0ff]/80">
            Across {filteredProjects.length} matching tenders
          </p>
        </div>
        <div className="rounded-[16px] bg-[#15003f] text-white p-5 space-y-1">
          <span className="eyebrow-label text-[#dad0ff] block">
            Cumulative Expenditure
          </span>
          <div className="text-2xl text-[#7fe1d8] tabular-nums">
            {formatInrCompact(filteredTotals.totalSpent)}
          </div>
          <p className="text-xs text-[#dad0ff]/80">
            Booked against running RA bills
          </p>
        </div>
        <div className="rounded-[16px] bg-[#15003f] text-white p-5 space-y-1">
          <span className="eyebrow-label text-[#dad0ff] block">
            Spend-vs-Physical Anomalies
          </span>
          <div className="text-2xl text-[#ff8e75] tabular-nums">
            {filteredTotals.mismatchCount} projects
          </div>
          <p className="text-xs text-[#dad0ff]/80">
            Financial progress leads physical completion by &ge;15%
          </p>
        </div>
      </div>
    </div>
  );
}
