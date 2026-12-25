import React, { Suspense } from "react";
import Link from "next/link";
import {
  getAllContractors,
  getAllProjects,
  getAllWards,
} from "@/lib/data/repository";
import {
  readBooleanParam,
  readEnumParam,
  readStringParam,
  type RawSearchParams,
} from "@/lib/url-params";
import {
  DEPARTMENTS,
  FISCAL_YEARS,
  MUNICIPALITIES,
  PROJECT_STATUSES,
} from "@/types/domain";
import type { ProjectExplorerFilters } from "@/types/filters";
import { formatInrCompact } from "@/lib/format";
import { filterProjects } from "@/lib/data/selectors";
import { ProjectsExplorer } from "@/components/projects/projects-explorer";
import { SectionHeader } from "@/components/ui/section-header";
import { TableSkeleton } from "@/components/ui/skeleton";

interface ProjectsPageProps {
  searchParams: Promise<RawSearchParams>;
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = await searchParams;

  const initialFilters: ProjectExplorerFilters = {
    q: readStringParam(params, "q"),
    municipality: readEnumParam(params, "municipality", ["All", ...MUNICIPALITIES] as const, "All"),
    ward: readStringParam(params, "ward", "All"),
    department: readEnumParam(params, "department", ["All", ...DEPARTMENTS] as const, "All"),
    status: readEnumParam(params, "status", ["All", ...PROJECT_STATUSES] as const, "All"),
    contractor: readStringParam(params, "contractor", "All"),
    fy: readEnumParam(params, "fy", ["All", ...FISCAL_YEARS] as const, "All"),
    delayedOnly: readBooleanParam(params, "delayedOnly"),
    overrunOnly: readBooleanParam(params, "overrunOnly"),
    view: readEnumParam(params, "view", ["table", "cards"] as const, "table"),
  };

  const projects = getAllProjects();
  const contractors = getAllContractors();
  const wards = getAllWards();

  const filtered = filterProjects(projects, initialFilters);
  const totalRevised = filtered.reduce((acc, p) => acc + p.revisedCost, 0);
  const totalSpent = filtered.reduce((acc, p) => acc + p.expenditureToDate, 0);
  const mismatchCount = filtered.filter(
    (p) => p.financialProgressPct - p.physicalProgressPct >= 15
  ).length;

  return (
    <div>
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 space-y-6">
          <SectionHeader
            eyebrow="Tender & Execution Registry"
            title="Public Projects Explorer"
            description="Search, sort, and audit capital works across PMC and PCMC. Filter by ward, department, contractor, schedule slippage, and cost overruns."
            rightSlot={
              <Link href="/map" className="btn-mixpanel-secondary">
                View on Geo Map
              </Link>
            }
          />

          <Suspense fallback={<TableSkeleton rows={10} />}>
            <ProjectsExplorer
              projects={projects}
              contractors={contractors}
              wards={wards}
              initialFilters={initialFilters}
            />
          </Suspense>
        </div>
      </section>

      <section className="eggplant-section py-12 px-4 sm:px-6">
        <div className="mx-auto max-w-[1440px] grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="feature-tile p-6 space-y-1.5">
            <span className="eyebrow-label text-[#dad0ff] block">
              Filtered Sanctioned Value
            </span>
            <div className="text-2xl text-white tabular-nums">
              {formatInrCompact(totalRevised)}
            </div>
            <p className="text-xs text-[#dad0ff]/80">
              Across {filtered.length} matching tenders
            </p>
          </div>
          <div className="feature-tile p-6 space-y-1.5">
            <span className="eyebrow-label text-[#dad0ff] block">
              Cumulative Expenditure
            </span>
            <div className="text-2xl text-[#7fe1d8] tabular-nums">
              {formatInrCompact(totalSpent)}
            </div>
            <p className="text-xs text-[#dad0ff]/80">
              Booked against running RA bills
            </p>
          </div>
          <div className="feature-tile p-6 space-y-1.5">
            <span className="eyebrow-label text-[#dad0ff] block">
              Spend-vs-Physical Anomalies
            </span>
            <div className="text-2xl text-[#ff8e75] tabular-nums">
              {mismatchCount} projects
            </div>
            <p className="text-xs text-[#dad0ff]/80">
              Financial progress leads physical completion by &ge;15%
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
