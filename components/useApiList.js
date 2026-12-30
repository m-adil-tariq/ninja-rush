"use client";
// Shared by the dashboard and admin lists: loads a list from our API and sends changes to it.
import { useEffect, useState } from "react";

export default function useApiList(url) {
  const [version, setVersion] = useState(0); // bumped to load the list again
  const [answer, setAnswer] = useState({ url: "" });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let active = true; // ignores a slow, out-of-date reply
    fetch(url)
      .then((r) => r.json())
      .then((body) => active && setAnswer({ url, rows: body.data, error: body.error }))
      .catch(() => active && setAnswer({ url, error: "Could not load the list." }));
    return () => {
      active = false;
    };
  }, [url, version]);

  // Returns true when the change worked.
  async function send(target, method, data, success) {
    setBusy(true);
    try {
      const options = { method, headers: { "Content-Type": "application/json" }, body: data && JSON.stringify(data) };
      const body = await (await fetch(target, options)).json();
      setToast({ ok: body.ok, text: body.ok ? success : body.error });
      setVersion((v) => v + 1);
      return body.ok;
    } catch {
      setToast({ ok: false, text: "Could not reach the server." });
      return false;
    } finally {
      setBusy(false);
    }
  }

  function retry() {
    setAnswer({ url: "" });
    setVersion((v) => v + 1);
  }

  return { rows: answer.rows, error: answer.error, loading: answer.url !== url, busy, toast, setToast, send, retry };
}
