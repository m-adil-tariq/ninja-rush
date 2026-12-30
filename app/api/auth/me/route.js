// GET /api/auth/me: who am I? 401 if nobody is logged in.
import { ok, fail, serverError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return user ? ok(user) : fail("You are not logged in.", 401);
  } catch (error) {
    return serverError(error);
  }
}
