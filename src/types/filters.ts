import type {
  ComplianceStatus,
  Department,
  FiscalYear,
  Municipality,
  ProjectStatus,
  RegistrationClass,
} from "./domain";

export type MunicipalityFilter = "All" | Municipality;
export type FiscalYearFilter = "All" | FiscalYear;
export type DepartmentFilter = "All" | Department;
export type StatusFilter = "All" | ProjectStatus;
export type RegistrationClassFilter = "All" | RegistrationClass;
export type ComplianceStatusFilter = "All" | ComplianceStatus;

export interface OverviewFilters {
  municipality: MunicipalityFilter;
  fy: FiscalYearFilter;
  department: DepartmentFilter;
}

export interface ProjectExplorerFilters {
  q: string;
  municipality: MunicipalityFilter;
  ward: string;
  department: DepartmentFilter;
  status: StatusFilter;
  contractor: string;
  fy: FiscalYearFilter;
  delayedOnly: boolean;
  overrunOnly: boolean;
  view: "table" | "cards";
}

export type ContractorSortKey =
  | "value"
  | "onTime"
  | "quality"
  | "delay"
  | "overrun";

export interface ContractorFilters {
  q: string;
  registrationClass: RegistrationClassFilter;
  complianceStatus: ComplianceStatusFilter;
  municipality: MunicipalityFilter;
  specialization: DepartmentFilter;
  sortBy: ContractorSortKey;
}

export type MapColorMode = "status" | "municipality";

export interface MapFilters {
  municipality: MunicipalityFilter;
  department: DepartmentFilter;
  ward: string;
  delayedOnly: boolean;
  colorBy: MapColorMode;
  showCorridors: boolean;
}

export interface AnalyticsFilters {
  municipality: MunicipalityFilter;
  fy: FiscalYearFilter;
  department: DepartmentFilter;
}
