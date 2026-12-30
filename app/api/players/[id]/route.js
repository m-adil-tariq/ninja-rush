// GET /api/players/[id]: a public player profile.
import { getDb } from "@/lib/db";
import { ok, fail, serverError } from "@/lib/api";
import { getPlayer } from "@/lib/players";

export async function GET(request, { params }) {
  try {
    const player = await getPlayer(await getDb(), (await params).id);
    return player ? ok(player) : fail("Player not found.", 404);
  } catch (error) {
    return serverError(error);
  }
}
