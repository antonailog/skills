// Offscreen canvas artworks for mizzle-image-generation
// Provides 3 crisp 3:2 artworks (Great Wave ukiyo-e homage, Alpine Sunset, Botanical Glasshouse)
// directly as HTMLCanvasElement so tile-level clipping and color sampling are 100% CORS-free & offline.

export interface MizzleArtwork {
  id: string;
  title: string;
  canvas: HTMLCanvasElement;
}

function drawGreatWave(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Warm aged washi paper sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#ede2c8");
  sky.addColorStop(0.45, "#f3ebd6");
  sky.addColorStop(0.7, "#e6d8be");
  sky.addColorStop(1, "#d8cfbe");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Subtle warm cloud band across upper sky
  const cloud = ctx.createRadialGradient(w * 0.56, h * 0.54, 10, w * 0.56, h * 0.54, w * 0.36);
  cloud.addColorStop(0, "#f9f4e6");
  cloud.addColorStop(0.55, "#eadbc2");
  cloud.addColorStop(1, "rgba(232, 217, 192, 0)");
  ctx.fillStyle = cloud;
  ctx.fillRect(0, 0, w, h);

  // Distant Mount Fuji with snow cap
  ctx.fillStyle = "#3f5368";
  ctx.beginPath();
  ctx.moveTo(w * 0.44, h * 0.72);
  ctx.quadraticCurveTo(w * 0.52, h * 0.64, w * 0.555, h * 0.56);
  ctx.lineTo(w * 0.585, h * 0.56);
  ctx.quadraticCurveTo(w * 0.62, h * 0.64, w * 0.7, h * 0.72);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f7f3e8";
  ctx.beginPath();
  ctx.moveTo(w * 0.528, h * 0.615);
  ctx.lineTo(w * 0.555, h * 0.56);
  ctx.lineTo(w * 0.585, h * 0.56);
  ctx.lineTo(w * 0.612, h * 0.615);
  ctx.lineTo(w * 0.59, h * 0.602);
  ctx.lineTo(w * 0.57, h * 0.622);
  ctx.lineTo(w * 0.55, h * 0.604);
  ctx.closePath();
  ctx.fill();

  // Lower right rolling indigo sea
  const sea = ctx.createLinearGradient(0, h * 0.68, 0, h);
  sea.addColorStop(0, "#2c5b84");
  sea.addColorStop(0.5, "#193c64");
  sea.addColorStop(1, "#0f2847");
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.78);
  ctx.quadraticCurveTo(w * 0.25, h * 0.66, w * 0.55, h * 0.74);
  ctx.quadraticCurveTo(w * 0.8, h * 0.82, w, h * 0.68);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Main towering Prussian-blue Great Wave sweeping from left to center-top
  const waveGrad = ctx.createLinearGradient(w * 0.08, h * 0.22, w * 0.55, h * 0.92);
  waveGrad.addColorStop(0, "#12345d");
  waveGrad.addColorStop(0.42, "#1f5382");
  waveGrad.addColorStop(0.8, "#102c52");
  waveGrad.addColorStop(1, "#0b1f3b");
  ctx.fillStyle = waveGrad;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.54);
  ctx.bezierCurveTo(w * 0.14, h * 0.34, w * 0.26, h * 0.18, w * 0.44, h * 0.2);
  ctx.bezierCurveTo(w * 0.54, h * 0.21, w * 0.6, h * 0.3, w * 0.55, h * 0.37);
  ctx.bezierCurveTo(w * 0.45, h * 0.33, w * 0.38, h * 0.4, w * 0.41, h * 0.54);
  ctx.bezierCurveTo(w * 0.44, h * 0.68, w * 0.54, h * 0.78, w * 0.68, h * 0.84);
  ctx.lineTo(w * 0.68, h);
  ctx.closePath();
  ctx.fill();

  // Striped woodblock wave ribs
  ctx.strokeStyle = "rgba(218, 232, 242, 0.45)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const offset = i * 16;
    ctx.beginPath();
    ctx.moveTo(w * 0.02, h * 0.68 + offset * 0.6);
    ctx.bezierCurveTo(
      w * 0.18,
      h * 0.46 + offset * 0.5,
      w * 0.31,
      h * 0.34 + offset * 0.6,
      w * 0.44 + offset * 0.25,
      h * 0.68 + offset * 0.45,
    );
    ctx.stroke();
  }

  // Iconic ivory foam crest & curling wave claws
  ctx.fillStyle = "#f7f3e6";
  ctx.strokeStyle = "#16395e";
  ctx.lineWidth = 2.2;
  const foamClusters: [number, number, number][] = [
    [0.44, 0.2, 22],
    [0.49, 0.22, 20],
    [0.54, 0.26, 22],
    [0.57, 0.32, 18],
    [0.51, 0.29, 16],
    [0.41, 0.25, 19],
    [0.35, 0.3, 18],
    [0.3, 0.36, 16],
    [0.25, 0.44, 15],
    [0.19, 0.52, 16],
    [0.64, 0.72, 18],
    [0.72, 0.74, 16],
    [0.82, 0.71, 15],
  ];
  for (const [fx, fy, fr] of foamClusters) {
    ctx.beginPath();
    ctx.arc(w * fx, h * fy, fr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Spray droplets
  ctx.fillStyle = "#fbf8ee";
  for (let i = 0; i < 42; i++) {
    const sx = w * (0.34 + ((i * 17.3) % 34) / 100);
    const sy = h * (0.14 + ((i * 23.7) % 36) / 100);
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  // Traditional red & ink vertical cartouche in top-left
  ctx.fillStyle = "#efe5cc";
  ctx.strokeStyle = "#2b3744";
  ctx.lineWidth = 2;
  ctx.fillRect(w * 0.06, h * 0.09, w * 0.04, h * 0.22);
  ctx.strokeRect(w * 0.06, h * 0.09, w * 0.04, h * 0.22);
  ctx.fillStyle = "#b84333";
  ctx.fillRect(w * 0.068, h * 0.11, w * 0.024, h * 0.04);
  ctx.fillStyle = "#2b3744";
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(w * 0.072, h * (0.175 + i * 0.03), w * 0.016, 4);
  }
}

function drawAlpineSunset(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.66);
  sky.addColorStop(0, "#1b2848");
  sky.addColorStop(0.4, "#5d4777");
  sky.addColorStop(0.75, "#e07a5f");
  sky.addColorStop(1, "#f7c588");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Glowing sunset sun
  const sun = ctx.createRadialGradient(w * 0.62, h * 0.56, 8, w * 0.62, h * 0.56, w * 0.34);
  sun.addColorStop(0, "#fff4d6");
  sun.addColorStop(0.3, "rgba(255, 198, 130, 0.7)");
  sun.addColorStop(1, "rgba(224, 122, 95, 0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Far mountain range
  ctx.fillStyle = "#41375b";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.64);
  ctx.lineTo(w * 0.18, h * 0.38);
  ctx.lineTo(w * 0.36, h * 0.52);
  ctx.lineTo(w * 0.54, h * 0.34);
  ctx.lineTo(w * 0.78, h * 0.54);
  ctx.lineTo(w, h * 0.42);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Foreground dark ridge
  ctx.fillStyle = "#191c33";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.72);
  ctx.lineTo(w * 0.25, h * 0.54);
  ctx.lineTo(w * 0.5, h * 0.68);
  ctx.lineTo(w * 0.82, h * 0.58);
  ctx.lineTo(w, h * 0.66);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Lake shimmer
  const lake = ctx.createLinearGradient(0, h * 0.7, 0, h);
  lake.addColorStop(0, "#df8c6e");
  lake.addColorStop(0.45, "#423a64");
  lake.addColorStop(1, "#13162b");
  ctx.fillStyle = lake;
  ctx.fillRect(0, h * 0.74, w, h * 0.26);
}

