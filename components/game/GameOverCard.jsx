// The card shown under the canvas when a run ends: score, personal best, and what to do next.
// Guests get a friendly "Log in to save your score!" prompt (their run is practice mode).
import Button from "@/components/Button";
import Card from "@/components/Card";
import SaveScore from "@/components/game/SaveScore";

function Stat({ label, value }) {
  return (
    <div>
      <dt className="text-sm font-bold uppercase tracking-wide opacity-70">{label}</dt>
      <dd className="font-display text-3xl">{value}</dd>
    </div>
  );
}

export default function GameOverCard({ result, user, onPlayAgain }) {
  return (
    <Card className="flex flex-col items-center gap-4 text-center">
      <h2 className="sticker text-3xl">Game over!</h2>

      <p>You were hit by a <strong>{result.cause}</strong>.</p>

      {result.isNewBest && (
        <p className="font-display text-lg text-pink">🎉 New personal best!</p>
      )}

      <dl className="grid grid-cols-3 gap-6">
        <Stat label="Score" value={result.score} />
        <Stat label="Best" value={result.best} />
        <Stat label="Dodged" value={result.obstaclesCleared} />
      </dl>

      {user && <SaveScore run={result} />}
      {!user && (
        <div className="flex flex-col items-center gap-2">
          <p className="font-bold">Log in to save your score!</p>
          <div className="flex gap-3">
            <Button href="/login" variant="purple">Log in</Button>
            <Button href="/signup" variant="yellow">Sign up</Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="lime" shine onClick={onPlayAgain}>Play again</Button>
        <Button href="/leaderboard" variant="aqua">View leaderboard</Button>
      </div>
    </Card>
  );
}
