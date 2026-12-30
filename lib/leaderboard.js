// The leaderboard query: each player's best run in a time range, ranked. Flagged runs and banned players are hidden.
export const PAGE_SIZE = 10;

// "today" and "week" mean the last 24 hours and the last 7 days, so time zones don't matter.
export const RANGE_HOURS = { today: 24, week: 7 * 24, all: null };

// Makes typed text safe inside a regular expression ("a.b" must not mean "a, anything, b").
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// One ranked row per player, from the scores that match.
function rankedStages(match) {
  return [
    { $match: match },
    { $sort: { score: -1, createdAt: 1 } },
    { $group: { _id: "$userId", best: { $first: "$$ROOT" } } }, // one row per player: their best run
    { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "player" } },
    { $unwind: "$player" }, // drops scores of deleted accounts
    { $match: { "player.banned": { $ne: true } } },
    { $set: { score: "$best.score" } },
    // Rank everyone BEFORE searching, so a searched player keeps their real place. Equal scores share a rank.
    { $setWindowFields: { sortBy: { score: -1 }, output: { rank: { $rank: {} } } } },
  ];
}

export async function getLeaderboard(db, { range = "all", q = "", page = 1 } = {}) {
  const match = { flagged: false };
  const hours = RANGE_HOURS[range];
  if (hours) match.createdAt = { $gte: new Date(Date.now() - hours * 60 * 60 * 1000) };

  const [result] = await db
    .collection("scores")
    .aggregate([
      ...rankedStages(match),
      { $match: q ? { "player.username": { $regex: escapeRegex(q), $options: "i" } } : {} },
      { $sort: { rank: 1, "best.createdAt": 1 } },
      {
        $facet: {
          rows: [{ $skip: (page - 1) * PAGE_SIZE }, { $limit: PAGE_SIZE }],
          count: [{ $count: "total" }],
        },
      },
    ])
    .toArray();

  const total = result.count[0]?.total ?? 0;
  return {
    // Only public fields leave the server: never the email or password hash.
    rows: result.rows.map(({ rank, score, best, player }) => ({
      rank,
      score,
      scoreId: String(best._id),
      userId: String(player._id),
      username: player.username,
      avatarUrl: player.avatarUrl,
      createdAt: best.createdAt,
    })),
    page,
    total,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

// A player's all-time global rank, or null if they have no counted score.
export async function getRank(db, userId) {
  const [row] = await db
    .collection("scores")
    .aggregate([...rankedStages({ flagged: false }), { $match: { _id: userId } }])
    .toArray();
  return row?.rank ?? null;
}
