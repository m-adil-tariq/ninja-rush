// PATCH /api/admin/users/[id] { role } or { banned } ; DELETE removes the user and their scores (admin only).
// Admins cannot change or delete themselves, so the site can never lose its last admin this way.
import { del } from "@vercel/blob";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ok, fail, readJson, serverError } from "@/lib/api";
import { requireRole } from "@/lib/auth";

const ROLES = ["user", "worker", "admin"];

// The checks both methods need. Returns { id } or { error }.
async function target(params) {
  const { user, error } = await requireRole("admin");
  if (error) return { error };
  const { id } = await params;
  if (!ObjectId.isValid(id)) return { error: fail("User not found.", 404) };
  if (id.toLowerCase() === user.id) return { error: fail("You can't change or delete your own account here.", 400) };
  return { id: new ObjectId(id) };
}

export async function PATCH(request, { params }) {
  try {
    const { id, error } = await target(params);
    if (error) return error;
    const body = await readJson(request);
    const changes = {};
    if (ROLES.includes(body?.role)) changes.role = body.role;
    if (typeof body?.banned === "boolean") changes.banned = body.banned;
    if (!Object.keys(changes).length) return fail("Send a valid role or banned value.", 400);

    const db = await getDb();
    const result = await db.collection("users").updateOne({ _id: id }, { $set: changes });
    return result.matchedCount ? ok(changes) : fail("User not found.", 404);
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id, error } = await target(params);
    if (error) return error;

    const db = await getDb();
    const removed = await db.collection("users").findOneAndDelete({ _id: id });
    if (!removed) return fail("User not found.", 404);
    await db.collection("scores").deleteMany({ userId: id });
    if (removed.avatarUrl) await del(removed.avatarUrl).catch(() => {});
    return ok({ id: String(id) });
  } catch (error) {
    return serverError(error);
  }
}
