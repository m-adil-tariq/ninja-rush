// A player's public profile and recent runs. Returns null if there is no such (unbanned) player.
import { ObjectId } from "mongodb";

export async function getPlayer(db, id) {
  if (!ObjectId.isValid(id)) return null;
  const user = await db.collection("users").findOne({ _id: new ObjectId(id), banned: { $ne: true } });
  if (!user) return null;
  const runs = await db.collection("scores")
    .find({ userId: user._id, flagged: false }).sort({ createdAt: -1 }).limit(10).toArray();
  // Public fields only: no email, role or password hash.
  const { username, avatarUrl, bio, bestScore, gamesPlayed, createdAt } = user;
  return {
    id, username, avatarUrl, bio, bestScore, gamesPlayed, createdAt,
    runs: runs.map((r) => ({ id: String(r._id), score: r.score, createdAt: r.createdAt })),
  };
}
