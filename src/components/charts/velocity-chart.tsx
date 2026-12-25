"use client";

import React from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthlyVelocityPoint } from "@/lib/data/selectors";
import { MIXPANEL_COLORS } from "@/lib/theme";
import { MixpanelChartTooltip } from "./chart-tooltip";

interface VelocityChartProps {
  data: MonthlyVelocityPoint[];
}

export function VelocityChart({ data }: VelocityChartProps) {
  return (
    <div className="card-hairline p-6 flex flex-col gap-4 min-w-0">
      <div>
        <span className="eyebrow-label text-[#472ba0] block">
          Disbursement &amp; Delivery Pace
        </span>
        <h3 className="heading-md text-[#1f2023] font-normal mt-1">
          Monthly Spend &amp; Completion Velocity
        </h3>
      </div>

      <div className="h-[290px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 8 }}>
            <defs>
              <linearGradient id="mixpanelSpendGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={MIXPANEL_COLORS.primary} stopOpacity={0.38} />
                <stop offset="95%" stopColor={MIXPANEL_COLORS.primaryLavender} stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#cacaca" strokeOpacity={0.5} vertical={false} />
            <XAxis
              dataKey="month"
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
              allowDecimals={false}
              tick={{ fill: MIXPANEL_COLORS.muted, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={(props) => (
                <MixpanelChartTooltip
                  active={props.active}
                  label={props.label}
                  payload={props.payload}
                  valueFormatter={(val, name) =>
                    name.includes("Spend") ? `₹${val.toFixed(1)} Cr` : `${val} projects`
                  }
                />
              )}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="monthlySpendCr"
              name="Monthly Spend (Cr)"
              stroke={MIXPANEL_COLORS.primary}
              strokeWidth={2}
              fill="url(#mixpanelSpendGrad)"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="completions"
              name="Completions"
              stroke={MIXPANEL_COLORS.accentCoral}
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: MIXPANEL_COLORS.accentCoral }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
