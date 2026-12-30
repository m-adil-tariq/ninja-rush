// Server-side checks for a submitted run. The browser can send anything, so we ask:
// "could the real game have produced these numbers?"
// Impossible runs are rejected. Suspicious ones are saved but flagged for a worker to review.
// Honest note: a clever cheater can still send believable fake numbers. These only stop the easy tricks.
import { PIXELS_PER_POINT, MAX_SPEED, MAX_TWIST_SPEED } from "./game/constants";
import { speedForScore } from "./game/difficulty";

const MIN_DURATION_MS = 2000; // the first obstacle needs about 3 s to arrive, so no real run is shorter
const MAX_DURATION_MS = 60 * 60 * 1000; // one hour
const MIN_MS_PER_OBSTACLE = 700; // obstacles never arrive closer together than about 0.75 s
const MAX_MS_PER_OBSTACLE = 3500; // ...and never further apart than this (after the first one)

// The score the game's own speed curve gives after playing for this long (same steps as the engine).
export function expectedScore(durationMs) {
  const step = 0.01; // seconds
  let distance = 0;
  for (let time = 0; time < durationMs / 1000; time += step) {
    distance += speedForScore(Math.floor(distance / PIXELS_PER_POINT)) * step;
  }
  return Math.floor(distance / PIXELS_PER_POINT);
}

const isCount = (value) => Number.isSafeInteger(value) && value >= 0;

// Returns { error } for a run we refuse, or { flagged, run } for one we save.
export function checkRun(body) {
  const { score, distance, durationMs, obstaclesCleared } = body ?? {};
  const run = { score, distance, durationMs, obstaclesCleared };

  if (!Object.values(run).every(isCount)) {
    return { error: "score, distance, durationMs and obstaclesCleared must be whole numbers, 0 or more." };
  }
  if (durationMs < MIN_DURATION_MS || durationMs > MAX_DURATION_MS) {
    return { error: "That run is too short or too long to be real." };
  }
  // Score is distance / 25. Allow 1 point because the game rounds the distance it reports.
  if (Math.abs(Math.floor(distance / PIXELS_PER_POINT) - score) > 1) {
    return { error: "The score does not match the distance." };
  }
  // Faster than top speed for the whole run (plus 5% slack) is impossible.
  const fastestPossible = ((durationMs / 1000) * MAX_SPEED * MAX_TWIST_SPEED) / PIXELS_PER_POINT;
  if (score > fastestPossible * 1.05 + 2) return { error: "That score is not possible in that time." };
  if (obstaclesCleared > durationMs / MIN_MS_PER_OBSTACLE) {
    return { error: "Too many obstacles for that time." };
  }

  // Borderline: faster than the speed curve allows, or a long run that met hardly any obstacles.
  const tooFast = score > expectedScore(durationMs) * 1.15 + 3; // 15% allows for speed bursts
  const tooFewObstacles = obstaclesCleared < Math.floor((durationMs - 6000) / MAX_MS_PER_OBSTACLE);
  return { flagged: tooFast || tooFewObstacles, run };
}
