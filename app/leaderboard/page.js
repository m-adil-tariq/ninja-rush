import LeaderboardBoard from "@/components/LeaderboardBoard";

export const metadata = { title: "Leaderboard" };

export default function LeaderboardPage() {
  return (
    <section aria-labelledby="lb-title" className="flex flex-col gap-6">
      <h1 id="lb-title" className="sticker self-start text-4xl">Leaderboard</h1>
      <LeaderboardBoard />
    </section>
  );
}
