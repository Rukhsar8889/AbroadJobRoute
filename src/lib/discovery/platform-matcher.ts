import { GLOBAL_JOB_PLATFORMS, buildSearchUrl, type JobPlatform } from "@/config/globalJobPlatforms";
import type { CandidateDossier } from "@/lib/match/candidate";

export type PlatformSearchPlan = {
  platform: Pick<JobPlatform, "id" | "name" | "category" | "baseUrl" | "sponsorshipSignal" | "remoteFriendly" | "notes" | "officialApi">;
  countryCode: string;
  query: string;
  searchUrl: string;
  relevance: number;
  reasons: string[];
};

function relevanceFor(platform: JobPlatform, dossier: CandidateDossier, countryCode: string) {
  const reasons: string[] = [];
  let relevance = 40;

  if (dossier.preferences.targetCountries.map((code) => code.toUpperCase()).includes(countryCode)) {
    relevance += 25;
    reasons.push(`${countryCode} is one of your target countries.`);
  }
  if (dossier.preferences.sponsorshipRequired && platform.sponsorshipSignal) {
    relevance += 25;
    reasons.push("Platform publishes sponsorship or work-permit evidence.");
  }
  if (dossier.preferences.sponsorshipRequired && !platform.sponsorshipSignal && countryCode !== "REMOTE") {
    relevance -= 10;
    reasons.push("Sponsorship evidence must be verified job-by-job on this platform.");
  }
  if ((dossier.preferences.remotePreference ?? "").toLowerCase().includes("remote") && platform.remoteFriendly) {
    relevance += 15;
    reasons.push("Platform lists remote-eligible roles.");
  }
  if (platform.category === "government" || platform.category === "sponsorship_register") {
    relevance += 10;
    reasons.push("Official government or register source.");
  }
  if (platform.officialApi) {
    relevance += 5;
    reasons.push("An official API or feed is published for this source.");
  }

  return { relevance: Math.max(0, Math.min(100, relevance)), reasons };
}

export function planPlatformSearches(dossier: CandidateDossier, options: { limit?: number } = {}): PlatformSearchPlan[] {
  const query = dossier.preferences.targetRoles[0] ?? dossier.professionalTitle ?? dossier.skills[0]?.name ?? "jobs";
  const targetCountries = dossier.preferences.targetCountries.map((code) => code.toUpperCase());
  const wantsRemote = (dossier.preferences.remotePreference ?? "").toLowerCase().includes("remote");

  const plans: PlatformSearchPlan[] = [];
  for (const platform of GLOBAL_JOB_PLATFORMS) {
    for (const countryCode of platform.countries) {
      const isRemote = countryCode === "REMOTE";
      if (!isRemote && targetCountries.length > 0 && !targetCountries.includes(countryCode)) continue;
      if (isRemote && !wantsRemote && targetCountries.length > 0) continue;
      const { relevance, reasons } = relevanceFor(platform, dossier, countryCode);
      plans.push({
        platform: {
          id: platform.id,
          name: platform.name,
          category: platform.category,
          baseUrl: platform.baseUrl,
          sponsorshipSignal: platform.sponsorshipSignal,
          remoteFriendly: platform.remoteFriendly,
          notes: platform.notes,
          officialApi: platform.officialApi,
        },
        countryCode,
        query,
        searchUrl: buildSearchUrl(platform, { query, location: isRemote ? "remote" : dossier.city ?? countryCode, countryCode: isRemote ? undefined : countryCode }),
        relevance,
        reasons,
      });
      break;
    }
  }

  return plans.sort((a, b) => b.relevance - a.relevance).slice(0, options.limit ?? 40);
}
