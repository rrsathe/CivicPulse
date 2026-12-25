"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ProgressAnomalyPoint } from "@/lib/data/selectors";
import { formatInrCompact } from "@/lib/format";
import { MIXPANEL_COLORS } from "@/lib/theme";
import { useIsMobile } from "@/lib/use-media-query";

interface AnomalyTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: ProgressAnomalyPoint }>;
}

function AnomalyTooltip({ active, payload }: AnomalyTooltipProps) {
  const pt = payload?.[0]?.payload;
  if (!active || !pt) return null;

  return (
    <div className="rounded-[12px] bg-[#15003f] border border-[#9074ff]/40 px-3.5 py-2.5 text-white shadow-[0_12px_32px_rgba(46,22,112,0.55)] space-y-1 text-xs max-w-[260px]">
      <div className="text-[10px] uppercase tracking-[1.4px] text-[#dad0ff]">
        {pt.municipality} · {pt.tenderId}
      </div>
      <div className="text-sm text-white leading-snug">{pt.title}</div>
      <div className="text-[#dad0ff] tabular-nums">
        Physical: <span className="text-white">{pt.physicalProgressPct}%</span> · Financial:{" "}
        <span className={pt.isAnomaly ? "text-[#ff8e75]" : "text-[#7fe1d8]"}>
          {pt.financialProgressPct}%
        </span>
      </div>
      <div className="text-[#dad0ff] tabular-nums">
        Spent: <span className="text-white">{formatInrCompact(pt.expenditureLakhs)}</span> (
        {pt.gapPct > 0 ? `+${pt.gapPct}%` : `${pt.gapPct}%`} gap)
      </div>
    </div>
  );
}

export function AnomalyScatterChart({
  data,
}: {
  data: ProgressAnomalyPoint[];
}) {
  const router = useRouter();
  const isMobile = useIsMobile();
  const normalPoints = data.filter((d) => !d.isAnomaly);
  const anomalyPoints = data.filter((d) => d.isAnomaly);

  return (
    <div className="feature-tile p-4 sm:p-6 space-y-4 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <span className="eyebrow-label text-[#9074ff] block">
            Financial vs. Physical Audit
          </span>
          <h3 className="heading-md text-white font-normal mt-1">
            Progress Anomaly Detector (Spend % vs. Physical Completion %)
          </h3>
        </div>
        <span className="text-xs text-[#dad0ff]/80">
          Coral dots (&ge;15% spend lead) · Click any dot to audit project
        </span>
      </div>

      <div className="h-[300px] sm:h-[340px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart
            margin={{
              top: 14,
              right: isMobile ? 10 : 20,
              bottom: 16,
              left: isMobile ? -12 : 0,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#9074ff" strokeOpacity={0.2} />
            <XAxis
              type="number"
              dataKey="physicalProgressPct"
              name="Physical %"
              domain={[0, 100]}
              unit="%"
              tick={{ fill: "#dad0ff", fontSize: 11 }}
              axisLine={{ stroke: "#9074ff" }}
            />
            <YAxis
              type="number"
              dataKey="financialProgressPct"
              name="Financial %"
              domain={[0, 100]}
              unit="%"
              width={42}
              tick={{ fill: "#dad0ff", fontSize: 11 }}
              axisLine={{ stroke: "#9074ff" }}
            />
            <ReferenceLine
              segment={[
                { x: 0, y: 0 },
                { x: 100, y: 100 },
              ]}
              stroke="#9074ff"
              strokeDasharray="4 4"
            />
            <Tooltip
              cursor={{ strokeDasharray: "3 3" }}
              content={(props) => (
                <AnomalyTooltip
                  active={props.active}
                  payload={
                    props.payload as
                      | ReadonlyArray<{ payload?: ProgressAnomalyPoint }>
                      | undefined
                  }
                />
              )}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8, color: "#ffffff" }} />
            <Scatter
              name="Aligned Progress"
              data={normalPoints}
              fill={MIXPANEL_COLORS.accentMint}
              fillOpacity={0.85}
              isAnimationActive={false}
              className="cursor-pointer"
              onClick={(pt: unknown) => {
                const item = pt as Partial<ProgressAnomalyPoint>;
                if (item?.id) router.push(`/projects/${item.id}`);
              }}
            />
            <Scatter
              name="Spend-Lead Anomaly (>=15%)"
              data={anomalyPoints}
              fill={MIXPANEL_COLORS.accentOrange}
              fillOpacity={0.95}
              isAnimationActive={false}
              className="cursor-pointer"
              onClick={(pt: unknown) => {
                const item = pt as Partial<ProgressAnomalyPoint>;
                if (item?.id) router.push(`/projects/${item.id}`);
              }}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
