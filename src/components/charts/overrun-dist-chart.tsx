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
import type { DepartmentBreakdownItem } from "@/lib/data/selectors";
import type { Contractor } from "@/types/domain";
import { MIXPANEL_COLORS } from "@/lib/theme";
import { useIsMobile } from "@/lib/use-media-query";
import { MixpanelChartTooltip } from "./chart-tooltip";

interface OverrunDistChartProps {
  deptData: DepartmentBreakdownItem[];
  contractors: Contractor[];
}

export function OverrunDistChart({
  deptData,
  contractors,
}: OverrunDistChartProps) {
  const isMobile = useIsMobile();
  const maxLabelLen = isMobile ? 14 : 22;

  const topOverrunContractors = [...contractors]
    .filter((c) => c.totalProjects > 0)
    .sort((a, b) => b.avgCostOverrunPct - a.avgCostOverrunPct)
    .slice(0, 7)
    .map((c) => ({
      name:
        c.name.length > maxLabelLen
          ? `${c.name.slice(0, maxLabelLen - 2)}…`
          : c.name,
      overrunPct: c.avgCostOverrunPct,
    }));

  const deptChartData = [...deptData]
    .sort((a, b) => b.avgOverrunPct - a.avgOverrunPct)
    .map((d) => ({
      name: d.shortName,
      overrunPct: d.avgOverrunPct,
    }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="card-hairline p-4 sm:p-6 space-y-4 min-w-0">
        <div>
          <span className="eyebrow-label text-[#472ba0] block">
            Department Escalation
          </span>
          <h3 className="heading-md text-[#1f2023] font-normal mt-1">
            Avg Cost Overrun by Department (%)
          </h3>
        </div>
        <div className="h-[290px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={deptChartData}
              margin={{ top: 8, right: isMobile ? 4 : 12, left: isMobile ? -12 : 0, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#cacaca"
                strokeOpacity={0.5}
                vertical={false}
              />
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
                tickFormatter={(v: number) => `${v}%`}
              />
              <Tooltip
                content={(props) => (
                  <MixpanelChartTooltip
                    active={props.active}
                    label={props.label}
                    payload={props.payload}
                    valueFormatter={(val) => `+${val.toFixed(1)}%`}
                  />
                )}
              />
              <Bar dataKey="overrunPct" name="Avg Overrun" radius={[4, 4, 0, 0]}>
                {deptChartData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={
                      entry.overrunPct >= 10
                        ? MIXPANEL_COLORS.accentOrange
                        : MIXPANEL_COLORS.primary
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card-hairline p-4 sm:p-6 space-y-4 min-w-0">
        <div>
          <span className="eyebrow-label text-[#472ba0] block">
            Vendor Escalation
          </span>
          <h3 className="heading-md text-[#1f2023] font-normal mt-1">
            Highest Avg Cost Overrun by Contractor (%)
          </h3>
        </div>
        <div className="h-[290px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={topOverrunContractors}
              layout="vertical"
              margin={{ top: 8, right: isMobile ? 10 : 20, left: isMobile ? 0 : 10, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#cacaca"
                strokeOpacity={0.5}
                horizontal={false}
              />
              <XAxis
                type="number"
                tick={{ fill: MIXPANEL_COLORS.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${v}%`}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={isMobile ? 104 : 140}
                tick={{ fill: MIXPANEL_COLORS.ink, fontSize: isMobile ? 10 : 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={(props) => (
                  <MixpanelChartTooltip
                    active={props.active}
                    label={props.label}
                    payload={props.payload}
                    valueFormatter={(val) => `+${val.toFixed(1)}%`}
                  />
                )}
              />
              <Bar dataKey="overrunPct" name="Avg Overrun" radius={[0, 4, 4, 0]}>
                {topOverrunContractors.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={
                      entry.overrunPct >= 15
                        ? MIXPANEL_COLORS.accentBurgundy
                        : entry.overrunPct >= 8
                          ? MIXPANEL_COLORS.accentCoral
                          : MIXPANEL_COLORS.primaryLavender
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
