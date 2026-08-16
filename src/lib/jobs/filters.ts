import { z } from "zod";
import { PLATFORM_NAMES } from "@/lib/jobs/types";

const booleanParam = z
  .enum(["true", "false", "1", "0"])
  .transform((value) => value === "true" || value === "1");

export const jobIntelligenceQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
  country: z.string().trim().min(2).max(60).optional(),
  is_remote: booleanParam.optional(),
  sponsorship: booleanParam.optional(),
  platform: z.enum(PLATFORM_NAMES).optional(),
  min_ats_score: z.coerce.number().int().min(0).max(100).optional(),
  demo: booleanParam.optional(),
});

export type JobIntelligenceQuery = z.infer<typeof jobIntelligenceQuerySchema>;

export function buildJobIntelligenceQueryString(filters: Partial<JobIntelligenceQuery>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === "" || value === null) continue;
    params.set(key, String(value));
  }
  return params.toString();
}
