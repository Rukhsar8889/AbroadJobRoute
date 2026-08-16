import { destroySession } from "@/lib/auth";
import { authFailureResponse } from "@/lib/auth-errors";

export async function POST() {
  try {
    await destroySession();
    return Response.json({ message: "Signed out." });
  } catch (error) {
    return authFailureResponse(error);
  }
}
