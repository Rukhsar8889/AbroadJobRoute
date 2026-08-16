import { CV_COUNTRY_FORMATS } from "@/lib/cv/country-formats";
import { requireUser } from "@/lib/api";

export async function GET() {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  return Response.json({
    formats: CV_COUNTRY_FORMATS.map((format) => ({
      id: format.id,
      label: format.label,
      documentName: format.documentName,
      countryCodes: format.countryCodes,
      style: format.style,
      maxPages: format.maxPages,
      includePhoto: format.includePhoto,
      rules: format.rules,
    })),
  });
}
