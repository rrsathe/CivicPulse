import React from "react";

const PROJECT_STATUS_STYLES: Record<string, string> = {
  Completed:
    "bg-[#7fe1d8]/25 text-[#15003f] border border-[#7fe1d8]",
  "In Progress":
    "bg-[#dad0ff]/45 text-[#15003f] border border-[#9074ff]",
  Tendered:
    "bg-[#dad0ff]/25 text-[#472ba0] border border-[#cacaca]",
  "Under Defect Liability":
    "bg-[#dad0ff]/30 text-[#2e1670] border border-[#6041cf]",
  "On Hold":
    "bg-white text-[#797979] border border-[#cacaca]",
  Delayed:
    "bg-[#ffd7cf] text-[#661d2d] border border-[#ff8e75]",
};

const COMPLIANCE_STATUS_STYLES: Record<string, string> = {
  Active:
    "bg-[#dad0ff]/40 text-[#472ba0] border border-[#9074ff]",
  "Under Watch":
    "bg-[#fff0ed] text-[#661d2d] border border-[#ff8e75]",
  "Show-Cause Issued":
    "bg-[#ffd7cf] text-[#661d2d] border border-[#ff7557]",
  Blacklisted:
    "bg-[#661d2d] text-white border border-[#33001f]",
};

export function ProjectStatusBadge({ status }: { status: string }) {
  const cls =
    PROJECT_STATUS_STYLES[status] ??
    "bg-white text-[#1f2023] border border-[#cacaca]";
  return (
    <span
      className={`inline-flex items-center rounded-[4px] px-2 py-0.5 text-[11px] font-normal leading-4 whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}

export function ComplianceStatusBadge({ status }: { status: string }) {
  const cls =
    COMPLIANCE_STATUS_STYLES[status] ??
    "bg-white text-[#1f2023] border border-[#cacaca]";
  return (
    <span
      className={`inline-flex items-center rounded-[4px] px-2 py-0.5 text-[11px] font-normal leading-4 whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}

export function MunicipalityBadge({
  municipality,
  dark = false,
}: {
  municipality: "PMC" | "PCMC";
  dark?: boolean;
}) {
  if (dark) {
    return (
      <span
        className={`inline-flex items-center rounded-[4px] px-2 py-0.5 text-[11px] font-normal leading-4 whitespace-nowrap ${
          municipality === "PMC"
            ? "bg-[#7856ff]/30 text-white border border-[#9074ff]"
            : "bg-[#472ba0]/50 text-[#dad0ff] border border-[#9074ff]/60"
        }`}
      >
        {municipality}
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center rounded-[4px] px-2 py-0.5 text-[11px] font-normal leading-4 whitespace-nowrap ${
        municipality === "PMC"
          ? "bg-[#7856ff] text-white"
          : "bg-[#15003f] text-white"
      }`}
    >
      {municipality}
    </span>
  );
}

export function DelayBadge({ delayDays }: { delayDays: number }) {
  if (delayDays <= 0) {
    return (
      <span className="inline-flex items-center rounded-[4px] border border-[#cacaca] bg-white px-2 py-0.5 text-[11px] text-[#797979] whitespace-nowrap">
        On Schedule
      </span>
    );
  }
  const severe = delayDays >= 90;
  return (
    <span
      className={`inline-flex items-center rounded-[4px] px-2 py-0.5 text-[11px] tabular-nums whitespace-nowrap ${
        severe
          ? "bg-[#661d2d] text-white border border-[#33001f]"
          : "bg-[#ffd7cf] text-[#661d2d] border border-[#ff8e75]"
      }`}
    >
      +{delayDays}d delay
    </span>
  );
}

export function VarianceBadge({
  revised,
  awarded,
}: {
  revised: number;
  awarded: number;
}) {
  if (awarded <= 0) return null;
  const pct = ((revised - awarded) / awarded) * 100;
  if (Math.abs(pct) < 0.1) {
    return (
      <span className="inline-flex items-center rounded-[4px] border border-[#cacaca] px-2 py-0.5 text-[11px] text-[#797979] tabular-nums whitespace-nowrap">
        0.0%
      </span>
    );
  }
  const isOver = pct > 0;
  return (
    <span
      className={`inline-flex items-center rounded-[4px] px-2 py-0.5 text-[11px] tabular-nums whitespace-nowrap ${
        isOver
          ? "bg-[#fff0ed] text-[#661d2d] border border-[#ff8e75]"
          : "bg-[#7fe1d8]/25 text-[#15003f] border border-[#7fe1d8]"
      }`}
    >
      {isOver ? "+" : ""}
      {pct.toFixed(1)}%
    </span>
  );
}
