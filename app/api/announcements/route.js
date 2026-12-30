// GET /api/announcements: public list. POST: create one (worker or admin).
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ok, fail, readJson, serverError } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { announcementFields, getAnnouncements } from "@/lib/announcements";
import { validateAnnouncement } from "@/lib/validators";

export async function GET() {
  try {
    return ok(await getAnnouncements(await getDb()));
  } catch (error) {
    return serverError(error);
  }
}

export async function POST(request) {
  try {
    const { user, error } = await requireRole("worker");
    if (error) return error;
    const fields = announcementFields(await readJson(request));
    const problem = validateAnnouncement(fields);
    if (problem) return fail(problem, 400);

    const db = await getDb();
    const doc = { ...fields, authorId: new ObjectId(user.id), createdAt: new Date() };
    const { insertedId } = await db.collection("announcements").insertOne(doc);
    return ok({ id: String(insertedId) }, 201);
  } catch (error) {
    return serverError(error);
  }
}
