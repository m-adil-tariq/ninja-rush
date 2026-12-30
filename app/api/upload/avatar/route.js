// POST /api/upload/avatar: store a profile picture in Vercel Blob (Vercel's disk is read-only).
import { del, put } from "@vercel/blob";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ok, fail, serverError } from "@/lib/api";
import { requireRole } from "@/lib/auth";

const MAX_BYTES = 2 * 1024 * 1024;

// Looks at the first bytes of the file, because the browser's "type" can be faked.
function imageExtension(bytes) {
  const head = Buffer.from(bytes.slice(0, 12)).toString("latin1");
  if (head.startsWith("\x89PNG")) return "png";
  if (head.startsWith("\xff\xd8\xff")) return "jpg";
  if (head.startsWith("RIFF") && head.slice(8) === "WEBP") return "webp";
  return null;
}

export async function POST(request) {
  try {
    const { user, error } = await requireRole("user");
    if (error) return error;

    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!file || typeof file === "string") return fail("Choose an image first.", 400);
    if (file.size > MAX_BYTES) return fail("The image must be 2 MB or smaller.", 400);
    const extension = imageExtension(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
    if (!extension) return fail("Only PNG, JPG or WebP images are allowed.", 400);
    if (!process.env.BLOB_READ_WRITE_TOKEN) return fail("Image uploads are not set up on this server.", 500);

    const blob = await put(`avatars/${user.id}.${extension}`, file, { access: "public", addRandomSuffix: true });
    const db = await getDb();
    await db.collection("users").updateOne({ _id: new ObjectId(user.id) }, { $set: { avatarUrl: blob.url } });
    // Tidy up the old picture. If that fails, the new one is still saved.
    if (user.avatarUrl) await del(user.avatarUrl).catch(() => {});
    return ok({ avatarUrl: blob.url }, 201);
  } catch (error) {
    return serverError(error);
  }
}
