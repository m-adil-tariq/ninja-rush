// The game engine: the loop, the game states and the rules. NO React in here.
// GameCanvas.jsx creates one GameEngine, forwards the player's input to it and listens to its callbacks.
//
// States:  menu -> ready ("READY... GO!") -> running -> gameover   (running <-> paused)
import {
  WORLD_WIDTH, WORLD_HEIGHT, NINJA_X, NINJA_WIDTH, GROUND_Y, PIXELS_PER_POINT, START_SPEED,
  READY_TIME, FIRST_SPAWN_DELAY, IDLE_SPEED, MAX_FRAME_TIME, RESTART_DELAY,
} from "./constants";
import { Ninja, rectsOverlap } from "./entities";
import { updateSpawner } from "./spawner";
import { comboPopup, celebrateRecord } from "./rewards";
import { DEFAULT_CONFIG, speedForScore } from "./difficulty";
import { renderFrame } from "./render";
import { Effects } from "./effects";
import { playSound, unlockAudio } from "./sound";
import { Twists } from "./twists";

export class GameEngine {
  // options: theme ("day" | "night"), config (gameConfig rows), personalBest, fontFamily,
  //          onStateChange(state), onGameOver({ score, distance, durationMs, obstaclesCleared, isNewBest })
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.theme = options.theme ?? "day";
    this.config = options.config ?? DEFAULT_CONFIG;
    this.personalBest = options.personalBest ?? 0;
    this.onStateChange = options.onStateChange ?? (() => {});
    this.onGameOver = options.onGameOver ?? (() => {});
    this.font = options.fontFamily ?? "system-ui, sans-serif";

