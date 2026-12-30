// Decides when the next obstacle appears.
import { WORLD_WIDTH } from "./constants";
import { Obstacle } from "./obstacles";
import { pickObstacleType, travelTime, arrivalGap, multiplierFor } from "./difficulty";

// Spawns the next obstacle when the timer runs out. The timer is set so that obstacles ARRIVE at the ninja
// at least arrivalGap() seconds apart, even though a flying kunai travels faster than a ground obstacle.
export function updateSpawner(engine, dt) {
  engine.spawnTimer -= dt;
  if (engine.spawnTimer > 0) return;
  const typeKey = engine.coinsPending ? "spike_trap" : engine.nextType;
  const obstacle = new Obstacle(typeKey, WORLD_WIDTH + 40, multiplierFor(engine.config, typeKey));
  obstacle.coins = engine.coinsPending;
  engine.coinsPending = false;
  engine.obstacles.push(obstacle);

  engine.nextType = pickObstacleType(engine.config, engine.score);
  const next = travelTime(engine.nextType, engine.speed, multiplierFor(engine.config, engine.nextType));
  // A speed burst squeezes the gaps, so leave more room while one is announced or running.
  const room = engine.twists.key === "speed_burst" ? engine.twists.speedFactor : 1;
  const gap = arrivalGap(engine.speed) * room + travelTime(typeKey, engine.speed, obstacle.speedMultiplier) - next;
  engine.spawnTimer = Math.max(0.2, gap);
}
