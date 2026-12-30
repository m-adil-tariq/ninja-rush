"use client";
// Worker dashboard: list flagged or recent scores, then flag, unflag or delete them.
import { useState } from "react";
import Button from "./Button";
import Card from "./Card";
import ConfirmDialog from "./ConfirmDialog";
import ErrorMessage from "./ErrorMessage";
import ScoreRow from "./ScoreRow";
import Spinner from "./Spinner";
import Toast from "./Toast";
import useApiList from "./useApiList";

const VIEWS = [["flagged", "Flagged"], ["recent", "Recent"]];

export default function ScoreModeration() {
  const [view, setView] = useState("flagged");
  const list = useApiList(`/api/scores/review?view=${view}`);
  const [doomed, setDoomed] = useState(null); // score waiting for delete confirmation

  const flag = (score) =>
    list.send(`/api/scores/${score.id}`, "PATCH", { flagged: !score.flagged }, score.flagged ? "Score unflagged." : "Score flagged.");

  function remove() {
    const score = doomed;
    setDoomed(null);
    if (score) list.send(`/api/scores/${score.id}`, "DELETE", null, "Score deleted.");
  }

  return (
    <Card>
      <h2 className="font-display text-2xl">Score moderation</h2>
      <div role="group" aria-label="Which scores" className="my-3 flex gap-2">
        {VIEWS.map(([key, label]) => (
          <Button key={key} variant={view === key ? "pink" : "aqua"} aria-pressed={view === key} onClick={() => setView(key)}>{label}</Button>
        ))}
      </div>
      {list.loading ? <Spinner label="Loading scores..." />
        : list.error ? <ErrorMessage message={list.error} onRetry={list.retry} />
        : list.rows.length === 0 ? <p>Nothing to review here.</p>
        : (
          <ul>
            {list.rows.map((s) => <ScoreRow key={s.id} score={s} busy={list.busy} onFlag={flag} onDelete={setDoomed} />)}
          </ul>
        )}
      <ConfirmDialog open={doomed !== null} message="Delete this score for good?" onConfirm={remove} onCancel={() => setDoomed(null)} />
      <Toast toast={list.toast} onClose={() => list.setToast(null)} />
    </Card>
  );
}
