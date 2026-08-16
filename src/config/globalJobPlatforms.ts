export type PlatformCategory = "general" | "government" | "sponsorship_register" | "remote" | "tech" | "healthcare" | "engineering" | "recruitment";

export type JobPlatform = {
  id: string;
  name: string;
  /** ISO-3166 alpha-2 codes, or "REMOTE" for location-independent platforms. */
  countries: string[];
  category: PlatformCategory;
  baseUrl: string;
  /**
   * Search URL template. Supported tokens: {query}, {location}, {country}.
   * Tokens are URL-encoded before substitution.
   */
  searchUrlTemplate: string;
  /** True when the platform itself publishes sponsorship or visa-eligibility information. */
  sponsorshipSignal: boolean;
  remoteFriendly: boolean;
  /** Short description of what the source is authoritative for. */
  notes: string;
  officialApi?: string;
};

export const GLOBAL_JOB_PLATFORMS: readonly JobPlatform[] = [
  // United Kingdom
  { id: "uk-reed", name: "Reed", countries: ["GB"], category: "general", baseUrl: "https://www.reed.co.uk", searchUrlTemplate: "https://www.reed.co.uk/jobs/{query}-jobs-in-{location}", sponsorshipSignal: false, remoteFriendly: true, notes: "Large UK job board with employer-posted vacancies.", officialApi: "https://www.reed.co.uk/developers/jobseeker" },
  { id: "uk-gov-sponsor-register", name: "UK Register of Licensed Sponsors", countries: ["GB"], category: "sponsorship_register", baseUrl: "https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers", searchUrlTemplate: "https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers", sponsorshipSignal: true, remoteFriendly: false, notes: "Official Home Office register of employers licensed to sponsor Skilled Worker visas." },
  { id: "uk-find-a-job", name: "Find a job (DWP)", countries: ["GB"], category: "government", baseUrl: "https://findajob.dwp.gov.uk", searchUrlTemplate: "https://findajob.dwp.gov.uk/search?q={query}&w={location}", sponsorshipSignal: false, remoteFriendly: true, notes: "UK government job service operated by DWP." },
  { id: "uk-cv-library", name: "CV-Library", countries: ["GB"], category: "general", baseUrl: "https://www.cv-library.co.uk", searchUrlTemplate: "https://www.cv-library.co.uk/{query}-jobs-in-{location}", sponsorshipSignal: false, remoteFriendly: true, notes: "UK job board covering commercial, engineering, and healthcare roles." },

  // Ireland
  { id: "ie-irishjobs", name: "IrishJobs", countries: ["IE"], category: "general", baseUrl: "https://www.irishjobs.ie", searchUrlTemplate: "https://www.irishjobs.ie/jobs/{query}/in-{location}", sponsorshipSignal: false, remoteFriendly: true, notes: "Primary Irish job board." },
  { id: "ie-jobsireland", name: "JobsIreland (DSP)", countries: ["IE"], category: "government", baseUrl: "https://www.jobsireland.ie", searchUrlTemplate: "https://www.jobsireland.ie/en-US/job-search?keyword={query}", sponsorshipSignal: false, remoteFriendly: false, notes: "Irish public employment service." },
  { id: "ie-critical-skills", name: "Critical Skills Occupations List", countries: ["IE"], category: "sponsorship_register", baseUrl: "https://enterprise.gov.ie", searchUrlTemplate: "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/employment-permit-eligibility/highly-skilled-eligible-occupations-list/", sponsorshipSignal: true, remoteFriendly: false, notes: "Official list of occupations eligible for Critical Skills Employment Permits." },

  // Germany / Austria / Switzerland
  { id: "de-stepstone", name: "StepStone", countries: ["DE", "AT"], category: "general", baseUrl: "https://www.stepstone.de", searchUrlTemplate: "https://www.stepstone.de/jobs/{query}/in-{location}", sponsorshipSignal: false, remoteFriendly: true, notes: "Leading German-language job board." },
  { id: "de-arbeitsagentur", name: "Bundesagentur für Arbeit — Jobbörse", countries: ["DE"], category: "government", baseUrl: "https://www.arbeitsagentur.de", searchUrlTemplate: "https://www.arbeitsagentur.de/jobsuche/suche?was={query}&wo={location}", sponsorshipSignal: true, remoteFriendly: false, notes: "German federal employment agency portal; includes EU Blue Card eligible roles.", officialApi: "https://jobsuche.api.bund.dev/" },
  { id: "de-make-it-in-germany", name: "Make it in Germany", countries: ["DE"], category: "sponsorship_register", baseUrl: "https://www.make-it-in-germany.com", searchUrlTemplate: "https://www.make-it-in-germany.com/en/looking-for-foreign-professionals/jobs?tx_solr[q]={query}", sponsorshipSignal: true, remoteFriendly: false, notes: "German government portal for international skilled workers and visa routes." },
  { id: "ch-jobs", name: "jobs.ch", countries: ["CH"], category: "general", baseUrl: "https://www.jobs.ch", searchUrlTemplate: "https://www.jobs.ch/en/vacancies/?term={query}&location={location}", sponsorshipSignal: false, remoteFriendly: true, notes: "Largest Swiss job platform." },

  // Nordics
  { id: "no-nav", name: "NAV Arbeidsplassen", countries: ["NO"], category: "government", baseUrl: "https://arbeidsplassen.nav.no", searchUrlTemplate: "https://arbeidsplassen.nav.no/stillinger?q={query}&municipal={location}", sponsorshipSignal: true, remoteFriendly: false, notes: "Norwegian public job portal, includes skilled-worker permit roles.", officialApi: "https://github.com/navikt/pam-public-feed" },
  { id: "se-arbetsformedlingen", name: "Arbetsförmedlingen Platsbanken", countries: ["SE"], category: "government", baseUrl: "https://arbetsformedlingen.se", searchUrlTemplate: "https://arbetsformedlingen.se/platsbanken/annonser?q={query}", sponsorshipSignal: true, remoteFriendly: false, notes: "Swedish public employment service job bank.", officialApi: "https://jobtechdev.se/" },
  { id: "fi-tyomarkkinatori", name: "Työmarkkinatori", countries: ["FI"], category: "government", baseUrl: "https://tyomarkkinatori.fi", searchUrlTemplate: "https://tyomarkkinatori.fi/en/job-vacancies?searchText={query}", sponsorshipSignal: true, remoteFriendly: false, notes: "Finnish public job market platform." },
  { id: "nordic-thehub", name: "The Hub", countries: ["NO", "SE", "FI", "DK"], category: "tech", baseUrl: "https://thehub.io", searchUrlTemplate: "https://thehub.io/jobs?search={query}&countryCode={country}", sponsorshipSignal: true, remoteFriendly: true, notes: "Nordic startup job platform; many listings flag visa sponsorship." },

  // Gulf
  { id: "ae-bayt", name: "Bayt", countries: ["AE", "QA", "KW", "SA", "BH", "OM"], category: "general", baseUrl: "https://www.bayt.com", searchUrlTemplate: "https://www.bayt.com/en/{country}/jobs/{query}-jobs/", sponsorshipSignal: true, remoteFriendly: false, notes: "Largest Middle East job site; most roles include employment visa provision." },
  { id: "gulf-gulftalent", name: "GulfTalent", countries: ["AE", "QA", "KW", "SA", "BH", "OM"], category: "general", baseUrl: "https://www.gulftalent.com", searchUrlTemplate: "https://www.gulftalent.com/jobs/search?keywords={query}", sponsorshipSignal: true, remoteFriendly: false, notes: "Professional Gulf recruitment platform." },
  { id: "ae-naukrigulf", name: "NaukriGulf", countries: ["AE", "QA", "KW", "SA", "OM", "BH"], category: "general", baseUrl: "https://www.naukrigulf.com", searchUrlTemplate: "https://www.naukrigulf.com/{query}-jobs", sponsorshipSignal: true, remoteFriendly: false, notes: "Gulf job board with strong expatriate hiring focus." },
  { id: "qa-qatarliving", name: "Qatar Living Jobs", countries: ["QA"], category: "general", baseUrl: "https://www.qatarliving.com/jobs", searchUrlTemplate: "https://www.qatarliving.com/jobs/search?query={query}", sponsorshipSignal: true, remoteFriendly: false, notes: "Qatar-focused classifieds and jobs platform." },

  // North America
  { id: "us-usajobs", name: "USAJOBS", countries: ["US"], category: "government", baseUrl: "https://www.usajobs.gov", searchUrlTemplate: "https://www.usajobs.gov/Search/Results?k={query}&l={location}", sponsorshipSignal: false, remoteFriendly: true, notes: "US federal government job portal.", officialApi: "https://developer.usajobs.gov/" },
  { id: "us-h1bgrader", name: "H1B sponsor data (USCIS disclosure)", countries: ["US"], category: "sponsorship_register", baseUrl: "https://www.uscis.gov/tools/reports-and-studies/h-1b-employer-data-hub", searchUrlTemplate: "https://www.uscis.gov/tools/reports-and-studies/h-1b-employer-data-hub", sponsorshipSignal: true, remoteFriendly: false, notes: "Official USCIS data hub of employers who filed H-1B petitions." },
  { id: "ca-jobbank", name: "Job Bank Canada", countries: ["CA"], category: "government", baseUrl: "https://www.jobbank.gc.ca", searchUrlTemplate: "https://www.jobbank.gc.ca/jobsearch/jobsearch?searchstring={query}&locationstring={location}", sponsorshipSignal: true, remoteFriendly: true, notes: "Canadian government job bank; LMIA-supported roles are indicated." },

  // Oceania
  { id: "nz-seek", name: "Seek New Zealand", countries: ["NZ"], category: "general", baseUrl: "https://www.seek.co.nz", searchUrlTemplate: "https://www.seek.co.nz/{query}-jobs/in-{location}", sponsorshipSignal: false, remoteFriendly: true, notes: "Primary New Zealand job board." },
  { id: "nz-immigration-green-list", name: "Immigration NZ Green List", countries: ["NZ"], category: "sponsorship_register", baseUrl: "https://www.immigration.govt.nz", searchUrlTemplate: "https://www.immigration.govt.nz/new-zealand-visas/preparing-a-visa-application/working-in-nz/qualifications-and-occupations-in-demand/green-list-occupations", sponsorshipSignal: true, remoteFriendly: false, notes: "Official list of occupations with straight-to-residence or work-to-residence pathways." },
  { id: "au-seek", name: "Seek Australia", countries: ["AU"], category: "general", baseUrl: "https://www.seek.com.au", searchUrlTemplate: "https://www.seek.com.au/{query}-jobs/in-{location}", sponsorshipSignal: false, remoteFriendly: true, notes: "Primary Australian job board." },
  { id: "au-workforce-australia", name: "Workforce Australia", countries: ["AU"], category: "government", baseUrl: "https://www.workforceaustralia.gov.au", searchUrlTemplate: "https://www.workforceaustralia.gov.au/individuals/jobs/search?searchTerm={query}", sponsorshipSignal: false, remoteFriendly: false, notes: "Australian government employment services platform." },

  // Netherlands (common relocation destination)
  { id: "nl-ind-sponsor-register", name: "IND Public Register of Recognised Sponsors", countries: ["NL"], category: "sponsorship_register", baseUrl: "https://ind.nl", searchUrlTemplate: "https://ind.nl/en/public-register-recognised-sponsors", sponsorshipSignal: true, remoteFriendly: false, notes: "Dutch immigration service register of employers recognised to sponsor highly skilled migrants." },

  // Remote-first platforms
  { id: "remote-remotive", name: "Remotive", countries: ["REMOTE"], category: "remote", baseUrl: "https://remotive.com", searchUrlTemplate: "https://remotive.com/remote-jobs/search/{query}", sponsorshipSignal: false, remoteFriendly: true, notes: "Curated remote job board.", officialApi: "https://remotive.com/api/remote-jobs" },
  { id: "remote-weworkremotely", name: "We Work Remotely", countries: ["REMOTE"], category: "remote", baseUrl: "https://weworkremotely.com", searchUrlTemplate: "https://weworkremotely.com/remote-jobs/search?term={query}", sponsorshipSignal: false, remoteFriendly: true, notes: "Long-running remote-only job board." },
  { id: "remote-remoteok", name: "Remote OK", countries: ["REMOTE"], category: "remote", baseUrl: "https://remoteok.com", searchUrlTemplate: "https://remoteok.com/remote-{query}-jobs", sponsorshipSignal: false, remoteFriendly: true, notes: "Remote job aggregator with an open JSON feed.", officialApi: "https://remoteok.com/api" },
  { id: "remote-workingnomads", name: "Working Nomads", countries: ["REMOTE"], category: "remote", baseUrl: "https://www.workingnomads.com", searchUrlTemplate: "https://www.workingnomads.com/jobs?search={query}", sponsorshipSignal: false, remoteFriendly: true, notes: "Remote job listings by category." },
  { id: "remote-eurentechjobs", name: "EU Remote / relocate tech jobs (Landing.jobs)", countries: ["REMOTE", "PT", "ES", "DE", "NL"], category: "tech", baseUrl: "https://landing.jobs", searchUrlTemplate: "https://landing.jobs/jobs?search={query}", sponsorshipSignal: true, remoteFriendly: true, notes: "European tech platform with relocation and visa-support filters." },
  { id: "remote-relocateme", name: "RelocateMe", countries: ["REMOTE", "DE", "NL", "SE", "CH", "IE"], category: "tech", baseUrl: "https://relocate.me", searchUrlTemplate: "https://relocate.me/search?query={query}", sponsorshipSignal: true, remoteFriendly: false, notes: "Relocation-only tech vacancies where visa and relocation support is stated by the employer." },
];

export function platformsForCountry(countryCode: string) {
  const upper = countryCode.toUpperCase();
  return GLOBAL_JOB_PLATFORMS.filter((platform) => platform.countries.includes(upper));
}

export function remotePlatforms() {
  return GLOBAL_JOB_PLATFORMS.filter((platform) => platform.countries.includes("REMOTE"));
}

export function sponsorshipPlatforms() {
  return GLOBAL_JOB_PLATFORMS.filter((platform) => platform.sponsorshipSignal);
}

export function buildSearchUrl(platform: JobPlatform, params: { query: string; location?: string; countryCode?: string }) {
  const slug = (value: string) => encodeURIComponent(value.trim().toLowerCase().replace(/\s+/g, "-"));
  return platform.searchUrlTemplate
    .replaceAll("{query}", slug(params.query || "jobs"))
    .replaceAll("{location}", slug(params.location || "united-kingdom"))
    .replaceAll("{country}", slug(params.countryCode || platform.countries[0]));
}
