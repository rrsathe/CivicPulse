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
import { DEPARTMENTS, MUNICIPALITIES } from "@/types/domain";
import type { MapColorMode, MapFilters } from "@/types/filters";
import { formatInrCompact } from "@/lib/format";
import { MunicipalityBadge } from "@/components/ui/badges";
import { SectionHeader } from "@/components/ui/section-header";
import { MapSkeleton } from "@/components/ui/skeleton";
import { GeoMapExplorer } from "@/components/map/geo-map-explorer";

interface MapPageProps {
  searchParams: Promise<RawSearchParams>;
}

export default async function MapPage({ searchParams }: MapPageProps) {
  const params = await searchParams;
  const initialFilters: MapFilters = {
    municipality: readEnumParam(
      params,
      "municipality",
      ["All", ...MUNICIPALITIES] as const,
      "All"
    ),
    department: readEnumParam(
      params,
      "department",
      ["All", ...DEPARTMENTS] as const,
      "All"
    ),
    ward: readStringParam(params, "ward", "All"),
    delayedOnly: readBooleanParam(params, "delayedOnly"),
    colorBy: readEnumParam(
      params,
      "colorBy",
      ["status", "municipality"] as const,
      "status"
    ) as MapColorMode,
    showCorridors: params.showCorridors !== "0",
  };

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
              initialFilters={initialFilters}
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
