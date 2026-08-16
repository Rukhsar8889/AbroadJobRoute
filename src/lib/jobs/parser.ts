import { RemoteType } from "@/generated/prisma/enums";
import { extractSkills } from "@/lib/jobs/skills";
import { contentHash, hostnameOf, normalizeTitle, normalizeWhitespace, toLines } from "@/lib/jobs/text";

export type ParsedJob = {
  title: string;
  normalizedTitle: string;
  companyName: string;
  countryCode?: string;
  city?: string;
  location?: string;
  remoteType: RemoteType;
  employmentType?: string;
  seniority?: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  description: string;
  responsibilities: string[];
  skills: string[];
  canonicalUrl?: string;
  applicationUrl?: string;
  contentHash: string;
  requirements: {
    requiredSkills: string[];
    preferredSkills: string[];
    requiredExperienceMonths?: number;
    educationRequirements: string[];
    certifications: string[];
    languages: string[];
    locationRequirements: string[];
    authorizationRequirements: string[];
    extractionConfidence: number;
  };
};

const COUNTRY_PATTERNS: ReadonlyArray<{ code: string; patterns: RegExp[] }> = [
  { code: "GB", patterns: [/\bunited kingdom\b/i, /\bengland\b/i, /\bscotland\b/i, /\bwales\b/i, /\blondon\b/i, /\bmanchester\b/i, /\buk\b/i] },
  { code: "DE", patterns: [/\bgermany\b/i, /\bdeutschland\b/i, /\bberlin\b/i, /\bmunich\b/i, /\bmünchen\b/i, /\bhamburg\b/i] },
  { code: "US", patterns: [/\bunited states\b/i, /\busa\b/i, /\bnew york\b/i, /\bcalifornia\b/i, /\btexas\b/i] },
  { code: "CA", patterns: [/\bcanada\b/i, /\btoronto\b/i, /\bvancouver\b/i, /\bontario\b/i] },
  { code: "AE", patterns: [/\bunited arab emirates\b/i, /\buae\b/i, /\bdubai\b/i, /\babu dhabi\b/i] },
  { code: "QA", patterns: [/\bqatar\b/i, /\bdoha\b/i] },
  { code: "KW", patterns: [/\bkuwait\b/i] },
  { code: "SA", patterns: [/\bsaudi arabia\b/i, /\briyadh\b/i, /\bjeddah\b/i] },
  { code: "NZ", patterns: [/\bnew zealand\b/i, /\bauckland\b/i, /\bwellington\b/i] },
  { code: "AU", patterns: [/\baustralia\b/i, /\bsydney\b/i, /\bmelbourne\b/i, /\bbrisbane\b/i] },
  { code: "NO", patterns: [/\bnorway\b/i, /\boslo\b/i] },
  { code: "SE", patterns: [/\bsweden\b/i, /\bstockholm\b/i, /\bgothenburg\b/i] },
  { code: "FI", patterns: [/\bfinland\b/i, /\bhelsinki\b/i] },
  { code: "CH", patterns: [/\bswitzerland\b/i, /\bzurich\b/i, /\bzürich\b/i, /\bgeneva\b/i] },
  { code: "IE", patterns: [/\bireland\b/i, /\bdublin\b/i, /\bcork\b/i] },
  { code: "NL", patterns: [/\bnetherlands\b/i, /\bamsterdam\b/i, /\brotterdam\b/i] },
];

const CURRENCIES: ReadonlyArray<{ code: string; patterns: RegExp[] }> = [
  { code: "GBP", patterns: [/£/, /\bgbp\b/i] },
  { code: "EUR", patterns: [/€/, /\beur\b/i] },
  { code: "USD", patterns: [/\$/, /\busd\b/i] },
  { code: "AED", patterns: [/\baed\b/i, /\bdhs?\b/i] },
  { code: "QAR", patterns: [/\bqar\b/i] },
  { code: "KWD", patterns: [/\bkwd\b/i] },
  { code: "NZD", patterns: [/\bnzd\b/i] },
  { code: "AUD", patterns: [/\baud\b/i] },
  { code: "NOK", patterns: [/\bnok\b/i] },
  { code: "SEK", patterns: [/\bsek\b/i] },
  { code: "CHF", patterns: [/\bchf\b/i] },
];

const SENIORITY_PATTERNS: ReadonlyArray<{ level: string; pattern: RegExp }> = [
  { level: "internship", pattern: /\b(intern|internship|trainee|apprentice)\b/i },
  { level: "junior", pattern: /\b(junior|graduate|entry[- ]level|jr\.?)\b/i },
  { level: "principal", pattern: /\b(principal|staff engineer|head of|director|vp)\b/i },
  { level: "lead", pattern: /\b(lead|manager|supervisor)\b/i },
  { level: "senior", pattern: /\b(senior|sr\.?|expert)\b/i },
  { level: "mid", pattern: /\b(mid[- ]level|intermediate)\b/i },
];

