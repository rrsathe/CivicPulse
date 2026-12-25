import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight } from "lucide-react";
import type { Contractor, PublicProject } from "@/types/domain";
import { formatInrCompact, formatVariancePct } from "@/lib/format";
import { MunicipalityBadge } from "@/components/ui/badges";

interface WatchlistPanelProps {
  projects: PublicProject[];
  contractorsById: Map<string, Contractor>;
}

export function WatchlistPanel({ projects, contractorsById }: WatchlistPanelProps) {
  if (projects.length === 0) {
    return (
      <div className="feature-tile p-6 text-sm text-[#dad0ff]">
        No high-delay or cost-overrun projects flagged for the selected scope.
      </div>
    );
  }

  return (
    <div className="feature-tile p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#661d2d] text-[#ffd7cf] shrink-0">
            <AlertTriangle className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h3 className="heading-md text-white font-normal">
              High-Risk Watchlist (Top {projects.length} Escalated Works)
            </h3>
            <p className="text-xs text-[#dad0ff]/80">
              Ranked by schedule slippage (days) and awarded-to-revised cost escalation.
            </p>
          </div>
        </div>

        <Link
          href="/projects?delayedOnly=1"
          className="text-xs text-[#9074ff] hover:text-white underline underline-offset-2 whitespace-nowrap self-start sm:self-auto"
        >
          View all delayed →
        </Link>
      </div>

      <div className="divide-y divide-[#9074ff]/20">
        {projects.map((p) => {
          const contractor = contractorsById.get(p.contractorId);
          return (
            <div
              key={p.id}
              className="py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <MunicipalityBadge municipality={p.municipality} dark />
                  <span className="text-[11px] text-[#dad0ff] tabular-nums">
                    {p.tenderId}
                  </span>
                  <span className="text-[11px] text-[#dad0ff]/75">
                    · {p.wardName}
                  </span>
                </div>
                <Link
                  href={`/projects/${p.id}`}
                  className="text-sm text-white hover:text-[#9074ff] transition-colors flex items-start gap-1 max-w-full"
                >
                  <span className="break-words">{p.title}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                </Link>
                {contractor ? (
                  <div className="text-xs text-[#dad0ff]/75 break-words">
                    Contractor:{" "}
                    <Link
                      href={`/contractors/${contractor.id}`}
                      className="text-[#9074ff] hover:underline"
                    >
                      {contractor.name}
                    </Link>
                    {p.delayReason ? ` · Cause: ${p.delayReason}` : ""}
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0 tabular-nums text-xs">
                <span className="rounded-[4px] bg-[#661d2d] border border-[#ff8e75]/50 px-2.5 py-1 text-[#ffd7cf]">
                  +{p.delayDays}d delay
                </span>
                <span className="rounded-[4px] bg-[#15003f] border border-[#9074ff]/40 px-2.5 py-1 text-white">
                  {formatInrCompact(p.revisedCost)} (
                  {formatVariancePct(p.revisedCost, p.awardedCost)})
                </span>
                <span className="text-[#dad0ff]">
                  Phys {p.physicalProgressPct}% / Fin {p.financialProgressPct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
