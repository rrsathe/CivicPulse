"use client";

import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { StatusDistributionItem } from "@/lib/data/selectors";
import { formatInrCompact } from "@/lib/format";
import { PROJECT_STATUS_CHART_COLORS } from "@/lib/theme";
import { MixpanelChartTooltip } from "./chart-tooltip";

interface StatusDistChartProps {
  data: StatusDistributionItem[];
}

export function StatusDistChart({ data }: StatusDistChartProps) {
  const totalCount = data.reduce((acc, item) => acc + item.count, 0);

  return (
    <div className="card-hairline p-6 flex flex-col gap-4 min-w-0">
      <div>
        <span className="eyebrow-label text-[#472ba0] block">
          Execution Lifecycle
        </span>
        <h3 className="heading-md text-[#1f2023] font-normal mt-1">
          Project Status Distribution
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <div className="sm:col-span-5 h-[240px] min-w-0 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={88}
                paddingAngle={2}
                stroke="none"
              >
                {data.map((entry) => (
                  <Cell
                    key={entry.status}
                    fill={PROJECT_STATUS_CHART_COLORS[entry.status] ?? "#7856ff"}
                  />
                ))}
              </Pie>
              <Tooltip
                content={(props) => (
                  <MixpanelChartTooltip
                    active={props.active}
                    label={props.label}
                    payload={props.payload}
                    valueFormatter={(val) => `${val} projects`}
                  />
                )}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-normal text-[#1f2023] tabular-nums">
              {totalCount}
            </span>
            <span className="text-[11px] text-[#797979]">Projects</span>
          </div>
        </div>

        <div className="sm:col-span-7 space-y-2.5">
          {data.map((item) => {
            const color = PROJECT_STATUS_CHART_COLORS[item.status] ?? "#7856ff";
            return (
              <div
                key={item.status}
                className="flex items-center justify-between gap-3 text-xs border-b border-[#cacaca]/50 pb-1.5 last:border-b-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-[#1f2023] truncate">{item.status}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0 tabular-nums">
                  <span className="text-[#1f2023]">{item.count}</span>
                  <span className="text-[#797979] w-20 text-right">
                    {formatInrCompact(item.valueLakhs)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
