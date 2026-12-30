// POST /api/auth/signup: create an account and log the person in.
import { getDb } from "@/lib/db";
import { ok, fail, readJson, serverError } from "@/lib/api";
import { hashPassword, setSessionCookie, toPublicUser } from "@/lib/auth";
import { validateEmail, validatePassword, validateUsername } from "@/lib/validators";

export async function POST(request) {
  const body = await readJson(request);
  if (!body) return fail("Send the form data as JSON.", 400);

  const username = String(body.username ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  // Same rules as the browser form. Never trust the browser alone.
  const problem = validateUsername(username) || validateEmail(email) || validatePassword(password);
  if (problem) return fail(problem, 400);

  try {
    const db = await getDb();
    const newUser = {
      username,
      email,
      passwordHash: await hashPassword(password),
      role: "user", // everyone starts as a normal user; only an admin can promote
      avatarUrl: "",
      bio: "",
      bestScore: 0,
      gamesPlayed: 0,
      banned: false,
      createdAt: new Date(),
    };
    const result = await db.collection("users").insertOne(newUser);
    newUser._id = result.insertedId;

    await setSessionCookie(newUser);
    return ok(toPublicUser(newUser), 201);
  } catch (error) {
    if (error.code === 11000) {
      // 11000 = the unique index rejected a duplicate
      const field = Object.keys(error.keyPattern ?? {})[0] === "email" ? "email" : "username";
      return fail(`That ${field} is already taken.`, 409);
    }
    return serverError(error);
  }
}
