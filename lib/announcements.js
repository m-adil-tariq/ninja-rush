// Announcement helpers shared by the API routes and the home page.
export function announcementFields(body) {
  return {
    title: String(body?.title ?? "").trim(),
    body: String(body?.body ?? "").trim(),
    emoji: String(body?.emoji ?? "").trim(),
    pinned: body?.pinned === true,
  };
}

// Pinned first, then newest.
export async function getAnnouncements(db, filter = {}) {
  const docs = await db.collection("announcements").find(filter).sort({ pinned: -1, createdAt: -1 }).limit(50).toArray();
  return docs.map(({ _id, title, body, emoji, pinned }) => ({ id: String(_id), title, body, emoji, pinned }));
}
