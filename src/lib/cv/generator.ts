import { CV_COUNTRY_FORMATS, getCvFormat, type CvCountryFormat, type CvSectionId } from "@/lib/cv/country-formats";
import type { CvBlock, CvDocument, CvSection } from "@/lib/cv/document-model";
import type { CandidateDossier } from "@/lib/match/candidate";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDate(date: Date | null | undefined, format: CvCountryFormat["dateFormat"]) {
  if (!date) return "";
  const month = date.getMonth();
  const year = date.getFullYear();
  if (format === "MM/YYYY") return `${String(month + 1).padStart(2, "0")}/${year}`;
  if (format === "YYYY-MM") return `${year}-${String(month + 1).padStart(2, "0")}`;
  return `${MONTHS[month]} ${year}`;
}

function period(start: Date | null | undefined, end: Date | null | undefined, current: boolean, format: CvCountryFormat) {
  const from = formatDate(start, format.dateFormat);
  const to = current ? (format.locale.startsWith("de") ? "heute" : "Present") : formatDate(end, format.dateFormat);
  if (!from && !to) return "";
  return `${from}${from && to ? " – " : ""}${to}`;
}

function defaultHeading(section: CvSectionId) {
  const fallbacks: Record<CvSectionId, string> = {
    personalDetails: "Personal details",
    personalStatement: "Personal statement",
    summary: "Profile",
    skills: "Skills",
    skillMatrix: "Skill matrix",
    competencies: "Key competencies",
    experience: "Experience",
    education: "Education",
    certifications: "Certifications",
    projects: "Projects",
    languages: "Languages",
    achievements: "Key achievements",
    references: "References",
    availability: "Availability",
  };
  return fallbacks[section];
}

function personalDetailRows(dossier: CandidateDossier, format: CvCountryFormat) {
  const rows: Array<{ label: string; value: string }> = [];
  for (const field of format.personalDetailFields) {
    if (field === "nationality" && dossier.nationality) rows.push({ label: format.locale.startsWith("de") ? "Staatsangehörigkeit" : "Nationality", value: dossier.nationality });
    if (field === "visaStatus" && dossier.visaStatus) rows.push({ label: "Visa status", value: dossier.visaStatus });
    if (field === "noticePeriod" && dossier.noticePeriod) rows.push({ label: "Notice period", value: dossier.noticePeriod });
    if (field === "locationPreference" && dossier.preferences.targetCountries.length) rows.push({ label: "Location preference", value: dossier.preferences.targetCountries.join(", ") });
    if (field === "workAuthorization" && dossier.visaStatus) rows.push({ label: "Work authorisation", value: dossier.visaStatus });
  }
  return rows;
}

function experienceBlock(dossier: CandidateDossier, format: CvCountryFormat, options: { maxBullets: number }): CvBlock {
  return {
    kind: "timeline",
    entries: dossier.experience.map((item) => ({
      period: period(item.startDate, item.endDate, item.current, format),
      title: item.role,
      subtitle: item.company,
      location: item.industry ?? undefined,
      description: format.style === "ats" ? undefined : item.description ?? undefined,
      bullets: [...item.achievements, ...(format.style === "ats" && item.description ? [item.description] : [])].slice(0, options.maxBullets),
    })),
  };
}

function skillsBlock(dossier: CandidateDossier, asMatrix: boolean): CvBlock {
  if (asMatrix) {
    return {
      kind: "matrix",
      rows: dossier.skills.map((skill) => ({
        label: skill.name,
        value: [skill.level, skill.years ? `${skill.years} yrs` : undefined, skill.category].filter(Boolean).join(" · ") || "Proficient",
      })),
    };
  }
  return { kind: "bullets", items: dossier.skills.map((skill) => (skill.level ? `${skill.name} (${skill.level})` : skill.name)) };
}

