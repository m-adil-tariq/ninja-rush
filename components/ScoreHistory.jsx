"use client";
// Your own saved runs, each with a delete button.
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "./Button";
import Card from "./Card";
import ConfirmDialog from "./ConfirmDialog";
import Toast from "./Toast";

export default function ScoreHistory({ scores }) {
  const router = useRouter();
  const [chosen, setChosen] = useState(null); // id waiting for confirmation
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  async function remove() {
    const id = chosen;
    setChosen(null);
    setBusy(true);
    try {
      const body = await (await fetch(`/api/scores/${id}`, { method: "DELETE" })).json();
      setToast({ ok: body.ok, text: body.ok ? "Score deleted." : body.error });
      if (body.ok) router.refresh();
    } catch {
      setToast({ ok: false, text: "Could not reach the server." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <h2 className="font-display text-2xl">My scores</h2>
      {scores.length === 0 ? <p className="mt-2">No saved runs yet. Go play!</p> : (
        <ul className="mt-2">
          {scores.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 border-t-2 border-white/40 py-2">
              <span>{s.date}{s.flagged && " (under review)"}</span>
              <span className="ml-auto font-display">{s.score}</span>
              <Button variant="purple" disabled={busy} onClick={() => setChosen(s.id)} aria-label={`Delete score ${s.score}`}>Delete</Button>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog open={chosen !== null} message="Delete this score for good?" onConfirm={remove} onCancel={() => setChosen(null)} />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </Card>
  );
}
