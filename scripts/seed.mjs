// Seed script: fills the database with demo data so the site looks alive on first run.
//   Run with:  npm run seed
// WARNING: it DELETES and re-creates the users, scores, announcements and gameConfig collections.
// Use it on a development database only.
import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";
import { ensureIndexes } from "../lib/indexes.mjs";

// Load .env.local (built into Node 20.12+). If it is missing we fall back to real environment variables.
try {
  process.loadEnvFile(".env.local");
} catch {
  /* no .env.local file */
}
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is missing. Create .env.local (see .env.example) and run again.");
  process.exit(1);
}

// ---- Demo accounts (LOCAL USE ONLY: these passwords are public in the README) ----
const DEMO_USERS = [
  { username: "admin_sensei", email: "admin@ninjarush.test", password: "Admin1234", role: "admin" },
  { username: "dojo_worker", email: "worker@ninjarush.test", password: "Worker1234", role: "worker" },
  { username: "ninja_newbie", email: "user@ninjarush.test", password: "Ninja1234", role: "user" },
];
// Extra players so the leaderboard has names on it (they all use the password Ninja1234).
const SAMPLE_PLAYERS = ["ShadowFox", "NoodleBlade", "MangoMist", "TurboTofu", "PixelPanda",
  "KiteKid", "MochiMonk", "BambooBee", "NeonNori", "SunnyShuriken"];

// ---- Default game settings, served to the game by /api/config. Keep in step with lib/game/difficulty.js. ----
const GAME_CONFIG = [
  { name: "Shuriken stack", type: "obstacle", unlockScore: 0, speedMultiplier: 1, spawnWeight: 10, description: "Jump over it." },
  { name: "Spike trap", type: "obstacle", unlockScore: 0, speedMultiplier: 1, spawnWeight: 8, description: "Low and wide. Jump over it." },
  { name: "Bamboo wall", type: "obstacle", unlockScore: 150, speedMultiplier: 1, spawnWeight: 6, description: "Tall wall. Time your jump." },
  { name: "Flying kunai", type: "obstacle", unlockScore: 300, speedMultiplier: 1.1, spawnWeight: 6, description: "Flies at head height. Duck." },
  { name: "Straw dummy", type: "obstacle", unlockScore: 500, speedMultiplier: 1, spawnWeight: 5, description: "Too tall to jump. Cut it." },
  { name: "Paper drone", type: "obstacle", unlockScore: 700, speedMultiplier: 1, spawnWeight: 5, description: "Cut it or jump it." },
  { name: "Swinging lantern", type: "obstacle", unlockScore: 1000, speedMultiplier: 1, spawnWeight: 5, description: "Swings in the air. Duck." },
  { name: "Decoy coins", type: "twist", unlockScore: 400, speedMultiplier: 1, spawnWeight: 5, description: "Fake coins over a spike trap." },
  { name: "Speed burst", type: "twist", unlockScore: 600, speedMultiplier: 1.3, spawnWeight: 4, description: "WHOOSH warning, then a short speed-up." },
  { name: "Fog drift", type: "twist", unlockScore: 900, speedMultiplier: 1, spawnWeight: 4, description: "Fog; obstacles keep an outline." },
  { name: "Fake pop-up", type: "twist", unlockScore: 1200, speedMultiplier: 1, spawnWeight: 3, description: "A fake prize banner you can close." },
  { name: "Mirror mode", type: "twist", unlockScore: 1500, speedMultiplier: 1, spawnWeight: 3, description: "Jump and duck swap for a moment." },
  { name: "Screen wobble", type: "twist", unlockScore: 1800, speedMultiplier: 1, spawnWeight: 2, description: "Mild camera shake." },
].map((item) => ({ ...item, enabled: true }));

// Small repeatable random generator, so every seed run makes similar data.
function makeRandom(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const client = await new MongoClient(process.env.MONGODB_URI).connect();
try {
  const db = client.db(process.env.MONGODB_DB || "ninja_rush");

  // Start clean, then create the indexes.
  for (const name of ["users", "scores", "announcements", "gameConfig"]) {
    await db.collection(name).deleteMany({});
  }
  await ensureIndexes(db);

  // ---- Users ----
  const now = new Date();
  const accounts = [
    ...DEMO_USERS,
    ...SAMPLE_PLAYERS.map((username) => ({
      username,
      email: `${username.toLowerCase()}@ninjarush.test`,
      password: "Ninja1234",
      role: "user",
    })),
  ];
  const userDocs = [];
  for (const account of accounts) {
    userDocs.push({
      username: account.username,
      email: account.email,
      passwordHash: await bcrypt.hash(process.env.SEED_PASSWORD || account.password, 10),
      role: account.role,
      avatarUrl: "",
      bio: "",
      bestScore: 0,
      gamesPlayed: 0,
      banned: false,
      createdAt: now,
    });
  }
  const inserted = await db.collection("users").insertMany(userDocs);
  userDocs.forEach((doc, i) => (doc._id = inserted.insertedIds[i]));

  // ---- 20 sample scores: the first few from today, the rest spread over the last 10 days ----
  const random = makeRandom(2027);
  const scoreDocs = [];
  for (let i = 0; i < 20; i++) {
    const player = userDocs[i % userDocs.length];
    const score = Math.round(150 + random() * 3800);
    const randomDay = Math.floor(random() * 10);
    const daysAgo = i < 4 ? 0 : randomDay; // so the "today" filter has something to show
    scoreDocs.push({
      userId: player._id,
      username: player.username,
      score,
      distance: score * 25, // game pixels, as the engine reports it (25 px = 1 point)
      durationMs: score * 60, // about 16 points per second
      obstaclesCleared: Math.floor(score / 45),
      flagged: false,
      createdAt: new Date(now.getTime() - daysAgo * 86400000 - random() * 3600000),
    });
  }
  // One impossible run so the worker dashboard (Phase 7) has something to review.
  scoreDocs.push({
    userId: userDocs[3]._id,
    username: userDocs[3].username,
    score: 9000,
    distance: 9000 * 25,
    durationMs: 20000,
    obstaclesCleared: 3,
    flagged: true,
    createdAt: now,
  });
  await db.collection("scores").insertMany(scoreDocs);

  // Keep each player's bestScore and gamesPlayed in step with their (unflagged) scores.
  for (const player of userDocs) {
    const mine = scoreDocs.filter((s) => s.userId === player._id && !s.flagged);
    await db.collection("users").updateOne(
      { _id: player._id },
      { $set: { bestScore: Math.max(0, ...mine.map((s) => s.score)), gamesPlayed: mine.length } }
    );
  }

  // ---- Game config and one pinned announcement ----
  await db.collection("gameConfig").insertMany(GAME_CONFIG);
  await db.collection("announcements").insertOne({
    title: "Welcome to the dojo!",
    body: "Log in to save your scores and climb the leaderboard.",
    emoji: "⭐",
    pinned: true,
    authorId: userDocs[0]._id,
    createdAt: now,
  });

  console.log("Seed finished:");
  console.log(`  ${userDocs.length} users, ${scoreDocs.length} scores, ${GAME_CONFIG.length} game config entries, 1 announcement`);
  // A private SEED_PASSWORD replaces every demo password, and is never printed.
  console.log("  Demo logins:");
  for (const u of DEMO_USERS) console.log(`    ${u.role.padEnd(6)} ${u.email}  /  ${process.env.SEED_PASSWORD ? "(your SEED_PASSWORD)" : u.password}`);
} finally {
  await client.close();
}
