// Things the ninja has to avoid. Plain JavaScript classes, no React.
// The engine creates them, moves them, draws them and checks collisions with the Ninja.
import { GROUND_Y } from "./constants";

const INK = "#1b1040";

// Each type says how big it is, where it sits, and how to draw it.
// To add a new obstacle later: add one entry here (and one row in the gameConfig collection).
//   kind "ground": sits on the floor, the player jumps over it.
//   kind "air":    floats; "lift" is the gap between the floor and its bottom edge. The player ducks under it.
export const OBSTACLE_TYPES = {
  shuriken_stack: { kind: "ground", w: 36, h: 46, shrink: 6, extraSpeed: 0 },
  flying_kunai: { kind: "air", w: 56, h: 14, lift: 35, shrink: 4, extraSpeed: 140 },
  spike_trap: { kind: "ground", w: 64, h: 22, shrink: 5, extraSpeed: 0 },
  bamboo_wall: { kind: "ground", w: 30, h: 68, shrink: 5, extraSpeed: 0 },
  swinging_lantern: { kind: "air", w: 30, h: 30, lift: 30, shrink: 4, extraSpeed: 0, swing: 4 },
  // "slashable" ones can be cut with the katana. The dummy is too tall to jump; the drone can also be jumped.
  straw_dummy: { kind: "ground", w: 34, h: 150, shrink: 5, extraSpeed: 0, slashable: true },
  paper_drone: { kind: "air", w: 46, h: 32, lift: 16, shrink: 4, extraSpeed: 0, slashable: true },
};

export class Obstacle {
  constructor(typeKey, x, speedMultiplier = 1) {
    this.speedMultiplier = speedMultiplier;
    this.coins = false; // true = fake coins hover above it ("decoy coins" twist)
    this.typeKey = typeKey;
    this.def = OBSTACLE_TYPES[typeKey];
    this.x = x; // left edge
    this.w = this.def.w;
    this.h = this.def.h;
    this.y = GROUND_Y - (this.def.lift ?? 0) - this.def.h; // top edge
    this.age = 0; // seconds alive, drives spinning
    this.cleared = false; // set once the ninja has passed it (counts towards "obstacles cleared")
  }

  update(dt, worldSpeed) {
    this.age += dt;
    this.x -= (worldSpeed * this.speedMultiplier + this.def.extraSpeed) * dt;
    if (this.def.swing) this.y = GROUND_Y - this.def.lift - this.h + Math.sin(this.age * 4) * this.def.swing;
  }

  isOffscreen() {
    return this.x + this.w < -20;
  }

  getHitbox() {
    const s = this.def.shrink;
    return { x: this.x + s, y: this.y + s, w: this.w - s * 2, h: this.h - s * 2 };
  }

  draw(ctx) {
    if (this.typeKey === "shuriken_stack") this.drawShurikenStack(ctx);
    else if (this.typeKey === "flying_kunai") this.drawKunai(ctx);
    else drawShape(ctx, this);
    if (this.coins) drawCoins(ctx, this);
  }

  // Two spinning throwing stars stacked on top of each other.
  drawShurikenStack(ctx) {
    const cx = this.x + this.w / 2;
    drawStar(ctx, cx, this.y + this.h - 15, 17, this.age * 6);
    drawStar(ctx, cx, this.y + 15, 17, -this.age * 6);
  }

  // A throwing knife flying towards the ninja, tip on the left.
  drawKunai(ctx) {
    const { x, y } = this;
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.fillStyle = "#d7e0f5"; // blade
    ctx.beginPath();
    ctx.moveTo(x, y + 7);
    ctx.lineTo(x + 34, y);
    ctx.lineTo(x + 34, y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ff2e93"; // wrapped handle
    ctx.fillRect(x + 34, y + 2, 14, 10);
    ctx.strokeRect(x + 34, y + 2, 14, 10);
    ctx.fillStyle = "#ffd500"; // ring on the end
    ctx.beginPath();
    ctx.arc(x + 51, y + 7, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

// A four-pointed throwing star with a hole in the middle.
function drawStar(ctx, cx, cy, radius, rotation) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.fillStyle = "#d7e0f5";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.4; // alternate long points and short dents
    const angle = (i * Math.PI) / 4;
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ff2e93";
  ctx.beginPath();
  ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A filled, outlined shape from a list of [x, y] points.
function polygon(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}
const box = (ctx, color, x, y, w, h) => polygon(ctx, color, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);

function drawShape(ctx, { typeKey, x, y, w, h, def }) {
  if (typeKey === "spike_trap") {
    for (let i = 0; i < 4; i++) polygon(ctx, "#d7e0f5", [[x + i * 16, y + h], [x + i * 16 + 8, y], [x + i * 16 + 16, y + h]]);
  } else if (typeKey === "bamboo_wall") {
    for (let i = 0; i < 3; i++) box(ctx, "#3fa80f", x + i * 10, y, 10, h);
    box(ctx, "#ffd500", x, y + 20, w, 5);
  } else if (typeKey === "swinging_lantern") {
    box(ctx, INK, x + w / 2 - 1, 0, 2, y); // rope
    box(ctx, "#ff8a00", x, y + 4, w, h - 8);
    box(ctx, "#ffd500", x + 6, y, w - 12, h);
  } else if (typeKey === "straw_dummy") {
    box(ctx, "#8a5a2b", x + 13, y, 8, h);
    box(ctx, "#e8b84a", x + 3, y + 40, 28, h - 70);
    box(ctx, "#e8b84a", x, y + 55, w, 10);
    box(ctx, "#ff2e93", x + 5, y + 10, 24, 24);
  } else {
    polygon(ctx, "#ffffff", [[x, y + h / 2], [x + w, y], [x + w - 12, y + h / 2], [x + w, y + h]]); // paper drone
  }
  if (def.slashable) {
    ctx.fillStyle = INK;
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✂ CUT", x + w / 2, y - 8);
  }
}

function drawCoins(ctx, { x, y }) {
  ctx.fillStyle = "#ffd500";
  ctx.strokeStyle = INK;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x + 8 + i * 24, y - 55 - (i === 1 ? 14 : 0), 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
