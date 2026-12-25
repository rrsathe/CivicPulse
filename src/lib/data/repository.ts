import { z } from "zod";
import {
  ContractorProfileSchema,
  PublicProjectSchema,
  WardBaseSchema,
  type Contractor,
  type PublicProject,
  type WardSummary,
} from "@/types/domain";
import { SEED_CONTRACTORS } from "./seed/contractors";
import { SEED_PROJECTS } from "./seed/projects";
import { SEED_WARDS } from "./seed/wards";
import { computeContractorFromProjects, computeWardFromProjects } from "./selectors";

const validatedProjects: PublicProject[] = z
  .array(PublicProjectSchema)
  .parse(SEED_PROJECTS);

const validatedContractorProfiles = z
  .array(ContractorProfileSchema)
  .parse(SEED_CONTRACTORS);

const validatedWards = z.array(WardBaseSchema).parse(SEED_WARDS);

const computedContractors: Contractor[] = validatedContractorProfiles.map((profile) =>
  computeContractorFromProjects(profile, validatedProjects)
);

const computedWards: WardSummary[] = validatedWards.map((ward) =>
  computeWardFromProjects(ward, validatedProjects)
);

export function getAllProjects(): PublicProject[] {
  return validatedProjects;
}

export function getProjectById(id: string): PublicProject | undefined {
  return validatedProjects.find((p) => p.id === id);
}

export function getAllContractors(): Contractor[] {
  return computedContractors;
}

export function getContractorById(id: string): Contractor | undefined {
  return computedContractors.find((c) => c.id === id);
}

export function getAllWards(): WardSummary[] {
  return computedWards;
}

export function getWardById(id: string): WardSummary | undefined {
  return computedWards.find((w) => w.id === id);
}

export interface GlobalSearchIndex {
  projects: Array<{
    id: string;
    tenderId: string;
    title: string;
    municipality: "PMC" | "PCMC";
    wardName: string;
  }>;
  contractors: Array<{
    id: string;
    name: string;
    vendorCode: string;
    complianceStatus: string;
  }>;
  wards: Array<{
    id: string;
    name: string;
    municipality: "PMC" | "PCMC";
    zone: string;
  }>;
}

export function getGlobalSearchIndex(): GlobalSearchIndex {
  return {
    projects: validatedProjects.map((p) => ({
      id: p.id,
      tenderId: p.tenderId,
      title: p.title,
      municipality: p.municipality,
      wardName: p.wardName,
    })),
    contractors: computedContractors.map((c) => ({
      id: c.id,
      name: c.name,
      vendorCode: c.vendorCode,
      complianceStatus: c.complianceStatus,
    })),
    wards: computedWards.map((w) => ({
      id: w.id,
      name: w.name,
      municipality: w.municipality,
      zone: w.zone,
    })),
  };
}
