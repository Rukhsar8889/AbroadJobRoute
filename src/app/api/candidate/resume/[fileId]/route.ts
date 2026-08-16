import { getCurrentUser } from "@/lib/auth";
import { readResume } from "@/lib/resume-storage";

export async function GET(_request: Request, { params }: { params: Promise<{ fileId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to download your resume." }, { status: 401 });

  const { fileId } = await params;
  const file = await readResume(user.id, fileId);
  if (!file) return Response.json({ error: "Resume not found." }, { status: 404 });

  return new Response(new Uint8Array(file), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `inline; filename="${fileId}"`,
      "cache-control": "private, no-store",
    },
  });
}
