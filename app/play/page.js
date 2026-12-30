// The game page. Open to everyone: guests play in practice mode (their score is not saved).
import GameCanvas from "@/components/game/GameCanvas";
import { loadUser } from "@/lib/session";

export const metadata = { title: "Play" };

export default async function PlayPage() {
  const user = await loadUser();
  // Send the game only what it needs, not the whole account.
  const player = user ? { id: user.id, username: user.username, bestScore: user.bestScore } : null;

  return (
    <section aria-labelledby="play-title" className="flex flex-col gap-4 pb-10">
      <h1 id="play-title" className="sticker self-start text-4xl">Play</h1>
      <p>
        {player
          ? `Welcome back, ${player.username}! Dodge, duck and chase your best score.`
          : "Practice mode: you can play right away. Log in whenever you want your scores to count."}
      </p>
      {/* Only shown on a phone held upright, where the game area is small */}
      <p className="hidden rounded-2xl bg-yellow/40 px-3 py-2 text-center text-sm font-bold portrait:max-md:block">
        📱 Tip: turn your phone sideways for a bigger game.
      </p>
      <GameCanvas user={player} />
    </section>
  );
}
