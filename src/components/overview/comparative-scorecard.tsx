import React from "react";
import Link from "next/link";
import type { MunicipalityScorecard } from "@/lib/data/selectors";
import { formatInrCompact, formatInrExact, formatPct } from "@/lib/format";
import { MunicipalityBadge } from "@/components/ui/badges";

interface ComparativeScorecardProps {
  scorecards: [MunicipalityScorecard, MunicipalityScorecard];
}

export function ComparativeScorecard({ scorecards }: ComparativeScorecardProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {scorecards.map((card) => (
        <div key={card.municipality} className="feature-tile p-4 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <MunicipalityBadge municipality={card.municipality} dark />
              <h3 className="heading-md text-white font-normal truncate">
                {card.municipality === "PMC"
                  ? "Pune Municipal Corporation"
                  : "Pimpri-Chinchwad Municipal Corporation"}
              </h3>
            </div>
            <Link
              href={`/projects?municipality=${card.municipality}`}
              className="text-xs text-[#9074ff] hover:text-white underline underline-offset-2 whitespace-nowrap self-start sm:self-auto"
            >
              {card.projectCount} projects →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-1">
            <div
              title={formatInrExact(card.sanctionedLakhs)}
              className="rounded-[12px] bg-[#15003f]/65 border border-[#9074ff]/20 p-3 sm:p-3.5"
            >
              <span className="text-[10px] uppercase tracking-[1.6px] text-[#dad0ff] block">
                Sanctioned
              </span>
              <div className="text-base sm:text-lg text-white tabular-nums mt-1">
                {formatInrCompact(card.sanctionedLakhs)}
              </div>
              <span className="text-[11px] text-[#7fe1d8] tabular-nums">
                {formatPct(card.utilizationPct)} spent
              </span>
            </div>

            <div className="rounded-[12px] bg-[#15003f]/65 border border-[#9074ff]/20 p-3 sm:p-3.5">
              <span className="text-[10px] uppercase tracking-[1.6px] text-[#dad0ff] block">
                On-Time Rate
              </span>
              <div className="text-base sm:text-lg text-white tabular-nums mt-1">
                {formatPct(card.onTimeRatePct)}
              </div>
              <span className="text-[11px] text-[#dad0ff]/75">
                Zero-delay ratio
              </span>
            </div>

            <div className="rounded-[12px] bg-[#15003f]/65 border border-[#9074ff]/20 p-3 sm:p-3.5">
              <span className="text-[10px] uppercase tracking-[1.6px] text-[#dad0ff] block">
                Avg Delay
              </span>
              <div className="text-base sm:text-lg text-[#ff8e75] tabular-nums mt-1">
                {card.avgDelayDays} days
              </div>
              <span className="text-[11px] text-[#dad0ff]/75">
                Across portfolio
              </span>
            </div>

            <div className="rounded-[12px] bg-[#15003f]/65 border border-[#9074ff]/20 p-3 sm:p-3.5">
              <span className="text-[10px] uppercase tracking-[1.6px] text-[#dad0ff] block">
                Quality Score
              </span>
              <div className="text-base sm:text-lg text-[#7fe1d8] tabular-nums mt-1">
                {card.avgQualityScore.toFixed(1)}/100
              </div>
              <span className="text-[11px] text-[#dad0ff]/75">
                QA/QC audit avg
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
