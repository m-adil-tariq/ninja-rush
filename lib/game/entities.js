// The player character. A plain JavaScript class, no React: the engine creates, updates and draws it.
// (Obstacles live in obstacles.js.)
import {
  GROUND_Y, NINJA_X, NINJA_WIDTH, NINJA_HEIGHT, NINJA_DUCK_HEIGHT, HITBOX_SHRINK,
  GRAVITY, JUMP_VELOCITY, HOLD_GRAVITY_FACTOR, FAST_FALL_FACTOR, COYOTE_TIME, JUMP_BUFFER_TIME,
  SLASH_TIME, SLASH_COOLDOWN, SLASH_REACH,
} from "./constants";

const INK = "#1b1040";

// True if two rectangles { x, y, w, h } overlap. Used for collisions.
export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// ======================= NINJA =======================
// y is the position of the ninja's FEET, so y = GROUND_Y means "standing on the ground".
export class Ninja {
  constructor() {
    this.reset();
  }

  reset() {
    this.y = GROUND_Y;
    this.vy = 0; // vertical speed, negative = going up
    this.onGround = true;
    this.isDucking = false;
    this.jumpHeld = false;
    this.duckHeld = false;
    this.coyote = 0; // time left in which a jump still works after leaving the ground
    this.buffer = 0; // time left on a jump pressed slightly too early
    this.scaleX = 1; // squash and stretch
    this.scaleY = 1;
    this.runTime = 0; // drives the leg and scarf animation
    this.slashTime = 0; // time left in the current swing
    this.cooldown = 0;
  }

  // --- Input (called by GameCanvas) ---
  pressJump() {
    this.jumpHeld = true;
    this.buffer = JUMP_BUFFER_TIME; // remembered for a moment, so an early press still jumps on landing
  }
  releaseJump() {
    this.jumpHeld = false;
  }
  setDuck(held) {
    this.duckHeld = held;
  }

  // Swings the katana. Returns false while it is still cooling down.
  slash() {
    if (this.cooldown > 0) return false;
    this.slashTime = SLASH_TIME;
    this.cooldown = SLASH_COOLDOWN;
    return true;
  }

  // The area the blade cuts, or null when not swinging.
  getSlashBox() {
    if (this.slashTime <= 0) return null;
    return { x: NINJA_X, y: this.y - 90, w: SLASH_REACH, h: 90 };
  }

  startJump() {
    this.vy = -JUMP_VELOCITY;
    this.onGround = false;
    this.coyote = 0; // no second jump from the same take-off
    this.buffer = 0;
    this.scaleX = 0.75; // stretch tall at take-off
    this.scaleY = 1.3;
  }

  // Moves the ninja forward in time by dt seconds.
  // Returns what happened this frame so the engine can add sounds and particles.
  update(dt) {
    const events = { jumped: false, landed: false, impact: 0 };
    this.runTime += dt;
    this.slashTime = Math.max(0, this.slashTime - dt);
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.buffer = Math.max(0, this.buffer - dt);

    // Jump if the player asked (recently) and the ninja is on the ground or only just left it.
    // Note: coyote time only matters if the ninja can walk off an edge, which flat ground never does.
    if (this.buffer > 0 && (this.onGround || this.coyote > 0)) {
      this.startJump();
      events.jumped = true;
    }

    if (this.onGround) {
      this.coyote = COYOTE_TIME;
    } else {
      this.coyote = Math.max(0, this.coyote - dt);

      // Holding jump while rising = lighter gravity = a higher jump.
      // Holding duck in mid-air = heavier gravity = a fast fall.
      let gravity = GRAVITY;
      if (this.vy < 0 && this.jumpHeld) gravity *= HOLD_GRAVITY_FACTOR;
      if (this.duckHeld) gravity *= FAST_FALL_FACTOR;
      const oldVy = this.vy;
      this.vy += gravity * dt;
      this.y += ((oldVy + this.vy) / 2) * dt; // average speed over the frame: same jump on 60 Hz and 144 Hz

      if (this.y >= GROUND_Y) {
        events.landed = true;
        events.impact = Math.min(1, this.vy / 900); // 0 to 1, how hard we landed
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        this.scaleX = 1 + 0.3 * events.impact; // squash flat on landing
        this.scaleY = 1 - 0.3 * events.impact;
      }
    }

    this.isDucking = this.duckHeld && this.onGround;

    // Ease the squash and stretch back to normal. The exp() keeps it the same on any frame rate.
    const ease = 1 - Math.exp(-dt * 14);
    this.scaleX += (1 - this.scaleX) * ease;
    this.scaleY += (1 - this.scaleY) * ease;
    return events;
  }

