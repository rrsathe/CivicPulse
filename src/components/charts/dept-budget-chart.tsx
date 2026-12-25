"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DepartmentBreakdownItem } from "@/lib/data/selectors";
import { formatInrCompact, lakhsToCrores } from "@/lib/format";
import { MIXPANEL_COLORS } from "@/lib/theme";
import { useIsMobile } from "@/lib/use-media-query";
import { MixpanelChartTooltip } from "./chart-tooltip";

interface DeptBudgetChartProps {
  data: DepartmentBreakdownItem[];
}

export function DeptBudgetChart({ data }: DeptBudgetChartProps) {
  const isMobile = useIsMobile();
  const chartData = data.map((d) => ({
    name: d.shortName,
    fullDepartment: d.department,
    Sanctioned: lakhsToCrores(d.sanctionedLakhs),
    Expenditure: lakhsToCrores(d.expenditureLakhs),
  }));

  return (
    <div className="card-hairline p-4 sm:p-6 flex flex-col gap-4 min-w-0">
      <div>
        <span className="eyebrow-label text-[#472ba0] block">
          Capital Allocation vs Spend
        </span>
        <h3 className="heading-md text-[#1f2023] font-normal mt-1">
          Budget vs. Expenditure by Department (INR Cr)
        </h3>
      </div>

      <div className="h-[310px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 8, right: isMobile ? 4 : 12, left: isMobile ? -12 : 0, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#cacaca" strokeOpacity={0.5} vertical={false} />
            <XAxis
              dataKey="name"
              interval={0}
              angle={isMobile ? -32 : 0}
              textAnchor={isMobile ? "end" : "middle"}
              height={isMobile ? 54 : 30}
              tick={{ fill: MIXPANEL_COLORS.ink, fontSize: isMobile ? 10 : 11 }}
              axisLine={{ stroke: MIXPANEL_COLORS.hairline }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: MIXPANEL_COLORS.muted, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `₹${v}Cr`}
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
            <Legend
              wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
            />
            <Bar
              dataKey="Sanctioned"
              fill={MIXPANEL_COLORS.primaryLavender}
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="Expenditure"
              fill={MIXPANEL_COLORS.primary}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
