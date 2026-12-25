import { z } from "zod";

export const MUNICIPALITIES = ["PMC", "PCMC"] as const;
export const MunicipalitySchema = z.enum(MUNICIPALITIES);
export type Municipality = z.infer<typeof MunicipalitySchema>;

export const DEPARTMENTS = [
  "Roads & Bridges",
  "Water Supply",
  "Drainage & Storm Water",
  "Urban Mobility & BRTS",
  "Smart City",
  "Solid Waste Management",
  "Parks & Civic Amenities",
  "Healthcare & Education",
] as const;
export const DepartmentSchema = z.enum(DEPARTMENTS);
export type Department = z.infer<typeof DepartmentSchema>;

export const PROJECT_STATUSES = [
  "Tendered",
  "In Progress",
  "Delayed",
  "On Hold",
  "Completed",
  "Under Defect Liability",
] as const;
export const ProjectStatusSchema = z.enum(PROJECT_STATUSES);
export type ProjectStatus = z.infer<typeof ProjectStatusSchema>;

export const FUNDING_SOURCES = [
  "Municipal Budget",
  "AMRUT 2.0",
  "Smart Cities Mission",
  "State Grant",
  "PPP",
] as const;
export const FundingSourceSchema = z.enum(FUNDING_SOURCES);
export type FundingSource = z.infer<typeof FundingSourceSchema>;

export const DELAY_REASONS = [
  "Land Acquisition",
  "Utility Shifting",
  "Contractor Slowdown",
  "Monsoon/Weather",
  "Design Revision",
  "Funding Delay",
] as const;
export const DelayReasonSchema = z.enum(DELAY_REASONS);
export type DelayReason = z.infer<typeof DelayReasonSchema>;

export const REGISTRATION_CLASSES = [
  "Class I-A",
  "Class I",
  "Class II",
  "Class III",
] as const;
export const RegistrationClassSchema = z.enum(REGISTRATION_CLASSES);
export type RegistrationClass = z.infer<typeof RegistrationClassSchema>;

export const COMPLIANCE_STATUSES = [
  "Active",
  "Under Watch",
  "Show-Cause Issued",
  "Blacklisted",
] as const;
export const ComplianceStatusSchema = z.enum(COMPLIANCE_STATUSES);
export type ComplianceStatus = z.infer<typeof ComplianceStatusSchema>;

export const FISCAL_YEARS = [
  "FY 2022-23",
  "FY 2023-24",
  "FY 2024-25",
  "FY 2025-26",
] as const;
export const FiscalYearSchema = z.enum(FISCAL_YEARS);
export type FiscalYear = z.infer<typeof FiscalYearSchema>;

export const MILESTONE_STATUSES = [
  "Completed",
  "In Progress",
  "Delayed",
  "Pending",
] as const;
export const MilestoneStatusSchema = z.enum(MILESTONE_STATUSES);
export type MilestoneStatus = z.infer<typeof MilestoneStatusSchema>;

export const ProjectMilestoneSchema = z.object({
  id: z.string(),
  title: z.string(),
  targetDate: z.string(),
  actualDate: z.string().nullable(),
  status: MilestoneStatusSchema,
  weightPct: z.number().min(0).max(100),
});
export type ProjectMilestone = z.infer<typeof ProjectMilestoneSchema>;

export const LatLngTupleSchema = z.tuple([z.number(), z.number()]);
export type LatLngTuple = z.infer<typeof LatLngTupleSchema>;

