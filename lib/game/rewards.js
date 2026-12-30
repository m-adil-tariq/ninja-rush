// The "well done" moments: combo words and the new-record confetti.
import { playSound } from "./sound";

// "NICE!" every 5 obstacles, "WOW!" every 10.
export function comboPopup(engine) {
  if (engine.obstaclesCleared % 10 === 0) engine.effects.popup("WOW!", "#ff2e93");
  else if (engine.obstaclesCleared % 5 === 0) engine.effects.popup("NICE!", "#00e5ff");
  else return;
  playSound("combo");
}

// Confetti the moment the score passes the personal best (not on the very first run, when everything is a record).
export function celebrateRecord(engine) {
  if (engine.recordCelebrated || engine.personalBest <= 0 || engine.score <= engine.personalBest) return;
  engine.recordCelebrated = true;
  engine.effects.confetti();
  engine.effects.popup("NEW BEST!", "#ffd500");
  playSound("record");
}
