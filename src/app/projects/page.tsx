import React, { Suspense } from "react";
import Link from "next/link";
import {
  getAllContractors,
  getAllProjects,
  getAllWards,
} from "@/lib/data/repository";
import { ProjectsExplorer } from "@/components/projects/projects-explorer";
import { SectionHeader } from "@/components/ui/section-header";
import { TableSkeleton } from "@/components/ui/skeleton";

export default function ProjectsPage() {
  const projects = getAllProjects();
  const contractors = getAllContractors();
  const wards = getAllWards();

  return (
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
          />
        </Suspense>
      </div>
    </section>
  );
}
