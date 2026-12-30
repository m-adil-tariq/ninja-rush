// Draws one frame from the engine's current state. It only reads; the rules stay in engine.js.
import { READY_TIME } from "./constants";
import { drawBackground } from "./background";
import { drawHud } from "./hud";
import { drawHitMarker } from "./effects";

export function renderFrame(engine) {
  const ctx = engine.ctx;
  ctx.setTransform(engine.scale, 0, 0, engine.scale, 0, 0); // from here on we draw in game pixels (900 x 300)
  drawBackground(ctx, engine.scroll, engine.clock, engine.theme);
  ctx.save();
  if (engine.state === "running" && engine.twists.isActive("screen_wobble")) {
    ctx.translate(Math.sin(engine.clock * 31) * 4, Math.sin(engine.clock * 23) * 3);
  }
  for (const obstacle of engine.obstacles) obstacle.draw(ctx);
  if (engine.hitObstacle) drawHitMarker(ctx, engine.hitObstacle, engine.clock);
  engine.ninja.draw(ctx);
  ctx.restore();
  if (engine.state === "running" || engine.state === "paused") engine.twists.draw(ctx, engine.obstacles, engine.font);
  engine.effects.draw(ctx);
  drawHud(ctx, {
    state: engine.state,
    score: engine.score,
    best: Math.max(engine.personalBest, engine.score),
    readyProgress: 1 - engine.readyTimer / READY_TIME,
    font: engine.font,
  });
  engine.effects.drawFlash(ctx);
}
