import { getConfiguredServices } from "@/lib/env";
import { logger } from "@/lib/logger";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const services = getConfiguredServices();
  let databaseReachable = false;
  if (services.database === "configured") {
    try { await db.$queryRaw`SELECT 1`; databaseReachable = true; } catch { databaseReachable = false; }
  }
  const status = databaseReachable && Object.entries(services).filter(([key]) => key !== "database").every(([, value]) => value === "configured") ? "ok" : "degraded";
  logger.info("health.checked", { status });
  return Response.json({ status, checkedAt: new Date().toISOString(), services: { ...services, database: databaseReachable ? "reachable" : services.database === "configured" ? "unreachable" : "not_configured" } }, { headers: { "Cache-Control": "no-store" } });
}
