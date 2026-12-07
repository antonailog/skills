// 离线 Canvas 场景图与主色调生成器：为 HextaUI Image Studio 提供高质感离线图

export type HextaAspect = "1:1" | "4:5" | "3:2" | "16:9" | "9:16";
export type HextaStyle =
  | "No style"
  | "Cinematic"
  | "35mm film"
  | "Soft studio"
  | "Moody editorial"
  | "Minimal";

export interface GeneratedArtResult {
  src: string;
  palette: [string, string, string, string];
  size: string;
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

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

function dimsForAspect(aspect: HextaAspect): { w: number; h: number; label: string } {
  switch (aspect) {
    case "1:1":
      return { w: 420, h: 420, label: "1536×1536" };
    case "4:5":
      return { w: 384, h: 480, label: "1280×1600" };
    case "3:2":
      return { w: 480, h: 320, label: "1800×1200" };
    case "16:9":
      return { w: 512, h: 288, label: "1920×1080" };
    case "9:16":
      return { w: 300, h: 534, label: "1152×2048" };
  }
}

function drawCeramicStillLife(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: number,
): [string, string, string, string] {
  if (variant === 0) {
    // Draped linen & matte white ceramic vase
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#b8afa3");
    bg.addColorStop(0.5, "#8d8276");
    bg.addColorStop(1, "#5c5247");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Soft draped cloth fold
    ctx.fillStyle = "rgba(232, 223, 210, 0.42)";
    ctx.beginPath();
    ctx.moveTo(w * 0.2, 0);
    ctx.quadraticCurveTo(w * 0.55, h * 0.48, w, h * 0.35);
    ctx.lineTo(w, h);
    ctx.lineTo(w * 0.4, h);
    ctx.closePath();
    ctx.fill();

    // White ceramic vessel
    const vg = ctx.createRadialGradient(w * 0.42, h * 0.65, 10, w * 0.5, h * 0.72, w * 0.36);
    vg.addColorStop(0, "#f5f1ea");
    vg.addColorStop(0.6, "#cfc6ba");
    vg.addColorStop(1, "#82786c");
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.82, w * 0.28, h * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(w * 0.44, h * 0.48, w * 0.12, h * 0.12);
    return ["#d9d0c3", "#8d8276", "#5c5247", "#f5f1ea"];
  }

  if (variant === 1) {
    // Terracotta ribbed vessel on cream surface against dark background
    const bg = ctx.createLinearGradient(0, 0, 0, h * 0.55);
    bg.addColorStop(0, "#181412");
    bg.addColorStop(1, "#0b0908");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h * 0.56);

    const table = ctx.createLinearGradient(0, h * 0.55, w, h);
    table.addColorStop(0, "#d7c9b0");
    table.addColorStop(1, "#b4a386");
    ctx.fillStyle = table;
    ctx.fillRect(0, h * 0.55, w, h * 0.45);

    // Shadow
    ctx.fillStyle = "rgba(18, 12, 8, 0.35)";
    ctx.beginPath();
    ctx.ellipse(w * 0.34, h * 0.71, w * 0.28, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    // Terracotta fluted vase
    const cx = w * 0.54;
    const cy = h * 0.48;
    const body = ctx.createLinearGradient(cx - 70, cy, cx + 70, cy);
    body.addColorStop(0, "#752c14");
    body.addColorStop(0.45, "#cc5826");
    body.addColorStop(0.75, "#e07542");
    body.addColorStop(1, "#873215");
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.21, h * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rib lines
    ctx.strokeStyle = "rgba(60, 18, 6, 0.36)";
    ctx.lineWidth = 3;
    for (let r = -3; r <= 3; r++) {
      ctx.beginPath();
      ctx.ellipse(cx + r * 14, cy, 8, h * 0.21, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    return ["#cc5826", "#752c14", "#d7c9b0", "#181412"];
  }

  // Deep cobalt-teal tall ceramic bottle on white gallery plinth
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#f5f6f8");
  bg.addColorStop(0.7, "#e8ebef");
  bg.addColorStop(1, "#d8dde3");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft cast shadow
  ctx.fillStyle = "rgba(30, 42, 54, 0.12)";
  ctx.beginPath();
  ctx.ellipse(w * 0.56, h * 0.72, w * 0.22, h * 0.04, 0, 0, Math.PI * 2);
  ctx.fill();

  const cx = w * 0.48;
  const glaze = ctx.createRadialGradient(cx - 18, h * 0.48, 8, cx, h * 0.54, w * 0.24);
  glaze.addColorStop(0, "#3b7c96");
  glaze.addColorStop(0.45, "#15465d");
  glaze.addColorStop(1, "#091e2b");
  ctx.fillStyle = glaze;
  ctx.beginPath();
  ctx.moveTo(cx - 14, h * 0.14);
  ctx.bezierCurveTo(cx - 14, h * 0.35, cx - 58, h * 0.42, cx - 54, h * 0.62);
  ctx.quadraticCurveTo(cx - 46, h * 0.73, cx, h * 0.73);
  ctx.quadraticCurveTo(cx + 46, h * 0.73, cx + 54, h * 0.62);
  ctx.bezierCurveTo(cx + 58, h * 0.42, cx + 14, h * 0.35, cx + 14, h * 0.14);
  ctx.closePath();
  ctx.fill();

  // Specular highlight
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.beginPath();
  ctx.ellipse(cx - 18, h * 0.52, 8, 28, -0.18, 0, Math.PI * 2);
  ctx.fill();
  return ["#15465d", "#3b7c96", "#e8ebef", "#091e2b"];
}

function drawTokyoNeon(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: number,
  rand: () => number,
): [string, string, string, string] {
  const schemes: [string, string, string, string][] = [
    ["#1f2354", "#e11d64", "#2297d8", "#0a0e1a"],
    ["#141926", "#f97316", "#38bdf8", "#0b0f19"],
    ["#171422", "#fb923c", "#0ea5e9", "#090c14"],
    ["#0e3b38", "#2dd4bf", "#f43f5e", "#0a1314"],
  ];
  const palette = schemes[variant % 4];

  // Night atmospheric sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, palette[3]);
  sky.addColorStop(0.52, palette[0]);
  sky.addColorStop(1, "#070910");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Dark narrow buildings framing the side street
  const alleyLeft = w * (0.24 + (variant % 2) * 0.06);
  const alleyRight = w * (0.76 - ((variant + 1) % 2) * 0.05);
  ctx.fillStyle = "#0b0e17";
  ctx.fillRect(0, 0, alleyLeft, h * 0.72);
  ctx.fillRect(alleyRight, 0, w - alleyRight, h * 0.72);

  // Perspective building facades
  ctx.fillStyle = "#121726";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(alleyLeft + 18, h * 0.14);
  ctx.lineTo(alleyLeft + 18, h * 0.68);
  ctx.lineTo(0, h * 0.76);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w, 0);
  ctx.lineTo(alleyRight - 18, h * 0.12);
  ctx.lineTo(alleyRight - 18, h * 0.68);
  ctx.lineTo(w, h * 0.76);
  ctx.closePath();
  ctx.fill();

  // Glowing vertical Japanese neon signs
  const signColors = [palette[1], palette[2], "#fbbf24", "#ec4899", "#34d399"];
  for (let i = 0; i < 14; i++) {
    const onRight = i % 2 === 0;
    const sw = 14 + rand() * 24;
    const sh = 38 + rand() * 88;
    const sx = onRight ? alleyRight - sw + rand() * 26 : alleyLeft - rand() * 34;
    const sy = h * 0.05 + (i / 14) * h * 0.5;
    const color = signColors[Math.floor(rand() * signColors.length)];

    // Glow halo
    const glow = ctx.createRadialGradient(sx + sw / 2, sy + sh / 2, 4, sx + sw / 2, sy + sh / 2, sh * 0.9);
    glow.addColorStop(0, `${color}66`);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 30, sy - 20, sw + 60, sh + 40);

    // Sign box
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, 3);
    ctx.fill();

    // Inner graphic bars (simulating vertical kanji/katakana)
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    const glyphs = Math.floor(sh / 13);
    for (let g = 0; g < glyphs; g++) {
      ctx.fillRect(sx + 3.5, sy + 5 + g * 12, sw - 7, 5);
    }
  }

