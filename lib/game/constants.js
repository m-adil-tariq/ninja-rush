// Every number that controls how the game FEELS, in one place.
// Easy live change for the viva: raise JUMP_VELOCITY and the ninja jumps higher.

// ---------- World ----------
// Sizes are in "game pixels". The canvas is scaled to fit the screen, so these never change.
export const WORLD_WIDTH = 900;
export const WORLD_HEIGHT = 300;
export const GROUND_Y = 240; // top of the ground; the ninja's feet rest here

// ---------- Ninja ----------
export const NINJA_X = 130; // the ninja never moves sideways, the world scrolls past him
export const NINJA_WIDTH = 34;
export const NINJA_HEIGHT = 54;
export const NINJA_DUCK_HEIGHT = 30;
export const HITBOX_SHRINK = 6; // hitboxes are this many px smaller than the drawing on every side (forgiving)

// ---------- Jump physics (pixels and seconds) ----------
export const GRAVITY = 2600;
export const JUMP_VELOCITY = 620; // upward speed at take-off; a quick tap peaks about 74 px high
export const HOLD_GRAVITY_FACTOR = 0.7; // gravity is weaker while jump is held and rising: peak about 105 px
export const FAST_FALL_FACTOR = 2.2; // holding duck in mid-air drops the ninja faster
export const COYOTE_TIME = 0.08; // seconds after leaving the ground in which a jump still works
export const JUMP_BUFFER_TIME = 0.1; // a jump pressed this early before landing still counts

// ---------- Scoring and speed ----------
export const PIXELS_PER_POINT = 25; // 1 point for every 25 px the world scrolls (about 15 points per second at the start)
export const START_SPEED = 380; // world speed in px per second at score 0
export const MAX_SPEED = 760; // speed never goes above this
export const SPEED_RAMP_SCORE = 1200; // bigger = speed rises more slowly (about 63% of the way to MAX_SPEED at this score)

// ---------- Run timing ----------
export const READY_TIME = 0.9; // seconds of "READY... GO!" before obstacles start
export const FIRST_SPAWN_DELAY = 1.0; // seconds after GO before the first obstacle appears
export const IDLE_SPEED = 140; // background scroll speed on the menu and in the ready phase
export const MAX_FRAME_TIME = 0.05; // longest frame we simulate (seconds); stops big jumps after a lag spike
export const RESTART_DELAY = 0.6; // seconds after game over before a key press or tap starts a new run

// ---------- Katana ----------
export const SLASH_TIME = 0.25; // seconds the blade can cut
export const SLASH_COOLDOWN = 0.5; // seconds from one swing to the next, so it can't be mashed
export const SLASH_REACH = 75; // px in front of the ninja

// ---------- Twists ----------
export const MAX_TWIST_SPEED = 1.3; // a speed burst is never faster than this (the anti-cheat relies on it)
