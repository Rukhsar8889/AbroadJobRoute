export const PLATFORM_NAMES = [
  "LinkedIn",
  "Indeed",
  "Naukrigulf",
  "Glassdoor",
  "Bayt",
  "Company Career Page",
  "Other",
] as const;

export type PlatformName = (typeof PLATFORM_NAMES)[number];

/**
 * "Unspecified" is used when the synced source did not state the value.
 * The application never guesses a work or employment model.
 */
export const WORK_TYPES = ["Remote", "Hybrid", "Onsite", "Unspecified"] as const;
export type WorkType = (typeof WORK_TYPES)[number];

export const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Unspecified"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export type JobLocation = { country: string | null; city: string | null };

export type AtsBreakdown = {
  skills_score: number;
  role_score: number;
  preference_score: number;
  matched_skills: string[];
  missing_skills: string[];
};

export type JobPost = {
  id: string;
  designation: string;
  required_skills: string[];
  platform_name: PlatformName;
  company_name: string;
  company_logo_url: string | null;
  /** ISO timestamp of the source posting date, or null when the source omitted it. */
  date_posted: string | null;
  company_job_page_url: string | null;
  platform_job_url: string | null;
  work_type: WorkType;
  employment_type: EmploymentType;
  sponsorship_available: boolean;
  location: JobLocation;
  is_currently_hiring: boolean;
  /** 0-100 candidate match, calculated in application code (never by an LLM). */
  ats_match_score: number;
  ats_breakdown: AtsBreakdown;
};

export type JobIntelligenceFilters = {
  page: number;
  limit: number;
  country?: string;
  is_remote?: boolean;
  sponsorship?: boolean;
  platform?: PlatformName;
  min_ats_score?: number;
};

export type JobIntelligencePagination = {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
};

export type AtsSource = "candidate_profile" | "not_available";

export type JobIntelligenceResponse = {
  data: JobPost[];
  pagination: JobIntelligencePagination;
  ats: {
    /** "not_available" means the candidate profile has no skills yet, so scores are 0. */
    source: AtsSource;
    profile_skill_count: number;
  };
  /** True only for clearly labelled development fixtures requested with `demo=1`. */
  is_demo_data: boolean;
};
