"use client";

import React from "react";

export interface TooltipEntry {
  name?: string | number;
  value?: string | number | ReadonlyArray<string | number>;
  color?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: ReadonlyArray<TooltipEntry>;
  valueFormatter?: (value: number, name: string) => string;
}

export function MixpanelChartTooltip({
  active,
  label,
  payload,
  valueFormatter,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-[12px] bg-[#15003f] border border-[#9074ff]/40 px-3.5 py-2.5 text-white shadow-[0_12px_32px_rgba(46,22,112,0.55)]">
      {label !== undefined && label !== "" ? (
        <div className="text-[11px] uppercase tracking-[1.4px] text-[#dad0ff] mb-1.5">
          {String(label)}
        </div>
      ) : null}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const name = String(entry.name ?? "Value");
          const firstVal = Array.isArray(entry.value) ? entry.value[0] : entry.value;
          const rawVal = typeof firstVal === "number" ? firstVal : Number(firstVal ?? 0);
          const formatted = valueFormatter
            ? valueFormatter(rawVal, name)
            : String(firstVal ?? "");

          return (
            <div key={`${name}-${idx}`} className="flex items-center justify-between gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-[#dad0ff]">
                <span
                  className="inline-block h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color ?? "#7856ff" }}
                />
                <span>{name}</span>
              </span>
              <span className="font-normal tabular-nums text-white">{formatted}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
