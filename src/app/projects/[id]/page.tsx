import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, Building2, MapPin, ShieldAlert, UserCheck } from "lucide-react";
import {
  getAllContractors,
  getAllProjects,
  getContractorById,
  getProjectById,
} from "@/lib/data/repository";
import {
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
  VarianceBadge,
} from "@/components/ui/badges";
import { KpiCard } from "@/components/ui/kpi-card";
import { ProgressPair } from "@/components/ui/progress-pair";
import { SectionHeader } from "@/components/ui/section-header";
import { MilestoneStepper } from "@/components/projects/milestone-stepper";
import { ProjectSiteMapWrapper } from "@/components/map/project-site-map-wrapper";

export function generateStaticParams() {
  return getAllProjects().map((p) => ({ id: p.id }));
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProjectById(id);

  if (!project) {
    notFound();
  }

  const contractor = getContractorById(project.contractorId);
  const allContractors = getAllContractors();
  const subContractors = project.subContractorIds
    .map((sid) => allContractors.find((c) => c.id === sid))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const progressGap = project.financialProgressPct - project.physicalProgressPct;
  const hasAnomaly = progressGap >= 15;

  return (
    <div>
      {/* White Editorial Above-the-Fold Audit View */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 space-y-8">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#797979]">
              <Link
                href="/projects"
                className="inline-flex items-center gap-1 text-[#0000ee] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Projects</span>
              </Link>
              <span>/</span>
              <MunicipalityBadge municipality={project.municipality} />
              <span>/</span>
              <span>{project.wardName}</span>
              <span>/</span>
              <span className="text-[#1f2023] tabular-nums">{project.tenderId}</span>
            </div>

            <div className="flex items-center gap-2">
              <ProjectStatusBadge status={project.status} />
              <DelayBadge delayDays={project.delayDays} />
            </div>
          </div>

          {/* Title & Description */}
          <div className="max-w-4xl space-y-2.5">
            <span className="eyebrow-label text-[#472ba0] block">
              {project.department} · {project.fiscalYear}
            </span>
            <h1 className="display-md text-[#1f2023]">{project.title}</h1>
            <p className="text-base text-[#797979] leading-[25.6px]">
              {project.description}
            </p>
          </div>

          {/* 4 Key Audit KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              eyebrow="Revised Sanctioned Cost"
              value={formatInrCompact(project.revisedCost)}
              tooltip={formatInrExact(project.revisedCost)}
              subtitle={`Awarded: ${formatInrCompact(project.awardedCost)}`}
              accent="violet"
            />
            <KpiCard
              eyebrow="Expenditure To Date"
              value={formatInrCompact(project.expenditureToDate)}
              tooltip={formatInrExact(project.expenditureToDate)}
              subtitle={`${formatPct(project.financialProgressPct)} of revised cost`}
              accent="mint"
            />
            <KpiCard
              eyebrow="Quality Audit Score"
              value={`${project.qualityAuditScore}/100`}
              subtitle={`Funding: ${project.fundingSource}`}
            />
            <KpiCard
              eyebrow="Cost Escalation"
              value={formatVariancePct(project.revisedCost, project.awardedCost)}
              subtitle={
                project.delayReason
                  ? `Delay cause: ${project.delayReason}`
                  : "No delay flag recorded"
              }
              accent={project.revisedCost > project.awardedCost * 1.1 ? "coral" : "default"}
            />
          </div>

          {/* Anomaly Alert Banner if Financial leads Physical >= 15% */}
          {hasAnomaly ? (
            <div className="rounded-[16px] border border-[#ff8e75] bg-[#fff0ed] p-5 flex items-start gap-3.5">
              <AlertTriangle className="h-5 w-5 text-[#661d2d] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-sm text-[#661d2d]">
                  Fund-Utilization Anomaly Detected (+{progressGap.toFixed(1)}% financial lead)
                </div>
                <p className="text-xs text-[#661d2d]/90">
                  Financial disbursement ({project.financialProgressPct}%) exceeds verified physical
                  completion ({project.physicalProgressPct}%) by {progressGap.toFixed(1)} percentage
                  points. Recommend physical measurement book (MB) audit before next RA bill release.
                </p>
              </div>
            </div>
          ) : null}

          {/* Main Detail Grid: Budget + Progress | Contractor + Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-6">
              {/* Physical vs Financial Progress Tracker */}
              <div className="card-hairline p-6 space-y-4">
                <div>
                  <span className="eyebrow-label text-[#472ba0] block">
                    Execution Telemetry
                  </span>
                  <h2 className="heading-md text-[#1f2023] font-normal mt-1">
                    Physical vs. Financial Progress
                  </h2>
                </div>
                <ProgressPair
                  physicalPct={project.physicalProgressPct}
                  financialPct={project.financialProgressPct}
                />
              </div>

              {/* Budget Breakdown */}
              <div className="card-hairline p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="eyebrow-label text-[#472ba0] block">
                      Financial Reconciliation
                    </span>
                    <h2 className="heading-md text-[#1f2023] font-normal mt-1">
                      Budget Breakdown ({project.fundingSource})
                    </h2>
                  </div>
                  <VarianceBadge
                    revised={project.revisedCost}
                    awarded={project.awardedCost}
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <div className="rounded-[12px] border border-[#cacaca] p-3.5">
                    <span className="text-[11px] text-[#797979] block">Estimated</span>
                    <span className="text-base text-[#1f2023] tabular-nums">
                      {formatInrCompact(project.estimatedCost)}
                    </span>
                  </div>
                  <div className="rounded-[12px] border border-[#cacaca] p-3.5">
                    <span className="text-[11px] text-[#797979] block">Awarded</span>
                    <span className="text-base text-[#1f2023] tabular-nums">
                      {formatInrCompact(project.awardedCost)}
                    </span>
                  </div>
                  <div className="rounded-[12px] border border-[#9074ff] bg-[#dad0ff]/20 p-3.5">
                    <span className="text-[11px] text-[#472ba0] block">Revised</span>
                    <span className="text-base text-[#15003f] tabular-nums">
                      {formatInrCompact(project.revisedCost)}
                    </span>
                  </div>
                  <div className="rounded-[12px] border border-[#cacaca] p-3.5">
                    <span className="text-[11px] text-[#797979] block">Spent</span>
                    <span className="text-base text-[#1f2023] tabular-nums">
                      {formatInrCompact(project.expenditureToDate)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              {/* Assigned Contractor Card */}
              {contractor ? (
                <div className="card-hairline p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="eyebrow-label text-[#472ba0] block">
                        Executing Agency
                      </span>
                      <Link
                        href={`/contractors/${contractor.id}`}
                        className="heading-md text-[#0000ee] hover:underline font-normal mt-1 inline-block"
                      >
                        {contractor.name}
                      </Link>
                      <div className="text-xs text-[#797979] mt-0.5">
                        {contractor.registrationClass} · {contractor.vendorCode}
                      </div>
                    </div>
                    <ComplianceStatusBadge status={contractor.complianceStatus} />
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-xs pt-1">
                    <div className="rounded-[8px] border border-[#cacaca] p-2.5">
                      <span className="text-[#797979] block">On-Time</span>
                      <span className="text-sm text-[#1f2023] tabular-nums">
                        {formatPct(contractor.onTimeDeliveryRatePct)}
                      </span>
                    </div>
                    <div className="rounded-[8px] border border-[#cacaca] p-2.5">
                      <span className="text-[#797979] block">Avg Quality</span>
                      <span className="text-sm text-[#1f2023] tabular-nums">
                        {contractor.avgQualityScore.toFixed(1)}/100
                      </span>
                    </div>
                    <div className="rounded-[8px] border border-[#cacaca] p-2.5">
                      <span className="text-[#797979] block">Projects</span>
                      <span className="text-sm text-[#1f2023] tabular-nums">
                        {contractor.totalProjects}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
                    <span className="text-xs text-[#797979] flex items-center gap-1.5">
                      <UserCheck className="h-3.5 w-3.5 shrink-0" />
                      <span>{project.executingOfficer}</span>
                    </span>
                    <Link
                      href={`/contractors/${contractor.id}`}
                      className="btn-mixpanel-primary self-start sm:self-auto"
                    >
                      Contractor Profile
                    </Link>
                  </div>
                </div>
              ) : null}

              {/* Location Map */}
              <div className="card-hairline p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-xs">
                  <span className="eyebrow-label text-[#472ba0] flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      Site ({project.lat.toFixed(4)}° N, {project.lng.toFixed(4)}° E)
                    </span>
                  </span>
                  <Link
                    href={`/map?ward=${project.wardId}`}
                    className="text-[#0000ee] hover:underline self-start sm:self-auto whitespace-nowrap"
                  >
                    Open full map →
                  </Link>
                </div>
                <ProjectSiteMapWrapper project={project} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Below-the-Fold Eggplant Timeline & Governance Section */}
      <section className="eggplant-section py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-[1440px] space-y-10">
          <SectionHeader
            surface="dark"
            eyebrow="Schedule & Milestone Audit"
            title="Tender-to-completion timeline"
            description="Key statutory dates, milestone weights, and sub-contractor governance metadata."
          />

          <MilestoneStepper project={project} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="feature-tile p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#dad0ff]">
                <Building2 className="h-4 w-4" />
                <span className="eyebrow-label">Ward &amp; Governance</span>
              </div>
              <div className="text-sm text-white space-y-1">
                <div>Zone: {project.zone}</div>
                <div>Executing Officer: {project.executingOfficer}</div>
                <div>Funding Source: {project.fundingSource}</div>
              </div>
            </div>

            <div className="feature-tile p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#dad0ff]">
                <ShieldAlert className="h-4 w-4" />
                <span className="eyebrow-label">Sub-Contractors &amp; Risk</span>
              </div>
              {subContractors.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {subContractors.map((sc) => (
                    <Link
                      key={sc.id}
                      href={`/contractors/${sc.id}`}
                      className="rounded-[8px] bg-[#15003f] border border-[#9074ff]/40 px-3 py-1.5 text-xs text-white hover:border-[#9074ff]"
                    >
                      {sc.name} ({sc.registrationClass})
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#dad0ff]/80">
                  Executed directly by prime contractor without registered sub-contracted packages.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
