// POST /api/auth/login: check email + password, then set the session cookie.
import { getDb } from "@/lib/db";
import { ok, fail, readJson, serverError } from "@/lib/api";
import { setSessionCookie, toPublicUser, verifyPassword } from "@/lib/auth";

export async function POST(request) {
  const body = await readJson(request);
  if (!body) return fail("Send the form data as JSON.", 400);

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (!email || !password) return fail("Enter your email and password.", 400);

  try {
    const db = await getDb();
    const user = await db.collection("users").findOne({ email });

    // Same message for "no such email" and "wrong password", so attackers can't probe which emails exist.
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return fail("Wrong email or password.", 401);
    }
    if (user.banned) return fail("This account has been banned.", 403);

    await setSessionCookie(user);
    return ok(toPublicUser(user));
  } catch (error) {
    return serverError(error);
  }
}
