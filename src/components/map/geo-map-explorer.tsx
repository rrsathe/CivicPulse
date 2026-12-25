"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Layers, MapPin, RotateCcw, X } from "lucide-react";
import type { Contractor, PublicProject, WardSummary } from "@/types/domain";
import { DEPARTMENTS, MUNICIPALITIES, PROJECT_STATUSES } from "@/types/domain";
import type { MapColorMode, MapFilters } from "@/types/filters";
import { filterProjects } from "@/lib/data/selectors";
import { formatInrCompact, formatVariancePct } from "@/lib/format";
import {
  MUNICIPALITY_CHART_COLORS,
  PROJECT_STATUS_CHART_COLORS,
} from "@/lib/theme";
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
} from "@/components/ui/badges";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressPair } from "@/components/ui/progress-pair";
import { CivicMapWrapper } from "@/components/map/civic-map-wrapper";

interface GeoMapExplorerProps {
  projects: PublicProject[];
  contractors: Contractor[];
  wards: WardSummary[];
}

export function GeoMapExplorer({
  projects,
  contractors,
  wards,
}: GeoMapExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlFilters: MapFilters = useMemo(
    () => ({
      municipality: readQueryEnum(
        searchParams,
        "municipality",
        ["All", ...MUNICIPALITIES] as const,
        "All"
      ),
      department: readQueryEnum(
        searchParams,
        "department",
        ["All", ...DEPARTMENTS] as const,
        "All"
      ),
      ward: readQueryString(searchParams, "ward", "All"),
      delayedOnly: readQueryBool(searchParams, "delayedOnly"),
      colorBy: readQueryEnum(
        searchParams,
        "colorBy",
        ["status", "municipality"] as const,
        "status"
      ) as MapColorMode,
      showCorridors: searchParams.get("showCorridors") !== "0",
    }),
    [searchParams]
  );

  const [selectedProject, setSelectedProject] = useState<PublicProject | null>(
    null
  );
  const drawerRef = useRef<HTMLElement>(null);

  const handleSelectProject = (project: PublicProject) => {
    setSelectedProject(project);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setTimeout(() => {
        drawerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 60);
    }
  };

  const contractorsById = useMemo(
    () => new Map(contractors.map((c) => [c.id, c])),
    [contractors]
  );

  const filtered = useMemo(
    () => filterProjects(projects, urlFilters),
    [projects, urlFilters]
  );

  const updateUrl = (updates: Record<string, string | boolean>) => {
    const qs = buildSearchQuery(
      updates,
      new URLSearchParams(searchParams.toString())
    );
    router.push(`${pathname}${qs}`, { scroll: false });
  };

  const resetAll = () => {
    setSelectedProject(null);
    router.push(pathname, { scroll: false });
  };

  const hasFilters =
    urlFilters.municipality !== "All" ||
    urlFilters.department !== "All" ||
    urlFilters.ward !== "All" ||
    urlFilters.delayedOnly;

  const selectedContractor = selectedProject
    ? contractorsById.get(selectedProject.contractorId)
    : undefined;

  return (
    <div className="space-y-5">
      {/* Layer Control Bar */}
      <div className="card-hairline p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["All", ...MUNICIPALITIES] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => updateUrl({ municipality: m, ward: "All" })}
              className={`h-7 rounded-[100px] px-3.5 text-xs cursor-pointer transition-colors ${
                urlFilters.municipality === m
                  ? "bg-[#15003f] text-white"
                  : "border border-[#cacaca] text-[#1f2023] hover:border-[#7856ff]"
              }`}
            >
              {m === "All" ? "All Corporations" : m}
            </button>
          ))}

          <select
            aria-label="Filter map by Department"
            value={urlFilters.department}
            onChange={(e) => updateUrl({ department: e.target.value })}
            className="text-input-mixpanel h-9 sm:h-8 w-full sm:w-auto px-2.5 text-xs cursor-pointer"
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter map by Ward"
            value={urlFilters.ward}
            onChange={(e) => updateUrl({ ward: e.target.value })}
            className="text-input-mixpanel h-9 sm:h-8 w-full sm:w-auto px-2.5 text-xs cursor-pointer"
          >
            <option value="All">All Wards</option>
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

          <button
            type="button"
            onClick={() =>
              updateUrl({ delayedOnly: !urlFilters.delayedOnly })
            }
            className={`h-7 rounded-[100px] px-3 text-xs cursor-pointer transition-colors ${
              urlFilters.delayedOnly
                ? "bg-[#661d2d] text-white"
                : "border border-[#cacaca] text-[#1f2023] hover:border-[#7856ff]"
            }`}
          >
            Delayed Only
          </button>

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

        {/* Color Mode & Corridor Toggle */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1 text-xs text-[#797979]">
            <Layers className="h-3.5 w-3.5" />
            <span>Color by:</span>
          </div>
          {(["status", "municipality"] as MapColorMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => updateUrl({ colorBy: mode })}
              className={`h-7 rounded-[100px] px-3 text-xs capitalize cursor-pointer ${
                urlFilters.colorBy === mode
                  ? "bg-[#7856ff] text-white"
                  : "border border-[#cacaca] text-[#1f2023]"
              }`}
            >
              {mode}
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              updateUrl({ showCorridors: !urlFilters.showCorridors })
            }
            className={`h-7 rounded-[100px] px-3 text-xs cursor-pointer ${
              urlFilters.showCorridors
                ? "bg-[#dad0ff]/60 text-[#15003f] border border-[#9074ff]"
                : "border border-[#cacaca] text-[#797979]"
            }`}
          >
            Corridors {urlFilters.showCorridors ? "On" : "Off"}
          </button>
        </div>
      </div>

      {/* Live Map Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {urlFilters.colorBy === "status"
            ? PROJECT_STATUSES.map((s) => (
                <span key={s} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        PROJECT_STATUS_CHART_COLORS[s] ?? "#7856ff",
                    }}
                  />
                  <span className="text-[#1f2023]">{s}</span>
                </span>
              ))
            : MUNICIPALITIES.map((m) => (
                <span key={m} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: MUNICIPALITY_CHART_COLORS[m],
                    }}
                  />
                  <span className="text-[#1f2023]">{m}</span>
                </span>
              ))}
        </div>
        <span className="text-[#797979]">
          Showing {filtered.length} mapped projects · Zoom in to expand clusters
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState onReset={resetAll} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className={
              selectedProject ? "lg:col-span-8 min-w-0" : "lg:col-span-12 min-w-0"
            }
          >
            <CivicMapWrapper
              projects={filtered}
              colorBy={urlFilters.colorBy}
              showCorridors={urlFilters.showCorridors}
              selectedProjectId={selectedProject?.id ?? null}
              onSelectProject={handleSelectProject}
            />
          </div>

          {selectedProject ? (
            <aside ref={drawerRef} className="lg:col-span-4 card-hairline p-4 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <MunicipalityBadge municipality={selectedProject.municipality} />
                  <span className="text-xs text-[#797979] tabular-nums">
                    {selectedProject.tenderId}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="h-7 w-7 rounded-full border border-[#cacaca] inline-flex items-center justify-center text-[#1f2023] hover:border-[#7856ff] cursor-pointer"
                  aria-label="Close project details"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <ProjectStatusBadge status={selectedProject.status} />
                  <DelayBadge delayDays={selectedProject.delayDays} />
                </div>
                <h3 className="heading-md text-[#1f2023] font-normal">
                  {selectedProject.title}
                </h3>
                <p className="text-xs text-[#797979] flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {selectedProject.wardName} · {selectedProject.department}
                  </span>
                </p>
              </div>

              <p className="text-xs text-[#1f2023]/85 leading-relaxed">
                {selectedProject.description}
              </p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-[8px] border border-[#cacaca] p-3">
                  <span className="text-[#797979] block">Revised Cost</span>
                  <span className="text-sm text-[#1f2023] tabular-nums">
                    {formatInrCompact(selectedProject.revisedCost)}
                  </span>
                  <span className="text-[11px] text-[#797979] block">
                    {formatVariancePct(
                      selectedProject.revisedCost,
                      selectedProject.awardedCost
                    )}{" "}
                    vs award
                  </span>
                </div>
                <div className="rounded-[8px] border border-[#cacaca] p-3">
                  <span className="text-[#797979] block">Spent To Date</span>
                  <span className="text-sm text-[#1f2023] tabular-nums">
                    {formatInrCompact(selectedProject.expenditureToDate)}
                  </span>
                  <span className="text-[11px] text-[#797979] block">
                    {selectedProject.fundingSource}
                  </span>
                </div>
              </div>

              <ProgressPair
                physicalPct={selectedProject.physicalProgressPct}
                financialPct={selectedProject.financialProgressPct}
              />

              {selectedContractor ? (
                <div className="rounded-[8px] bg-[#dad0ff]/20 border border-[#cacaca] p-3 text-xs space-y-1">
                  <span className="text-[#797979] block">Assigned Contractor</span>
                  <Link
                    href={`/contractors/${selectedContractor.id}`}
                    className="text-[#0000ee] hover:underline block"
                  >
                    {selectedContractor.name}
                  </Link>
                </div>
              ) : null}

              <div className="pt-1 flex items-center justify-between gap-2">
                <Link
                  href={`/projects/${selectedProject.id}`}
                  className="btn-mixpanel-primary w-full justify-center"
                >
                  <span>Open Full Audit</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </aside>
          ) : null}
        </div>
      )}
    </div>
  );
}
