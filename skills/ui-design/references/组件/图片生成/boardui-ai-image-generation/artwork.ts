// 离线 Canvas 复古编辑插画生成器：为 BoardUI AI Image Generation 提供零外链高质量插画

export type BoardStyleId =
  | "vintage-editorial"
  | "risograph"
  | "gouache"
  | "collage"
  | "ink"
  | "poster";

export interface BoardGallerySeed {
  id: string;
  title: string;
  prompt: string;
  aspect: "tall" | "square" | "portrait" | "short";
  kind:
    | "messi"
    | "hoopoe"
    | "nyc"
    | "cloud-head"
    | "floral"
    | "cat"
    | "jacket"
    | "magazine"
    | "bookshop";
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

function addPaperTexture(ctx: CanvasRenderingContext2D, w: number, h: number, rand: () => number) {
  ctx.save();
  ctx.globalAlpha = 0.06;
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = rand() > 0.5 ? "#fffdf5" : "#1e1b18";
    ctx.fillRect(rand() * w, rand() * h, 1.5, 1.5);
  }
  ctx.restore();
}

function drawMessiEditorial(ctx: CanvasRenderingContext2D, w: number, h: number, rand: () => number) {
  // Rich vintage cobalt editorial background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#3b76c9");
  bg.addColorStop(0.84, "#356bb8");
  bg.addColorStop(0.85, "#6b794a");
  bg.addColorStop(1, "#5c683d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle brush grain in background
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  for (let i = 0; i < 24; i++) {
    ctx.fillRect(rand() * w, rand() * h * 0.84, 24 + rand() * 55, 2 + rand() * 3);
  }
  ctx.restore();

  const cx = w * 0.48;
  const cy = h * 0.48;

  // Dynamic running legs
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Back leg (kicking stride)
  ctx.strokeStyle = "#e6a17c";
  ctx.lineWidth = w * 0.075;
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy + 36);
  ctx.lineTo(cx - 34, cy + 72);
  ctx.lineTo(cx - 56, cy + 94);
  ctx.stroke();

  // Front leg
  ctx.beginPath();
  ctx.moveTo(cx + 12, cy + 36);
  ctx.lineTo(cx + 38, cy + 70);
  ctx.lineTo(cx + 16, cy + 106);
  ctx.stroke();

  // White socks with sky blue band
  ctx.strokeStyle = "#f4f6fa";
  ctx.lineWidth = w * 0.068;
  ctx.beginPath();
  ctx.moveTo(cx - 42, cy + 80);
  ctx.lineTo(cx - 58, cy + 96);
  ctx.moveTo(cx + 30, cy + 84);
  ctx.lineTo(cx + 16, cy + 108);
  ctx.stroke();

  // Black cleats
  ctx.fillStyle = "#181a1f";
  ctx.beginPath();
  ctx.ellipse(cx - 63, cy + 100, 14, 7, -0.45, 0, Math.PI * 2);
  ctx.ellipse(cx + 18, cy + 114, 15, 7, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Black shorts with white trim
  ctx.fillStyle = "#161920";
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy + 18);
  ctx.lineTo(cx + 28, cy + 14);
  ctx.lineTo(cx + 38, cy + 52);
  ctx.lineTo(cx + 4, cy + 48);
  ctx.lineTo(cx - 16, cy + 54);
  ctx.lineTo(cx - 34, cy + 46);
  ctx.closePath();
  ctx.fill();

  // Argentina striped jersey torso (angled forward in dribble motion)
  ctx.save();
  ctx.translate(cx, cy - 10);
  ctx.rotate(0.22);
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.roundRect(-34, -44, 68, 78, 12);
  ctx.fill();

  // Sky-blue vertical stripes
  ctx.fillStyle = "#6db6ee";
  ctx.fillRect(-26, -44, 14, 78);
  ctx.fillRect(0, -44, 14, 78);
  ctx.fillRect(24, -44, 10, 78);

  // Number "10" on back/side
  ctx.fillStyle = "#141821";
  ctx.font = `900 ${Math.round(w * 0.13)}px ui-sans-serif, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText("10", -4, 6);

  // Raised arms
  ctx.strokeStyle = "#e6a17c";
  ctx.lineWidth = w * 0.062;
  ctx.beginPath();
  ctx.moveTo(28, -28);
  ctx.lineTo(58, -14);
  ctx.lineTo(74, -26);
  ctx.moveTo(-26, -26);
  ctx.lineTo(-48, -4);
  ctx.stroke();

  // Sleeve cuffs
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = w * 0.072;
  ctx.beginPath();
  ctx.moveTo(22, -30);
  ctx.lineTo(42, -21);
  ctx.stroke();
  ctx.restore();

  // Head & dark tousled hair
  const hx = cx + 22;
  const hy = cy - 64;
  ctx.fillStyle = "#e6a17c";
  ctx.beginPath();
  ctx.arc(hx, hy, 22, 0, Math.PI * 2);
  ctx.fill();

  // Hair & beard editorial strokes
  ctx.fillStyle = "#2b1b14";
  ctx.beginPath();
  ctx.arc(hx - 2, hy - 6, 23, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  ctx.fillStyle = "#4d2f22";
  ctx.beginPath();
  ctx.arc(hx + 7, hy + 11, 10, 0, Math.PI);
  ctx.fill();

  // Classic white football at feet
  const bx = cx + 48;
  const by = h * 0.82;
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath();
  ctx.ellipse(bx, by + 16, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  const ball = ctx.createRadialGradient(bx - 5, by - 5, 2, bx, by, 18);
  ball.addColorStop(0, "#ffffff");
  ball.addColorStop(0.75, "#e2e8f0");
  ball.addColorStop(1, "#94a3b8");
  ctx.fillStyle = ball;
  ctx.beginPath();
  ctx.arc(bx, by, 17, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#334155";
  ctx.beginPath();
  ctx.arc(bx + 4, by - 3, 4.5, 0, Math.PI * 2);
  ctx.arc(bx - 6, by + 4, 3.5, 0, Math.PI * 2);
  ctx.fill();

  addPaperTexture(ctx, w, h, rand);
}

function drawHoopoe(ctx: CanvasRenderingContext2D, w: number, h: number, rand: () => number) {
  ctx.fillStyle = "#f2e5ce";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#77b1dc";
  ctx.fillRect(w * 0.08, h * 0.06, w * 0.84, h * 0.88);

  // Botanical dark green leaves & golden oranges
  ctx.fillStyle = "#163b2a";
  for (let i = 0; i < 12; i++) {
    const lx = w * 0.14 + (i % 4) * w * 0.22;
    const ly = h * 0.65 + (i % 3) * h * 0.1;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 14, 34, (i % 2 === 0 ? 0.5 : -0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#e89a2a";
  ctx.beginPath();
  ctx.arc(w * 0.24, h * 0.55, 13, 0, Math.PI * 2);
  ctx.arc(w * 0.68, h * 0.82, 11, 0, Math.PI * 2);
  ctx.fill();

  // Two stylized hoopoe birds
  const drawBird = (bx: number, by: number, scale: number) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(scale, scale);
    // Orange body & head
    ctx.fillStyle = "#e88b3a";
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 44, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-2, -52, 18, 0, Math.PI * 2);
    ctx.fill();
    // Crest feathers
    for (let c = 0; c < 5; c++) {
      ctx.strokeStyle = "#e88b3a";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(4, -58);
      ctx.lineTo(14 + c * 6, -86 + c * 5);
      ctx.stroke();
      ctx.fillStyle = "#141414";
      ctx.beginPath();
      ctx.arc(14 + c * 6, -86 + c * 5, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Long beak
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-18, -52);
    ctx.lineTo(-48, -58);
    ctx.stroke();
    // Black & white striped wing
    ctx.fillStyle = "#141414";
    ctx.beginPath();
    ctx.ellipse(10, 22, 22, 54, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f7f3eb";
    for (let s = -22; s <= 54; s += 16) {
      ctx.fillRect(-6, s, 32, 6);
    }
    ctx.restore();
  };
  drawBird(w * 0.34, h * 0.48, 0.78);
  drawBird(w * 0.72, h * 0.39, 0.92);
  addPaperTexture(ctx, w, h, rand);
}

function drawNycStreet(ctx: CanvasRenderingContext2D, w: number, h: number, rand: () => number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.5);
  sky.addColorStop(0, "#91bce0");
  sky.addColorStop(1, "#e7d8c5");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Empire State silhouette
  ctx.fillStyle = "#8a99b3";
  ctx.fillRect(w * 0.42, h * 0.14, w * 0.16, h * 0.45);
  ctx.fillRect(w * 0.46, h * 0.06, w * 0.08, h * 0.1);
  ctx.fillRect(w * 0.495, h * 0.01, w * 0.01, h * 0.07);

  // Warm painterly buildings left & right
  const bCols = ["#d98a5b", "#e6b47c", "#4b6b96", "#c46d4c", "#324966"];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = bCols[i % bCols.length];
    ctx.fillRect(0, h * (0.08 + i * 0.08), w * (0.26 - i * 0.02), h * 0.55);
    ctx.fillStyle = bCols[(i + 2) % bCols.length];
    ctx.fillRect(w * (0.74 + i * 0.02), h * (0.06 + i * 0.07), w * 0.28, h * 0.58);
  }

  // Sunlit avenue
  ctx.fillStyle = "#5f7896";
  ctx.beginPath();
  ctx.moveTo(w * 0.34, h * 0.52);
  ctx.lineTo(w * 0.66, h * 0.52);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Yellow cabs
  const drawCab = (x: number, y: number, sc: number) => {
    ctx.fillStyle = "#f2b824";
    ctx.beginPath();
    ctx.roundRect(x - 24 * sc, y - 12 * sc, 48 * sc, 24 * sc, 5 * sc);
    ctx.fill();
    ctx.fillStyle = "#2c3c52";
    ctx.fillRect(x - 16 * sc, y - 9 * sc, 32 * sc, 8 * sc);
    ctx.fillStyle = "#1a1f29";
    ctx.fillRect(x - 22 * sc, y + 8 * sc, 10 * sc, 7 * sc);
    ctx.fillRect(x + 12 * sc, y + 8 * sc, 10 * sc, 7 * sc);
  };
  drawCab(w * 0.48, h * 0.64, 0.72);
  drawCab(w * 0.7, h * 0.72, 0.88);
  drawCab(w * 0.32, h * 0.82, 1.12);
  addPaperTexture(ctx, w, h, rand);
}

function drawCloudHead(ctx: CanvasRenderingContext2D, w: number, h: number, rand: () => number) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#5e7ca0");
  bg.addColorStop(1, "#7b99bd");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Suit shoulders
  ctx.fillStyle = "#91acc9";
  ctx.beginPath();
  ctx.moveTo(w * 0.14, h);
  ctx.quadraticCurveTo(w * 0.25, h * 0.74, w * 0.5, h * 0.72);
  ctx.quadraticCurveTo(w * 0.75, h * 0.74, w * 0.86, h);
  ctx.closePath();
  ctx.fill();

  // Silhouette profile & neck
  ctx.fillStyle = "#161a26";
  ctx.fillRect(w * 0.43, h * 0.54, w * 0.14, h * 0.22);
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.52, w * 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Dreamy cloud + pink blossom crown
  for (let i = 0; i < 18; i++) {
    const cx = w * (0.25 + rand() * 0.5);
    const cy = h * (0.22 + rand() * 0.26);
    const r = 18 + rand() * 28;
    ctx.fillStyle = i % 3 === 0 ? "rgba(245, 185, 190, 0.78)" : "rgba(218, 226, 238, 0.65)";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  addPaperTexture(ctx, w, h, rand);
}

function drawCatBeer(ctx: CanvasRenderingContext2D, w: number, h: number, rand: () => number) {
  // Bold yellow border + vibrant crimson card
  ctx.fillStyle = "#facc15";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#e11d2e";
  ctx.beginPath();
  ctx.roundRect(w * 0.08, h * 0.07, w * 0.84, h * 0.86, 14);
  ctx.fill();

  // Blue jeans lower body
  ctx.fillStyle = "#1d74d8";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(w * 0.26, h * 0.62, w * 0.48, h * 0.22, 16);
  ctx.fill();
  ctx.stroke();

  // White chubby cartoon cat
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.48, w * 0.26, h * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cat ears
  ctx.beginPath();
  ctx.moveTo(w * 0.3, h * 0.34);
  ctx.lineTo(w * 0.34, h * 0.18);
  ctx.lineTo(w * 0.46, h * 0.26);
  ctx.moveTo(w * 0.54, h * 0.26);
  ctx.lineTo(w * 0.66, h * 0.18);
  ctx.lineTo(w * 0.7, h * 0.34);
  ctx.fill();
  ctx.stroke();

  // Rosy cheeks & cute face
  ctx.fillStyle = "#fb7185";
  ctx.beginPath();
  ctx.arc(w * 0.38, h * 0.38, 7, 0, Math.PI * 2);
  ctx.arc(w * 0.62, h * 0.38, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.arc(w * 0.44, h * 0.34, 3.5, 0, Math.PI * 2);
  ctx.arc(w * 0.56, h * 0.34, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Green bottle & foamy mug
  ctx.fillStyle = "#16a34a";
  ctx.fillRect(w * 0.24, h * 0.48, w * 0.14, h * 0.24);
  ctx.strokeRect(w * 0.24, h * 0.48, w * 0.14, h * 0.24);
  ctx.fillStyle = "#fde047";
  ctx.fillRect(w * 0.44, h * 0.48, w * 0.18, h * 0.17);
  ctx.strokeRect(w * 0.44, h * 0.48, w * 0.18, h * 0.17);
  addPaperTexture(ctx, w, h, rand);
}

function drawFloralCollage(ctx: CanvasRenderingContext2D, w: number, h: number, rand: () => number) {
  ctx.fillStyle = "#0e0f12";
  ctx.fillRect(0, 0, w, h);

  const colors = ["#e87b88", "#f3c7b4", "#487c9e", "#d49a52", "#8ba88e", "#f7ede2"];
  for (let i = 0; i < 65; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = (0.14 + rand() * 0.32) * Math.min(w, h);
    const fx = w * 0.5 + Math.cos(angle) * dist;
    const fy = h * 0.5 + Math.sin(angle) * dist * 1.15;
    const r = 8 + rand() * 18;
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    ctx.beginPath();
    ctx.arc(fx, fy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Center white dress focal highlight
  ctx.fillStyle = "#f4f0e8";
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.52, w * 0.16, h * 0.14, -0.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawRedJacket(ctx: CanvasRenderingContext2D, w: number, h: number, rand: () => number) {
  ctx.fillStyle = "#f0ede6";
  ctx.fillRect(0, 0, w, h);

  // Subtle retro manga background shape
  ctx.fillStyle = "#8ba69a";
  ctx.beginPath();
  ctx.arc(w * 0.66, h * 0.22, w * 0.28, 0, Math.PI * 2);
  ctx.fill();

  // Crimson oversized bomber jacket
  ctx.fillStyle = "#c93832";
  ctx.strokeStyle = "#1b1d20";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(w * 0.16, h * 0.28, w * 0.66, h * 0.36, 18);
  ctx.fill();
  ctx.stroke();

  // Denim jeans & tan boots
  ctx.fillStyle = "#3a5f78";
  ctx.fillRect(w * 0.24, h * 0.58, w * 0.52, h * 0.24);
  ctx.fillStyle = "#b87a42";
  ctx.beginPath();
  ctx.roundRect(w * 0.22, h * 0.78, w * 0.24, h * 0.15, 8);
  ctx.roundRect(w * 0.54, h * 0.78, w * 0.26, h * 0.15, 8);
  ctx.fill();

  // Head
  ctx.fillStyle = "#1c1f24";
  ctx.beginPath();
  ctx.arc(w * 0.52, h * 0.22, w * 0.14, 0, Math.PI * 2);
  ctx.fill();
  addPaperTexture(ctx, w, h, rand);
}

function drawMagazine(ctx: CanvasRenderingContext2D, w: number, h: number, rand: () => number) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#b83333");
  bg.addColorStop(1, "#8f2024");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Editorial serif masthead
  ctx.fillStyle = "#f8f4ee";
  ctx.font = `700 ${Math.round(w * 0.23)}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.fillText("MODE", w * 0.5, h * 0.58);

  // Linen outfit silhouette
  ctx.fillStyle = "#ebe5db";
  ctx.beginPath();
  ctx.roundRect(w * 0.37, h * 0.22, w * 0.26, h * 0.58, 12);
  ctx.fill();
  ctx.fillStyle = "#b4865a";
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.16, w * 0.08, 0, Math.PI * 2);
  ctx.fill();
  addPaperTexture(ctx, w, h, rand);
}

