import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building2, ShieldAlert, Users } from "lucide-react";
import {
  getAllContractors,
  getAllProjects,
  getContractorById,
} from "@/lib/data/repository";
import { computeContractorAnalytics } from "@/lib/data/selectors";
import {
  formatDateShort,
  formatInrCompact,
  formatInrExact,
  formatPct,
  formatVariancePct,
} from "@/lib/format";
import {
  ComplianceStatusBadge,
  DelayBadge,
  MunicipalityBadge,
  ProjectStatusBadge,
} from "@/components/ui/badges";
import { KpiCard } from "@/components/ui/kpi-card";
import { ProgressPair } from "@/components/ui/progress-pair";
import { SectionHeader } from "@/components/ui/section-header";
import { ContractorHistoryChart } from "@/components/charts/contractor-history-chart";
import { ContractorSplitCharts } from "@/components/charts/contractor-split-charts";

export function generateStaticParams() {
  return getAllContractors().map((c) => ({ id: c.id }));
}

export default async function ContractorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const contractor = getContractorById(id);

  if (!contractor) {
    notFound();
  }

  const allProjects = getAllProjects();
  const { portfolio, municipalitySplit, departmentSplit } =
    computeContractorAnalytics(contractor.id, allProjects);

  return (
    <div>
      {/* Above-the-Fold White Profile & Scorecard */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#797979]">
              <Link
                href="/contractors"
                className="inline-flex items-center gap-1 text-[#0000ee] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Contractors</span>
              </Link>
              <span>/</span>
              <span>{contractor.registrationClass}</span>
              <span>/</span>
              <span className="text-[#1f2023] tabular-nums">{contractor.vendorCode}</span>
            </div>

            <ComplianceStatusBadge status={contractor.complianceStatus} />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl">
              <span className="eyebrow-label text-[#472ba0] block">
                Vendor Intelligence Profile · GSTIN {contractor.gstin}
              </span>
              <h1 className="display-md text-[#1f2023]">{contractor.name}</h1>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#797979]">
                <span className="inline-flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5" />
                  {contractor.headquarters}
                </span>
                <span>·</span>
                <div className="flex flex-wrap gap-1.5">
                  {contractor.specializations.map((spec) => (
                    <span
                      key={spec}
                      className="rounded-[4px] border border-[#cacaca] px-2 py-0.5 text-[11px] text-[#1f2023]"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {contractor.municipalities.map((m) => (
                <MunicipalityBadge key={m} municipality={m} />
              ))}
            </div>
          </div>

          {/* 6-Metric Performance Scorecard */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <KpiCard
              eyebrow="On-Time Delivery"
              value={formatPct(contractor.onTimeDeliveryRatePct)}
              subtitle={`${contractor.completedProjects} completed / ${contractor.totalProjects} total`}
              accent={contractor.onTimeDeliveryRatePct < 65 ? "coral" : "mint"}
            />
            <KpiCard
              eyebrow="Avg Delay Days"
              value={`${contractor.avgDelayDays}d`}
              subtitle={`${contractor.delayedProjects} delayed works`}
              accent={contractor.avgDelayDays > 45 ? "coral" : "default"}
            />
            <KpiCard
              eyebrow="Avg Cost Overrun"
              value={`${contractor.avgCostOverrunPct > 0 ? "+" : ""}${formatPct(contractor.avgCostOverrunPct)}`}
              subtitle={formatInrCompact(contractor.totalRevisedValue)}
              tooltip={formatInrExact(contractor.totalRevisedValue)}
              accent={contractor.avgCostOverrunPct > 10 ? "coral" : "violet"}
            />
            <KpiCard
              eyebrow="Quality Audit"
              value={`${contractor.avgQualityScore.toFixed(1)}/100`}
              subtitle="QA/QC inspection avg"
            />
            <KpiCard
              eyebrow="Penalties Levied"
              value={formatInrCompact(contractor.penaltiesLeviedInr)}
              tooltip={formatInrExact(contractor.penaltiesLeviedInr)}
              subtitle="Liquidated damages"
              accent={contractor.penaltiesLeviedInr > 50 ? "coral" : "default"}
            />
            <KpiCard
              eyebrow="Claims & Disputes"
              value={`${contractor.defectLiabilityClaimsCount} / ${contractor.litigationCount}`}
              subtitle="DLP claims / litigations"
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 min-w-0">
              <ContractorHistoryChart data={contractor.performanceHistory} />
            </div>
            <div className="lg:col-span-5 min-w-0">
              <ContractorSplitCharts
                municipalitySplit={municipalitySplit}
                departmentSplit={departmentSplit}
              />
            </div>
          </div>

          {/* Complete Project Portfolio Table */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
              <h2 className="heading-md text-[#1f2023] font-normal">
                Assigned Public Works Portfolio ({portfolio.length})
              </h2>
              <Link
                href={`/projects?contractor=${contractor.id}`}
                className="text-xs text-[#0000ee] hover:underline self-start sm:self-auto"
              >
                Open in Projects Explorer →
              </Link>
            </div>

            {/* Mobile Portfolio Cards */}
            <div className="md:hidden space-y-3">
              {portfolio.map((p) => (
                <div key={p.id} className="card-hairline p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <MunicipalityBadge municipality={p.municipality} />
                      <span className="text-[11px] text-[#797979] tabular-nums truncate">
                        {p.tenderId}
                      </span>
                    </div>
                    <ProjectStatusBadge status={p.status} />
                  </div>
                  <Link
                    href={`/projects/${p.id}`}
                    className="text-sm text-[#1f2023] hover:text-[#0000ee] hover:underline block break-words"
                  >
                    {p.title}
                  </Link>
                  <div className="text-[11px] text-[#797979]">
                    {p.wardName} · {p.department}
                  </div>
                  <ProgressPair
                    physicalPct={p.physicalProgressPct}
                    financialPct={p.financialProgressPct}
                  />
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#cacaca]/60 text-xs tabular-nums">
                    <div>
                      <span className="text-[#1f2023]">{formatInrCompact(p.revisedCost)}</span>{" "}
                      <span className="text-[#797979]">
                        ({formatVariancePct(p.revisedCost, p.awardedCost)})
                      </span>
                    </div>
                    <DelayBadge delayDays={p.delayDays} />
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Portfolio Table */}
            <div className="hidden md:block card-hairline overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#cacaca] bg-[#dad0ff]/15">
                      <th className="px-4 py-3 text-[11px] uppercase tracking-[1.4px] font-medium text-[#472ba0]">
                        Tender &amp; Project
                      </th>
                      <th className="px-4 py-3 text-[11px] uppercase tracking-[1.4px] font-medium text-[#472ba0]">
                        Status
                      </th>
                      <th className="px-4 py-3 text-[11px] uppercase tracking-[1.4px] font-medium text-[#472ba0]">
                        Revised Cost
                      </th>
                      <th className="px-4 py-3 text-[11px] uppercase tracking-[1.4px] font-medium text-[#472ba0]">
                        Progress
                      </th>
                      <th className="px-4 py-3 text-[11px] uppercase tracking-[1.4px] font-medium text-[#472ba0]">
                        Schedule
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#cacaca]/60">
                    {portfolio.map((p) => (
                      <tr key={p.id} className="hover:bg-[#dad0ff]/12 align-top">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2 mb-1">
                            <MunicipalityBadge municipality={p.municipality} />
                            <span className="text-[11px] text-[#797979] tabular-nums">
                              {p.tenderId}
                            </span>
                          </div>
                          <Link
                            href={`/projects/${p.id}`}
                            className="text-sm text-[#1f2023] hover:text-[#0000ee] hover:underline block"
                          >
                            {p.title}
                          </Link>
                          <span className="text-[11px] text-[#797979]">
                            {p.wardName} · {p.department}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <ProjectStatusBadge status={p.status} />
                        </td>
                        <td className="px-4 py-3.5 tabular-nums whitespace-nowrap">
                          <div className="text-sm text-[#1f2023]">
                            {formatInrCompact(p.revisedCost)}
                          </div>
                          <div className="text-[11px] text-[#797979]">
                            {formatVariancePct(p.revisedCost, p.awardedCost)} vs award
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <ProgressPair
                            physicalPct={p.physicalProgressPct}
                            financialPct={p.financialProgressPct}
                            compact
                          />
                        </td>
                        <td className="px-4 py-3.5">
                          <DelayBadge delayDays={p.delayDays} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Below-the-Fold Eggplant Compliance & Key Personnel */}
      <section className="eggplant-section py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-[1440px] space-y-10">
          <SectionHeader
            surface="dark"
            eyebrow="Governance & Enforcement Log"
            title="Compliance history & key personnel"
            description="Official show-cause notices, liquidated damages, quality audit flags, and registered technical leadership."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 feature-tile p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#dad0ff]">
                <ShieldAlert className="h-4 w-4" />
                <span className="eyebrow-label">Compliance &amp; Penalty Timeline</span>
              </div>

              {contractor.blacklistingHistory.length === 0 ? (
                <p className="text-sm text-[#dad0ff]/80">
                  No adverse show-cause notices, liquidated damages, or blacklisting events recorded
                  against {contractor.name}.
                </p>
              ) : (
                <div className="divide-y divide-[#9074ff]/20">
                  {contractor.blacklistingHistory.map((ev) => (
                    <div
                      key={ev.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <MunicipalityBadge municipality={ev.authority} dark />
                          <span className="text-[#ff8e75]">{ev.type}</span>
                          <span className="text-[#dad0ff]/70 tabular-nums">
                            · {formatDateShort(ev.date)}
                          </span>
                        </div>
                        <p className="text-sm text-white">{ev.summary}</p>
                        {ev.projectId ? (
                          <Link
                            href={`/projects/${ev.projectId}`}
                            className="text-xs text-[#9074ff] hover:underline inline-block"
                          >
                            Inspect linked project →
                          </Link>
                        ) : null}
                      </div>
                      {ev.penaltyInrLakhs > 0 ? (
                        <span className="rounded-[4px] bg-[#661d2d] border border-[#ff8e75]/40 px-2.5 py-1 text-xs text-[#ffd7cf] tabular-nums shrink-0">
                          Penalty: {formatInrCompact(ev.penaltyInrLakhs)}
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-4 feature-tile p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#dad0ff]">
                <Users className="h-4 w-4" />
                <span className="eyebrow-label">Key Technical Personnel</span>
              </div>
              <div className="space-y-3">
                {contractor.keyPersonnel.map((person) => (
                  <div
                    key={person.name}
                    className="rounded-[12px] bg-[#15003f]/70 border border-[#9074ff]/20 p-3.5"
                  >
                    <div className="text-sm text-white">{person.name}</div>
                    <div className="text-xs text-[#dad0ff]/80 mt-0.5">
                      {person.role} · {person.experienceYears} yrs exp
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
