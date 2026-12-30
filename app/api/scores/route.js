// GET  /api/scores?range=today|week|all&q=name&page=1 : the public leaderboard.
// POST /api/scores : save a finished run for the logged-in player (after the anti-cheat checks).
//      The player's id and name come from the session, never from the request body.
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ok, fail, readJson, serverError } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { checkRun } from "@/lib/anticheat";
import { refreshUserStats } from "@/lib/userStats";
import { getLeaderboard, getRank, RANGE_HOURS } from "@/lib/leaderboard";

const SECONDS_BETWEEN_SAVES = 3; // two real runs can't end closer together than this

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const range = params.get("range") || "all";
  const q = (params.get("q") || "").trim();
  const page = Number(params.get("page") || 1);

  if (!Object.hasOwn(RANGE_HOURS, range)) return fail("range must be today, week or all.", 400);
  if (q.length > 20) return fail("The search is too long (20 characters at most).", 400);
  if (!Number.isInteger(page) || page < 1 || page > 1000) return fail("page must be a number from 1 to 1000.", 400);

  try {
    return ok(await getLeaderboard(await getDb(), { range, q, page }));
  } catch (error) {
    return serverError(error);
  }
}

export async function POST(request) {
  try {
    const { user, error } = await requireRole("user"); // banned players count as logged out
    if (error) return error;

    const result = checkRun(await readJson(request));
    if (result.error) return fail(result.error, 400);

    const db = await getDb();
    const userId = new ObjectId(user.id);
    const now = new Date();

    // Rate limit. One database step both checks and records the time, so two
    // requests sent at the same moment can't both get through.
    const cutoff = new Date(now.getTime() - SECONDS_BETWEEN_SAVES * 1000);
    const slot = await db.collection("users").updateOne(
      { _id: userId, $or: [{ lastScoreAt: { $exists: false } }, { lastScoreAt: { $lte: cutoff } }] },
      { $set: { lastScoreAt: now } },
    );
    if (slot.modifiedCount === 0) return fail("You're saving scores too fast. Wait a few seconds.", 429);

    const score = { userId, username: user.username, ...result.run, flagged: result.flagged, createdAt: now };
    const inserted = await db.collection("scores").insertOne(score);
    const stats = await refreshUserStats(db, userId);

    return ok({ id: String(inserted.insertedId), score: score.score, flagged: score.flagged, ...stats, rank: await getRank(db, userId) }, 201);
  } catch (error) {
    return serverError(error);
  }
}
