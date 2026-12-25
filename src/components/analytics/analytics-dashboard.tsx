"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DEPARTMENTS,
  FISCAL_YEARS,
  MUNICIPALITIES,
  type Contractor,
  type PublicProject,
  type WardSummary,
} from "@/types/domain";
import {
  computeDelayRootCauses,
  computeDepartmentBreakdown,
  computeProgressAnomalies,
  computeWardFromProjects,
  filterProjects,
} from "@/lib/data/selectors";
import { formatInrCompact } from "@/lib/format";
import { readQueryEnum } from "@/lib/url-params";
import { OverviewFilters } from "@/components/overview/overview-filters";
import { SectionHeader } from "@/components/ui/section-header";
import { EmptyState } from "@/components/ui/empty-state";
import { MunicipalityBadge } from "@/components/ui/badges";
import { ChartCardSkeleton } from "@/components/ui/skeleton";

const OverrunDistChart = dynamic(
  () => import("@/components/charts/overrun-dist-chart").then((m) => m.OverrunDistChart),
  { loading: () => <ChartCardSkeleton /> }
);

const DelayCausesChart = dynamic(
  () => import("@/components/charts/delay-causes-chart").then((m) => m.DelayCausesChart),
  { loading: () => <ChartCardSkeleton /> }
);

const AnomalyScatterChart = dynamic(
  () => import("@/components/charts/anomaly-scatter-chart").then((m) => m.AnomalyScatterChart),
  { loading: () => <ChartCardSkeleton /> }
);

const WardEquityChart = dynamic(
  () => import("@/components/charts/ward-equity-chart").then((m) => m.WardEquityChart),
  { loading: () => <ChartCardSkeleton /> }
);

interface AnalyticsDashboardProps {
  projects: PublicProject[];
  contractors: Contractor[];
  wards: WardSummary[];
}

