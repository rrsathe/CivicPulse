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
import { MIXPANEL_COLORS, MUNICIPALITY_CHART_COLORS } from "@/lib/theme";
import { MixpanelChartTooltip } from "./chart-tooltip";

interface MunicipalitySplitItem {
  municipality: "PMC" | "PCMC";
  count: number;
  valueCr: number;
}

interface DepartmentSplitItem {
  shortName: string;
  department: string;
  count: number;
  valueCr: number;
}

export function ContractorSplitCharts({
  municipalitySplit,
  departmentSplit,
}: {
  municipalitySplit: MunicipalitySplitItem[];
  departmentSplit: DepartmentSplitItem[];
}) {
  return (
    <div className="card-hairline p-6 space-y-6 min-w-0">
      <div>
        <span className="eyebrow-label text-[#472ba0] block">
          Portfolio Exposure
        </span>
        <h3 className="heading-md text-[#1f2023] font-normal mt-1">
          Municipality &amp; Department Split (INR Cr)
        </h3>
      </div>

      <div className="space-y-5">
        <div className="h-[110px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={municipalitySplit}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#cacaca" strokeOpacity={0.4} horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: MIXPANEL_COLORS.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `₹${v}Cr`}
              />
              <YAxis
                type="category"
                dataKey="municipality"
                width={54}
                tick={{ fill: MIXPANEL_COLORS.ink, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={(props) => (
                  <MixpanelChartTooltip
                    active={props.active}
                    label={props.label}
                    payload={props.payload}
                    valueFormatter={(val) => `₹${val.toFixed(2)} Cr`}
                  />
                )}
              />
              <Bar dataKey="valueCr" name="Contract Value" radius={[0, 4, 4, 0]}>
                {municipalitySplit.map((item) => (
                  <Cell
                    key={item.municipality}
                    fill={MUNICIPALITY_CHART_COLORS[item.municipality]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="h-[160px] w-full min-w-0 border-t border-[#cacaca]/60 pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={departmentSplit}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#cacaca" strokeOpacity={0.4} horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: MIXPANEL_COLORS.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `₹${v}Cr`}
              />
              <YAxis
                type="category"
                dataKey="shortName"
                width={76}
                tick={{ fill: MIXPANEL_COLORS.ink, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={(props) => (
                  <MixpanelChartTooltip
                    active={props.active}
                    label={props.label}
                    payload={props.payload}
                    valueFormatter={(val) => `₹${val.toFixed(2)} Cr`}
                  />
                )}
              />
              <Bar
                dataKey="valueCr"
                name="Dept Exposure"
                fill={MIXPANEL_COLORS.primaryLavender}
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
