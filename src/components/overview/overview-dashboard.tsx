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
} from "@/types/domain";
import {
  computeComparativeScorecard,
  computeDepartmentBreakdown,
  computeExecutiveKpis,
  computeMonthlyVelocity,
  computeStatusDistribution,
  computeWatchlist,
  filterProjects,
} from "@/lib/data/selectors";
import { formatInrCompact, formatInrExact, formatPct } from "@/lib/format";
import { readQueryEnum } from "@/lib/url-params";
import { KpiCard } from "@/components/ui/kpi-card";
import { SectionHeader } from "@/components/ui/section-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ChartCardSkeleton } from "@/components/ui/skeleton";
import { OverviewFilters } from "@/components/overview/overview-filters";
import { ComparativeScorecard } from "@/components/overview/comparative-scorecard";
import { WatchlistPanel } from "@/components/overview/watchlist-panel";

const DeptBudgetChart = dynamic(
  () => import("@/components/charts/dept-budget-chart").then((m) => m.DeptBudgetChart),
  { loading: () => <ChartCardSkeleton /> }
);

const StatusDistChart = dynamic(
  () => import("@/components/charts/status-dist-chart").then((m) => m.StatusDistChart),
  { loading: () => <ChartCardSkeleton /> }
);

const VelocityChart = dynamic(
  () => import("@/components/charts/velocity-chart").then((m) => m.VelocityChart),
  { loading: () => <ChartCardSkeleton /> }
);

interface OverviewDashboardProps {
  projects: PublicProject[];
  contractors: Contractor[];
}

export function OverviewDashboard({
  projects,
  contractors,
}: OverviewDashboardProps) {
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

  const contractorsById = useMemo(
    () => new Map(contractors.map((c) => [c.id, c])),
    [contractors]
  );

  const filtered = useMemo(
    () => filterProjects(projects, { municipality, fy, department }),
    [projects, municipality, fy, department]
  );

  const kpis = useMemo(() => computeExecutiveKpis(filtered), [filtered]);
  const deptBreakdown = useMemo(
    () => computeDepartmentBreakdown(filtered),
    [filtered]
  );
  const statusDist = useMemo(
    () => computeStatusDistribution(filtered),
    [filtered]
  );
  const velocity = useMemo(() => computeMonthlyVelocity(filtered), [filtered]);
  const scorecards = useMemo(
    () => computeComparativeScorecard(filterProjects(projects, { fy, department })),
    [projects, fy, department]
  );
  const watchlist = useMemo(() => computeWatchlist(filtered, 5), [filtered]);

  return (
    <div>
      {/* Above-the-Fold White Editorial Canvas */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 space-y-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-2.5">
              <span className="eyebrow-label text-[#472ba0] block">
                PMC &amp; PCMC Civic Infrastructure Intelligence
              </span>
              <h1 className="display-xl text-[#1f2023]">
                Public projects, budgets, and contractor accountability
              </h1>
              <p className="text-base text-[#797979] leading-[25.6px]">
                Real-time capital works monitoring across Pune Municipal Corporation (PMC) and
                Pimpri-Chinchwad Municipal Corporation (PCMC). Track tender awards, schedule
                slippage, and expenditure anomalies.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link href="/projects" className="btn-mixpanel-primary">
                Explore {projects.length} Projects
              </Link>
              <Link href="/contractors" className="btn-mixpanel-secondary">
                Contractor Risk Matrix
              </Link>
            </div>
          </div>

          <OverviewFilters
            municipality={municipality}
            fy={fy}
            department={department}
          />

          {filtered.length === 0 ? (
            <EmptyState
              title="No projects match the current overview filters"
              description="Try clearing the fiscal year or department filter to restore the PMC & PCMC portfolio."
              onReset={() => router.push("/", { scroll: false })}
            />
          ) : (
            <>
              {/* 6-KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <KpiCard
                  eyebrow="Sanctioned Budget"
                  value={formatInrCompact(kpis.totalSanctionedLakhs)}
                  tooltip={formatInrExact(kpis.totalSanctionedLakhs)}
                  subtitle={`${kpis.totalProjects} public works`}
                  accent="violet"
                />
                <KpiCard
                  eyebrow="Total Expenditure"
                  value={formatInrCompact(kpis.totalExpenditureLakhs)}
                  tooltip={formatInrExact(kpis.totalExpenditureLakhs)}
                  subtitle={`${formatPct(kpis.utilizationPct)} utilized`}
                  accent="mint"
                />
                <KpiCard
                  eyebrow="Active Projects"
                  value={String(kpis.activeProjects)}
                  subtitle="Tendered & in execution"
                />
                <KpiCard
                  eyebrow="Delayed Projects"
                  value={String(kpis.delayedProjects)}
                  subtitle={`${formatPct(kpis.delayedPctOfActive)} of active works`}
                  accent="coral"
                />
                <KpiCard
                  eyebrow="Avg Cost Overrun"
                  value={`${kpis.avgCostOverrunPct > 0 ? "+" : ""}${formatPct(kpis.avgCostOverrunPct)}`}
                  subtitle="Revised vs. awarded"
                  accent={kpis.avgCostOverrunPct > 8 ? "coral" : "default"}
                />
                <KpiCard
                  eyebrow="Active Contractors"
                  value={String(kpis.activeContractorsCount)}
                  subtitle={`Of ${contractors.length} registered firms`}
                />
              </div>

              {/* Primary Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 min-w-0">
                  <DeptBudgetChart data={deptBreakdown} />
                </div>
                <div className="lg:col-span-5 min-w-0">
                  <StatusDistChart data={statusDist} />
                </div>
              </div>

              {/* Monthly Spend & Completion Velocity */}
              <VelocityChart data={velocity} />
            </>
          )}
        </div>
      </section>

      {/* Below-the-Fold Full-Bleed Eggplant Chromatic Section */}
      <section className="eggplant-section py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-[1440px] space-y-10">
          <SectionHeader
            surface="dark"
            eyebrow="Comparative Governance & Risk"
            title="PMC vs. PCMC execution scorecard"
            description="Side-by-side municipal capital efficiency, schedule adherence, and quality audit performance across both corporations."
            rightSlot={
              <Link
                href="/analytics"
                className="text-xs text-[#9074ff] hover:text-white underline underline-offset-2"
              >
                Open Deep Analytics →
              </Link>
            }
          />

          <ComparativeScorecard scorecards={scorecards} />

          <WatchlistPanel projects={watchlist} contractorsById={contractorsById} />
        </div>
      </section>
    </div>
  );
}
