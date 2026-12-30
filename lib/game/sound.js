// Tiny sound effects made with the WebAudio API, so no audio files are needed.
// Browsers only allow sound after the player does something (key, click, tap),
// so GameCanvas calls unlockAudio() from the first input.

const STORAGE_KEY = "ninja-rush-muted";

let audioContext = null;
let muted = null; // null means "not read from localStorage yet"
const listeners = new Set(); // React components that want to know when the mute switch changes

// Each sound is a list of beeps. "from" and "to" are the start and end pitch in Hz,
// and "delay" (seconds) lets beeps play one after another.
const SOUNDS = {
  slash: [{ from: 1200, to: 200, duration: 0.12, type: "sawtooth", volume: 0.1 }],
  jump: [{ from: 320, to: 680, duration: 0.14, type: "sine", volume: 0.18 }],
  land: [{ from: 170, to: 80, duration: 0.09, type: "triangle", volume: 0.16 }],
  hit: [{ from: 320, to: 50, duration: 0.45, type: "sawtooth", volume: 0.2 }],
  combo: [
    { from: 660, to: 660, duration: 0.07, type: "square", volume: 0.07 },
    { from: 880, to: 880, duration: 0.1, type: "square", volume: 0.07, delay: 0.07 },
  ],
  record: [
    { from: 523, to: 523, duration: 0.1, type: "triangle", volume: 0.18 },
    { from: 659, to: 659, duration: 0.1, type: "triangle", volume: 0.18, delay: 0.1 },
    { from: 784, to: 784, duration: 0.1, type: "triangle", volume: 0.18, delay: 0.2 },
    { from: 1047, to: 1047, duration: 0.25, type: "triangle", volume: 0.18, delay: 0.3 },
  ],
};

// Mute choice is remembered in localStorage (read lazily so nothing runs on the server).
export function isMuted() {
  if (muted === null) {
    try {
      muted = localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      muted = false; // storage blocked: just start unmuted
    }
  }
  return muted;
}

export function setMuted(value) {
  muted = value;
  try {
    localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    // storage blocked: the choice simply lasts until the page is closed
  }
  listeners.forEach((callback) => callback());
}

// Lets a React component re-render when the mute switch changes (used with useSyncExternalStore).
export function subscribeMuted(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

// Call this from a real player input. It creates (or wakes up) the audio engine.
export function unlockAudio() {
  if (typeof window === "undefined") return;
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return; // very old browser: the game just stays silent
    audioContext = new AudioContextClass();
  }
  if (audioContext.state === "suspended") audioContext.resume();
}

// One beep: an oscillator whose pitch slides from "from" to "to" while it fades out.
function playBeep({ from, to, duration, type, volume, delay = 0 }) {
  const start = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration); // fade out so it doesn't click

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

// name is one of: jump, land, hit, combo, record
export function playSound(name) {
  if (!audioContext || isMuted()) return;
  const beeps = SOUNDS[name];
  if (beeps) beeps.forEach(playBeep);
}
