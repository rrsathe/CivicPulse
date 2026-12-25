export const MIXPANEL_COLORS = {
  primary: "#7856ff",
  primaryDeep: "#472ba0",
  primaryLavender: "#9074ff",
  primaryEggplant: "#15003f",
  primaryIndigo: "#2e1670",
  primaryPurple: "#6041cf",

  accentCoral: "#ff8e75",
  accentPeach: "#ffd7cf",
  accentOrange: "#ff7557",
  accentCrimson: "#33001f",
  accentBurgundy: "#661d2d",
  accentMint: "#7fe1d8",
  accentCream: "#fff0ed",

  ink: "#1f2023",
  inkPill: "#1f2023",
  canvas: "#ffffff",
  ctaLink: "#0000ee",
  muted: "#797979",
  hairline: "#cacaca",
  lilac: "#dad0ff",
} as const;

export const CHART_SERIES_COLORS = [
  MIXPANEL_COLORS.primary,
  MIXPANEL_COLORS.primaryLavender,
  MIXPANEL_COLORS.accentMint,
  MIXPANEL_COLORS.accentCoral,
  MIXPANEL_COLORS.primaryDeep,
  MIXPANEL_COLORS.accentOrange,
] as const;

export const PROJECT_STATUS_CHART_COLORS: Record<string, string> = {
  Completed: MIXPANEL_COLORS.accentMint,
  "In Progress": MIXPANEL_COLORS.primary,
  Tendered: MIXPANEL_COLORS.primaryLavender,
  "Under Defect Liability": MIXPANEL_COLORS.primaryPurple,
  "On Hold": MIXPANEL_COLORS.muted,
  Delayed: MIXPANEL_COLORS.accentOrange,
};

export const COMPLIANCE_CHART_COLORS: Record<string, string> = {
  Active: MIXPANEL_COLORS.accentMint,
  "Under Watch": MIXPANEL_COLORS.accentCoral,
  "Show-Cause Issued": MIXPANEL_COLORS.accentOrange,
  Blacklisted: MIXPANEL_COLORS.accentBurgundy,
};

export const MUNICIPALITY_CHART_COLORS: Record<"PMC" | "PCMC", string> = {
  PMC: MIXPANEL_COLORS.primary,
  PCMC: MIXPANEL_COLORS.primaryDeep,
};
