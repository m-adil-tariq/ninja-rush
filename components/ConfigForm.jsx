"use client";
// The add/edit form for one game setting.
import Button from "./Button";
import { FIELD } from "./fieldStyle";
import { CONFIG_NAMES } from "@/lib/configRules";

const NUMBERS = [["unlockScore", "Unlock score", 0, 1], ["spawnWeight", "Weight", 5, 1], ["speedMultiplier", "Speed (0.8 to 1.3)", 1, 0.1]];

export default function ConfigForm({ row, busy, onSave, onCancel }) {
  function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    for (const [name] of NUMBERS) values[name] = values[name] === "" ? null : Number(values[name]);
    onSave({ ...values, enabled: values.enabled === "on" });
  }

  return (
    <form onSubmit={submit} noValidate className="mb-4 flex flex-col gap-3">
      <label className="font-bold">Name
        <select name="name" defaultValue={row.name ?? CONFIG_NAMES[0]} className={FIELD}>
          {CONFIG_NAMES.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      {NUMBERS.map(([name, label, fallback, step]) => (
        <label key={name} className="font-bold">{label}<input type="number" name={name} step={step} defaultValue={row[name] ?? fallback} className={FIELD} /></label>
      ))}
      <label className="font-bold">Description<input name="description" maxLength={100} defaultValue={row.description} className={FIELD} /></label>
      <label className="flex min-h-11 items-center gap-2 font-bold"><input type="checkbox" name="enabled" defaultChecked={row.enabled ?? true} className="h-5 w-5" /> Enabled</label>
      <div className="flex gap-3">
        <Button type="submit" disabled={busy}>Save setting</Button>
        <Button type="button" variant="aqua" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
