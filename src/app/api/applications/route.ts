import { requireUser } from "@/lib/api";
import { listApplications } from "@/lib/applications/tracker";

export async function GET() {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  return Response.json({ applications: await listApplications(auth.user.id) });
}
