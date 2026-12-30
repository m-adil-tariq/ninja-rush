// DELETE /api/scores/[id]: the owner, a worker or an admin removes a score.
// PATCH  /api/scores/[id]: a worker or an admin flags or unflags it. Body: { flagged: true | false }
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ok, fail, readJson, serverError } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { hasRole } from "@/lib/roles";
import { refreshUserStats } from "@/lib/userStats";

export async function DELETE(request, { params }) {
  try {
    const { user, error } = await requireRole("user");
    if (error) return error;
    const { id } = await params;
    if (!ObjectId.isValid(id)) return fail("Score not found.", 404);

    const db = await getDb();
    const score = await db.collection("scores").findOne({ _id: new ObjectId(id) });
    if (!score) return fail("Score not found.", 404);
    if (String(score.userId) !== user.id && !hasRole(user.role, "worker")) {
      return fail("You can only delete your own scores.", 403);
    }
    await db.collection("scores").deleteOne({ _id: score._id });
    await refreshUserStats(db, score.userId);
    return ok({ id });
  } catch (error) {
    return serverError(error);
  }
}

export async function PATCH(request, { params }) {
  try {
    const { error } = await requireRole("worker");
    if (error) return error;
    const { id } = await params;
    if (!ObjectId.isValid(id)) return fail("Score not found.", 404);
    const flagged = (await readJson(request))?.flagged;
    if (typeof flagged !== "boolean") return fail("flagged must be true or false.", 400);

    const db = await getDb();
    const score = await db.collection("scores").findOneAndUpdate({ _id: new ObjectId(id) }, { $set: { flagged } });
    if (!score) return fail("Score not found.", 404);
    await refreshUserStats(db, score.userId); // flagged runs don't count towards the player's best
    return ok({ id, flagged });
  } catch (error) {
    return serverError(error);
  }
}
