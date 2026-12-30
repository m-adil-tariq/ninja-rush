"use client";
// Saves a logged-in player's run (POST /api/scores) and shows their global rank.
import { useEffect, useState } from "react";
import Button from "@/components/Button";

// One request per run, even if React runs the effect twice (it does in development).
const requests = new WeakMap();

function save(run) {
  if (!requests.has(run)) {
    const { score, distance, durationMs, obstaclesCleared } = run;
    requests.set(run, fetch("/api/scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score, distance, durationMs, obstaclesCleared }),
    }).then((r) => r.json()));
  }
  return requests.get(run);
}

export default function SaveScore({ run }) {
  const [reply, setReply] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    save(run)
      .catch(() => ({ ok: false, error: "Could not reach the server." }))
      .then((body) => active && setReply(body));
    return () => {
      active = false;
    };
  }, [run, attempt]);

  function retry() {
    requests.delete(run);
    setReply(null);
    setAttempt(attempt + 1);
  }

  let message = "Saving your score...";
  if (reply && !reply.ok) message = reply.error;
  else if (reply?.data.flagged) message = "Score saved, but held for review.";
  else if (reply) message = reply.data.rank ? `Score saved! Your global rank: #${reply.data.rank}` : "Score saved!";

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="font-bold" aria-live="polite">{message}</p>
      {reply && !reply.ok && <Button variant="purple" onClick={retry}>Retry</Button>}
    </div>
  );
}
