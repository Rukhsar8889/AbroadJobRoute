export const WORK_MODELS = ["REMOTE", "HYBRID", "RELOCATION"] as const;
export type WorkModel = (typeof WORK_MODELS)[number];

export type AgentSettings = {
  autoGenerateCoverLetter: boolean;
  extractRequirements: boolean;
  highlightExperienceGaps: boolean;
};

export type WorkspaceProfileValues = {
  name: string;
  email: string;
  currentRole: string;
  skills: string[];
  experienceYears: string;
};

export type WorkspacePreferenceValues = {
  jobTitles: string[];
  countries: string[];
  workModel: WorkModel[];
  salaryMin: string;
  salaryMax: string;
  currency: string;
};

export type WorkspaceCvValues = {
  fileName: string;
  rawText: string;
} | null;

export type WorkspaceSetupDraft = {
  profile: WorkspaceProfileValues;
  preferences: WorkspacePreferenceValues;
  agentSettings: AgentSettings;
  cv: WorkspaceCvValues;
};

export type WorkspaceServiceStatus = "configured" | "not_configured";

export type WorkspaceState = {
  status: "configured" | "needs_configuration";
  signedIn: boolean;
  configuredAt: string | null;
  services: Record<string, WorkspaceServiceStatus>;
  values: WorkspaceSetupDraft;
  masterCvName: string | null;
};

export type ParsedCvFacts = {
  name: string;
  email: string;
  skills: string[];
  experienceYears: number;
  fileName: string;
  rawText: string;
  extractedFields: string[];
};

export const DEFAULT_AGENT_SETTINGS: AgentSettings = {
  autoGenerateCoverLetter: true,
  extractRequirements: true,
  highlightExperienceGaps: true,
};

export const EMPTY_WORKSPACE_DRAFT: WorkspaceSetupDraft = {
  profile: { name: "", email: "", currentRole: "", skills: [], experienceYears: "" },
  preferences: { jobTitles: [], countries: [], workModel: [], salaryMin: "", salaryMax: "", currency: "" },
  agentSettings: DEFAULT_AGENT_SETTINGS,
  cv: null,
};

export const SETUP_COUNTRIES = [
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "AE", name: "United Arab Emirates", flag: "🇦🇪" },
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "NZ", name: "New Zealand", flag: "🇳🇿" },
  { code: "IE", name: "Ireland", flag: "🇮🇪" },
  { code: "SE", name: "Sweden", flag: "🇸🇪" },
  { code: "CH", name: "Switzerland", flag: "🇨🇭" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱" },
  { code: "SG", name: "Singapore", flag: "🇸🇬" },
] as const;

export const SETUP_CURRENCIES = ["GBP", "USD", "EUR", "AED", "AUD", "NZD", "SEK", "CHF", "CAD", "SGD"] as const;

export function countryLabel(code: string) {
  const match = SETUP_COUNTRIES.find((country) => country.code === code);
  return match ? `${match.flag} ${match.name}` : code;
}

export function workModelLabel(model: WorkModel) {
  return model === "REMOTE" ? "Remote" : model === "HYBRID" ? "Hybrid" : "Relocation";
}