    this.ninja = new Ninja();
    this.effects = new Effects(this.font);
    this.twists = new Twists();
    this.state = "menu";
    this.scale = 1; // canvas pixels per game pixel
    this.clock = 0; // seconds, stops while paused (drives star twinkle)
    this.scroll = 0; // how far the scenery has moved, in px
    this.rafId = null;
    this.lastTime = 0;
    this.resetRun();
  }

  // ---------- Setup and loop ----------
  // Call when the canvas is shown or its CSS width changes. dpr = window.devicePixelRatio (keeps it sharp on retina screens).
  resize(cssWidth, dpr = 1) {
    this.canvas.width = Math.round(cssWidth * dpr);
    this.canvas.height = Math.round((cssWidth * dpr * WORLD_HEIGHT) / WORLD_WIDTH);
    this.scale = this.canvas.width / WORLD_WIDTH;
  }

  run() {
    this.lastTime = performance.now();
    const loop = (now) => {
      // dt = seconds since the last frame. Using it makes the speed the same on 60 Hz and 144 Hz screens.
      const dt = Math.min((now - this.lastTime) / 1000, MAX_FRAME_TIME);
      this.lastTime = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  destroy() {
    cancelAnimationFrame(this.rafId);
  }

  setTheme(theme) {
    this.theme = theme;
  }

  setConfig(config) {
    this.config = config;
  }

  setPersonalBest(value) {
    this.personalBest = value;
  }

  // ---------- State changes ----------
  setState(state) {
    this.state = state;
    this.onStateChange(state);
  }

  // Resets everything that belongs to one run.
  resetRun() {
    this.ninja.reset();
    this.obstacles = [];
    this.effects.clear();
    this.twists.reset();
    this.mirrored = false;
    this.coinsPending = false;
    this.distance = 0; // px travelled
    this.score = 0;
    this.speed = START_SPEED;
    this.runTime = 0; // seconds of actual running
    this.readyTimer = 0;
    this.obstaclesCleared = 0;
    this.spawnTimer = FIRST_SPAWN_DELAY;
    this.nextType = "shuriken_stack";
    this.recordCelebrated = false;
    this.hitObstacle = null;
    this.overAt = 0; // clock time when the run ended
  }

  // Starts (or restarts) a run: goes to "ready", then automatically to "running".
  start() {
    unlockAudio();
    this.resetRun();
    this.readyTimer = READY_TIME;
    this.setState("ready");
  }

  pause() {
    if (this.state === "running") this.setState("paused");
  }

  resume() {
    if (this.state === "paused") this.setState("running");
  }

  // ---------- Input (called by GameCanvas) ----------
  // In "gameover", a press starts a new run, but only after RESTART_DELAY so a player who is
  // still mashing jump when they die does not skip the game-over screen by accident.
  jumpPress() {
    if (this.state === "menu") this.start();
    else if (this.state === "gameover") {
      if (this.clock - this.overAt > RESTART_DELAY) this.start();
    } else if (this.state === "ready" || this.state === "running") {
      if (this.mirrored) this.ninja.setDuck(true);
      else this.ninja.pressJump();
    }
  }

  jumpRelease() {
    if (this.mirrored) this.ninja.setDuck(false);
    else this.ninja.releaseJump();
  }

  duck(held) {
    const down = held && (this.state === "ready" || this.state === "running");
    if (!this.mirrored) this.ninja.setDuck(down);
    else if (down) this.ninja.pressJump();
    else this.ninja.releaseJump();
  }

  slash() {
    if (this.state === "running" && this.ninja.slash()) playSound("slash");
  }

  closePopup(x, y) {
    return this.twists.closePopup(x, y);
  }

  // ---------- Update ----------
  update(dt) {
    if (this.state === "paused") return;
    this.clock += dt;
    this.effects.update(dt);

    if (this.state === "menu") {
      this.scroll += IDLE_SPEED * dt; // idle scenery and a ninja running on the spot
      this.ninja.update(dt);
    } else if (this.state === "ready") {
      this.scroll += START_SPEED * dt;
      this.ninja.update(dt);
      this.readyTimer -= dt;
      if (this.readyTimer <= 0) this.setState("running");
    } else if (this.state === "running") {
      this.updateRunning(dt);
    }
    // gameover: only the effects (above) keep moving
  }

  updateRunning(dt) {
    this.runTime += dt;
    this.twists.update(dt, this.config, this.score);
    if (this.mirrored !== this.twists.isActive("mirror_mode")) {
      this.mirrored = !this.mirrored;
      this.ninja.releaseJump(); // let go of everything when the controls swap
      this.ninja.setDuck(false);
    }
    if (this.twists.isActive("decoy_coins") && !this.coinsUsed) this.coinsPending = true;
    this.coinsUsed = this.twists.isActive("decoy_coins");
    this.speed = speedForScore(this.score) * (this.twists.isActive("speed_burst") ? this.twists.speedFactor : 1);
    this.distance += this.speed * dt;
    this.scroll += this.speed * dt;
    this.score = Math.floor(this.distance / PIXELS_PER_POINT);
    celebrateRecord(this);

    const events = this.ninja.update(dt);
    if (events.jumped) playSound("jump");
    if (events.landed) {
      playSound("land");
      this.effects.landing(events.impact);
    }

    updateSpawner(this, dt);
    for (const obstacle of this.obstacles) obstacle.update(dt, this.speed);
    this.obstacles = this.obstacles.filter((o) => !o.isOffscreen());

    const blade = this.ninja.getSlashBox();
    if (blade) this.cut(blade);

    for (const obstacle of this.obstacles) {
      if (rectsOverlap(this.ninja.getHitbox(), obstacle.getHitbox())) {
        this.die(obstacle);
        return;
      }
      if (!obstacle.cleared && obstacle.x + obstacle.w < NINJA_X - NINJA_WIDTH / 2) {
        obstacle.cleared = true;
        this.obstaclesCleared++;
        comboPopup(this);
      }
    }
  }

  // Removes every cuttable obstacle the blade touches. It counts as cleared; there are no bonus points.
  cut(blade) {
    this.obstacles = this.obstacles.filter((o) => {
      if (!o.def.slashable || !rectsOverlap(blade, o.getHitbox())) return true;
      this.effects.burst(o.x + o.w / 2, GROUND_Y - 40, 14, ["#e8b84a", "#ffffff"], 220, 100);
      if (!o.cleared) {
        this.obstaclesCleared++;
        comboPopup(this);
      }
      return false;
    });
  }

  die(obstacle) {
    this.overAt = this.clock;
    this.hitObstacle = obstacle; // remembered so we can circle it: the player should see why they died
    playSound("hit");
    this.effects.flash("#ffffff", 0.8);
    this.effects.burst(NINJA_X, GROUND_Y - 30, 18, ["#ff2e93", "#ffd500", "#ffffff"], 260, 120);
    this.setState("gameover");
    this.onGameOver({
      score: this.score,
      distance: Math.round(this.distance),
      durationMs: Math.round(this.runTime * 1000),
      obstaclesCleared: this.obstaclesCleared,
      isNewBest: this.score > this.personalBest,
      cause: obstacle.typeKey.replaceAll("_", " "),
    });
  }

  render() {
    renderFrame(this);
  }
}
