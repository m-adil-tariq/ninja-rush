// "Juice": dust and spark particles, confetti, floating text popups ("NICE!") and the white screen flash.
// The engine tells this class what happened; this class only moves and draws little things.
import { WORLD_WIDTH, WORLD_HEIGHT, GROUND_Y, NINJA_X } from "./constants";
import { drawStickerText } from "./hud";

const CONFETTI_COLORS = ["#ff2e93", "#7b2fff", "#ffd500", "#00e5ff", "#7cff3a", "#ff8a00"];

export class Effects {
  constructor(fontFamily) {
    this.font = fontFamily;
    this.clear();
  }

  clear() {
    this.particles = [];
    this.popups = [];
    this.flashAlpha = 0;
    this.flashColor = "#ffffff";
  }

  // Little puffs of dust where the feet touch the ground. A harder landing makes a bigger puff.
  landing(impact) {
    this.burst(NINJA_X, GROUND_Y, 4 + Math.round(impact * 6), ["#ffffff", "#ffe0c2"], 120, 60);
  }

  // A spray of particles. speed = how fast they fly out, up = extra upward kick.
  burst(x, y, count, colors, speed, up) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI; // upper half circle
      const power = speed * (0.4 + Math.random() * 0.6);
      this.particles.push({
        x, y, vx: Math.cos(angle) * power * (Math.random() < 0.5 ? -1 : 1), vy: -Math.sin(angle) * power - up,
        gravity: 700, life: 0.5, maxLife: 0.5, size: 3 + Math.random() * 3,
        color: colors[i % colors.length], rotation: 0, spin: 0,
      });
    }
  }

  // Colourful paper pieces raining down across the whole screen (new personal best).
  confetti() {
    for (let i = 0; i < 90; i++) {
      this.particles.push({
        x: Math.random() * WORLD_WIDTH, y: -10 - Math.random() * 80,
        vx: (Math.random() - 0.5) * 80, vy: 60 + Math.random() * 120, gravity: 60,
        life: 2.2, maxLife: 2.2, size: 6 + Math.random() * 5,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * 6, spin: (Math.random() - 0.5) * 12,
      });
    }
  }

  // Text that floats up and fades out.
  popup(text, color) {
    this.popups.push({ text, color, x: NINJA_X + 150, y: GROUND_Y - 120, life: 1, maxLife: 1 }); // ahead of the ninja, clear of his jump
  }

  flash(color, alpha) {
    this.flashColor = color;
    this.flashAlpha = alpha;
  }

  update(dt) {
    for (const p of this.particles) {
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.spin * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0 && p.y < WORLD_HEIGHT + 20);
    for (const t of this.popups) {
      t.y -= 40 * dt;
      t.life -= dt;
    }
    this.popups = this.popups.filter((t) => t.life > 0);
    this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.5); // fades out in under half a second
  }

  draw(ctx) {
    for (const p of this.particles) {
      ctx.globalAlpha = Math.min(1, (p.life / p.maxLife) * 2);
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * (p.spin ? 0.5 : 1)); // confetti is a thin rectangle
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    for (const t of this.popups) {
      ctx.globalAlpha = Math.min(1, (t.life / t.maxLife) * 2);
      drawStickerText(ctx, t.text, t.x, t.y, 32, t.color, this.font);
    }
    ctx.globalAlpha = 1;
  }

  // Drawn last, over everything (the flash when the ninja is hit).
  drawFlash(ctx) {
    if (this.flashAlpha <= 0) return;
    ctx.globalAlpha = this.flashAlpha;
    ctx.fillStyle = this.flashColor;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    ctx.globalAlpha = 1;
  }
}

// A pulsing pink ring around the obstacle that ended the run: the player should always see why they died.
export function drawHitMarker(ctx, obstacle, clock) {
  const pulse = Math.sin(clock * 10) * 3;
  ctx.strokeStyle = "#ff2e93";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(
    obstacle.x + obstacle.w / 2, obstacle.y + obstacle.h / 2,
    obstacle.w / 2 + 12 + pulse, obstacle.h / 2 + 12 + pulse, 0, 0, Math.PI * 2,
  );
  ctx.stroke();
}
