import { getConfiguredServices } from "@/lib/env";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET() {
  const services = getConfiguredServices();
  const status = Object.values(services).every((value) => value === "configured") ? "ok" : "degraded";
  logger.info("health.checked", { status });
  return Response.json({ status, checkedAt: new Date().toISOString(), services }, { headers: { "Cache-Control": "no-store" } });
}
