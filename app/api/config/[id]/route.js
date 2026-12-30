// PATCH / DELETE /api/config/[id]: edit or remove a game setting (admin only).
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ok, fail, readJson, serverError } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { checkConfig } from "@/lib/configRules";

export async function PATCH(request, { params }) {
  try {
    const { error } = await requireRole("admin");
    if (error) return error;
    const { id } = await params;
    if (!ObjectId.isValid(id)) return fail("Setting not found.", 404);
    const { row, error: problem } = checkConfig(await readJson(request));
    if (problem) return fail(problem, 400);

    const collection = (await getDb()).collection("gameConfig");
    const _id = new ObjectId(id);
    if (await collection.findOne({ name: row.name, _id: { $ne: _id } })) return fail("That name already has a setting.", 409);
    const result = await collection.updateOne({ _id }, { $set: row });
    return result.matchedCount ? ok({ id }) : fail("Setting not found.", 404);
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(request, { params }) {
  try {
    const { error } = await requireRole("admin");
    if (error) return error;
    const { id } = await params;
    if (!ObjectId.isValid(id)) return fail("Setting not found.", 404);

    const result = await (await getDb()).collection("gameConfig").deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount ? ok({ id }) : fail("Setting not found.", 404);
  } catch (error) {
    return serverError(error);
  }
}
