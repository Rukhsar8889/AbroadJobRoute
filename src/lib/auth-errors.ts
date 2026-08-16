import "server-only";

import { Prisma } from "@/generated/prisma/client";

export function authFailureResponse(error: unknown) {
  if (
    error instanceof Prisma.PrismaClientInitializationError ||
    (error instanceof Prisma.PrismaClientKnownRequestError && error.code.startsWith("P1"))
  ) {
    console.error("auth: database unreachable", error);
    return Response.json(
      { error: "The database is unreachable. Check DATABASE_URL and that the database server is running." },
      { status: 503 },
    );
  }
  console.error("auth: unexpected failure", error);
  return Response.json({ error: "Something went wrong while processing your request." }, { status: 500 });
}