const EMPLOYMENT_PATTERNS: ReadonlyArray<{ type: string; pattern: RegExp }> = [
  { type: "full_time", pattern: /\bfull[- ]time\b|\bvollzeit\b|\bpermanent\b/i },
  { type: "part_time", pattern: /\bpart[- ]time\b|\bteilzeit\b/i },
  { type: "contract", pattern: /\bcontract\b|\bfixed[- ]term\b|\bfreelance\b/i },
  { type: "internship", pattern: /\binternship\b|\bpraktikum\b/i },
];

const LANGUAGE_PATTERNS: ReadonlyArray<{ language: string; pattern: RegExp }> = [
  { language: "English", pattern: /\benglish\b/i },
  { language: "German", pattern: /\bgerman\b|\bdeutsch\b/i },
  { language: "French", pattern: /\bfrench\b/i },
  { language: "Arabic", pattern: /\barabic\b/i },
  { language: "Swedish", pattern: /\bswedish\b/i },
  { language: "Norwegian", pattern: /\bnorwegian\b/i },
  { language: "Finnish", pattern: /\bfinnish\b/i },
  { language: "Dutch", pattern: /\bdutch\b/i },
];

function detectCountry(text: string) {
  for (const country of COUNTRY_PATTERNS) {
    if (country.patterns.some((pattern) => pattern.test(text))) return country.code;
  }
  return undefined;
}

function detectRemoteType(text: string): RemoteType {
  if (/\bhybrid\b/i.test(text)) return RemoteType.HYBRID;
  if (/\bremote\b/i.test(text)) {
    if (/\b(remote (within|in|from)|must (be )?(based|located) in|eligible to work in)\b/i.test(text)) {
      return RemoteType.REMOTE_WITH_COUNTRY_RESTRICTIONS;
    }
    return RemoteType.REMOTE;
  }
  if (/\bon[- ]?site\b|\bin[- ]office\b|\brelocation (to|required)\b/i.test(text)) return RemoteType.ONSITE;
  return RemoteType.UNKNOWN;
}

function parseAmount(raw: string) {
  const cleaned = raw.replace(/[, ]/g, "").toLowerCase();
  const multiplier = cleaned.endsWith("k") ? 1000 : 1;
  const value = Number.parseFloat(cleaned.replace(/k$/, ""));
  if (!Number.isFinite(value)) return undefined;
  return Math.round(value * multiplier);
}

function detectSalary(text: string) {
  const currency = CURRENCIES.find((entry) => entry.patterns.some((pattern) => pattern.test(text)))?.code;
  const range = /([£€$]?\s?\d[\d,.]*\s?k?)\s*(?:-|–|to)\s*([£€$]?\s?\d[\d,.]*\s?k?)/i.exec(text);
  if (range) {
    const min = parseAmount(range[1].replace(/[£€$\s]/g, ""));
    const max = parseAmount(range[2].replace(/[£€$\s]/g, ""));
    if (min && max && max >= min && max < 100_000_000) return { salaryMin: min, salaryMax: max, salaryCurrency: currency };
  }
  const single = /(?:salary|compensation|package|gehalt)[^\n]{0,40}?([£€$]?\s?\d[\d,.]*\s?k?)/i.exec(text);
  if (single) {
    const value = parseAmount(single[1].replace(/[£€$\s]/g, ""));
    if (value) return { salaryMin: value, salaryMax: undefined, salaryCurrency: currency };
  }
  return { salaryMin: undefined, salaryMax: undefined, salaryCurrency: currency };
}

function detectExperienceMonths(text: string) {
  const match = /(\d{1,2})\s*\+?\s*(?:-|–|to)?\s*(\d{1,2})?\s*(?:years?|yrs?|jahre)\s*(?:of\s*)?(?:relevant\s*|professional\s*|proven\s*)?experience/i.exec(text);
  if (!match) return undefined;
  const years = Number.parseInt(match[1], 10);
  if (!Number.isFinite(years) || years > 40) return undefined;
  return years * 12;
}

function collectBullets(lines: string[]) {
  return lines
    .filter((line) => /^([-*•·]|\d+[.)])\s+/.test(line))
    .map((line) => line.replace(/^([-*•·]|\d+[.)])\s+/, "").trim())
    .filter((line) => line.length > 3);
}

