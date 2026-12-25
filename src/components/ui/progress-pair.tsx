import React from "react";
import { AlertTriangle } from "lucide-react";

interface ProgressPairProps {
  physicalPct: number;
  financialPct: number;
  compact?: boolean;
}

export function ProgressPair({
  physicalPct,
  financialPct,
  compact = false,
}: ProgressPairProps) {
  const gap = financialPct - physicalPct;
  const hasAnomaly = gap >= 15;

  return (
    <div className={compact ? "space-y-1.5 min-w-[140px]" : "space-y-2.5"}>
      <div>
        <div className="flex items-center justify-between text-[11px] leading-4 mb-1">
          <span className="text-[#797979]">Physical</span>
          <span className="text-[#1f2023] tabular-nums">
            {physicalPct.toFixed(1)}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#dad0ff]/45 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#7856ff]"
            style={{ width: `${Math.min(100, Math.max(0, physicalPct))}%` }}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-[11px] leading-4 mb-1">
          <span className="text-[#797979]">Financial</span>
          <span
            className={`tabular-nums ${
              hasAnomaly ? "text-[#661d2d]" : "text-[#1f2023]"
            }`}
          >
            {financialPct.toFixed(1)}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#dad0ff]/45 overflow-hidden">
          <div
            className={`h-full rounded-full ${
              hasAnomaly ? "bg-[#ff7557]" : "bg-[#9074ff]"
            }`}
            style={{ width: `${Math.min(100, Math.max(0, financialPct))}%` }}
          />
        </div>
      </div>

      {hasAnomaly ? (
        <div className="inline-flex items-center gap-1 rounded-[4px] bg-[#fff0ed] border border-[#ff8e75] px-1.5 py-0.5 text-[10px] text-[#661d2d]">
          <AlertTriangle className="h-3 w-3 shrink-0" />
          <span>+{gap.toFixed(0)}% spend lead</span>
        </div>
      ) : null}
    </div>
  );
}
