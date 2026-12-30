// One shared MongoDB connection.
// On Vercel every request can start a fresh serverless function; without caching we would open a new
// connection each time and run out of connections. Storing the promise on `globalThis` reuses it
// (the same trick also survives hot-reloads in `npm run dev`).
import { MongoClient } from "mongodb";
import { ensureIndexes } from "./indexes.mjs";

async function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Copy .env.example to .env.local and fill it in.");
  }
  const client = await new MongoClient(uri).connect();
  const db = client.db(process.env.MONGODB_DB || "ninja_rush");
  await ensureIndexes(db);
  return db;
}

// Returns the database. Usage: const db = await getDb(); db.collection("users")...
export function getDb() {
  if (!globalThis._ninjaDb) {
    globalThis._ninjaDb = connect().catch((error) => {
      globalThis._ninjaDb = undefined; // allow a retry on the next request
      throw error;
    });
  }
  return globalThis._ninjaDb;
}
