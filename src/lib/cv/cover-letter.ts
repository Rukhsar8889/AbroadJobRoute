import { getCvFormat } from "@/lib/cv/country-formats";
import type { CandidateDossier } from "@/lib/match/candidate";

export function buildCoverLetter(input: {
  dossier: CandidateDossier;
  job: { title: string; companyName: string; countryCode?: string | null; location?: string | null };
  formatId: string;
  matchStrengths?: string[];
  sponsorshipNote?: string;
}) {
  const { dossier, job } = input;
  const format = getCvFormat(input.formatId);
  const greeting = format?.locale.startsWith("de") ? "Sehr geehrte Damen und Herren," : "Dear Hiring Manager,";
  const closing = format?.locale.startsWith("de") ? "Mit freundlichen Grüßen" : "Kind regards,";
  const topSkills = dossier.skills.slice(0, 5).map((skill) => skill.name);
  const recentRole = dossier.experience[0];
  const years = Math.round(dossier.totalExperienceMonths / 12);

  const paragraphs = [
    `${greeting}`,
    `I am applying for the ${job.title} position at ${job.companyName}${job.location ? ` in ${job.location}` : ""}. ${
      recentRole ? `I currently work as ${recentRole.role} at ${recentRole.company}` : "I am an experienced professional"
    }${years ? ` with ${years} years of professional experience` : ""}${topSkills.length ? `, focused on ${topSkills.join(", ")}` : ""}.`,
    input.matchStrengths?.length
      ? `Relevant to your requirements: ${input.matchStrengths.slice(0, 3).join(" ")}`
      : `My background covers the core requirements described in your advertisement.`,
    recentRole?.achievements.length ? `A recent result: ${recentRole.achievements[0]}` : "",
    input.sponsorshipNote ?? (dossier.preferences.sponsorshipRequired ? "I would require work-authorisation sponsorship for this role and can share my current status and timelines on request." : ""),
    dossier.noticePeriod ? `My notice period is ${dossier.noticePeriod}.` : "",
    `I would welcome the opportunity to discuss how I can contribute to your team. My CV is attached in the ${format?.documentName ?? "CV"} format used in ${format?.label ?? "your market"}.`,
    `${closing}\n${dossier.name}${dossier.email ? `\n${dossier.email}` : ""}${dossier.phone ? `\n${dossier.phone}` : ""}`,
  ];

  return paragraphs.filter((paragraph) => paragraph.trim().length > 0).join("\n\n");
}