function sectionFor(section: CvSectionId, dossier: CandidateDossier, format: CvCountryFormat): CvSection | undefined {
  const heading = format.headings[section] ?? defaultHeading(section);
  switch (section) {
    case "personalDetails": {
      const rows = personalDetailRows(dossier, format);
      return rows.length ? { heading, blocks: [{ kind: "keyValues", rows }] } : undefined;
    }
    case "personalStatement":
    case "summary": {
      if (!dossier.summary) return undefined;
      return { heading, blocks: [{ kind: "text", text: dossier.summary }] };
    }
    case "skills":
      return dossier.skills.length ? { heading, blocks: [skillsBlock(dossier, false)] } : undefined;
    case "skillMatrix":
      return dossier.skills.length ? { heading, blocks: [skillsBlock(dossier, true)] } : undefined;
    case "competencies": {
      if (!dossier.skills.length) return undefined;
      const grouped = new Map<string, string[]>();
      for (const skill of dossier.skills) {
        const key = skill.category ?? "General";
        grouped.set(key, [...(grouped.get(key) ?? []), skill.name]);
      }
      return { heading, blocks: [{ kind: "keyValues", rows: [...grouped].map(([label, values]) => ({ label, value: values.join(", ") })) }] };
    }
    case "experience":
      return dossier.experience.length ? { heading, blocks: [experienceBlock(dossier, format, { maxBullets: format.style === "ats" ? 4 : 6 })] } : undefined;
    case "education":
      return dossier.education.length
        ? {
            heading,
            blocks: [
              {
                kind: "timeline",
                entries: dossier.education.map((item) => ({
                  period: period(item.startDate, item.endDate, false, format),
                  title: [item.degree, item.field].filter(Boolean).join(", ") || item.institution,
                  subtitle: item.institution,
                  bullets: item.grade ? [`Grade: ${item.grade}`] : [],
                })),
              },
            ],
          }
        : undefined;
    case "certifications":
      return dossier.certifications.length ? { heading, blocks: [{ kind: "bullets", items: dossier.certifications }] } : undefined;
    case "projects":
      return dossier.projects.length ? { heading, blocks: [{ kind: "bullets", items: dossier.projects }] } : undefined;
    case "languages":
      return dossier.languages.length ? { heading, blocks: [{ kind: "keyValues", rows: dossier.languages.map((language) => { const [name, level] = language.split(/\s*[-–(]\s*/); return { label: name.trim(), value: (level ?? "").replace(/\)$/, "").trim() || "Professional working proficiency" }; }) }] } : undefined;
    case "achievements": {
      const achievements = dossier.experience.flatMap((item) => item.achievements.map((achievement) => `${achievement} (${item.company})`));
      return achievements.length ? { heading, blocks: [{ kind: "bullets", items: achievements.slice(0, 10) }] } : undefined;
    }
    case "references":
      return dossier.references.length
        ? { heading, blocks: [{ kind: "bullets", items: dossier.references }] }
        : { heading, blocks: [{ kind: "text", text: "References are available on request." }] };
    case "availability": {
      const rows = [
        dossier.noticePeriod ? { label: "Notice period", value: dossier.noticePeriod } : undefined,
        dossier.visaStatus ? { label: "Work rights", value: dossier.visaStatus } : undefined,
        dossier.preferences.targetCountries.length ? { label: "Preferred locations", value: dossier.preferences.targetCountries.join(", ") } : undefined,
        dossier.preferences.remotePreference ? { label: "Work mode", value: dossier.preferences.remotePreference } : undefined,
      ].filter((row): row is { label: string; value: string } => Boolean(row));
      return rows.length ? { heading, blocks: [{ kind: "keyValues", rows }] } : undefined;
    }
    default:
      return undefined;
  }
}

export function buildCvDocument(dossier: CandidateDossier, formatId: string, options: { targetRole?: string } = {}): CvDocument {
  const format = getCvFormat(formatId) ?? CV_COUNTRY_FORMATS[0];
  const sections = format.sectionOrder
    .map((section) => sectionFor(section, dossier, format))
    .filter((section): section is CvSection => Boolean(section));

  const warnings: string[] = [];
  if (format.includePhoto && !dossier.photoUrl) warnings.push("This market accepts a photo, but no profile photo is stored.");
  if (!format.includePhoto && dossier.photoUrl) warnings.push("Photo intentionally omitted: this market expects a photo-free document.");
  if (format.personalDetailFields.includes("nationality") && !dossier.nationality) warnings.push("Nationality is expected in this format but is missing from your profile.");
  if (format.personalDetailFields.includes("visaStatus") && !dossier.visaStatus) warnings.push("Visa status is expected in this format but is missing from your profile.");
  if (format.personalDetailFields.includes("noticePeriod") && !dossier.noticePeriod) warnings.push("Notice period is expected in this format but is missing from your profile.");
  if (!dossier.summary) warnings.push("No professional summary is stored; the profile section was skipped.");
  if (!dossier.experience.length) warnings.push("No work experience records were found in your master profile.");

  return {
    formatId: format.id,
    countryCode: format.countryCodes[0],
    countryLabel: format.label,
    locale: format.locale,
    header: {
      name: dossier.name,
      title: options.targetRole ?? dossier.professionalTitle ?? undefined,
      contactLines: [
        [dossier.city, dossier.location, dossier.countryCode].filter(Boolean).join(", "),
        [dossier.email, dossier.phone].filter(Boolean).join(" · "),
        dossier.links.map((link) => `${link.label}: ${link.url}`).join(" · "),
      ].filter((line) => line.length > 0),
      personalDetails: personalDetailRows(dossier, format),
      photoUrl: format.includePhoto ? dossier.photoUrl ?? undefined : undefined,
    },
    sections,
    layout: { style: format.style, maxPages: format.maxPages, includePhoto: format.includePhoto, accentColor: format.accentColor },
    compliance: { rules: format.rules, warnings },
  };
}
