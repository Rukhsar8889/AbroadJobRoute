import { SponsorshipStatus } from "@/generated/prisma/enums";
import { findExcerpt } from "@/lib/jobs/text";

export type SponsorshipEvidenceItem = { claim: string; excerpt?: string; direction: "supports" | "contradicts" };

export type SponsorshipResult = {
  status: SponsorshipStatus;
  confidence: number;
  evidence: SponsorshipEvidenceItem[];
  workAuthorizationNotes: string[];
};

const SUPPORT_PATTERNS: ReadonlyArray<{ claim: string; pattern: RegExp; strength: number }> = [
  { claim: "Posting states visa sponsorship is available.", pattern: /\b(visa sponsorship (is )?(available|offered|provided)|we (can |will )?sponsor|sponsorship (is )?(available|provided))\b/i, strength: 3 },
  { claim: "Employer is described as a licensed/registered sponsor.", pattern: /\b(licen[cs]ed sponsor|registered sponsor|skilled worker visa|home office sponsor)\b/i, strength: 3 },
  { claim: "Relocation support is offered, which often accompanies sponsorship.", pattern: /\b(relocation (package|support|assistance)|visa support|work permit support)\b/i, strength: 2 },
  { claim: "Country-specific work permit routes are named.", pattern: /\b(blue card|blaue karte|h-?1b|tier 2|accredited employer work visa|aewv|417|482 visa|talent visa|critical skills (employment )?permit)\b/i, strength: 3 },
  { claim: "International applicants are explicitly welcomed.", pattern: /\b(international (applicants|candidates) (are )?welcome|open to candidates worldwide|we hire globally)\b/i, strength: 2 },
];

const CONTRADICT_PATTERNS: ReadonlyArray<{ claim: string; pattern: RegExp }> = [
  { claim: "Posting states sponsorship is not available.", pattern: /\b(no (visa )?sponsorship|cannot sponsor|unable to sponsor|sponsorship (is )?not (available|offered|provided))\b/i },
  { claim: "Applicants must already hold local work authorization.", pattern: /\b(must (already )?(have|hold)|require[sd]?)\b[^\n]{0,50}\b(right to work|work (permit|authori[sz]ation)|valid visa|eu citizenship)\b/i },
  { claim: "Role requires citizenship or security clearance.", pattern: /\b(citizens? only|security clearance required|must be a (uk|us|eu) citizen)\b/i },
];

const AUTHORIZATION_NOTE_PATTERNS: ReadonlyArray<{ note: string; pattern: RegExp }> = [
  { note: "Right-to-work documentation will be checked before hire.", pattern: /\bright to work\b/i },
  { note: "Employer references a visa category in the posting.", pattern: /\bvisa\b/i },
  { note: "Work permit processing is mentioned.", pattern: /\bwork permit\b/i },
  { note: "Residency requirements are mentioned.", pattern: /\b(resident|residency|residence permit)\b/i },
];

export function detectSponsorship(job: { description: string; countryCode?: string | null }): SponsorshipResult {
  const text = job.description;
  const evidence: SponsorshipEvidenceItem[] = [];
  let supportStrength = 0;
  let contradicted = false;

  for (const entry of SUPPORT_PATTERNS) {
    if (entry.pattern.test(text)) {
      supportStrength += entry.strength;
      evidence.push({ claim: entry.claim, excerpt: findExcerpt(text, entry.pattern), direction: "supports" });
    }
  }

  for (const entry of CONTRADICT_PATTERNS) {
    if (entry.pattern.test(text)) {
      contradicted = true;
      evidence.push({ claim: entry.claim, excerpt: findExcerpt(text, entry.pattern), direction: "contradicts" });
    }
  }

  const workAuthorizationNotes = AUTHORIZATION_NOTE_PATTERNS.filter((entry) => entry.pattern.test(text)).map((entry) => entry.note);

  const status = contradicted
    ? SponsorshipStatus.NOT_SUPPORTED
    : supportStrength >= 3
      ? SponsorshipStatus.EXPLICITLY_SUPPORTED
      : supportStrength === 2
        ? SponsorshipStatus.STRONG_EVIDENCE
        : supportStrength === 1
          ? SponsorshipStatus.POSSIBLE
          : /\bvisa\b|\bwork permit\b|\bsponsor/i.test(text)
            ? SponsorshipStatus.UNCLEAR
            : SponsorshipStatus.NOT_MENTIONED;

  const confidence = Math.max(20, Math.min(95, 30 + evidence.length * 18));
  return { status, confidence, evidence, workAuthorizationNotes };
}