  // The box used for collisions. Smaller than the drawing so near-misses feel fair.
  getHitbox() {
    const height = this.isDucking ? NINJA_DUCK_HEIGHT : NINJA_HEIGHT;
    return {
      x: NINJA_X - NINJA_WIDTH / 2 + HITBOX_SHRINK,
      y: this.y - height + HITBOX_SHRINK,
      w: NINJA_WIDTH - HITBOX_SHRINK * 2,
      h: height - HITBOX_SHRINK * 2,
    };
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(NINJA_X, this.y); // from here on, (0, 0) is the ninja's feet
    ctx.scale(this.scaleX, this.scaleY);
    // Ducking squashes the whole figure down to the duck height (simple and easy to read).
    if (this.isDucking) ctx.scale(1.1, NINJA_DUCK_HEIGHT / NINJA_HEIGHT);

    const headY = -NINJA_HEIGHT + 13; // centre of the head
    this.drawScarf(ctx, headY);
    this.drawLegs(ctx);

    // Body
    ctx.fillStyle = "#6a35ff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-15, -32, 30, 18, 6);
    ctx.fill();
    ctx.stroke();

    // Head, headband and a blank face strip (no eyes)
    ctx.fillStyle = "#3a1d99";
    ctx.beginPath();
    ctx.arc(0, headY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ff2e93";
    ctx.fillRect(-13, headY - 7, 26, 5);
    ctx.fillStyle = "#ffe0c2";
    ctx.beginPath();
    ctx.roundRect(-5, headY - 1, 18, 8, 4);
    ctx.fill();
    this.drawKatana(ctx);
    ctx.restore();
  }

  // Held in front; during a slash it sweeps from top to bottom with a white arc.
  drawKatana(ctx) {
    const swinging = this.slashTime > 0;
    const angle = swinging ? -1.4 + 2 * (1 - this.slashTime / SLASH_TIME) : -0.7;
    ctx.save();
    ctx.translate(10, -24);
    if (swinging) {
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 36, -1.4, angle);
      ctx.stroke();
    }
    ctx.rotate(angle);
    for (const [from, to, width, color] of [[0, 42, 7, INK], [2, 40, 3, "#e8efff"], [-9, 3, 6, "#ffd500"]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(from, 0);
      ctx.lineTo(to, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Two legs that swing while running and tuck up in the air.
  drawLegs(ctx) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    const swing = this.onGround ? Math.sin(this.runTime * 16) * 7 : 8;
    const lift = this.onGround ? 0 : 6;
    ctx.beginPath();
    ctx.moveTo(-6, -14);
    ctx.lineTo(-6 + swing, -3 - lift);
    ctx.moveTo(6, -14);
    ctx.lineTo(6 - swing, -3 - lift);
    ctx.stroke();
  }

  // A pink scarf streaming behind the head. Built from a few wavy line segments:
  // each segment turns a little more than the last, and the whole thing lifts when falling.
  drawScarf(ctx, headY) {
    const segments = 7;
    const lengthPerSegment = 6;
    const lift = Math.max(-0.4, Math.min(0.4, this.vy / 1800)); // falling = scarf flies up
    const points = [];
    let x = -11;
    let y = headY - 1;
    points.push({ x, y });
    for (let i = 0; i < segments; i++) {
      const wave = Math.sin(this.runTime * 12 - i * 0.7) * 0.28 * ((i + 1) / segments);
      const angle = Math.PI + lift + wave; // Math.PI = pointing left
      x += Math.cos(angle) * lengthPerSegment;
      y += Math.sin(angle) * lengthPerSegment;
      points.push({ x, y });
    }
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const [width, color] of [[8, INK], [5, "#ff2e93"]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
    }
  }
}
