import React from "react";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  surface?: "light" | "dark";
  rightSlot?: React.ReactNode;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  surface = "light",
  rightSlot,
}: SectionHeaderProps) {
  const isDark = surface === "dark";

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl space-y-2">
        <span
          className={`eyebrow-label block ${
            isDark ? "text-[#9074ff]" : "text-[#472ba0]"
          }`}
        >
          {eyebrow}
        </span>
        <h2
          className={`display-md font-normal ${
            isDark ? "text-white" : "text-[#1f2023]"
          }`}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={`text-sm leading-[21px] ${
              isDark ? "text-[#dad0ff]/85" : "text-[#797979]"
            }`}
          >
            {description}
          </p>
        ) : null}
      </div>
      {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
    </div>
  );
}
