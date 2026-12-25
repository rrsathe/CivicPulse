"use client";

import React from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PerformanceHistoryPoint } from "@/types/domain";
import { lakhsToCrores } from "@/lib/format";
import { MIXPANEL_COLORS } from "@/lib/theme";
import { MixpanelChartTooltip } from "./chart-tooltip";

export function ContractorHistoryChart({
  data,
}: {
  data: PerformanceHistoryPoint[];
}) {
  const chartData = data.map((d) => ({
    period: d.period,
    awardedCr: lakhsToCrores(d.awardedValueLakhs),
    onTimeRatePct: d.onTimeRatePct,
  }));

  return (
    <div className="card-hairline p-6 space-y-4 min-w-0">
      <div>
        <span className="eyebrow-label text-[#472ba0] block">
          Multi-Year Trajectory
        </span>
        <h3 className="heading-md text-[#1f2023] font-normal mt-1">
          Awarded Value (Cr) vs. On-Time Delivery Rate (%)
        </h3>
      </div>

      <div className="h-[290px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#cacaca" strokeOpacity={0.5} vertical={false} />
            <XAxis
              dataKey="period"
              tick={{ fill: MIXPANEL_COLORS.ink, fontSize: 11 }}
              axisLine={{ stroke: MIXPANEL_COLORS.hairline }}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: MIXPANEL_COLORS.muted, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `₹${v}Cr`}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[0, 100]}
              tick={{ fill: MIXPANEL_COLORS.muted, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip
              content={(props) => (
                <MixpanelChartTooltip
                  active={props.active}
                  label={props.label}
                  payload={props.payload}
                  valueFormatter={(val, name) =>
                    name.includes("Awarded") ? `₹${val.toFixed(2)} Cr` : `${val.toFixed(1)}%`
                  }
                />
              )}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Bar
              yAxisId="left"
              dataKey="awardedCr"
              name="Awarded Value (Cr)"
              fill={MIXPANEL_COLORS.primaryLavender}
              radius={[4, 4, 0, 0]}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="onTimeRatePct"
              name="On-Time Delivery %"
              stroke={MIXPANEL_COLORS.primaryEggplant}
              strokeWidth={2.5}
              dot={{ r: 4, fill: MIXPANEL_COLORS.primary }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
