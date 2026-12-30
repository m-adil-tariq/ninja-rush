// Gold, silver and bronze cards for the three best players. Used on the home and leaderboard pages.
import Link from "next/link";
import Avatar from "./Avatar";
import Card from "./Card";

const MEDALS = ["🥇", "🥈", "🥉"];

export default function PodiumTop3({ rows }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-3">
      {rows.slice(0, 3).map((row, i) => (
        <Card as="li" key={row.userId} className="flex flex-col items-center gap-2 text-center">
          <span className="text-4xl" role="img" aria-label={`Rank ${row.rank}`}>{MEDALS[row.rank - 1] ?? MEDALS[i]}</span>
          <Avatar src={row.avatarUrl} name={row.username} size={56} />
          <Link href={`/players/${row.userId}`} className="max-w-full truncate font-bold underline">{row.username}</Link>
          <span className="font-display text-2xl">{row.score}</span>
        </Card>
      ))}
    </ol>
  );
}
