import type {
  Contractor,
  ContractorProfile,
  DelayReason,
  Department,
  Municipality,
  PublicProject,
  WardBase,
  WardSummary,
} from "@/types/domain";
import {
  DELAY_REASONS,
  DEPARTMENTS,
  PROJECT_STATUSES,
} from "@/types/domain";
import type {
  AnalyticsFilters,
  ContractorFilters,
  MapFilters,
  OverviewFilters,
  ProjectExplorerFilters,
} from "@/types/filters";

const ACTIVE_STATUSES = new Set(["Tendered", "In Progress", "Delayed", "On Hold"]);
const DONE_STATUSES = new Set(["Completed", "Under Defect Liability"]);

export function computeContractorFromProjects(
  profile: ContractorProfile,
  projects: readonly PublicProject[]
): Contractor {
  const owned = projects.filter((p) => p.contractorId === profile.id);
  const totalProjects = owned.length;
  const activeProjects = owned.filter((p) => ACTIVE_STATUSES.has(p.status)).length;
  const completedProjects = owned.filter((p) => DONE_STATUSES.has(p.status)).length;
  const delayedProjects = owned.filter(
    (p) => p.status === "Delayed" || p.delayDays > 0
  ).length;

  const totalAwardedValue = owned.reduce((acc, p) => acc + p.awardedCost, 0);
  const totalRevisedValue = owned.reduce((acc, p) => acc + p.revisedCost, 0);
  const totalExpenditure = owned.reduce((acc, p) => acc + p.expenditureToDate, 0);

  const avgCostOverrunPct =
    totalAwardedValue > 0
      ? Math.round(((totalRevisedValue - totalAwardedValue) / totalAwardedValue) * 1000) / 10
      : 0;

  const onTimeCount = owned.filter((p) => p.delayDays === 0).length;
  const onTimeDeliveryRatePct =
    totalProjects > 0
      ? Math.round((onTimeCount / totalProjects) * 1000) / 10
      : 0;

  const avgDelayDays =
    totalProjects > 0
      ? Math.round(owned.reduce((acc, p) => acc + p.delayDays, 0) / totalProjects)
      : 0;

  const avgQualityScore =
    totalProjects > 0
      ? Math.round(
          (owned.reduce((acc, p) => acc + p.qualityAuditScore, 0) / totalProjects) * 10
        ) / 10
      : 0;

  const municipalities = Array.from(
    new Set(owned.map((p) => p.municipality))
  ) as Municipality[];

  return {
    ...profile,
    totalProjects,
    activeProjects,
    completedProjects,
    delayedProjects,
    totalAwardedValue,
    totalRevisedValue,
    totalExpenditure,
    avgCostOverrunPct,
    onTimeDeliveryRatePct,
    avgDelayDays,
    avgQualityScore,
    municipalities,
  };
}

export function computeWardFromProjects(
  ward: WardBase,
  projects: readonly PublicProject[]
): WardSummary {
  const wardProjects = projects.filter((p) => p.wardId === ward.id);
  const totalBudgetAllocated = wardProjects.reduce((acc, p) => acc + p.revisedCost, 0);
  const totalExpenditure = wardProjects.reduce((acc, p) => acc + p.expenditureToDate, 0);
  const totalProjectCount = wardProjects.length;
  const activeProjectCount = wardProjects.filter((p) =>
    ACTIVE_STATUSES.has(p.status)
  ).length;
  const delayedProjectCount = wardProjects.filter(
    (p) => p.status === "Delayed" || p.delayDays > 0
  ).length;
  const avgDelayDays =
    totalProjectCount > 0
      ? Math.round(
          wardProjects.reduce((acc, p) => acc + p.delayDays, 0) / totalProjectCount
        )
      : 0;

  return {
    ...ward,
    totalBudgetAllocated,
    totalExpenditure,
    totalProjectCount,
    activeProjectCount,
    delayedProjectCount,
    avgDelayDays,
  };
}