export function AnalyticsDashboard({
  projects,
  contractors,
  wards,
}: AnalyticsDashboardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const municipality = readQueryEnum(
    searchParams,
    "municipality",
    ["All", ...MUNICIPALITIES] as const,
    "All"
  );
  const fy = readQueryEnum(
    searchParams,
    "fy",
    ["All", ...FISCAL_YEARS] as const,
    "All"
  );
  const department = readQueryEnum(
    searchParams,
    "department",
    ["All", ...DEPARTMENTS] as const,
    "All"
  );

  const filteredProjects = useMemo(
    () => filterProjects(projects, { municipality, fy, department }),
    [projects, municipality, fy, department]
  );

  const deptBreakdown = useMemo(
    () => computeDepartmentBreakdown(filteredProjects),
    [filteredProjects]
  );
  const delayCauses = useMemo(
    () => computeDelayRootCauses(filteredProjects),
    [filteredProjects]
  );
  const anomalies = useMemo(
    () => computeProgressAnomalies(filteredProjects),
    [filteredProjects]
  );
  const flaggedAnomalies = useMemo(
    () => anomalies.filter((a) => a.isAnomaly).sort((a, b) => b.gapPct - a.gapPct),
    [anomalies]
  );

  const filteredWards = useMemo(
    () =>
      wards
        .filter((w) => municipality === "All" || w.municipality === municipality)
        .map((w) => computeWardFromProjects(w, filteredProjects)),
    [wards, municipality, filteredProjects]
  );

  return (
    <div>
      {/* Above-the-Fold White Analytics Canvas */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 space-y-8">
          <SectionHeader
            eyebrow="Forensic Budget & Delay Intelligence"
            title="Cost Overruns, Delay Root Causes & Anomalies"
            description="Analyze where public capital escalates beyond tender awards, diagnose systemic delay drivers, and surface spend-vs-physical progress mismatches."
          />

          <OverviewFilters
            municipality={municipality}
            fy={fy}
            department={department}
          />

          {filteredProjects.length === 0 ? (
            <EmptyState
              title="No analytics data for the selected filters"
              description="Reset the fiscal year or department filters to inspect cost overruns and delay causes."
              onReset={() => router.push("/analytics", { scroll: false })}
            />
          ) : (
            <div className="space-y-8">
              <OverrunDistChart
                deptData={deptBreakdown}
                contractors={contractors}
              />

              <DelayCausesChart data={delayCauses} />
            </div>
          )}
        </div>
      </section>

      {/* Below-the-Fold Eggplant Anomaly Detector & Ward Equity */}
      {filteredProjects.length > 0 ? (
        <section className="eggplant-section py-16 px-4 sm:px-6">
          <div className="mx-auto max-w-[1440px] space-y-10">
            <SectionHeader
              surface="dark"
              eyebrow="Accountability & Spatial Equity"
              title="Progress anomaly detector & ward allocation"
              description="Projects above the 45° diagonal have higher financial disbursement than verified physical completion."
            />

            <AnomalyScatterChart data={anomalies} />

            {/* Flagged Anomalies Table */}
            {flaggedAnomalies.length > 0 ? (
              <div className="feature-tile p-4 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <span className="eyebrow-label text-[#ff8e75] block">
                      Audit Priority Queue
                    </span>
                    <h3 className="heading-md text-white font-normal mt-1">
                      {flaggedAnomalies.length} Projects with &ge;15% Financial-over-Physical Lead
                    </h3>
                  </div>
                </div>

                {/* Mobile Anomaly Cards */}
                <div className="md:hidden space-y-3">
                  {flaggedAnomalies.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[12px] bg-[#15003f]/70 border border-[#9074ff]/25 p-3.5 space-y-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <MunicipalityBadge municipality={item.municipality} dark />
                          <span className="text-[#dad0ff] tabular-nums truncate">
                            {item.tenderId}
                          </span>
                        </div>
                        <span className="rounded-[4px] bg-[#661d2d] border border-[#ff8e75]/40 px-2 py-0.5 text-[#ffd7cf] tabular-nums shrink-0">
                          +{item.gapPct.toFixed(1)}% lead
                        </span>
                      </div>
                      <Link
                        href={`/projects/${item.id}`}
                        className="text-sm text-white hover:text-[#9074ff] hover:underline block break-words"
                      >
                        {item.title}
                      </Link>
                      <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-[#9074ff]/15 tabular-nums">
                        <div>
                          <span className="text-[10px] text-[#dad0ff]/75 block">Physical</span>
                          <span className="text-white">{item.physicalProgressPct.toFixed(1)}%</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#dad0ff]/75 block">Financial</span>
                          <span className="text-[#ff8e75]">{item.financialProgressPct.toFixed(1)}%</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#dad0ff]/75 block">Spent</span>
                          <span className="text-white">{formatInrCompact(item.expenditureLakhs)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Anomaly Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#9074ff]/25 text-[11px] uppercase tracking-[1.4px] text-[#dad0ff]">
                        <th className="py-2.5 pr-4 font-medium">Tender &amp; Project</th>
                        <th className="py-2.5 px-4 font-medium">Physical %</th>
                        <th className="py-2.5 px-4 font-medium">Financial %</th>
                        <th className="py-2.5 px-4 font-medium">Spend Lead</th>
                        <th className="py-2.5 pl-4 font-medium">Expenditure</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#9074ff]/15 text-xs">
                      {flaggedAnomalies.map((item) => (
                        <tr key={item.id} className="hover:bg-[#15003f]/40">
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2 mb-0.5">
                              <MunicipalityBadge
                                municipality={item.municipality}
                                dark
                              />
                              <span className="text-[#dad0ff] tabular-nums">
                                {item.tenderId}
                              </span>
                            </div>
                            <Link
                              href={`/projects/${item.id}`}
                              className="text-sm text-white hover:text-[#9074ff] hover:underline"
                            >
                              {item.title}
                            </Link>
                          </td>
                          <td className="py-3 px-4 tabular-nums text-white">
                            {item.physicalProgressPct.toFixed(1)}%
                          </td>
                          <td className="py-3 px-4 tabular-nums text-[#ff8e75]">
                            {item.financialProgressPct.toFixed(1)}%
                          </td>
                          <td className="py-3 px-4 tabular-nums">
                            <span className="rounded-[4px] bg-[#661d2d] border border-[#ff8e75]/40 px-2 py-0.5 text-[#ffd7cf]">
                              +{item.gapPct.toFixed(1)}%
                            </span>
                          </td>
                          <td className="py-3 pl-4 tabular-nums text-white">
                            {formatInrCompact(item.expenditureLakhs)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            <WardEquityChart wards={filteredWards} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
