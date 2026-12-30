"use client";
// Admin panel: add, edit and delete the obstacle and twist settings the game reads.
import { useState } from "react";
import Button from "./Button";
import Card from "./Card";
import ConfigForm from "./ConfigForm";
import ConfirmDialog from "./ConfirmDialog";
import ErrorMessage from "./ErrorMessage";
import Spinner from "./Spinner";
import Toast from "./Toast";
import useApiList from "./useApiList";

export default function ConfigManager() {
  const list = useApiList("/api/config");
  const [editing, setEditing] = useState(null); // a row, {} for a new one, or null
  const [doomed, setDoomed] = useState(null);

  async function save(row) {
    const id = editing.id;
    if (await list.send(id ? `/api/config/${id}` : "/api/config", id ? "PATCH" : "POST", row, "Setting saved.")) setEditing(null);
  }

  function remove() {
    const row = doomed;
    setDoomed(null);
    if (!row) return;
    if (row.id === editing?.id) setEditing(null);
    list.send(`/api/config/${row.id}`, "DELETE", null, "Setting deleted.");
  }

  return (
    <Card>
      <h2 className="font-display text-2xl">Game settings</h2>
      <Button variant="lime" className="my-3" onClick={() => setEditing({})}>Add setting</Button>
      {editing && <ConfigForm key={editing.id ?? "new"} row={editing} busy={list.busy} onSave={save} onCancel={() => setEditing(null)} />}
      {list.loading ? <Spinner label="Loading settings..." />
        : list.error ? <ErrorMessage message={list.error} onRetry={list.retry} />
        : list.rows.length === 0 ? <p>No settings saved, so the game uses its defaults.</p>
        : (
          <ul>
            {list.rows.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center gap-3 border-t-2 border-white/40 py-3">
                <div className="mr-auto">
                  <strong>{row.name}</strong> ({row.type}){!row.enabled && " (off)"}
                  <p className="text-sm">From score {row.unlockScore}, weight {row.spawnWeight}, speed {row.speedMultiplier}x</p>
                </div>
                <Button variant="aqua" onClick={() => setEditing(row)}>Edit</Button>
                <Button variant="purple" disabled={list.busy} onClick={() => setDoomed(row)}>Delete</Button>
              </li>
            ))}
          </ul>
        )}
      <ConfirmDialog open={doomed !== null} message={`Delete the ${doomed?.name} setting?`} onConfirm={remove} onCancel={() => setDoomed(null)} />
      <Toast toast={list.toast} onClose={() => list.setToast(null)} />
    </Card>
  );
}