function sectionLines(lines: string[], headings: RegExp) {
  const startIndex = lines.findIndex((line) => headings.test(line) && line.length < 80);
  if (startIndex === -1) return [];
  const rest = lines.slice(startIndex + 1);
  const endIndex = rest.findIndex((line) => /^[A-Z][A-Za-z /&]{3,60}:?$/.test(line) && line.length < 60 && !/^([-*•·]|\d+[.)])/.test(line));
  return endIndex === -1 ? rest : rest.slice(0, endIndex);
}

export function parseJobPosting(input: { text: string; url?: string; titleHint?: string; companyHint?: string }): ParsedJob {
  const description = normalizeWhitespace(input.text);
  const lines = toLines(description);
  const title =
    input.titleHint?.trim() ||
    lines.find((line) => /\b(engineer|developer|manager|analyst|nurse|designer|consultant|specialist|architect|scientist|accountant|teacher|technician|officer|lead)\b/i.test(line) && line.length < 120) ||
    lines[0] ||
    "Untitled role";
  const companyMatch = /(?:company|employer|organisation|organization|hiring at|at)\s*[:\-]\s*([A-Z][\w&.,' -]{2,60})/.exec(description);
  const companyName = input.companyHint?.trim() || companyMatch?.[1]?.trim() || hostnameOf(input.url) || "Unknown company";
  const locationMatch = /(?:location|based in|office|standort)\s*[:\-]\s*([^\n]{2,80})/i.exec(description);
  const location = locationMatch?.[1]?.trim();
  const countryCode = detectCountry(`${location ?? ""} ${description}`);
  const salary = detectSalary(description);
  const responsibilities = collectBullets(sectionLines(lines, /^(responsibilities|what you.ll do|your role|aufgaben)/i)).slice(0, 20);
  const requirementLines = sectionLines(lines, /^(requirements|qualifications|what we.re looking for|your profile|profil|must have)/i);
  const preferredLines = sectionLines(lines, /^(nice to have|preferred|bonus|desirable|wünschenswert)/i);
  const skills = extractSkills(description);
  const requiredSkills = requirementLines.length ? extractSkills(requirementLines.join("\n")) : skills;
  const preferredSkills = extractSkills(preferredLines.join("\n")).filter((skill) => !requiredSkills.includes(skill));
  const education = collectBullets(requirementLines)
    .filter((line) => /\b(degree|bachelor|master|phd|diploma|bsc|msc|abschluss)\b/i.test(line))
    .slice(0, 5);
  const certifications = collectBullets(requirementLines)
    .filter((line) => /\b(certified|certification|pmp|prince2|aws certified|cissp|acca|cpa)\b/i.test(line))
    .slice(0, 5);
  const languages = LANGUAGE_PATTERNS.filter((entry) => entry.pattern.test(description)).map((entry) => entry.language);
  const authorizationRequirements = [
    /\bwork (permit|authori[sz]ation|visa)\b/i,
    /\bright to work\b/i,
    /\bvisa sponsorship\b/i,
    /\beu (citizen|passport)\b/i,
    /\bsecurity clearance\b/i,
  ]
    .map((pattern) => pattern.exec(description)?.[0])
    .filter((value): value is string => Boolean(value));

  const extractionSignals = [
    Boolean(locationMatch),
    Boolean(companyMatch || input.companyHint),
    responsibilities.length > 0,
    requirementLines.length > 0,
    skills.length > 0,
    Boolean(salary.salaryMin),
  ].filter(Boolean).length;

  return {
    title: title.slice(0, 200),
    normalizedTitle: normalizeTitle(title).slice(0, 200),
    companyName: companyName.slice(0, 160),
    countryCode,
    city: location?.split(",")[0]?.trim(),
    location,
    remoteType: detectRemoteType(description),
    employmentType: EMPLOYMENT_PATTERNS.find((entry) => entry.pattern.test(description))?.type,
    seniority: SENIORITY_PATTERNS.find((entry) => entry.pattern.test(title) || entry.pattern.test(description))?.level,
    ...salary,
    description,
    responsibilities,
    skills,
    canonicalUrl: input.url,
    applicationUrl: input.url,
    contentHash: contentHash(title, companyName, description.slice(0, 4000)),
    requirements: {
      requiredSkills,
      preferredSkills,
      requiredExperienceMonths: detectExperienceMonths(description),
      educationRequirements: education,
      certifications,
      languages,
      locationRequirements: [location, countryCode].filter((value): value is string => Boolean(value)),
      authorizationRequirements,
      extractionConfidence: Math.round((extractionSignals / 6) * 100),
    },
  };
}
