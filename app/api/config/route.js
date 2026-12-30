// GET /api/config: obstacle and twist settings the game reads. Public.
// POST /api/config: add a setting (admin only).
import { getDb } from "@/lib/db";
import { ok, fail, readJson, serverError } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { checkConfig } from "@/lib/configRules";

export async function GET() {
  try {
    const rows = await (await getDb()).collection("gameConfig").find().toArray();
    return ok(rows.map(({ _id, ...row }) => ({ id: String(_id), ...row })));
  } catch (error) {
    return serverError(error);
  }
}

export async function POST(request) {
  try {
    const { error } = await requireRole("admin");
    if (error) return error;
    const { row, error: problem } = checkConfig(await readJson(request));
    if (problem) return fail(problem, 400);

    const collection = (await getDb()).collection("gameConfig");
    if (await collection.findOne({ name: row.name })) return fail("That name already has a setting. Edit it instead.", 409);
    const { insertedId } = await collection.insertOne(row);
    return ok({ id: String(insertedId) }, 201);
  } catch (error) {
    return serverError(error);
  }
}
