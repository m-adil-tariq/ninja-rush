// Recalculates a player's bestScore and gamesPlayed from their saved scores (flagged runs don't count).
// Counting again from the source means the numbers stay right after a score is added, flagged or deleted.
export async function refreshUserStats(db, userId) {
  const [stats] = await db
    .collection("scores")
    .aggregate([
      { $match: { userId, flagged: false } },
      { $group: { _id: null, bestScore: { $max: "$score" }, gamesPlayed: { $sum: 1 } } },
    ])
    .toArray();

  const totals = { bestScore: stats?.bestScore ?? 0, gamesPlayed: stats?.gamesPlayed ?? 0 };
  await db.collection("users").updateOne({ _id: userId }, { $set: totals });
  return totals;
}
