// How hard the game is at a given score: speed curve, which obstacles may appear, and the gaps between them.
// Obstacle settings come from the "gameConfig" collection (same shape as the database documents).
// DEFAULT_CONFIG is used when the game runs offline or before the config has loaded (Phase 6 passes the real one).
import {
  START_SPEED, MAX_SPEED, SPEED_RAMP_SCORE, WORLD_WIDTH, NINJA_X,
} from "./constants";
import { OBSTACLE_TYPES } from "./obstacles";

export const DEFAULT_CONFIG = [
  { name: "Shuriken stack", type: "obstacle", enabled: true, unlockScore: 0, speedMultiplier: 1, spawnWeight: 10 },
  { name: "Spike trap", type: "obstacle", enabled: true, unlockScore: 0, speedMultiplier: 1, spawnWeight: 8 },
  { name: "Bamboo wall", type: "obstacle", enabled: true, unlockScore: 150, speedMultiplier: 1, spawnWeight: 6 },
  { name: "Flying kunai", type: "obstacle", enabled: true, unlockScore: 300, speedMultiplier: 1.1, spawnWeight: 6 },
  { name: "Straw dummy", type: "obstacle", enabled: true, unlockScore: 500, speedMultiplier: 1, spawnWeight: 5 },
  { name: "Paper drone", type: "obstacle", enabled: true, unlockScore: 700, speedMultiplier: 1, spawnWeight: 5 },
  { name: "Swinging lantern", type: "obstacle", enabled: true, unlockScore: 1000, speedMultiplier: 1, spawnWeight: 5 },
  { name: "Decoy coins", type: "twist", enabled: true, unlockScore: 400, speedMultiplier: 1, spawnWeight: 5 },
  { name: "Speed burst", type: "twist", enabled: true, unlockScore: 600, speedMultiplier: 1.3, spawnWeight: 4 },
  { name: "Fog drift", type: "twist", enabled: true, unlockScore: 900, speedMultiplier: 1, spawnWeight: 4 },
  { name: "Fake pop-up", type: "twist", enabled: true, unlockScore: 1200, speedMultiplier: 1, spawnWeight: 3 },
  { name: "Mirror mode", type: "twist", enabled: true, unlockScore: 1500, speedMultiplier: 1, spawnWeight: 3 },
  { name: "Screen wobble", type: "twist", enabled: true, unlockScore: 1800, speedMultiplier: 1, spawnWeight: 2 },
];

// World speed for a score. A capped ease-out curve: fast rise at first, then it levels off at MAX_SPEED.
export function speedForScore(score) {
  const progress = 1 - Math.exp(-score / SPEED_RAMP_SCORE); // 0 at score 0, approaches 1
  return START_SPEED + (MAX_SPEED - START_SPEED) * progress;
}

// 0 at the start speed, 1 at the max speed.
export function difficultyProgress(speed) {
  return (speed - START_SPEED) / (MAX_SPEED - START_SPEED);
}

// "Flying kunai" in the database becomes the key "flying_kunai" in OBSTACLE_TYPES.
export function typeKeyFromName(name) {
  return name.trim().toLowerCase().replace(/\s+/g, "_");
}

// Picks a row of one type at random (spawnWeight = odds) from those enabled and unlocked. null if none.
export function pickRow(config, type, score, random = Math.random) {
  const options = config.filter((item) => item.type === type && item.enabled && item.unlockScore <= score);
  let roll = random() * options.reduce((sum, item) => sum + item.spawnWeight, 0);
  return options.find((item) => (roll -= item.spawnWeight) <= 0) ?? null;
}

export function pickObstacleType(config, score) {
  const known = config.filter((item) => item.type !== "obstacle" || OBSTACLE_TYPES[typeKeyFromName(item.name)]);
  const row = pickRow(known, "obstacle", score);
  return row ? typeKeyFromName(row.name) : "shuriken_stack";
}

// The admin's speedMultiplier for an obstacle, kept in a fair range.
export function multiplierFor(config, typeKey) {
  const row = config.find((item) => typeKeyFromName(item.name) === typeKey);
  return Math.min(1.3, Math.max(0.8, row?.speedMultiplier ?? 1));
}

// How long (seconds) a spawned obstacle takes to reach the ninja.
export function travelTime(typeKey, speed, multiplier = 1) {
  const startX = WORLD_WIDTH + 40;
  return (startX - NINJA_X) / (speed * multiplier + OBSTACLE_TYPES[typeKey].extraSpeed);
}

// Seconds between two obstacles ARRIVING at the ninja. Never below MIN_GAP_SECONDS:
// a jump lasts about 0.5 s, so 0.75 s leaves time to land and react. Extra random slack shrinks as speed rises.
const MIN_GAP_SECONDS = 0.75;
export function arrivalGap(speed, random = Math.random) {
  const slack = 1.3 - 1.0 * Math.max(0, Math.min(1, difficultyProgress(speed))); // 1.3 s early, 0.3 s at max speed
  return MIN_GAP_SECONDS + slack * (0.6 + random() * 0.8);
}