function drawBookshop(ctx: CanvasRenderingContext2D, w: number, h: number, rand: () => number) {
  ctx.fillStyle = "#3b7ae0";
  ctx.fillRect(0, 0, w, h);

  // Glowing golden bookshelf interior
  ctx.fillStyle = "#e6eefc";
  ctx.fillRect(w * 0.14, h * 0.24, w * 0.72, h * 0.76);

  const spineColors = ["#e11d48", "#2563eb", "#f59e0b", "#10b981", "#7c3aed"];
  for (let row = 0; row < 5; row++) {
    const ry = h * (0.28 + row * 0.14);
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(w * 0.16, ry + 16, w * 0.68, 3);
    for (let b = 0; b < 14; b++) {
      ctx.fillStyle = spineColors[(row * 3 + b) % spineColors.length];
      ctx.fillRect(w * 0.17 + b * (w * 0.046), ry, w * 0.036, 16);
    }
  }
  addPaperTexture(ctx, w, h, rand);
}

function drawCustomEditorial(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  prompt: string,
  style: BoardStyleId,
  rand: () => number,
) {
  const hue = hashStr(`${prompt}-${style}`) % 360;
  const palettes: Record<BoardStyleId, [string, string, string, string]> = {
    "vintage-editorial": [`hsl(${hue}, 58%, 48%)`, `hsl(${(hue + 38) % 360}, 78%, 68%)`, "#f8f4ea", "#1b1d24"],
    risograph: [`hsl(${hue}, 82%, 56%)`, `hsl(${(hue + 165) % 360}, 78%, 52%)`, "#fdf8ec", "#161b33"],
    gouache: [`hsl(${hue}, 44%, 58%)`, `hsl(${(hue + 28) % 360}, 62%, 72%)`, "#efe6d6", "#2a3444"],
    collage: ["#15171c", `hsl(${hue}, 64%, 62%)`, `hsl(${(hue + 120) % 360}, 52%, 68%)`, "#f4ede2"],
    ink: ["#f2eee4", "#d9463e", "#2d4c68", "#14161a"],
    poster: [`hsl(${hue}, 68%, 42%)`, "#f5efe6", `hsl(${(hue + 48) % 360}, 85%, 64%)`, "#121212"],
  };
  const [c1, c2, c3, c4] = palettes[style];

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, c1);
  bg.addColorStop(1, c4);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Geometric editorial composition
  ctx.fillStyle = c2;
  ctx.beginPath();
  ctx.arc(w * (0.38 + rand() * 0.24), h * (0.34 + rand() * 0.14), w * 0.26, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = c3;
  ctx.beginPath();
  ctx.moveTo(w * 0.12, h * 0.86);
  ctx.quadraticCurveTo(w * 0.5, h * 0.42, w * 0.88, h * 0.86);
  ctx.closePath();
  ctx.fill();

  // Foreground bold emblem/figure
  ctx.fillStyle = c4;
  ctx.beginPath();
  ctx.roundRect(w * 0.36, h * 0.44, w * 0.28, h * 0.34, 16);
  ctx.fill();

  ctx.fillStyle = c2;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.36, w * 0.1, 0, Math.PI * 2);
  ctx.fill();

  addPaperTexture(ctx, w, h, rand);
}

