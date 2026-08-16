import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { experienceLevelSchema } from "@/lib/candidate";
import { MAX_RESUME_BYTES, ResumeValidationError, isPdfUpload, saveResume } from "@/lib/resume-storage";
import { logger } from "@/lib/logger";

const schema = z.object({
  jobId: z.string().trim().min(1, "Select the position you are applying for."),
  firstName: z.string().trim().min(1, "First name is required.").max(100),
  lastName: z.string().trim().min(1, "Last name is required.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(200),
  phoneNumber: z.string().trim().min(5, "Enter a reachable phone number.").max(40),
  experienceLevel: experienceLevelSchema,
  coverLetter: z.string().trim().max(10000).default(""),
  earliestStartDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your earliest start date.")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid start date."),
  privacyConsent: z.literal("true", { errorMap: () => ({ message: "You must consent to the privacy policy and terms of service." }) }),
});

type FieldErrors = Partial<Record<string, string>>;

function validationResponse(fieldErrors: FieldErrors, message = "Please correct the highlighted fields.") {
  return Response.json({ error: message, fieldErrors }, { status: 400 });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to submit an application." }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Submit the application form as multipart form data." }, { status: 400 });
  }

  const parsed = schema.safeParse({
    jobId: form.get("jobId") ?? "",
    firstName: form.get("firstName") ?? "",
    lastName: form.get("lastName") ?? "",
    email: form.get("email") ?? "",
    phoneNumber: form.get("phoneNumber") ?? "",
    experienceLevel: form.get("experienceLevel") ?? "",
    coverLetter: form.get("coverLetter") ?? "",
    earliestStartDate: form.get("earliestStartDate") ?? "",
    privacyConsent: form.get("privacyConsent") === "true" ? "true" : "",
  });

  if (!parsed.success) {
    const fieldErrors: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "form");
      fieldErrors[field] ??= issue.message;
    }
    return validationResponse(fieldErrors);
  }

  const { jobId, firstName, lastName, email, phoneNumber, experienceLevel, coverLetter, earliestStartDate } = parsed.data;

  try {
    const [job, profile] = await Promise.all([
      db.job.findFirst({ where: { id: jobId, status: "ACTIVE" }, select: { id: true } }),
      db.candidateProfile.findUnique({ where: { userId: user.id }, select: { resumeUrl: true, resumeFileName: true } }),
    ]);

    if (!job) return validationResponse({ jobId: "That position is no longer open." });

    const upload = form.get("resume");
    let resume = { resumeUrl: profile?.resumeUrl ?? null, resumeFileName: profile?.resumeFileName ?? null };

    if (upload instanceof File && upload.size > 0) {
      if (!isPdfUpload(upload)) return validationResponse({ resume: "Upload your resume as a PDF file." });
      if (upload.size > MAX_RESUME_BYTES) return validationResponse({ resume: "The resume must be 5 MB or smaller." });
      try {
        resume = await saveResume(user.id, upload);
      } catch (error) {
        if (error instanceof ResumeValidationError) return validationResponse({ resume: error.message });
        throw error;
      }
    } else if (!resume.resumeUrl) {
      return validationResponse({ resume: "Upload your resume as a PDF file." });
    }

    const submittedAt = new Date();

    const application = await db.$transaction(async (tx) => {
      const profileData = {
        firstName,
        lastName,
        email,
        phone: phoneNumber,
        experienceLevel,
        coverLetter: coverLetter || null,
        resumeUrl: resume.resumeUrl,
        resumeFileName: resume.resumeFileName,
      };

      await tx.candidateProfile.upsert({
        where: { userId: user.id },
        update: profileData,
        create: { userId: user.id, ...profileData },
      });

      const existing = await tx.application.findUnique({
        where: { userId_jobId: { userId: user.id, jobId } },
        select: { status: true },
      });

      const applicationData = {
        experienceLevel,
        resumeUrl: resume.resumeUrl,
        resumeFileName: resume.resumeFileName,
        coverLetter: coverLetter || null,
        earliestStartDate: new Date(`${earliestStartDate}T00:00:00.000Z`),
        privacyConsent: true,
        status: "APPLIED" as const,
        submittedAt,
        appliedAt: submittedAt,
      };

      const saved = await tx.application.upsert({
        where: { userId_jobId: { userId: user.id, jobId } },
        update: applicationData,
        create: { userId: user.id, jobId, ...applicationData },
      });

      await tx.applicationEvent.create({
        data: {
          applicationId: saved.id,
          previousStatus: existing?.status ?? null,
          status: "APPLIED",
          type: existing ? "APPLICATION_RESUBMITTED" : "APPLICATION_SUBMITTED",
          details: { earliestStartDate, experienceLevel, resumeFileName: resume.resumeFileName },
        },
      });

      return saved;
    });

    return Response.json(
      { applicationId: application.id, message: "Application submitted and candidate profile updated." },
      { status: 201 },
    );
  } catch (error) {
    logger.error("application.submit.failed", { userId: user.id, error: error instanceof Error ? error.message : "unknown" });
    return Response.json({ error: "The application could not be saved. Please try again." }, { status: 503 });
  }
}
