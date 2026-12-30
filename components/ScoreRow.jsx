// One score in the moderation list, with its flag and delete buttons.
import Link from "next/link";
import Button from "./Button";

export default function ScoreRow({ score, busy, onFlag, onDelete }) {
  const seconds = Math.round(score.durationMs / 1000);
  return (
    <li className="flex flex-wrap items-center gap-3 border-t-2 border-white/40 py-3">
      <div className="mr-auto">
        <Link href={`/players/${score.userId}`} className="font-bold underline">{score.username}</Link>
        {score.flagged && <span className="ml-2 rounded-full bg-pink px-2 py-1 text-sm font-bold text-white">Flagged</span>}
        <p className="text-sm">
          {score.score} points in {seconds} s, {score.obstaclesCleared} obstacles, {new Date(score.createdAt).toLocaleDateString("en-GB")}
        </p>
      </div>
      <Button variant="aqua" disabled={busy} onClick={() => onFlag(score)}>{score.flagged ? "Unflag" : "Flag"}</Button>
      <Button variant="purple" disabled={busy} onClick={() => onDelete(score)}>Delete</Button>
    </li>
  );
}
