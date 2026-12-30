// The ranked list. Rows slide in one after another.
import Link from "next/link";
import Avatar from "./Avatar";

export default function LeaderboardTable({ rows }) {
  return (
    <div className="glass overflow-x-auto p-2">
      <table className="w-full text-left">
        <caption className="sr-only">Leaderboard</caption>
        <thead>
          <tr>
            <th scope="col" className="p-3">Rank</th>
            <th scope="col" className="p-3">Ninja</th>
            <th scope="col" className="p-3 text-right">Score</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.userId} className="animate-slide-in border-t-2 border-white/40" style={{ animationDelay: `${i * 60}ms` }}>
              <td className="p-3 font-display">#{row.rank}</td>
              <td className="p-3">
                <Link href={`/players/${row.userId}`} className="flex min-h-11 items-center gap-2 font-bold hover:underline">
                  <Avatar src={row.avatarUrl} name={row.username} size={32} /> {row.username}
                </Link>
              </td>
              <td className="p-3 text-right font-display">{row.score}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
