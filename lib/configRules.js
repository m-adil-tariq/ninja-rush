// Checks an admin's game setting. Only names the game knows how to draw or run are allowed.
import { DEFAULT_CONFIG } from "./game/difficulty";

export const CONFIG_NAMES = DEFAULT_CONFIG.map((row) => row.name);

const inRange = (value, min, max) => typeof value === "number" && value >= min && value <= max;

// Returns { error } or { row }. The type (obstacle or twist) follows from the name.
export function checkConfig(body) {
  const known = DEFAULT_CONFIG.find((row) => row.name === body?.name);
  if (!known) return { error: "Choose one of the supported names." };
  const { unlockScore, spawnWeight, speedMultiplier } = body;
  const description = String(body.description ?? "").trim();
  if (!Number.isInteger(unlockScore) || !inRange(unlockScore, 0, 100000)) return { error: "Unlock score must be a whole number from 0 to 100000." };
  if (!inRange(spawnWeight, 0, 100)) return { error: "Weight must be from 0 to 100." };
  if (!inRange(speedMultiplier, 0.8, 1.3)) return { error: "Speed must be from 0.8 to 1.3." };
  if (description.length > 100) return { error: "Description can be 100 characters at most." };
  return { row: { name: known.name, type: known.type, enabled: body.enabled === true, unlockScore, spawnWeight, speedMultiplier, description } };
}