function drawEmeraldBotanical(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#d8f0e2");
  bg.addColorStop(0.45, "#74b49b");
  bg.addColorStop(1, "#18413a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Sunbeams
  const beam = ctx.createRadialGradient(w * 0.35, h * 0.2, 10, w * 0.35, h * 0.2, w * 0.6);
  beam.addColorStop(0, "rgba(255, 250, 224, 0.85)");
  beam.addColorStop(0.5, "rgba(182, 232, 200, 0.25)");
  beam.addColorStop(1, "rgba(24, 65, 58, 0)");
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, w, h);

  // Glasshouse steel arches
  ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.85, w * (0.28 + i * 0.14), Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  // Layered lush tropical leaves
  const leaves: [number, number, number, number, string][] = [
    [0.14, 0.82, 110, 42, "#134237"],
    [0.32, 0.88, 120, 46, "#1f614f"],
    [0.78, 0.84, 130, 48, "#11382f"],
    [0.62, 0.9, 100, 38, "#2c7a62"],
    [0.88, 0.66, 95, 34, "#3b9274"],
    [0.1, 0.62, 88, 32, "#28715a"],
  ];
  for (const [lx, ly, rx, ry, color] of leaves) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(w * lx, h * ly, rx, ry, -0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm gold accent blooms
  const blooms: [number, number, number][] = [
    [0.44, 0.68, 16],
    [0.54, 0.62, 13],
    [0.66, 0.72, 15],
  ];
  for (const [bx, by, br] of blooms) {
    ctx.fillStyle = "#f2c166";
    ctx.beginPath();
    ctx.arc(w * bx, h * by, br, 0, Math.PI * 2);
    ctx.fill();
  }
}

let cachedMizzleArtworks: MizzleArtwork[] | null = null;

export function getMizzleArtworks(): MizzleArtwork[] {
  if (cachedMizzleArtworks) return cachedMizzleArtworks;
  if (typeof document === "undefined") return [];

  const defs = [
    { id: "wave", title: "Great Wave", draw: drawGreatWave },
    { id: "sunset", title: "Alpine Dusk", draw: drawAlpineSunset },
    { id: "botanical", title: "Glasshouse", draw: drawEmeraldBotanical },
  ];

  cachedMizzleArtworks = defs.map((d) => {
    const canvas = document.createElement("canvas");
    canvas.width = 660;
    canvas.height = 440;
    const ctx = canvas.getContext("2d");
    if (ctx) d.draw(ctx, 660, 440);
    return { id: d.id, title: d.title, canvas };
  });

  return cachedMizzleArtworks;
}
