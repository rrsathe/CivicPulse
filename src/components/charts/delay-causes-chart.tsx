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
import type { DelayCauseItem } from "@/lib/data/selectors";
import { formatInrCompact } from "@/lib/format";
import { CHART_SERIES_COLORS, MIXPANEL_COLORS } from "@/lib/theme";
import { useIsMobile } from "@/lib/use-media-query";
import { MixpanelChartTooltip } from "./chart-tooltip";

export function DelayCausesChart({ data }: { data: DelayCauseItem[] }) {
  const isMobile = useIsMobile();

  return (
    <div className="card-hairline p-4 sm:p-6 space-y-5 min-w-0">
      <div>
        <span className="eyebrow-label text-[#472ba0] block">
          Root-Cause Attribution
        </span>
        <h3 className="heading-md text-[#1f2023] font-normal mt-1">
          Delay Root-Cause Breakdown
        </h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 h-[280px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 6, right: isMobile ? 10 : 20, left: isMobile ? 0 : 10, bottom: 6 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#cacaca"
                strokeOpacity={0.5}
                horizontal={false}
              />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fill: MIXPANEL_COLORS.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="reason"
                width={isMobile ? 104 : 136}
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
                    valueFormatter={(val) => `${val} delayed projects`}
                  />
                )}
              />
              <Bar
                dataKey="projectCount"
                name="Delayed Projects"
                radius={[0, 4, 4, 0]}
              >
                {data.map((item, idx) => (
                  <Cell
                    key={item.reason}
                    fill={
                      CHART_SERIES_COLORS[idx % CHART_SERIES_COLORS.length] ??
                      MIXPANEL_COLORS.primary
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="lg:col-span-5 space-y-2.5">
          {data.map((item) => (
            <div
              key={item.reason}
              className="rounded-[12px] border border-[#cacaca] p-3 flex items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="text-[#1f2023]">{item.reason}</div>
                <div className="text-[11px] text-[#797979] tabular-nums">
                  Avg slippage: {item.avgDelayDays} days
                </div>
              </div>
              <div className="text-right tabular-nums">
                <div className="text-[#661d2d]">{item.projectCount} works</div>
                <div className="text-[11px] text-[#797979]">
                  {formatInrCompact(item.totalValueLakhs)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