export const PublicProjectSchema = z.object({
  id: z.string(),
  tenderId: z.string(),
  title: z.string(),
  description: z.string(),
  municipality: MunicipalitySchema,
  fiscalYear: FiscalYearSchema,
  wardId: z.string(),
  wardName: z.string(),
  zone: z.string(),
  department: DepartmentSchema,
  status: ProjectStatusSchema,
  contractorId: z.string(),
  subContractorIds: z.array(z.string()),
  executingOfficer: z.string(),

  // Financials in INR Lakhs
  estimatedCost: z.number().nonnegative(),
  awardedCost: z.number().nonnegative(),
  revisedCost: z.number().nonnegative(),
  expenditureToDate: z.number().nonnegative(),
  fundingSource: FundingSourceSchema,

  // Timeline
  tenderPublishDate: z.string(),
  workOrderDate: z.string(),
  scheduledCompletionDate: z.string(),
  revisedCompletionDate: z.string().nullable(),
  actualCompletionDate: z.string().nullable(),
  delayDays: z.number().int().nonnegative(),
  delayReason: DelayReasonSchema.nullable(),

  // Execution
  physicalProgressPct: z.number().min(0).max(100),
  financialProgressPct: z.number().min(0).max(100),
  qualityAuditScore: z.number().min(0).max(100),
  milestones: z.array(ProjectMilestoneSchema),

  // Geo
  lat: z.number(),
  lng: z.number(),
  corridorPolyline: z.array(LatLngTupleSchema).optional(),
});
export type PublicProject = z.infer<typeof PublicProjectSchema>;

export const PerformanceHistoryPointSchema = z.object({
  period: z.string(),
  awardedValueLakhs: z.number().nonnegative(),
  onTimeRatePct: z.number().min(0).max(100),
  avgQualityScore: z.number().min(0).max(100),
});
export type PerformanceHistoryPoint = z.infer<typeof PerformanceHistoryPointSchema>;

export const COMPLIANCE_EVENT_TYPES = [
  "Show-Cause Notice",
  "Liquidated Damages",
  "Quality Audit Flag",
  "Blacklisting Order",
  "Compliance Cleared",
] as const;
export const ComplianceEventTypeSchema = z.enum(COMPLIANCE_EVENT_TYPES);
export type ComplianceEventType = z.infer<typeof ComplianceEventTypeSchema>;

export const ComplianceEventSchema = z.object({
  id: z.string(),
  date: z.string(),
  type: ComplianceEventTypeSchema,
  authority: MunicipalitySchema,
  projectId: z.string().nullable(),
  penaltyInrLakhs: z.number().nonnegative(),
  summary: z.string(),
});
export type ComplianceEvent = z.infer<typeof ComplianceEventSchema>;

export const KeyPersonnelSchema = z.object({
  name: z.string(),
  role: z.string(),
  experienceYears: z.number().int().nonnegative(),
});
export type KeyPersonnel = z.infer<typeof KeyPersonnelSchema>;

export const ContractorProfileSchema = z.object({
  id: z.string(),
  name: z.string(),
  registrationClass: RegistrationClassSchema,
  vendorCode: z.string(),
  gstin: z.string(),
  headquarters: z.string(),
  complianceStatus: ComplianceStatusSchema,
  specializations: z.array(DepartmentSchema),
  penaltiesLeviedInr: z.number().nonnegative(), // INR Lakhs
  defectLiabilityClaimsCount: z.number().int().nonnegative(),
  litigationCount: z.number().int().nonnegative(),
  performanceHistory: z.array(PerformanceHistoryPointSchema),
  blacklistingHistory: z.array(ComplianceEventSchema),
  keyPersonnel: z.array(KeyPersonnelSchema),
});
export type ContractorProfile = z.infer<typeof ContractorProfileSchema>;

export interface Contractor extends ContractorProfile {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  delayedProjects: number;
  totalAwardedValue: number; // INR Lakhs
  totalRevisedValue: number; // INR Lakhs
  totalExpenditure: number; // INR Lakhs
  avgCostOverrunPct: number;
  onTimeDeliveryRatePct: number;
  avgDelayDays: number;
  avgQualityScore: number;
  municipalities: Municipality[];
}

export const WardBaseSchema = z.object({
  id: z.string(),
  name: z.string(),
  municipality: MunicipalitySchema,
  zone: z.string(),
  coordinates: LatLngTupleSchema,
  populationEstimate: z.number().int().positive(),
});
export type WardBase = z.infer<typeof WardBaseSchema>;

export interface WardSummary extends WardBase {
  totalBudgetAllocated: number; // INR Lakhs
  totalExpenditure: number; // INR Lakhs
  totalProjectCount: number;
  activeProjectCount: number;
  delayedProjectCount: number;
  avgDelayDays: number;
}