const cache = new Map<string, string>();

export function renderBoardGalleryArt(seed: BoardGallerySeed): string {
  const key = `gal-${seed.id}`;
  const hit = cache.get(key);
  if (hit) return hit;
  if (typeof document === "undefined") return "";

  const dims: Record<BoardGallerySeed["aspect"], [number, number]> = {
    tall: [280, 390],
    portrait: [280, 340],
    square: [280, 280],
    short: [280, 235],
  };
  const [w, h] = dims[seed.aspect];
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const rand = mulberry32(hashStr(seed.id));

  switch (seed.kind) {
    case "messi":
      drawMessiEditorial(ctx, w, h, rand);
      break;
    case "hoopoe":
      drawHoopoe(ctx, w, h, rand);
      break;
    case "nyc":
      drawNycStreet(ctx, w, h, rand);
      break;
    case "cloud-head":
      drawCloudHead(ctx, w, h, rand);
      break;
    case "floral":
      drawFloralCollage(ctx, w, h, rand);
      break;
    case "cat":
      drawCatBeer(ctx, w, h, rand);
      break;
    case "jacket":
      drawRedJacket(ctx, w, h, rand);
      break;
    case "magazine":
      drawMagazine(ctx, w, h, rand);
      break;
    case "bookshop":
      drawBookshop(ctx, w, h, rand);
      break;
  }

  const url = canvas.toDataURL("image/jpeg", 0.88);
  cache.set(key, url);
  return url;
}

export function renderBoardPromptArt(prompt: string, style: BoardStyleId): string {
  const key = `prompt-${prompt}-${style}`;
  const hit = cache.get(key);
  if (hit) return hit;
  if (typeof document === "undefined") return "";

  const w = 320;
  const h = 380;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const rand = mulberry32(hashStr(key));

  if (prompt.toLowerCase().includes("messi")) {
    drawMessiEditorial(ctx, w, h, rand);
  } else {
    drawCustomEditorial(ctx, w, h, prompt, style, rand);
  }

  const url = canvas.toDataURL("image/jpeg", 0.88);
  cache.set(key, url);
  return url;
}
