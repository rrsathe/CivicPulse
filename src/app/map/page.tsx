import React, { Suspense } from "react";
import Link from "next/link";
import {
  getAllContractors,
  getAllProjects,
  getAllWards,
} from "@/lib/data/repository";
import { formatInrCompact } from "@/lib/format";
import { MunicipalityBadge } from "@/components/ui/badges";
import { SectionHeader } from "@/components/ui/section-header";
import { MapSkeleton } from "@/components/ui/skeleton";
import { GeoMapExplorer } from "@/components/map/geo-map-explorer";

export default function MapPage() {
  const projects = getAllProjects();
  const contractors = getAllContractors();
  const wards = getAllWards();

  const sortedWards = [...wards].sort(
    (a, b) => b.totalBudgetAllocated - a.totalBudgetAllocated
  );

  return (
    <div>
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 space-y-6">
          <SectionHeader
            eyebrow="Spatial Infrastructure Twin"
            title="Pune &amp; Pimpri-Chinchwad Project Map"
            description="Interactive geospatial distribution of civic works, linear road/water corridors, and delay hotspots across PMC and PCMC."
          />

          <Suspense fallback={<MapSkeleton />}>
            <GeoMapExplorer
              projects={projects}
              contractors={contractors}
              wards={wards}
            />
          </Suspense>
        </div>
      </section>

      <section className="eggplant-section py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-[1440px] space-y-8">
          <SectionHeader
            surface="dark"
            eyebrow="Ward Spatial Hotspots"
            title="Filter map by municipal ward"
            description="Click any ward tile to focus the map on its active and delayed works."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sortedWards.map((ward) => (
              <Link
                key={ward.id}
                href={`/map?ward=${ward.id}`}
                className="feature-tile p-5 space-y-2.5 hover:border hover:border-[#9074ff] transition-all block"
              >
                <div className="flex items-center justify-between gap-2">
                  <MunicipalityBadge municipality={ward.municipality} dark />
                  <span className="text-[11px] text-[#dad0ff] tabular-nums">
                    {ward.totalProjectCount} works
                  </span>
                </div>
                <div className="text-base text-white font-normal">{ward.name}</div>
                <div className="flex items-center justify-between text-xs text-[#dad0ff]/80 tabular-nums">
                  <span>{formatInrCompact(ward.totalBudgetAllocated)}</span>
                  <span
                    className={
                      ward.delayedProjectCount > 0
                        ? "text-[#ff8e75]"
                        : "text-[#7fe1d8]"
                    }
                  >
                    {ward.delayedProjectCount} delayed
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
