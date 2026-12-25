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
  ZAxis,
} from "recharts";
import type { Contractor } from "@/types/domain";
import { COMPLIANCE_STATUSES } from "@/types/domain";
import { COMPLIANCE_CHART_COLORS, MIXPANEL_COLORS } from "@/lib/theme";
import { formatInrCompact, lakhsToCrores } from "@/lib/format";
import { useIsMobile } from "@/lib/use-media-query";

interface RiskMatrixPoint {
  id: string;
  name: string;
  complianceStatus: string;
  onTimePct: number;
  overrunPct: number;
  valueCr: number;
  valueLakhs: number;
}

interface CustomMatrixTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: RiskMatrixPoint }>;
}

function RiskMatrixTooltip({ active, payload }: CustomMatrixTooltipProps) {
  const pt = payload?.[0]?.payload;
  if (!active || !pt) return null;

  return (
    <div className="rounded-[12px] bg-[#15003f] border border-[#9074ff]/40 px-3.5 py-2.5 text-white shadow-[0_12px_32px_rgba(46,22,112,0.55)] space-y-1 text-xs">
      <div className="text-[11px] uppercase tracking-[1.4px] text-[#dad0ff]">
        {pt.complianceStatus}
      </div>
      <div className="text-sm text-white">{pt.name}</div>
      <div className="text-[#dad0ff] tabular-nums">
        On-Time Rate: <span className="text-white">{pt.onTimePct.toFixed(1)}%</span>
      </div>
      <div className="text-[#dad0ff] tabular-nums">
        Cost Overrun:{" "}
        <span className="text-[#ff8e75]">
          {pt.overrunPct > 0 ? "+" : ""}
          {pt.overrunPct.toFixed(1)}%
        </span>
      </div>
      <div className="text-[#dad0ff] tabular-nums">
        Portfolio Value:{" "}
        <span className="text-[#7fe1d8]">{formatInrCompact(pt.valueLakhs)}</span>
      </div>
      <div className="text-[10px] text-[#9074ff] pt-0.5">Click bubble to open profile →</div>
    </div>
  );
}

export function ContractorRiskMatrix({
  contractors,
}: {
  contractors: Contractor[];
}) {
  const router = useRouter();
  const isMobile = useIsMobile();

  const pointsByStatus = COMPLIANCE_STATUSES.map((status) => ({
    status,
    color: COMPLIANCE_CHART_COLORS[status] ?? MIXPANEL_COLORS.primary,
    data: contractors
      .filter((c) => c.complianceStatus === status)
      .map(
        (c): RiskMatrixPoint => ({
          id: c.id,
          name: c.name,
          complianceStatus: c.complianceStatus,
          onTimePct: c.onTimeDeliveryRatePct,
          overrunPct: c.avgCostOverrunPct,
          valueCr: Math.max(5, lakhsToCrores(c.totalRevisedValue)),
          valueLakhs: c.totalRevisedValue,
        })
      ),
  })).filter((g) => g.data.length > 0);

  return (
    <div className="card-hairline p-4 sm:p-6 space-y-4 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <span className="eyebrow-label text-[#472ba0] block">
            Accountability Matrix
          </span>
          <h3 className="heading-md text-[#1f2023] font-normal mt-1">
            Contractor Risk Matrix (On-Time % vs. Cost Overrun %)
          </h3>
        </div>
        <span className="text-xs text-[#797979]">
          Bubble size = total contract value · Click any bubble to inspect
        </span>
      </div>

      <div className="h-[300px] sm:h-[340px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart
            margin={{
              top: 14,
              right: isMobile ? 10 : 20,
              bottom: 16,
              left: isMobile ? -12 : 4,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#cacaca" strokeOpacity={0.5} />
            <XAxis
              type="number"
              dataKey="onTimePct"
              name="On-Time Delivery"
              domain={[0, 100]}
              unit="%"
              tick={{ fill: MIXPANEL_COLORS.ink, fontSize: 11 }}
              axisLine={{ stroke: MIXPANEL_COLORS.hairline }}
            />
            <YAxis
              type="number"
              dataKey="overrunPct"
              name="Avg Cost Overrun"
              unit="%"
              width={42}
              tick={{ fill: MIXPANEL_COLORS.muted, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <ZAxis type="number" dataKey="valueCr" range={[90, 680]} name="Portfolio" />
            <ReferenceLine x={75} stroke="#cacaca" strokeDasharray="4 4" />
            <ReferenceLine y={10} stroke="#ff8e75" strokeDasharray="4 4" />
            <Tooltip
              cursor={{ strokeDasharray: "3 3" }}
              content={(props) => (
                <RiskMatrixTooltip
                  active={props.active}
                  payload={
                    props.payload as ReadonlyArray<{ payload?: RiskMatrixPoint }> | undefined
                  }
                />
              )}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            {pointsByStatus.map((group) => (
              <Scatter
                key={group.status}
                name={group.status}
                data={group.data}
                fill={group.color}
                fillOpacity={0.85}
                isAnimationActive={false}
                className="cursor-pointer"
                onClick={(pointData: unknown) => {
                  const pt = pointData as Partial<RiskMatrixPoint>;
                  if (pt?.id) router.push(`/contractors/${pt.id}`);
                }}
              />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
