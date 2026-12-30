// POST /api/auth/logout: delete the session cookie.
import { ok } from "@/lib/api";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  await clearSessionCookie();
  return ok(null);
}
