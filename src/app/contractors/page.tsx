import React, { Suspense } from "react";
import Link from "next/link";
import { AlertOctagon } from "lucide-react";
import { getAllContractors } from "@/lib/data/repository";
import {
  readEnumParam,
  readStringParam,
  type RawSearchParams,
} from "@/lib/url-params";
import {
  COMPLIANCE_STATUSES,
  DEPARTMENTS,
  MUNICIPALITIES,
  REGISTRATION_CLASSES,
} from "@/types/domain";
import type { ContractorFilters, ContractorSortKey } from "@/types/filters";
import { formatInrCompact, formatInrExact, formatPct } from "@/lib/format";
import { KpiCard } from "@/components/ui/kpi-card";
import { SectionHeader } from "@/components/ui/section-header";
import { ComplianceStatusBadge } from "@/components/ui/badges";
import { TableSkeleton } from "@/components/ui/skeleton";
import { ContractorsExplorer } from "@/components/contractors/contractors-explorer";

interface ContractorsPageProps {
  searchParams: Promise<RawSearchParams>;
}

export default async function ContractorsPage({
  searchParams,
}: ContractorsPageProps) {
  const params = await searchParams;
  const initialFilters: ContractorFilters = {
    q: readStringParam(params, "q"),
    registrationClass: readEnumParam(
      params,
      "class",
      ["All", ...REGISTRATION_CLASSES] as const,
      "All"
    ),
    complianceStatus: readEnumParam(
      params,
      "compliance",
      ["All", ...COMPLIANCE_STATUSES] as const,
      "All"
    ),
    municipality: readEnumParam(
      params,
      "municipality",
      ["All", ...MUNICIPALITIES] as const,
      "All"
    ),
    specialization: readEnumParam(
      params,
      "specialization",
      ["All", ...DEPARTMENTS] as const,
      "All"
    ),
    sortBy: readEnumParam(
      params,
      "sortBy",
      ["value", "onTime", "quality", "delay", "overrun"] as const,
      "value"
    ) as ContractorSortKey,
  };

  const contractors = getAllContractors();
  const totalContractValue = contractors.reduce(
    (acc, c) => acc + c.totalRevisedValue,
    0
  );
  const avgOnTime =
    contractors.length > 0
      ? contractors.reduce((acc, c) => acc + c.onTimeDeliveryRatePct, 0) /
        contractors.length
      : 0;
  const flaggedContractors = contractors.filter(
    (c) => c.complianceStatus !== "Active"
  );

  return (
    <div>
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 space-y-8">
          <SectionHeader
            eyebrow="Vendor Accountability & Risk"
            title="Contractors Directory & Risk Intelligence"
            description="Evaluate registered Class I-A through Class III civic contractors across PMC and PCMC by on-time delivery, cost overrun, quality audit score, and compliance standing."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              eyebrow="Registered Contractors"
              value={String(contractors.length)}
              subtitle="Across Class I-A, I, II, III"
              accent="violet"
            />
            <KpiCard
              eyebrow="Active Portfolio Value"
              value={formatInrCompact(totalContractValue)}
              tooltip={formatInrExact(totalContractValue)}
              subtitle="Combined revised contract value"
              accent="mint"
            />
            <KpiCard
              eyebrow="Avg On-Time Delivery"
              value={formatPct(avgOnTime)}
              subtitle="Zero-delay project ratio"
            />
            <KpiCard
              eyebrow="Under Watch / Blacklisted"
              value={String(flaggedContractors.length)}
              subtitle="Show-cause, watch, or debarred"
              accent="coral"
            />
          </div>

          <Suspense fallback={<TableSkeleton rows={8} />}>
            <ContractorsExplorer
              contractors={contractors}
              initialFilters={initialFilters}
            />
          </Suspense>
        </div>
      </section>

      <section className="eggplant-section py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-[1440px] space-y-8">
          <SectionHeader
            surface="dark"
            eyebrow="Compliance Watchlist"
            title="High-risk & sanctioned contractors"
            description="Firms currently under watch, issued show-cause notices, or debarred across PMC and PCMC."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {flaggedContractors.map((c) => (
              <div key={c.id} className="feature-tile p-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#ff8e75]">
                    <AlertOctagon className="h-4 w-4 shrink-0" />
                    <span className="text-xs tabular-nums">{c.vendorCode}</span>
                  </div>
                  <ComplianceStatusBadge status={c.complianceStatus} />
                </div>

                <div>
                  <Link
                    href={`/contractors/${c.id}`}
                    className="heading-md text-white hover:text-[#9074ff] transition-colors block"
                  >
                    {c.name}
                  </Link>
                  <p className="text-xs text-[#dad0ff]/80 mt-1">
                    {c.registrationClass} · {c.headquarters}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                  <div className="rounded-[8px] bg-[#15003f]/70 border border-[#9074ff]/25 p-2.5">
                    <span className="text-[#dad0ff]/75 block">Penalties Levied</span>
                    <span className="text-sm text-[#ff8e75] tabular-nums">
                      {formatInrCompact(c.penaltiesLeviedInr)}
                    </span>
                  </div>
                  <div className="rounded-[8px] bg-[#15003f]/70 border border-[#9074ff]/25 p-2.5">
                    <span className="text-[#dad0ff]/75 block">On-Time Rate</span>
                    <span className="text-sm text-white tabular-nums">
                      {formatPct(c.onTimeDeliveryRatePct)}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/contractors/${c.id}`}
                  className="text-xs text-[#9074ff] hover:text-white underline underline-offset-2 inline-block"
                >
                  Inspect compliance &amp; penalty log →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
