// Draws the scenery: sky, sun or moon, clouds, hills, a city skyline and the scrolling ground.
// Every layer scrolls at a different fraction of the world speed (parallax), which gives the feeling of depth.
import { WORLD_WIDTH, WORLD_HEIGHT, GROUND_Y } from "./constants";

const INK = "#1b1040";

// Two colour sets. The theme ("day" or "night") picks one.
const PALETTES = {
  day: {
    sky: ["#8fe3ff", "#d9c2ff", "#ffd2e8"], cloud: "rgba(255,255,255,0.9)",
    farHills: "#c7a6ff", city: "#a98cff", windows: "#ffffff", nearHills: "#a8f070",
    grass: "#7cff3a", dirt: "#ffb36b", dirtStripe: "#ff8a00",
  },
  night: {
    sky: ["#0e0a2a", "#241268", "#4b1f8f"], cloud: "rgba(150,130,255,0.25)",
    farHills: "#2a1a6e", city: "#1a1250", windows: "#ffd500", nearHills: "#1f8f58",
    grass: "#2fbf6a", dirt: "#3a2379", dirtStripe: "#2a1670",
  },
};

// Skyline: building widths add up to 900 so the pattern repeats without a seam.
const BUILDING_WIDTHS = [70, 50, 90, 60, 80, 55, 75, 65, 85, 60, 70, 80, 60];
const BUILDING_HEIGHTS = [95, 60, 125, 80, 105, 55, 115, 70, 130, 65, 90, 100, 75];
const CLOUDS = [{ x: 60, y: 50, s: 1 }, { x: 330, y: 85, s: 0.7 }, { x: 560, y: 40, s: 1.2 }, { x: 790, y: 90, s: 0.8 }];
const STARS = Array.from({ length: 24 }, (_, i) => ({ x: (i * 197) % WORLD_WIDTH, y: 15 + ((i * 53) % 110) }));

// scroll = how far the world has moved (px). time = seconds, for twinkling stars.
export function drawBackground(ctx, scroll, time, theme) {
  const p = PALETTES[theme] ?? PALETTES.day;

  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  p.sky.forEach((color, i) => sky.addColorStop(i / (p.sky.length - 1), color));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  if (theme === "night") drawMoonAndStars(ctx, time);
  else drawSun(ctx);

  drawClouds(ctx, scroll * 0.08, p.cloud);
  drawHills(ctx, scroll * 0.15, p.farHills, 175, 30, 2, 5);
  drawCity(ctx, scroll * 0.25, p);
  drawHills(ctx, scroll * 0.45, p.nearHills, 215, 16, 3, 7);
  drawGround(ctx, scroll, p);
}

function drawSun(ctx) {
  const glow = ctx.createRadialGradient(780, 60, 10, 780, 60, 70);
  glow.addColorStop(0, "rgba(255,213,0,0.55)");
  glow.addColorStop(1, "rgba(255,213,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(700, 0, 200, 140);
  ctx.fillStyle = "#ffd500";
  ctx.beginPath();
  ctx.arc(780, 60, 26, 0, Math.PI * 2);
  ctx.fill();
}

function drawMoonAndStars(ctx, time) {
  STARS.forEach((star, i) => {
    ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(time * 2 + i)})`; // twinkle
    ctx.fillRect(star.x, star.y, 2, 2);
  });
  ctx.fillStyle = "#fff6c9"; // full moon with two craters
  ctx.beginPath();
  ctx.arc(780, 60, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8dca0";
  for (const [dx, dy, r] of [[-7, -5, 5], [7, 7, 4]]) {
    ctx.beginPath();
    ctx.arc(780 + dx, 60 + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Each cloud is three overlapping circles. They wrap around the 900 px wide world.
function drawClouds(ctx, offset, color) {
  ctx.fillStyle = color;
  for (const c of CLOUDS) {
    const x = (((c.x - offset) % WORLD_WIDTH) + WORLD_WIDTH) % WORLD_WIDTH;
    for (const dx of [0, -WORLD_WIDTH]) { // draw twice so a cloud leaving on the left re-enters on the right
      ctx.beginPath();
      ctx.arc(x + dx, c.y, 16 * c.s, 0, Math.PI * 2);
      ctx.arc(x + dx + 18 * c.s, c.y - 8 * c.s, 20 * c.s, 0, Math.PI * 2);
      ctx.arc(x + dx + 40 * c.s, c.y, 15 * c.s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Rolling hills from two sine waves. a and b are whole numbers of waves across 900 px, so the tile repeats cleanly.
function drawHills(ctx, offset, color, baseY, height, a, b) {
  const unit = (Math.PI * 2) / WORLD_WIDTH;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= WORLD_WIDTH + 10; x += 10) {
    const wx = x + offset;
    ctx.lineTo(x, baseY - height * 0.5 * (Math.sin(wx * unit * a) + 0.6 * Math.sin(wx * unit * b + 1)));
  }
  ctx.lineTo(WORLD_WIDTH + 10, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawCity(ctx, offset, p) {
  const shift = offset % WORLD_WIDTH;
  for (const tile of [0, WORLD_WIDTH]) {
    let x = tile - shift;
    BUILDING_WIDTHS.forEach((w, i) => {
      const h = BUILDING_HEIGHTS[i];
      ctx.fillStyle = p.city;
      ctx.fillRect(x, GROUND_Y - h, w - 4, h);
      ctx.fillStyle = p.windows; // a few small windows
      for (let wy = GROUND_Y - h + 10; wy < GROUND_Y - 20; wy += 18) {
        for (let wx = x + 8; wx < x + w - 16; wx += 16) ctx.fillRect(wx, wy, 5, 7);
      }
      x += w;
    });
  }
}

// Grass strip on top, dirt below with stripes that scroll at full speed (this is what shows the real speed).
function drawGround(ctx, scroll, p) {
  ctx.fillStyle = p.dirt;
  ctx.fillRect(0, GROUND_Y, WORLD_WIDTH, WORLD_HEIGHT - GROUND_Y);
  ctx.fillStyle = p.dirtStripe;
  const shift = scroll % 70;
  for (let x = -shift; x < WORLD_WIDTH; x += 70) {
    ctx.fillRect(x, GROUND_Y + 22, 28, 5);
    ctx.fillRect(x + 35, GROUND_Y + 40, 20, 5);
  }
  ctx.fillStyle = p.grass;
  ctx.fillRect(0, GROUND_Y, WORLD_WIDTH, 10);
  ctx.fillStyle = INK;
  ctx.fillRect(0, GROUND_Y + 10, WORLD_WIDTH, 3);
}
