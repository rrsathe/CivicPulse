"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WardSummary } from "@/types/domain";
import { formatInrCompact, lakhsToCrores } from "@/lib/format";
import { MIXPANEL_COLORS } from "@/lib/theme";
import { useIsMobile } from "@/lib/use-media-query";
import { MixpanelChartTooltip } from "./chart-tooltip";

export function WardEquityChart({ wards }: { wards: WardSummary[] }) {
  const isMobile = useIsMobile();

  const chartData = [...wards]
    .sort((a, b) => b.totalBudgetAllocated - a.totalBudgetAllocated)
    .map((w) => ({
      name: isMobile
        ? w.name.length > 16
          ? `${w.name.slice(0, 15)}…`
          : w.name
        : `${w.municipality} · ${w.name}`,
      municipality: w.municipality,
      budgetCr: lakhsToCrores(w.totalBudgetAllocated),
    }));

  return (
    <div className="feature-tile p-4 sm:p-6 space-y-4 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <span className="eyebrow-label text-[#9074ff] block">
            Spatial Budget Equity
          </span>
          <h3 className="heading-md text-white font-normal mt-1">
            Per-Ward Capital Allocation Across PMC &amp; PCMC (INR Cr)
          </h3>
        </div>
        <div className="flex items-center gap-3 text-xs text-[#dad0ff]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#7856ff]" />
            PMC
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#472ba0] border border-[#9074ff]" />
            PCMC
          </span>
        </div>
      </div>

      <div className="h-[440px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 6, right: isMobile ? 10 : 20, left: isMobile ? 0 : 10, bottom: 6 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#9074ff"
              strokeOpacity={0.2}
              horizontal={false}
            />
            <XAxis
              type="number"
              tick={{ fill: "#dad0ff", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `₹${v}Cr`}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={isMobile ? 112 : 185}
              tick={{ fill: "#ffffff", fontSize: isMobile ? 10 : 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={(props) => (
                <MixpanelChartTooltip
                  active={props.active}
                  label={props.label}
                  payload={props.payload}
                  valueFormatter={(val) => formatInrCompact(val * 100)}
                />
              )}
            />
            <Bar dataKey="budgetCr" name="Allocated Budget" radius={[0, 4, 4, 0]}>
              {chartData.map((item) => (
                <Cell
                  key={item.name}
                  fill={
                    item.municipality === "PMC"
                      ? MIXPANEL_COLORS.primary
                      : MIXPANEL_COLORS.primaryLavender
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