export function filterProjects(
  projects: readonly PublicProject[],
  filters: Partial<ProjectExplorerFilters> &
    Partial<OverviewFilters> &
    Partial<MapFilters> &
    Partial<AnalyticsFilters>
): PublicProject[] {
  const q = filters.q?.trim().toLowerCase() ?? "";

  return projects.filter((p) => {
    if (filters.municipality && filters.municipality !== "All" && p.municipality !== filters.municipality) {
      return false;
    }
    if (filters.fy && filters.fy !== "All" && p.fiscalYear !== filters.fy) {
      return false;
    }
    if (filters.department && filters.department !== "All" && p.department !== filters.department) {
      return false;
    }
    if (filters.ward && filters.ward !== "All" && p.wardId !== filters.ward) {
      return false;
    }
    if (filters.status && filters.status !== "All" && p.status !== filters.status) {
      return false;
    }
    if (filters.contractor && filters.contractor !== "All" && p.contractorId !== filters.contractor) {
      return false;
    }
    if (filters.delayedOnly && p.delayDays <= 0 && p.status !== "Delayed") {
      return false;
    }
    if (filters.overrunOnly && p.revisedCost <= p.awardedCost) {
      return false;
    }
    if (q) {
      const hay = `${p.title} ${p.tenderId} ${p.wardName} ${p.department}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterContractors(
  contractors: readonly Contractor[],
  filters: ContractorFilters
): Contractor[] {
  const q = filters.q.trim().toLowerCase();
  const filtered = contractors.filter((c) => {
    if (
      filters.registrationClass !== "All" &&
      c.registrationClass !== filters.registrationClass
    ) {
      return false;
    }
    if (
      filters.complianceStatus !== "All" &&
      c.complianceStatus !== filters.complianceStatus
    ) {
      return false;
    }
    if (
      filters.municipality !== "All" &&
      !c.municipalities.includes(filters.municipality)
    ) {
      return false;
    }
    if (
      filters.specialization !== "All" &&
      !c.specializations.includes(filters.specialization)
    ) {
      return false;
    }
    if (q) {
      const hay = `${c.name} ${c.vendorCode} ${c.headquarters}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (filters.sortBy) {
      case "onTime":
        return b.onTimeDeliveryRatePct - a.onTimeDeliveryRatePct;
      case "quality":
        return b.avgQualityScore - a.avgQualityScore;
      case "delay":
        return b.avgDelayDays - a.avgDelayDays;
      case "overrun":
        return b.avgCostOverrunPct - a.avgCostOverrunPct;
      case "value":
      default:
        return b.totalRevisedValue - a.totalRevisedValue;
    }
  });
  return sorted;
}

export interface ExecutiveKpis {
  totalSanctionedLakhs: number;
  totalAwardedLakhs: number;
  totalExpenditureLakhs: number;
  utilizationPct: number;
  totalProjects: number;
  activeProjects: number;
  delayedProjects: number;
  delayedPctOfActive: number;
  avgCostOverrunPct: number;
  activeContractorsCount: number;
}

export function computeExecutiveKpis(projects: readonly PublicProject[]): ExecutiveKpis {
  const totalSanctionedLakhs = projects.reduce((acc, p) => acc + p.revisedCost, 0);
  const totalAwardedLakhs = projects.reduce((acc, p) => acc + p.awardedCost, 0);
  const totalExpenditureLakhs = projects.reduce((acc, p) => acc + p.expenditureToDate, 0);
  const utilizationPct =
    totalSanctionedLakhs > 0
      ? Math.round((totalExpenditureLakhs / totalSanctionedLakhs) * 1000) / 10
      : 0;

  const activeProjects = projects.filter((p) => ACTIVE_STATUSES.has(p.status)).length;
  const delayedProjects = projects.filter(
    (p) => p.status === "Delayed" || p.delayDays > 0
  ).length;
  const delayedPctOfActive =
    activeProjects > 0
      ? Math.round((delayedProjects / activeProjects) * 1000) / 10
      : 0;

  const avgCostOverrunPct =
    totalAwardedLakhs > 0
      ? Math.round(((totalSanctionedLakhs - totalAwardedLakhs) / totalAwardedLakhs) * 1000) / 10
      : 0;

  const activeContractorsCount = new Set(
    projects.filter((p) => ACTIVE_STATUSES.has(p.status)).map((p) => p.contractorId)
  ).size;

  return {
    totalSanctionedLakhs,
    totalAwardedLakhs,
    totalExpenditureLakhs,
    utilizationPct,
    totalProjects: projects.length,
    activeProjects,
    delayedProjects,
    delayedPctOfActive,
    avgCostOverrunPct,
    activeContractorsCount,
  };
}

export interface DepartmentBreakdownItem {
  department: Department;
  shortName: string;
  sanctionedLakhs: number;
  expenditureLakhs: number;
  projectCount: number;
  avgOverrunPct: number;
}

const DEPT_SHORT_NAMES: Record<Department, string> = {
  "Roads & Bridges": "Roads",
  "Water Supply": "Water",
  "Drainage & Storm Water": "Drainage",
  "Urban Mobility & BRTS": "Mobility",
  "Smart City": "Smart City",
  "Solid Waste Management": "SWM",
  "Parks & Civic Amenities": "Parks",
  "Healthcare & Education": "Health/Edu",
};

export function computeDepartmentBreakdown(
  projects: readonly PublicProject[]
): DepartmentBreakdownItem[] {
  return DEPARTMENTS.map((department) => {
    const group = projects.filter((p) => p.department === department);
    const sanctionedLakhs = group.reduce((acc, p) => acc + p.revisedCost, 0);
    const awardedLakhs = group.reduce((acc, p) => acc + p.awardedCost, 0);
    const expenditureLakhs = group.reduce((acc, p) => acc + p.expenditureToDate, 0);
    const avgOverrunPct =
      awardedLakhs > 0
        ? Math.round(((sanctionedLakhs - awardedLakhs) / awardedLakhs) * 1000) / 10
        : 0;

    return {
      department,
      shortName: DEPT_SHORT_NAMES[department],
      sanctionedLakhs,
      expenditureLakhs,
      projectCount: group.length,
      avgOverrunPct,
    };
  }).filter((item) => item.projectCount > 0);
}

export interface StatusDistributionItem {
  status: string;
  count: number;
  valueLakhs: number;
}

export function computeStatusDistribution(
  projects: readonly PublicProject[]
): StatusDistributionItem[] {
  return PROJECT_STATUSES.map((status) => {
    const group = projects.filter((p) => p.status === status);
    return {
      status,
      count: group.length,
      valueLakhs: group.reduce((acc, p) => acc + p.revisedCost, 0),
    };
  }).filter((item) => item.count > 0);
}

export interface MonthlyVelocityPoint {
  month: string;
  monthlySpendCr: number;
  completions: number;
}

const MONTHS_FY = [
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
  "Jan",
  "Feb",
  "Mar",
] as const;

const SEASONAL_WEIGHTS = [0.06, 0.08, 0.07, 0.05, 0.05, 0.07, 0.09, 0.1, 0.11, 0.1, 0.1, 0.12];

export function computeMonthlyVelocity(
  projects: readonly PublicProject[]
): MonthlyVelocityPoint[] {
  const totalSpendCr = projects.reduce((acc, p) => acc + p.expenditureToDate, 0) / 100;
  const doneProjects = projects.filter((p) => DONE_STATUSES.has(p.status));

  return MONTHS_FY.map((month, idx) => {
    const weight = SEASONAL_WEIGHTS[idx] ?? 0.08;
    const monthlySpendCr = Math.round(totalSpendCr * weight * 0.42 * 10) / 10;

    const completions = doneProjects.filter((p) => {
      if (!p.actualCompletionDate) return false;
      const m = new Date(p.actualCompletionDate).getMonth(); // 0=Jan..11=Dec
      const fyIndex = (m + 9) % 12; // Apr=0..Mar=11
      return fyIndex === idx;
    }).length;

    return {
      month,
      monthlySpendCr,
      completions,
    };
  });
}

export interface MunicipalityScorecard {
  municipality: Municipality;
  projectCount: number;
  sanctionedLakhs: number;
  expenditureLakhs: number;
  utilizationPct: number;
  onTimeRatePct: number;
  avgDelayDays: number;
  avgQualityScore: number;
}

export function computeComparativeScorecard(
  projects: readonly PublicProject[]
): [MunicipalityScorecard, MunicipalityScorecard] {
  const build = (municipality: Municipality): MunicipalityScorecard => {
    const group = projects.filter((p) => p.municipality === municipality);
    const sanctionedLakhs = group.reduce((acc, p) => acc + p.revisedCost, 0);
    const expenditureLakhs = group.reduce((acc, p) => acc + p.expenditureToDate, 0);
    const utilizationPct =
      sanctionedLakhs > 0
        ? Math.round((expenditureLakhs / sanctionedLakhs) * 1000) / 10
        : 0;
    const onTimeCount = group.filter((p) => p.delayDays === 0).length;
    const onTimeRatePct =
      group.length > 0 ? Math.round((onTimeCount / group.length) * 1000) / 10 : 0;
    const avgDelayDays =
      group.length > 0
        ? Math.round(group.reduce((acc, p) => acc + p.delayDays, 0) / group.length)
        : 0;
    const avgQualityScore =
      group.length > 0
        ? Math.round(
            (group.reduce((acc, p) => acc + p.qualityAuditScore, 0) / group.length) * 10
          ) / 10
        : 0;

    return {
      municipality,
      projectCount: group.length,
      sanctionedLakhs,
      expenditureLakhs,
      utilizationPct,
      onTimeRatePct,
      avgDelayDays,
      avgQualityScore,
    };
  };

  return [build("PMC"), build("PCMC")];
}

export function computeWatchlist(
  projects: readonly PublicProject[],
  limit = 5
): PublicProject[] {
  return [...projects]
    .filter((p) => p.delayDays > 0 || p.revisedCost > p.awardedCost * 1.1)
    .sort((a, b) => {
      const scoreA = a.delayDays + ((a.revisedCost - a.awardedCost) / Math.max(1, a.awardedCost)) * 500;
      const scoreB = b.delayDays + ((b.revisedCost - b.awardedCost) / Math.max(1, b.awardedCost)) * 500;
      return scoreB - scoreA;
    })
    .slice(0, limit);
}

export interface DelayCauseItem {
  reason: DelayReason;
  projectCount: number;
  totalValueLakhs: number;
  avgDelayDays: number;
}

export function computeDelayRootCauses(
  projects: readonly PublicProject[]
): DelayCauseItem[] {
  return DELAY_REASONS.map((reason) => {
    const group = projects.filter((p) => p.delayReason === reason);
    const totalValueLakhs = group.reduce((acc, p) => acc + p.revisedCost, 0);
    const avgDelayDays =
      group.length > 0
        ? Math.round(group.reduce((acc, p) => acc + p.delayDays, 0) / group.length)
        : 0;
    return {
      reason,
      projectCount: group.length,
      totalValueLakhs,
      avgDelayDays,
    };
  })
    .filter((d) => d.projectCount > 0)
    .sort((a, b) => b.projectCount - a.projectCount);
}

export interface ProgressAnomalyPoint {
  id: string;
  tenderId: string;
  title: string;
  municipality: Municipality;
  department: Department;
  physicalProgressPct: number;
  financialProgressPct: number;
  gapPct: number;
  expenditureLakhs: number;
  isAnomaly: boolean;
}

export function computeProgressAnomalies(
  projects: readonly PublicProject[]
): ProgressAnomalyPoint[] {
  return projects.map((p) => {
    const gapPct = Math.round((p.financialProgressPct - p.physicalProgressPct) * 10) / 10;
    return {
      id: p.id,
      tenderId: p.tenderId,
      title: p.title,
      municipality: p.municipality,
      department: p.department,
      physicalProgressPct: p.physicalProgressPct,
      financialProgressPct: p.financialProgressPct,
      gapPct,
      expenditureLakhs: p.expenditureToDate,
      isAnomaly: gapPct >= 15,
    };
  });
}

export function computeContractorAnalytics(
  contractorId: string,
  projects: readonly PublicProject[]
) {
  const portfolio = projects.filter((p) => p.contractorId === contractorId);

  const municipalitySplit = (["PMC", "PCMC"] as const).map((municipality) => {
    const group = portfolio.filter((p) => p.municipality === municipality);
    return {
      municipality,
      count: group.length,
      valueCr: Math.round((group.reduce((acc, p) => acc + p.revisedCost, 0) / 100) * 100) / 100,
    };
  });

  const departmentSplit = DEPARTMENTS.map((department) => {
    const group = portfolio.filter((p) => p.department === department);
    return {
      department,
      shortName: DEPT_SHORT_NAMES[department],
      count: group.length,
      valueCr: Math.round((group.reduce((acc, p) => acc + p.revisedCost, 0) / 100) * 100) / 100,
    };
  }).filter((d) => d.count > 0);

  return {
    portfolio,
    municipalitySplit,
    departmentSplit,
  };
}