  // Wet asphalt street & vertical neon reflections
  const roadTop = h * 0.67;
  const road = ctx.createLinearGradient(0, roadTop, 0, h);
  road.addColorStop(0, "#101320");
  road.addColorStop(1, "#060810");
  ctx.fillStyle = road;
  ctx.fillRect(0, roadTop, w, h - roadTop);

  // Shimmering wet puddles reflecting pink/cyan/amber neon
  for (let i = 0; i < 36; i++) {
    const rx = rand() * w;
    const ry = roadTop + rand() * (h - roadTop);
    const rw = 14 + rand() * 44;
    const rh = 3 + rand() * 8;
    const c = signColors[Math.floor(rand() * signColors.length)];
    ctx.fillStyle = `${c}55`;
    ctx.beginPath();
    ctx.ellipse(rx, ry, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant traffic light & red glow
  const tx = w * 0.56;
  const ty = h * 0.14;
  const redGlow = ctx.createRadialGradient(tx, ty, 2, tx, ty, 36);
  redGlow.addColorStop(0, "rgba(255, 65, 95, 0.95)");
  redGlow.addColorStop(0.4, "rgba(255, 40, 80, 0.35)");
  redGlow.addColorStop(1, "rgba(255, 40, 80, 0)");
  ctx.fillStyle = redGlow;
  ctx.beginPath();
  ctx.arc(tx, ty, 36, 0, Math.PI * 2);
  ctx.fill();

  // Silhouette pedestrian with umbrella
  const px = w * (0.44 + (variant % 3) * 0.08);
  const py = h * 0.69;
  ctx.fillStyle = "#06080f";
  ctx.beginPath();
  ctx.arc(px, py - 12, 18, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(px - 6, py - 8, 12, 30);

  return palette;
}

function drawCustomHextaArt(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  prompt: string,
  style: HextaStyle,
  variant: number,
  rand: () => number,
): [string, string, string, string] {
  const baseHue = (hashStr(prompt) + variant * 34) % 360;
  const sat = style === "Minimal" ? 24 : style === "Moody editorial" ? 42 : 58;
  const l1 = style === "Minimal" ? 88 : 18;
  const l2 = style === "Minimal" ? 72 : 42;
  const l3 = style === "Minimal" ? 56 : 64;

  const c1 = `hsl(${baseHue}, ${sat}%, ${l1}%)`;
  const c2 = `hsl(${(baseHue + 35) % 360}, ${sat + 10}%, ${l2}%)`;
  const c3 = `hsl(${(baseHue + 175) % 360}, ${sat + 12}%, ${l3}%)`;
  const c4 = `hsl(${(baseHue + 20) % 360}, ${Math.max(15, sat - 10)}%, ${style === "Minimal" ? 32 : 11}%)`;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, c1);
  bg.addColorStop(0.55, c2);
  bg.addColorStop(1, c4);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Focal atmospheric light & subject composition
  const fx = w * (0.35 + ((variant * 0.19) % 0.35));
  const fy = h * (0.34 + rand() * 0.18);
  const glow = ctx.createRadialGradient(fx, fy, 8, fx, fy, Math.max(w, h) * 0.45);
  glow.addColorStop(0, c3);
  glow.addColorStop(0.45, `${c2}`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // Architectural / organic foreground silhouette
  ctx.fillStyle = c4;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.62);
  ctx.bezierCurveTo(w * 0.28, h * (0.48 + variant * 0.04), w * 0.65, h * 0.74, w, h * 0.56);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Focal glass/sphere object
  const objGrad = ctx.createRadialGradient(fx - 12, fy + h * 0.15, 4, fx, fy + h * 0.18, Math.min(w, h) * 0.22);
  objGrad.addColorStop(0, "rgba(255,255,255,0.85)");
  objGrad.addColorStop(0.45, c3);
  objGrad.addColorStop(1, c4);
  ctx.fillStyle = objGrad;
  ctx.beginPath();
  ctx.arc(fx, fy + h * 0.18, Math.min(w, h) * 0.17, 0, Math.PI * 2);
  ctx.fill();

  // Convert HSL swatch approximations to clean hex-looking hsl strings for CSS dot rendering
  return [c1, c2, c3, c4];
}

const cache = new Map<string, GeneratedArtResult>();

export function renderHextaArtwork(
  prompt: string,
  aspect: HextaAspect,
  style: HextaStyle,
  variant: number,
  seedOffset = 0,
): GeneratedArtResult {
  const key = `${prompt}|${aspect}|${style}|${variant}|${seedOffset}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const { w, h, label } = dimsForAspect(aspect);
  if (typeof document === "undefined") {
    return { src: "", palette: ["#1f2354", "#e11d64", "#2297d8", "#0a0e1a"], size: label };
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { src: "", palette: ["#1f2354", "#e11d64", "#2297d8", "#0a0e1a"], size: label };
  }

  const rand = mulberry32(hashStr(`${prompt}-${variant}-${seedOffset}`));
  const p = prompt.toLowerCase();
  let palette: [string, string, string, string];

  if (p.includes("ceramic") || p.includes("vessel") || p.includes("vase")) {
    palette = drawCeramicStillLife(ctx, w, h, variant);
  } else if (p.includes("tokyo") || p.includes("neon") || p.includes("rain")) {
    palette = drawTokyoNeon(ctx, w, h, variant + seedOffset, rand);
  } else {
    palette = drawCustomHextaArt(ctx, w, h, prompt, style, variant + seedOffset, rand);
  }

  // Subtle 35mm film grain
  if (style === "35mm film" || style === "Cinematic") {
    ctx.save();
    ctx.globalAlpha = 0.045;
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = rand() > 0.5 ? "#ffffff" : "#000000";
      ctx.fillRect(rand() * w, rand() * h, 1.5, 1.5);
    }
    ctx.restore();
  }

  const result: GeneratedArtResult = {
    src: canvas.toDataURL("image/jpeg", 0.88),
    palette,
    size: label,
  };
  cache.set(key, result);
  return result;
}
