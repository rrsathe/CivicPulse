import React from "react";

interface KpiCardProps {
  eyebrow: string;
  value: string;
  subtitle?: string;
  tooltip?: string;
  surface?: "light" | "dark";
  accent?: "default" | "coral" | "violet" | "mint";
}

export function KpiCard({
  eyebrow,
  value,
  subtitle,
  tooltip,
  surface = "light",
  accent = "default",
}: KpiCardProps) {
  const isDark = surface === "dark";

  const accentBorder =
    accent === "coral"
      ? "border-l-4 border-l-[#ff7557]"
      : accent === "violet"
        ? "border-l-4 border-l-[#7856ff]"
        : accent === "mint"
          ? "border-l-4 border-l-[#7fe1d8]"
          : "";

  return (
    <div
      title={tooltip}
      className={`${
        isDark ? "feature-tile" : "card-hairline"
      } ${accentBorder} p-5 flex flex-col justify-between gap-2 min-w-0`}
    >
      <span
        className={`eyebrow-label block truncate ${
          isDark ? "text-[#dad0ff]" : "text-[#797979]"
        }`}
      >
        {eyebrow}
      </span>
      <div
        className={`text-[28px] leading-[34px] font-normal tracking-[-0.01em] tabular-nums truncate ${
          isDark ? "text-white" : "text-[#1f2023]"
        }`}
      >
        {value}
      </div>
      {subtitle ? (
        <p
          className={`text-xs leading-[18px] truncate ${
            isDark ? "text-[#dad0ff]/85" : "text-[#797979]"
          }`}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
