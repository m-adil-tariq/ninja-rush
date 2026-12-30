// GET /api/scores/review?view=flagged|recent : the newest 50 scores for the worker dashboard. Worker or admin only.
import { getDb } from "@/lib/db";
import { ok, fail, serverError } from "@/lib/api";
import { requireRole } from "@/lib/auth";

const VIEWS = { flagged: { flagged: true }, recent: {} };

export async function GET(request) {
  try {
    const { error } = await requireRole("worker");
    if (error) return error;
    const view = new URL(request.url).searchParams.get("view") || "flagged";
    if (!Object.hasOwn(VIEWS, view)) return fail("view must be flagged or recent.", 400);

    const db = await getDb();
    const docs = await db.collection("scores").find(VIEWS[view]).sort({ createdAt: -1 }).limit(50).toArray();
    return ok(docs.map(({ _id, userId, username, score, durationMs, obstaclesCleared, flagged, createdAt }) => (
      { id: String(_id), userId: String(userId), username, score, durationMs, obstaclesCleared, flagged, createdAt }
    )));
  } catch (error) {
    return serverError(error);
  }
}
