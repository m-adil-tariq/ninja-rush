// PATCH / DELETE /api/announcements/[id]: edit or remove an announcement (worker or admin).
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ok, fail, readJson, serverError } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { announcementFields } from "@/lib/announcements";
import { validateAnnouncement } from "@/lib/validators";

export async function PATCH(request, { params }) {
  try {
    const { error } = await requireRole("worker");
    if (error) return error;
    const { id } = await params;
    if (!ObjectId.isValid(id)) return fail("Announcement not found.", 404);
    const fields = announcementFields(await readJson(request));
    const problem = validateAnnouncement(fields);
    if (problem) return fail(problem, 400);

    const db = await getDb();
    const result = await db.collection("announcements").updateOne({ _id: new ObjectId(id) }, { $set: fields });
    return result.matchedCount ? ok({ id }) : fail("Announcement not found.", 404);
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(request, { params }) {
  try {
    const { error } = await requireRole("worker");
    if (error) return error;
    const { id } = await params;
    if (!ObjectId.isValid(id)) return fail("Announcement not found.", 404);

    const db = await getDb();
    const result = await db.collection("announcements").deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount ? ok({ id }) : fail("Announcement not found.", 404);
  } catch (error) {
    return serverError(error);
  }
}
