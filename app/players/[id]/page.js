// Dynamic route: one player's public profile.
import { notFound } from "next/navigation";
import Avatar from "@/components/Avatar";
import Card from "@/components/Card";
import { getDb } from "@/lib/db";
import { getPlayer } from "@/lib/players";

export const metadata = { title: "Player" };

export default async function PlayerPage({ params }) {
  const player = await getPlayer(await getDb(), (await params).id);
  if (!player) notFound();

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex flex-col items-center gap-3 text-center">
        <Avatar src={player.avatarUrl} name={player.username} size={96} />
        <h1 className="font-display text-3xl break-all">{player.username}</h1>
        {player.bio && <p className="max-w-md break-words">{player.bio}</p>}
        <p className="font-bold">Best: {player.bestScore} · Games: {player.gamesPlayed}</p>
      </Card>
      <Card>
        <h2 className="font-display text-2xl">Recent runs</h2>
        {player.runs.length === 0 ? <p className="mt-2">No runs yet.</p> : (
          <ul className="mt-2">
            {player.runs.map((run) => (
              <li key={run.id} className="flex justify-between border-t-2 border-white/40 py-2">
                <span>{run.createdAt.toLocaleDateString("en-GB")}</span>
                <span className="font-display">{run.score}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
