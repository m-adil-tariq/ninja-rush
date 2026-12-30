// Home page: hero, marquee ticker, top-3 preview and pinned announcements.
import AnnouncementCard from "@/components/AnnouncementCard";
import Button from "@/components/Button";
import Card from "@/components/Card";
import EmptyState from "@/components/EmptyState";
import Ninja from "@/components/Ninja";
import PodiumTop3 from "@/components/PodiumTop3";
import { getDb } from "@/lib/db";
import { getAnnouncements } from "@/lib/announcements";
import { getLeaderboard } from "@/lib/leaderboard";

const TICKER = "JUMP ★ DUCK ★ DODGE ★ SURVIVE ★ ";

// The top players, or an empty list if the database is unreachable (the home page must still load).
async function topPlayers() {
  try {
    return (await getLeaderboard(await getDb())).rows;
  } catch (error) {
    console.error("Could not load the podium:", error.message);
    return [];
  }
}

// Pinned news, or an empty list if the database is unreachable.
async function pinnedNews() {
  try {
    return await getAnnouncements(await getDb(), { pinned: true });
  } catch (error) {
    console.error("Could not load the news:", error.message);
    return [];
  }
}

export default async function HomePage() {
  const [top, news] = await Promise.all([topPlayers(), pinnedNews()]);
  return (
    <div className="flex flex-col gap-14">
      {/* Hero: the sticker title is the loud thing on this page */}
      <section aria-labelledby="hero-title" className="grid items-center gap-8 md:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <h1 id="hero-title" className="sticker text-5xl sm:text-6xl lg:text-7xl">
            Ninja<br />Rush
          </h1>
          <p className="max-w-md text-xl">
            Sprint across the rooftops, hop the spikes, duck the kunai, and see how far you get before
            the world catches up.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button href="/play" variant="yellow" shine className="text-xl">Play now</Button>
            <Button href="/leaderboard" variant="purple">See the leaderboard</Button>
          </div>
        </div>
        <div className="flex justify-center">
          <Ninja className="h-64 w-64 animate-float drop-shadow-xl sm:h-80 sm:w-80" />
        </div>
      </section>

      {/* Marquee ticker (text is repeated so the loop looks seamless) */}
      <div className="glass !rounded-full overflow-hidden py-2" aria-hidden="true">
        <div className="flex w-max animate-marquee font-display text-2xl">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="whitespace-pre pr-2">{TICKER.repeat(3)}</span>
          ))}
        </div>
      </div>

      <section aria-labelledby="podium-title" className="flex flex-col gap-4">
        <h2 id="podium-title" className="sticker sticker-tilt-right self-start text-3xl">Top ninjas</h2>
        {top.length ? <PodiumTop3 rows={top} /> : (
        <EmptyState title="The podium is empty" text="Nobody has posted a score yet. Be the first name on the board.">
          <Button href="/play" variant="lime">Start a run</Button>
        </EmptyState>
        )}
      </section>

      <section aria-labelledby="news-title" className="flex flex-col gap-4">
        <h2 id="news-title" className="sticker text-3xl self-start">Dojo news</h2>
        {news.map((item) => <AnnouncementCard key={item.id} item={item} />)}
        {news.length === 0 && (
          <Card>
            <p>No announcements right now. Pinned news from the dojo staff will show up here.</p>
          </Card>
        )}
      </section>
    </div>
  );
}
