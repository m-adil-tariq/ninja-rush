// PATCH /api/profile: change your own username and bio.
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ok, fail, readJson, serverError } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { validateBio, validateUsername } from "@/lib/validators";

export async function PATCH(request) {
  try {
    const { user, error } = await requireRole("user");
    if (error) return error;

    const body = await readJson(request);
    const username = String(body?.username ?? "").trim();
    const bio = String(body?.bio ?? "").trim();
    const problem = validateUsername(username) || validateBio(bio);
    if (problem) return fail(problem, 400);

    const db = await getDb();
    const userId = new ObjectId(user.id);
    await db.collection("users").updateOne({ _id: userId }, { $set: { username, bio } });
    // Scores keep a copy of the name, so rename those too.
    await db.collection("scores").updateMany({ userId }, { $set: { username } });
    return ok({ username, bio });
  } catch (error) {
    if (error.code === 11000) return fail("That username is already taken.", 409);
    return serverError(error);
  }
}
