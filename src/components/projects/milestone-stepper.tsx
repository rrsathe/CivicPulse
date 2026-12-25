import React from "react";
import { CheckCircle2, Clock, AlertTriangle, CircleDashed } from "lucide-react";
import type { PublicProject } from "@/types/domain";
import { formatDateShort } from "@/lib/format";

export function MilestoneStepper({ project }: { project: PublicProject }) {
  return (
    <div className="space-y-6">
      {/* Key Dates Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-[12px] bg-[#2e1670] border border-[#9074ff]/25 p-4">
          <span className="text-[10px] uppercase tracking-[1.6px] text-[#dad0ff] block">
            Tender Published
          </span>
          <div className="text-base text-white tabular-nums mt-1">
            {formatDateShort(project.tenderPublishDate)}
          </div>
        </div>
        <div className="rounded-[12px] bg-[#2e1670] border border-[#9074ff]/25 p-4">
          <span className="text-[10px] uppercase tracking-[1.6px] text-[#dad0ff] block">
            Work Order Issued
          </span>
          <div className="text-base text-white tabular-nums mt-1">
            {formatDateShort(project.workOrderDate)}
          </div>
        </div>
        <div className="rounded-[12px] bg-[#2e1670] border border-[#9074ff]/25 p-4">
          <span className="text-[10px] uppercase tracking-[1.6px] text-[#dad0ff] block">
            Scheduled Completion
          </span>
          <div className="text-base text-white tabular-nums mt-1">
            {formatDateShort(project.scheduledCompletionDate)}
          </div>
        </div>
        <div className="rounded-[12px] bg-[#2e1670] border border-[#9074ff]/25 p-4">
          <span className="text-[10px] uppercase tracking-[1.6px] text-[#dad0ff] block">
            {project.actualCompletionDate
              ? "Actual Completion"
              : project.revisedCompletionDate
                ? "Revised Target"
                : "Target Status"}
          </span>
          <div className="text-base text-[#7fe1d8] tabular-nums mt-1">
            {project.actualCompletionDate
              ? formatDateShort(project.actualCompletionDate)
              : project.revisedCompletionDate
                ? formatDateShort(project.revisedCompletionDate)
                : "On Original Schedule"}
          </div>
        </div>
      </div>

      {/* Milestone List */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {project.milestones.map((m, idx) => {
          const icon =
            m.status === "Completed" ? (
              <CheckCircle2 className="h-4 w-4 text-[#7fe1d8]" />
            ) : m.status === "Delayed" ? (
              <AlertTriangle className="h-4 w-4 text-[#ff8e75]" />
            ) : m.status === "In Progress" ? (
              <Clock className="h-4 w-4 text-[#9074ff]" />
            ) : (
              <CircleDashed className="h-4 w-4 text-[#dad0ff]/60" />
            );

          return (
            <div key={m.id} className="feature-tile p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-[1.6px] text-[#dad0ff]">
                  Stage 0{idx + 1} · {m.weightPct}%
                </span>
                {icon}
              </div>
              <h4 className="text-sm text-white font-normal">{m.title}</h4>
              <div className="text-xs text-[#dad0ff]/80 tabular-nums space-y-0.5">
                <div>Target: {formatDateShort(m.targetDate)}</div>
                <div>
                  Actual: {m.actualDate ? formatDateShort(m.actualDate) : "Pending"}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
