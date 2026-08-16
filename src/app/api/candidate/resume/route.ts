import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { MAX_RESUME_BYTES, ResumeValidationError, isPdfUpload, saveResume } from "@/lib/resume-storage";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to upload your resume." }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Upload the resume as multipart form data." }, { status: 400 });
  }

  const upload = form.get("resume");
  if (!(upload instanceof File) || upload.size === 0) return Response.json({ error: "Choose a PDF resume to upload." }, { status: 400 });
  if (!isPdfUpload(upload)) return Response.json({ error: "Upload your resume as a PDF file." }, { status: 400 });
  if (upload.size > MAX_RESUME_BYTES) return Response.json({ error: "The resume must be 5 MB or smaller." }, { status: 400 });

  try {
    const resume = await saveResume(user.id, upload);
    await db.candidateProfile.upsert({
      where: { userId: user.id },
      update: resume,
      create: { userId: user.id, ...resume },
    });
    return Response.json({ ...resume, message: "Resume saved to your profile." }, { status: 201 });
  } catch (error) {
    if (error instanceof ResumeValidationError) return Response.json({ error: error.message }, { status: 400 });
    return Response.json({ error: "The resume could not be saved. Please try again." }, { status: 503 });
  }
}
