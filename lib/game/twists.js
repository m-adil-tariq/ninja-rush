// Twists: every few seconds one is picked from the gameConfig "twist" rows.
// Each one WARNS first, then is active for a few seconds. No React in here.
import { WORLD_WIDTH, WORLD_HEIGHT, MAX_TWIST_SPEED } from "./constants";
import { pickRow, typeKeyFromName } from "./difficulty";
import { drawStickerText } from "./hud";

const TWISTS = {
  decoy_coins: { warning: "SHINY...?", warn: 0.8, active: 3 },
  speed_burst: { warning: "WHOOSH!", warn: 0.6, active: 3 },
  fog_drift: { warning: "FOG COMING", warn: 1, active: 4 },
  fake_pop_up: { warning: "INCOMING AD", warn: 0.8, active: 5 },
  mirror_mode: { warning: "MIRROR!", warn: 1.3, active: 4 },
  screen_wobble: { warning: "EARTHQUAKE!", warn: 0.8, active: 3 },
};
const POPUP = { x: 640, y: 250, w: 250, h: 44 }; // in the dirt, so it never covers an obstacle
const randomPause = () => 7 + Math.random() * 6; // seconds between twists

export class Twists {
  constructor() {
    this.reset();
  }

  reset() {
    this.key = null;
    this.warnLeft = 0;
    this.activeLeft = 0;
    this.pause = randomPause();
    this.speedFactor = 1;
    this.clock = 0;
  }

  isActive(key) {
    return this.key === key && this.warnLeft <= 0;
  }

  update(dt, config, score) {
    this.clock += dt;
    if (!this.key) {
      this.pause -= dt;
      if (this.pause > 0) return;
      this.pause = randomPause();
      const row = pickRow(config, "twist", score);
      const key = row && typeKeyFromName(row.name.replace("-", " "));
      if (!TWISTS[key]) return;
      this.key = key;
      this.warnLeft = TWISTS[key].warn;
      this.activeLeft = TWISTS[key].active;
      this.speedFactor = key === "speed_burst" ? Math.min(MAX_TWIST_SPEED, Math.max(1, row.speedMultiplier)) : 1;
    } else if (this.warnLeft > 0) {
      this.warnLeft -= dt;
    } else {
      this.activeLeft -= dt;
      if (this.activeLeft <= 0) this.key = null;
    }
  }

  // Returns true if the tap hit the pop-up's close button.
  closePopup(x, y) {
    if (!this.isActive("fake_pop_up")) return false;
    const hit = x > POPUP.x + POPUP.w - 40 && x < POPUP.x + POPUP.w && y > POPUP.y - 5 && y < POPUP.y + POPUP.h;
    if (hit) this.key = null;
    return hit;
  }

  // Drawn over the world: fog, the fake pop-up and the warning text.
  draw(ctx, obstacles, font) {
    if (this.isActive("fog_drift")) {
      ctx.fillStyle = "rgba(225,225,245,0.88)";
      ctx.fillRect(320, 0, WORLD_WIDTH - 320, WORLD_HEIGHT);
      ctx.strokeStyle = "rgba(27,16,64,0.6)"; // obstacles keep a faint outline
      ctx.lineWidth = 3;
      for (const o of obstacles) ctx.strokeRect(o.x, o.y, o.w, o.h);
    }
    if (this.isActive("fake_pop_up")) {
      ctx.fillStyle = "#ffd500";
      ctx.fillRect(POPUP.x, POPUP.y, POPUP.w, POPUP.h);
      drawStickerText(ctx, "You won a prize!", POPUP.x + 105, POPUP.y + 23, 16, "#ffffff", font);
      drawStickerText(ctx, "x", POPUP.x + POPUP.w - 20, POPUP.y + 18, 20, "#ff2e93", font);
    }
    if (!this.key) return;
    const info = TWISTS[this.key];
    if (this.warnLeft > 0) drawStickerText(ctx, info.warning, WORLD_WIDTH / 2, 75, 40, "#ff8a00", font);
    else if (this.key === "mirror_mode") {
      drawStickerText(ctx, `MIRROR: jump and duck swapped ${Math.ceil(this.activeLeft)}`, WORLD_WIDTH / 2, 75, 22, "#00e5ff", font);
    }
  }
}
