// On-canvas text: sticker-style lettering, the score display, READY/GO and the pause screen.
import { WORLD_WIDTH, WORLD_HEIGHT } from "./constants";

const INK = "#1b1040";

// Chunky text with a dark outline, like the sticker headings on the website.
export function drawStickerText(ctx, text, x, y, size, fill, fontFamily, align = "center") {
  ctx.font = `${size}px ${fontFamily}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = size * 0.22;
  ctx.strokeStyle = INK;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

const pad = (n) => String(n).padStart(5, "0");

// state: menu | ready | running | paused | gameover.  readyProgress runs from 0 to 1 during "ready".
export function drawHud(ctx, { state, score, best, readyProgress, font }) {
  if (state === "menu") return; // the React overlay shows the title and Play button
  drawStickerText(ctx, pad(score), WORLD_WIDTH - 20, 28, 30, "#ffd500", font, "right");
  drawStickerText(ctx, `BEST ${pad(best)}`, 20, 28, 20, "#ffffff", font, "left");

  if (state === "ready") {
    const text = readyProgress < 0.6 ? "READY..." : "GO!";
    drawStickerText(ctx, text, WORLD_WIDTH / 2, 110, 56, readyProgress < 0.6 ? "#00e5ff" : "#7cff3a", font);
  }
  if (state === "paused") {
    ctx.fillStyle = "rgba(14,10,42,0.55)";
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    drawStickerText(ctx, "PAUSED", WORLD_WIDTH / 2, 120, 56, "#ff2e93", font);
    drawStickerText(ctx, "Press P or Esc to resume", WORLD_WIDTH / 2, 175, 20, "#ffffff", font);
  }
}
