"use client";
// Worker dashboard: create, edit and delete announcements.
import { useState } from "react";
import AnnouncementCard from "./AnnouncementCard";
import Button from "./Button";
import Card from "./Card";
import ConfirmDialog from "./ConfirmDialog";
import ErrorMessage from "./ErrorMessage";
import Spinner from "./Spinner";
import Toast from "./Toast";
import useApiList from "./useApiList";
import { FIELD } from "./fieldStyle";
import { validateAnnouncement } from "@/lib/validators";

const BLANK = { title: "", body: "", emoji: "⭐", pinned: false };

export default function AnnouncementManager() {
  const list = useApiList("/api/announcements");
  const [draft, setDraft] = useState(BLANK); // has an id while editing
  const [doomed, setDoomed] = useState(null);
  const set = (name) => (e) => setDraft({ ...draft, [name]: name === "pinned" ? e.target.checked : e.target.value });

  async function save(event) {
    event.preventDefault();
    const { id, ...fields } = draft;
    const problem = validateAnnouncement({ ...fields, title: fields.title.trim(), body: fields.body.trim() });
    if (problem) return list.setToast({ ok: false, text: problem });
    const done = await list.send(id ? `/api/announcements/${id}` : "/api/announcements", id ? "PATCH" : "POST", fields, "Announcement saved.");
    if (done) setDraft(BLANK);
  }

  function remove() {
    const item = doomed;
    setDoomed(null);
    if (!item) return;
    if (item.id === draft.id) setDraft(BLANK);
    list.send(`/api/announcements/${item.id}`, "DELETE", null, "Announcement deleted.");
  }

  return (
    <section aria-labelledby="news-admin" className="flex flex-col gap-4">
      <Card>
        <h2 id="news-admin" className="font-display text-2xl">{draft.id ? "Edit announcement" : "New announcement"}</h2>
        <form onSubmit={save} noValidate className="mt-3 flex flex-col gap-3">
          <label className="font-bold">Title<input value={draft.title} onChange={set("title")} maxLength={60} className={FIELD} /></label>
          <label className="font-bold">Message<textarea value={draft.body} onChange={set("body")} maxLength={300} rows={3} className={FIELD} /></label>
          <label className="font-bold">Emoji<input value={draft.emoji} onChange={set("emoji")} maxLength={8} className={FIELD} /></label>
          <label className="flex min-h-11 items-center gap-2 font-bold"><input type="checkbox" checked={draft.pinned} onChange={set("pinned")} className="h-5 w-5" /> Pin to the home page</label>
          <div className="flex gap-3">
            <Button type="submit" disabled={list.busy}>{draft.id ? "Save changes" : "Publish"}</Button>
            {draft.id && <Button type="button" variant="aqua" onClick={() => setDraft(BLANK)}>Cancel</Button>}
          </div>
        </form>
      </Card>
      {list.loading ? <Spinner label="Loading announcements..." />
        : list.error ? <ErrorMessage message={list.error} onRetry={list.retry} />
        : list.rows.length === 0 ? <p>No announcements yet.</p>
        : list.rows.map((item) => (
          <AnnouncementCard key={item.id} item={item}>
            <Button variant="aqua" onClick={() => setDraft(item)}>Edit</Button>
            <Button variant="purple" disabled={list.busy} onClick={() => setDoomed(item)}>Delete</Button>
          </AnnouncementCard>
        ))}
      <ConfirmDialog open={doomed !== null} message="Delete this announcement?" onConfirm={remove} onCancel={() => setDoomed(null)} />
      <Toast toast={list.toast} onClose={() => list.setToast(null)} />
    </section>
  );
}
