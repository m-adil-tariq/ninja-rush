// Turns keyboard, mouse and touch input into calls on the GameEngine. No React in here.
// bindInput() returns a cleanup function that removes every listener again.

const JUMP_KEYS = new Set([" ", "ArrowUp", "w", "W"]);
const DUCK_KEYS = new Set(["ArrowDown", "s", "S"]);
const SLASH_KEYS = new Set(["x", "X", "j", "J"]);
const PAUSE_KEYS = new Set(["p", "P", "Escape"]);

const SWIPE_DISTANCE = 28; // a finger must move this many px down to count as a "swipe down"
const TAP_DECISION_MS = 60; // wait this long to see whether a touch is a tap (jump) or the start of a swipe (duck)

// Never steal keys while the person is typing in a form field.
function isTyping(target) {
  return target instanceof Element && target.closest("input, textarea, select, [contenteditable='true']") !== null;
}

export function bindInput(canvas, engine) {
  // We remember which keys are held, so letting go of one jump key does not end a jump the other is still holding.
  const heldJump = new Set();
  const heldDuck = new Set();

  // ---------- Keyboard ----------
  function onKeyDown(event) {
    if (isTyping(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;

    if (JUMP_KEYS.has(event.key)) {
      // Space on a focused button or link should still press that button, not jump.
      if (event.key === " " && event.target instanceof Element && event.target.closest("button, a")) return;
      event.preventDefault(); // stops Space and arrows from scrolling the page
      if (event.repeat) return; // holding a key sends repeats; we only want the first press
      heldJump.add(event.key);
      engine.jumpPress();
    } else if (DUCK_KEYS.has(event.key)) {
      event.preventDefault();
      heldDuck.add(event.key);
      engine.duck(true);
    } else if (SLASH_KEYS.has(event.key) && !event.repeat) {
      engine.slash();
    } else if (PAUSE_KEYS.has(event.key) && !event.repeat) {
      if (engine.state === "paused") engine.resume();
      else engine.pause();
    }
  }

  function onKeyUp(event) {
    if (JUMP_KEYS.has(event.key)) {
      heldJump.delete(event.key);
      if (heldJump.size === 0) engine.jumpRelease();
    } else if (DUCK_KEYS.has(event.key)) {
      heldDuck.delete(event.key);
      if (heldDuck.size === 0) engine.duck(false);
    }
  }

  // ---------- Mouse and touch (pointer events cover both) ----------
  // Tap = jump (keep holding for a higher jump). Swipe down = duck.
  // A jump from a swipe would hop INTO a low obstacle, so a touch first waits TAP_DECISION_MS
  // to see if the finger moves down; only then do we know whether to jump or duck.
  let pointer = null;

  function startJump() {
    if (!pointer || pointer.jumped || pointer.ducking) return;
    pointer.jumped = true;
    engine.jumpPress();
  }

  function onPointerDown(event) {
    if (pointer) return; // ignore a second finger
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const scale = 900 / rect.width; // screen px to game px
    if (engine.closePopup((event.clientX - rect.left) * scale, (event.clientY - rect.top) * scale)) return;
    canvas.setPointerCapture?.(event.pointerId); // keep getting events even if the finger leaves the canvas
    pointer = { id: event.pointerId, startY: event.clientY, jumped: false, ducking: false, timer: null };
    pointer.timer = setTimeout(startJump, TAP_DECISION_MS);
  }

  function onPointerMove(event) {
    if (!pointer || event.pointerId !== pointer.id || pointer.ducking) return;
    if (event.clientY - pointer.startY > SWIPE_DISTANCE) {
      clearTimeout(pointer.timer);
      pointer.ducking = true;
      if (pointer.jumped) engine.jumpRelease(); // stop holding the jump we already started
      engine.duck(true);
    }
  }

  function onPointerEnd(event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    clearTimeout(pointer.timer);
    if (!pointer.jumped && !pointer.ducking) engine.jumpPress(); // a quick tap, released before the timer fired
    engine.jumpRelease();
    if (pointer.ducking) engine.duck(false);
    pointer = null;
  }

  // ---------- Buttons clicked with a mouse or finger ----------
  // A clicked button keeps the focus, so the next Space would press it again (mute, pause, theme)
  // instead of jumping. We drop the focus after a click. Keyboard "clicks" have detail 0 and keep it.
  function onClick(event) {
    if (event.detail > 0 && event.target instanceof Element) event.target.closest("button")?.blur();
  }

  // ---------- Pause when the player looks away ----------
  const pauseIfHidden = () => {
    if (document.hidden) engine.pause();
  };
  const pauseNow = () => engine.pause();

  document.addEventListener("click", onClick, true); // true = before React redraws the clicked icon
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", pauseNow);
  document.addEventListener("visibilitychange", pauseIfHidden);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerEnd);
  canvas.addEventListener("pointercancel", onPointerEnd);

  return function unbind() {
    clearTimeout(pointer?.timer);
    document.removeEventListener("click", onClick, true);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", pauseNow);
    document.removeEventListener("visibilitychange", pauseIfHidden);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerEnd);
    canvas.removeEventListener("pointercancel", onPointerEnd);
  };
}
