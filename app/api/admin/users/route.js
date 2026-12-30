// GET /api/admin/users?q=text : list or search users by name or email (admin only).
import { getDb } from "@/lib/db";
import { ok, fail, serverError } from "@/lib/api";
import { requireRole, toPublicUser } from "@/lib/auth";

export async function GET(request) {
  try {
    const { error } = await requireRole("admin");
    if (error) return error;
    const q = (new URL(request.url).searchParams.get("q") || "").trim();
    if (q.length > 40) return fail("The search is too long.", 400);

    // Escape the text so it is searched literally, not as a regular expression.
    const match = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    const db = await getDb();
    const docs = await db.collection("users")
      .find(q ? { $or: [{ username: match }, { email: match }] } : {}).sort({ createdAt: -1 }).limit(50).toArray();
    return ok(docs.map((d) => ({ ...toPublicUser(d), banned: Boolean(d.banned) })));
  } catch (error) {
    return serverError(error);
  }
}
