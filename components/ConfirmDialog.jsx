"use client";
// "Are you sure?" box for destructive actions. Uses the native <dialog>, which traps focus and closes on Esc.
import { useEffect, useRef } from "react";
import Button from "./Button";

export default function ConfirmDialog({ open, message, confirmLabel = "Delete", onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    if (open) ref.current.showModal();
    else ref.current.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onCancel} className="m-auto rounded-3xl bg-[var(--panel)] p-6 text-ink backdrop:bg-black/50">
      <p className="mb-4 font-bold">{message}</p>
      <div className="flex justify-end gap-3">
        <Button variant="aqua" onClick={onCancel}>Cancel</Button>
        <Button onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </dialog>
  );
}
