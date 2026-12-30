// Database indexes. Used by lib/db.js (the app) and scripts/seed.mjs (the seed script).
// A unique index makes MongoDB itself refuse duplicate emails/usernames, even if two signups race.
export async function ensureIndexes(db) {
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  // collation strength 2 = case-insensitive, so "Ninja" and "ninja" count as the same username
  await db
    .collection("users")
    .createIndex({ username: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });
  await db.collection("scores").createIndex({ score: -1 }); // leaderboard sorting
  await db.collection("scores").createIndex({ userId: 1, createdAt: -1 }); // a player's history
}
