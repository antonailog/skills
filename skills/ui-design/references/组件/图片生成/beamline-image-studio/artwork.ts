// 离线 Canvas 场景图生成器：为 Beamline Image Studio 生成高质感离线图片（零外链依赖）

export type BeamlineShape = "Square" | "Landscape" | "Portrait" | "Wide";
export type BeamlineStyle = "Photo" | "Illustration" | "3D render" | "Line art";

export type SceneKey =
  | "cliffs"
  | "terraced"
  | "facade"
  | "harbour"
  | "vase"
  | "lake"
  | "custom";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getDimensions(shape: BeamlineShape): [number, number] {
  switch (shape) {
    case "Square":
      return [480, 480];
    case "Landscape":
      return [560, 400];
    case "Portrait":
      return [400, 520];
    case "Wide":
      return [640, 360];
  }
}

function addFilmGrain(ctx: CanvasRenderingContext2D, w: number, h: number, rand: () => number, amount = 0.04) {
  ctx.save();
  ctx.globalAlpha = amount;
  for (let i = 0; i < 900; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const s = 1 + rand() * 1.5;
    ctx.fillStyle = rand() > 0.5 ? "#ffffff" : "#000000";
    ctx.fillRect(x, y, s, s);
  }
  ctx.restore();
}

function drawCliffs(ctx: CanvasRenderingContext2D, w: number, h: number, variant: number, rand: () => number) {
  // Overcast pale sky
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
  const skyTones = [
    ["#d5dce0", "#e6eaec", "#cfd7db"],
    ["#c6ced4", "#dce2e6", "#b8c3ca"],
    ["#cad3d8", "#dde4e8", "#c2ccd2"],
    ["#bfc8cf", "#d6dde2", "#aeb8c0"],
  ][variant % 4];
  sky.addColorStop(0, skyTones[0]);
  sky.addColorStop(0.55, skyTones[1]);
  sky.addColorStop(1, skyTones[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft overcast cloud bands
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const cx = rand() * w;
    const cy = rand() * h * 0.42;
    const rx = 50 + rand() * 130;
    const ry = 10 + rand() * 24;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    g.addColorStop(0, i % 2 === 0 ? "rgba(255,255,255,0.45)" : "rgba(130,145,155,0.22)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const horizon = h * (0.36 + (variant % 3) * 0.03);

  // Ocean water
  const sea = ctx.createLinearGradient(0, horizon, w, h);
  sea.addColorStop(0, variant === 2 ? "#7a9ba4" : "#8da0a8");
  sea.addColorStop(0.5, variant === 2 ? "#5e8590" : "#6c828c");
  sea.addColorStop(1, "#4a616b");
  ctx.fillStyle = sea;
  ctx.fillRect(0, horizon, w, h - horizon);

  // Curving sandy beach
  const curveShift = (variant - 1.5) * w * 0.06;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, horizon + 12);
  ctx.bezierCurveTo(
    w * 0.32 + curveShift,
    horizon + h * 0.08,
    w * 0.28 + curveShift,
    h * 0.68,
    w * 0.56 + curveShift,
    h,
  );
  ctx.closePath();
  const sand = ctx.createLinearGradient(0, horizon, w * 0.6, h);
  sand.addColorStop(0, "#b8aa93");
  sand.addColorStop(0.6, "#9e8e76");
  sand.addColorStop(1, "#7c6f5c");
  ctx.fillStyle = sand;
  ctx.fill();

  // White surf foam lines along the curve
  for (let s = 0; s < 3; s++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.05 + s * 14, horizon + 18 + s * 6);
    ctx.bezierCurveTo(
      w * 0.36 + curveShift + s * 16,
      horizon + h * 0.09 + s * 8,
      w * 0.34 + curveShift + s * 18,
      h * 0.68 + s * 6,
      w * 0.62 + curveShift + s * 22,
      h,
    );
    ctx.strokeStyle = `rgba(236, 242, 245, ${0.7 - s * 0.2})`;
    ctx.lineWidth = 3.2 - s * 0.8;
    ctx.stroke();
  }

  // Pale chalk cliffs on the left/back
  ctx.beginPath();
  ctx.moveTo(0, horizon - h * 0.14);
  ctx.lineTo(w * 0.12, horizon - h * 0.11);
  ctx.lineTo(w * 0.28, horizon - h * 0.04);
  ctx.lineTo(w * 0.48, horizon + 2);
  ctx.lineTo(w * 0.58, horizon + 8);
  ctx.lineTo(0, horizon + h * 0.38);
  ctx.closePath();
  const chalk = ctx.createLinearGradient(0, horizon - 40, w * 0.4, horizon + 90);
  chalk.addColorStop(0, "#d7d4cc");
  chalk.addColorStop(0.5, "#b7b4aa");
  chalk.addColorStop(1, "#79776d");
  ctx.fillStyle = chalk;
  ctx.fill();

  // Cliff vertical striations
  ctx.save();
  ctx.strokeStyle = "rgba(65, 68, 60, 0.28)";
  for (let i = 0; i < 38; i++) {
    const x = rand() * w * 0.48;
    const topY = horizon - h * 0.1 + (x / (w * 0.5)) * h * 0.12;
    const len = 18 + rand() * 48;
    ctx.lineWidth = 1 + rand() * 2;
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x + (rand() - 0.5) * 6, topY + len);
    ctx.stroke();
  }
  ctx.restore();

  // Grassy cliff headland foreground
  const fgSide = variant % 2 === 0 ? 1 : 0;
  ctx.beginPath();
  if (fgSide === 1) {
    ctx.moveTo(0, h * 0.42);
    ctx.quadraticCurveTo(w * 0.18, h * 0.48, w * 0.3, h * 0.65);
    ctx.quadraticCurveTo(w * 0.42, h * 0.78, w * 0.34, h);
    ctx.lineTo(0, h);
  } else {
    ctx.moveTo(0, h * 0.36);
    ctx.quadraticCurveTo(w * 0.22, h * 0.4, w * 0.18, h * 0.68);
    ctx.lineTo(w * 0.06, h);
    ctx.lineTo(0, h);
  }
  ctx.closePath();
  const grass = ctx.createLinearGradient(0, h * 0.4, w * 0.35, h);
  grass.addColorStop(0, "#686b42");
  grass.addColorStop(0.55, "#4d5230");
  grass.addColorStop(1, "#2f341f");
  ctx.fillStyle = grass;
  ctx.fill();

  // Right headland if variant 0 or 3
  if (variant === 0 || variant === 3) {
    ctx.beginPath();
    ctx.moveTo(w, h * 0.58);
    ctx.quadraticCurveTo(w * 0.82, h * 0.52, w * 0.66, h * 0.72);
    ctx.lineTo(w * 0.58, h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = "#3f4527";
    ctx.fill();
  }
}

function drawTerracedHouses(ctx: CanvasRenderingContext2D, w: number, h: number, variant: number, rand: () => number) {
  // Golden hour warm sky
  const sky = ctx.createLinearGradient(0, 0, w * 0.6, h * 0.55);
  const palettes = [
    ["#4b6b8a", "#d9935a", "#f4c887"],
    ["#576682", "#e38f54", "#f8d49a"],
    ["#3e5b78", "#cc7d4d", "#f0bb78"],
    ["#61728a", "#e69f64", "#fae0ad"],
  ][variant % 4];
  sky.addColorStop(0, palettes[0]);
  sky.addColorStop(0.55, palettes[1]);
  sky.addColorStop(1, palettes[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Sun glow
  const sunX = w * (0.72 - (variant % 3) * 0.22);
  const sunY = h * 0.26;
  const sun = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, w * 0.38);
  sun.addColorStop(0, "rgba(255, 244, 210, 0.92)");
  sun.addColorStop(0.35, "rgba(255, 198, 122, 0.45)");
  sun.addColorStop(1, "rgba(255, 170, 90, 0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Distant hills
  ctx.beginPath();
  ctx.moveTo(0, h * 0.46);
  ctx.quadraticCurveTo(w * 0.35, h * 0.32, w * 0.7, h * 0.44);
  ctx.quadraticCurveTo(w * 0.88, h * 0.5, w, h * 0.42);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = "#8a6856";
  ctx.fill();

  // Terraced hillside layers with Mediterranean/warm stone houses
  const houseColors = ["#f0dcc2", "#e6c39c", "#d9a47c", "#eccfb0", "#cf8c64", "#f5e6d0"];
  const roofColors = ["#a84b31", "#8f3c26", "#bc5c3d", "#7a3220"];
  const rows = 5;
  for (let row = 0; row < rows; row++) {
    const baseY = h * (0.44 + row * 0.115);
    // Hill slope band
    ctx.beginPath();
    ctx.moveTo(0, baseY + 12);
    ctx.quadraticCurveTo(w * 0.5, baseY - 10 + (variant - 1.5) * 6, w, baseY + 18);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = row % 2 === 0 ? "#4f5436" : "#3b4228";
    ctx.fill();

    // Houses along terrace
    const count = 6 + row * 2;
    for (let i = 0; i < count; i++) {
      const hw = w / count + (rand() - 0.5) * 14;
      const hh = 22 + row * 8 + rand() * 16;
      const hx = (i / count) * w + (rand() - 0.5) * 10;
      const hy = baseY - hh * 0.65 + Math.sin((hx / w) * Math.PI) * -10;

      // Shadow side
      ctx.fillStyle = houseColors[Math.floor(rand() * houseColors.length)];
      ctx.fillRect(hx, hy, hw * 0.88, hh);

      // Warm golden light on sun-facing side
      ctx.fillStyle = "rgba(255, 224, 165, 0.35)";
      ctx.fillRect(hx, hy, hw * 0.32, hh);

      // Sloped terracotta roof
      ctx.fillStyle = roofColors[Math.floor(rand() * roofColors.length)];
      ctx.beginPath();
      ctx.moveTo(hx - 2, hy);
      ctx.lineTo(hx + hw * 0.44, hy - 7 - rand() * 5);
      ctx.lineTo(hx + hw * 0.9, hy);
      ctx.closePath();
      ctx.fill();

      // Glowing tiny windows
      const cols = Math.max(1, Math.floor(hw / 14));
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = rand() > 0.45 ? "#ffd78a" : "#3b2c26";
        ctx.fillRect(hx + 5 + c * 11, hy + 6, 4.5, 6.5);
      }
    }
  }
}

function drawFacade(ctx: CanvasRenderingContext2D, w: number, h: number, variant: number) {
  // Deep noon blue sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#1257a8");
  sky.addColorStop(1, "#2f7ad0");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Curved white modernist balconies looking upward
  const floors = 9;
  const cx = w * 0.5 + (variant - 1.5) * 12;
  for (let i = 0; i < floors; i++) {
    const y = h * 0.08 + i * (h * 0.1);
    const rx = w * (0.28 + i * 0.025);
    const ry = h * 0.048;

    // Hard dark shadow under balcony
    ctx.fillStyle = "#171c24";
    ctx.beginPath();
    ctx.ellipse(cx, y + 12, rx * 0.94, ry * 0.95, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(cx + rx * 0.94, y + 26);
    ctx.ellipse(cx, y + 26, rx * 0.94, ry * 0.95, 0, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();

    // Bright white curved slab
    const slab = ctx.createLinearGradient(cx - rx, y, cx + rx, y);
    slab.addColorStop(0, "#cfd5dc");
    slab.addColorStop(0.35, "#ffffff");
    slab.addColorStop(0.7, "#eef2f6");
    slab.addColorStop(1, "#b8c0ca");
    ctx.fillStyle = slab;
    ctx.beginPath();
    ctx.ellipse(cx, y, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(cx + rx, y + 16);
    ctx.ellipse(cx, y + 16, rx, ry, 0, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHarbour(ctx: CanvasRenderingContext2D, w: number, h: number, variant: number) {
  // Blue hour sky
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55);
  sky.addColorStop(0, "#10213d");
  sky.addColorStop(0.65, "#284c7c");
  sky.addColorStop(1, "#6b88ab");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.55);

  // Silky long-exposure water
  const water = ctx.createLinearGradient(0, h * 0.52, 0, h);
  water.addColorStop(0, "#4c6a8d");
  water.addColorStop(0.45, "#243b57");
  water.addColorStop(1, "#0f1c2e");
  ctx.fillStyle = water;
  ctx.fillRect(0, h * 0.52, w, h * 0.48);

  // Curved stone pier
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h);
  ctx.quadraticCurveTo(w * 0.25, h * 0.62, w * 0.64, h * 0.55);
  ctx.lineTo(w * 0.67, h * 0.59);
  ctx.quadraticCurveTo(w * 0.42, h * 0.7, w * 0.48, h);
  ctx.closePath();
  const stone = ctx.createLinearGradient(0, h * 0.55, w * 0.6, h);
  stone.addColorStop(0, "#484e57");
  stone.addColorStop(1, "#252930");
  ctx.fillStyle = stone;
  ctx.fill();

  // Lighthouse & warm beam reflection
  const lx = w * (0.64 + (variant % 2) * 0.03);
  const ly = h * 0.43;
  ctx.fillStyle = "#e6ebf0";
  ctx.fillRect(lx - 5, ly, 10, h * 0.13);
  const glow = ctx.createRadialGradient(lx, ly + 2, 1, lx, ly + 2, 26);
  glow.addColorStop(0, "rgba(255, 236, 175, 1)");
  glow.addColorStop(0.4, "rgba(255, 200, 110, 0.35)");
  glow.addColorStop(1, "rgba(255, 180, 90, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly + 2, 26, 0, Math.PI * 2);
  ctx.fill();

  // Reflection streak on water
  const ref = ctx.createLinearGradient(lx, h * 0.56, lx, h * 0.85);
  ref.addColorStop(0, "rgba(255, 224, 150, 0.55)");
  ref.addColorStop(1, "rgba(255, 224, 150, 0)");
  ctx.fillStyle = ref;
  ctx.fillRect(lx - 3, h * 0.56, 6, h * 0.28);
}

function drawVase(ctx: CanvasRenderingContext2D, w: number, h: number, variant: number) {
  // Warm plaster wall with diagonal morning window shadows
  const wall = ctx.createLinearGradient(0, 0, w, h);
  wall.addColorStop(0, "#e9dfd1");
  wall.addColorStop(0.55, "#d8cab8");
  wall.addColorStop(1, "#bfa992");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);

  // Sunlit window beam
  ctx.save();
  ctx.fillStyle = "rgba(255, 248, 232, 0.46)";
  ctx.beginPath();
  ctx.moveTo(w * 0.18, 0);
  ctx.lineTo(w * 0.82, 0);
  ctx.lineTo(w * 0.96, h * 0.72);
  ctx.lineTo(w * 0.32, h * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Linen shelf
  ctx.fillStyle = "#cbbba8";
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
  ctx.fillStyle = "#b5a18c";
  ctx.fillRect(0, h * 0.72, w, 6);

  // Dried botanical stems
  const vx = w * (0.52 + (variant - 1.5) * 0.04);
  const vy = h * 0.46;
  ctx.strokeStyle = "#7a6652";
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(vx, vy + 10);
    ctx.quadraticCurveTo(vx + i * 10, vy - 28, vx + i * 18, vy - 55 - Math.abs(i) * 5);
    ctx.stroke();
    ctx.fillStyle = "#b89f82";
    ctx.beginPath();
    ctx.arc(vx + i * 18, vy - 55 - Math.abs(i) * 5, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ceramic vase body
  const vaseGrad = ctx.createRadialGradient(vx - 14, vy + 28, 6, vx, vy + 45, 58);
  vaseGrad.addColorStop(0, "#f2ebe1");
  vaseGrad.addColorStop(0.65, "#cfc2b2");
  vaseGrad.addColorStop(1, "#9a8a78");
  ctx.fillStyle = vaseGrad;
  ctx.beginPath();
  ctx.ellipse(vx, vy + 48, 36, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(vx - 13, vy - 2, 26, 22);
}

function drawLake(ctx: CanvasRenderingContext2D, w: number, h: number, variant: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  sky.addColorStop(0, "#cfd7dd");
  sky.addColorStop(0.6, "#bfc8d0");
  sky.addColorStop(1, "#9caab5");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Layered misty mountain ridges
  const ridgeColors = ["#98a7b2", "#7a8b96", "#586a73", "#38484f", "#243235"];
  for (let r = 0; r < ridgeColors.length; r++) {
    const baseY = h * (0.28 + r * 0.13);
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, baseY);
    for (let x = 0; x <= w; x += 24) {
      const y = baseY + Math.sin(x * 0.012 + r * 1.4 + variant) * (16 - r * 1.5) + Math.cos(x * 0.03 + r) * 5;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = ridgeColors[r];
    ctx.fill();
  }

  // Pine silhouettes foreground
  ctx.fillStyle = "#192324";
  for (let i = 0; i < 28; i++) {
    const px = (i / 28) * w + (i % 3) * 6;
    const py = h * 0.72 + (i % 5) * 9;
    ctx.beginPath();
    ctx.moveTo(px, py - 34);
    ctx.lineTo(px - 12, py + 28);
    ctx.lineTo(px + 12, py + 28);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCustomScene(ctx: CanvasRenderingContext2D, w: number, h: number, prompt: string, variant: number, rand: () => number) {
  const hue = (hashString(prompt) + variant * 28) % 360;
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, `hsl(${hue}, 38%, 22%)`);
  g.addColorStop(0.5, `hsl(${(hue + 28) % 360}, 48%, 42%)`);
  g.addColorStop(1, `hsl(${(hue + 52) % 360}, 55%, 64%)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Atmospheric light orb
  const ox = w * (0.28 + ((variant * 0.21) % 0.55));
  const oy = h * (0.3 + rand() * 0.2);
  const orb = ctx.createRadialGradient(ox, oy, 8, ox, oy, w * 0.42);
  orb.addColorStop(0, `hsla(${(hue + 45) % 360}, 90%, 88%, 0.85)`);
  orb.addColorStop(0.45, `hsla(${(hue + 35) % 360}, 70%, 60%, 0.3)`);
  orb.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, w, h);

  // Layered silhouette landscape/architecture
  for (let layer = 0; layer < 4; layer++) {
    const baseY = h * (0.48 + layer * 0.13);
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, baseY);
    for (let x = 0; x <= w; x += 28) {
      const y = baseY + Math.sin(x * 0.014 + layer * 1.9 + variant * 1.1) * (24 - layer * 3);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = `hsl(${hue}, ${25 + layer * 6}%, ${28 - layer * 5}%)`;
    ctx.fill();
  }
}

function applyStyleTreatment(ctx: CanvasRenderingContext2D, w: number, h: number, style: BeamlineStyle, rand: () => number) {
  if (style === "Line art") {
    ctx.save();
    ctx.globalCompositeOperation = "saturation";
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(248, 245, 238, 0.62)";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(25, 28, 34, 0.35)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 45; i++) {
      const y = (i / 45) * h;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.35, y + (rand() - 0.5) * 16, w * 0.7, y + (rand() - 0.5) * 16, w, y);
      ctx.stroke();
    }
    ctx.restore();
  } else if (style === "Illustration") {
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    const tint = ctx.createLinearGradient(0, 0, w, h);
    tint.addColorStop(0, "rgba(255, 226, 178, 0.35)");
    tint.addColorStop(1, "rgba(120, 160, 220, 0.25)");
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  } else if (style === "3D render") {
    ctx.save();
    const spec = ctx.createRadialGradient(w * 0.3, h * 0.25, 10, w * 0.5, h * 0.5, w * 0.75);
    spec.addColorStop(0, "rgba(255,255,255,0.22)");
    spec.addColorStop(0.5, "rgba(255,255,255,0)");
    spec.addColorStop(1, "rgba(8,10,18,0.34)");
    ctx.fillStyle = spec;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  } else {
    addFilmGrain(ctx, w, h, rand, 0.035);
  }
}

export function detectScene(prompt: string): SceneKey {
  const p = prompt.toLowerCase();
  if (p.includes("cliff") || p.includes("beach")) return "cliffs";
  if (p.includes("terrace") || p.includes("hillside") || p.includes("golden hour")) return "terraced";
  if (p.includes("facade") || p.includes("balcon")) return "facade";
  if (p.includes("harbour") || p.includes("harbor") || p.includes("lighthouse")) return "harbour";
  if (p.includes("vase") || p.includes("ceramic") || p.includes("linen")) return "vase";
  if (p.includes("alpine") || p.includes("lake") || p.includes("ridge")) return "lake";
  return "custom";
}

const imageCache = new Map<string, string>();

export function renderBeamlineArtwork(
  prompt: string,
  shape: BeamlineShape,
  style: BeamlineStyle,
  variant: number,
  seedOffset = 0,
): string {
  const key = `${prompt}|${shape}|${style}|${variant}|${seedOffset}`;
  const hit = imageCache.get(key);
  if (hit) return hit;

  if (typeof document === "undefined") return "";
  const [w, h] = getDimensions(shape);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const seed = hashString(`${prompt}-${variant}-${seedOffset}`);
  const rand = mulberry32(seed);
  const scene = detectScene(prompt);

  switch (scene) {
    case "cliffs":
      drawCliffs(ctx, w, h, variant + seedOffset, rand);
      break;
    case "terraced":
      drawTerracedHouses(ctx, w, h, variant + seedOffset, rand);
      break;
    case "facade":
      drawFacade(ctx, w, h, variant + seedOffset);
      break;
    case "harbour":
      drawHarbour(ctx, w, h, variant + seedOffset);
      break;
    case "vase":
      drawVase(ctx, w, h, variant + seedOffset);
      break;
    case "lake":
      drawLake(ctx, w, h, variant + seedOffset);
      break;
    default:
      drawCustomScene(ctx, w, h, prompt, variant + seedOffset, rand);
      break;
  }

  applyStyleTreatment(ctx, w, h, style, rand);

  // Subtle natural vignette
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.35, w / 2, h / 2, w * 0.78);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.22)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  const url = canvas.toDataURL("image/jpeg", 0.88);
  imageCache.set(key, url);
  return url;
}
