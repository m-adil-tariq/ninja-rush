"use client";
// Edit your avatar, username and bio.
import { useState } from "react";
import { useRouter } from "next/navigation";
import Avatar from "./Avatar";
import Button from "./Button";
import Card from "./Card";
import Toast from "./Toast";
import { validateBio, validateUsername } from "@/lib/validators";

const inputClass = "mt-1 block w-full rounded-2xl border-2 border-white/70 bg-white/70 px-4 py-3 text-[#1b1040]";

export default function ProfileForm({ user }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  async function send(url, options, success) {
    setBusy(true);
    try {
      const body = await (await fetch(url, options)).json();
      setToast({ ok: body.ok, text: body.ok ? success : body.error });
      if (body.ok) router.refresh(); // updates the navbar and this page
    } catch {
      setToast({ ok: false, text: "Could not reach the server." });
    } finally {
      setBusy(false);
    }
  }

  function upload(event) {
    const file = event.target.files[0];
    event.target.value = ""; // lets the same file be picked again
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return setToast({ ok: false, text: "The image must be 2 MB or smaller." });
    const data = new FormData();
    data.append("file", file);
    send("/api/upload/avatar", { method: "POST", body: data }, "Picture updated!");
  }

  function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const problem = validateUsername(values.username.trim()) || validateBio(values.bio.trim());
    if (problem) return setToast({ ok: false, text: problem });
    send("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) }, "Profile saved!");
  }

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar src={user.avatarUrl} name={user.username} size={80} />
        <label className="font-bold">
          New picture (PNG, JPG or WebP, max 2 MB)
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} disabled={busy} className="mt-1 block min-h-11 max-w-full" />
        </label>
      </div>
      <form onSubmit={save} noValidate className="flex flex-col gap-3">
        <label className="font-bold">Username<input name="username" defaultValue={user.username} maxLength={20} className={inputClass} /></label>
        <label className="font-bold">Bio<textarea name="bio" defaultValue={user.bio} maxLength={160} rows={3} className={inputClass} /></label>
        <Button type="submit" disabled={busy}>{busy ? "Please wait..." : "Save profile"}</Button>
      </form>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </Card>
  );
}
