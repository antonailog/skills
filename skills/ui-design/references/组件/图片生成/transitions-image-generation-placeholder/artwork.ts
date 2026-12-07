// Offscreen canvas artwork synthesizer for transitions-image-generation-placeholder
// Generates warm sunlit rocky canyon & alpine twilight scenes locally without network dependency.

export interface CanyonArtwork {
  id: string;
  label: string;
  dataUrl: string;
}

function renderSunlitCanyon(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Warm golden sky opening at upper-right center
  const sky = ctx.createRadialGradient(w * 0.56, h * 0.34, w * 0.02, w * 0.54, h * 0.38, w * 0.65);
  sky.addColorStop(0, "#fff8ec");
  sky.addColorStop(0.22, "#fde4c8");
  sky.addColorStop(0.5, "#e6b595");
  sky.addColorStop(0.8, "#9c7b78");
  sky.addColorStop(1, "#3f4654");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft sunlit dust haze shaft
  const ray = ctx.createLinearGradient(w * 0.52, h * 0.12, w * 0.36, h * 0.85);
  ray.addColorStop(0, "rgba(255, 244, 224, 0.7)");
  ray.addColorStop(0.5, "rgba(255, 212, 168, 0.28)");
  ray.addColorStop(1, "rgba(255, 190, 140, 0)");
  ctx.fillStyle = ray;
  ctx.beginPath();
  ctx.moveTo(w * 0.42, 0);
  ctx.lineTo(w * 0.72, 0);
  ctx.lineTo(w * 0.52, h);
  ctx.lineTo(w * 0.18, h);
  ctx.closePath();
  ctx.fill();

  // Distant hazy central canyon spire
  const midPeak = ctx.createLinearGradient(w * 0.25, h * 0.42, w * 0.52, h * 0.95);
  midPeak.addColorStop(0, "#dca98b");
  midPeak.addColorStop(0.45, "#a97e71");
  midPeak.addColorStop(1, "#5c575e");
  ctx.fillStyle = midPeak;
  ctx.beginPath();
  ctx.moveTo(w * 0.14, h);
  ctx.lineTo(w * 0.26, h * 0.56);
  ctx.lineTo(w * 0.36, h * 0.48);
  ctx.lineTo(w * 0.44, h * 0.56);
  ctx.lineTo(w * 0.52, h * 0.45);
  ctx.lineTo(w * 0.62, h * 0.66);
  ctx.lineTo(w * 0.65, h);
  ctx.closePath();
  ctx.fill();

  // Left dramatic overhanging sandstone cliff
  const leftCliff = ctx.createLinearGradient(0, 0, w * 0.58, h * 0.82);
  leftCliff.addColorStop(0, "#1c2730");
  leftCliff.addColorStop(0.35, "#3b4852");
  leftCliff.addColorStop(0.68, "#7e5746");
  leftCliff.addColorStop(0.92, "#b77752");
  leftCliff.addColorStop(1, "#e7ad7d");
  ctx.fillStyle = leftCliff;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.6, 0);
  ctx.lineTo(w * 0.56, h * 0.14);
  ctx.lineTo(w * 0.46, h * 0.28);
  ctx.lineTo(w * 0.36, h * 0.34);
  ctx.lineTo(w * 0.24, h * 0.44);
  ctx.lineTo(w * 0.22, h * 0.64);
  ctx.lineTo(w * 0.16, h * 0.8);
  ctx.lineTo(w * 0.04, h * 0.92);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Left cliff warm rim light
  ctx.strokeStyle = "rgba(255, 209, 163, 0.55)";
  ctx.lineWidth = w * 0.012;
  ctx.beginPath();
  ctx.moveTo(w * 0.59, 0);
  ctx.lineTo(w * 0.55, h * 0.14);
  ctx.lineTo(w * 0.45, h * 0.28);
  ctx.lineTo(w * 0.35, h * 0.34);
  ctx.lineTo(w * 0.23, h * 0.44);
  ctx.stroke();

  // Right mid sunlit rock wall
  const rightMid = ctx.createLinearGradient(w * 0.58, h * 0.15, w, h * 0.82);
  rightMid.addColorStop(0, "#d79367");
  rightMid.addColorStop(0.45, "#9c6248");
  rightMid.addColorStop(1, "#3b3a44");
  ctx.fillStyle = rightMid;
  ctx.beginPath();
  ctx.moveTo(w * 0.82, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, h);
  ctx.lineTo(w * 0.48, h);
  ctx.lineTo(w * 0.54, h * 0.58);
  ctx.lineTo(w * 0.66, h * 0.42);
  ctx.lineTo(w * 0.76, h * 0.22);
  ctx.closePath();
  ctx.fill();

  // Foreground right dark slate boulder with moss highlight
  const fgRight = ctx.createLinearGradient(w * 0.5, h * 0.54, w, h);
  fgRight.addColorStop(0, "#5e6a6e");
  fgRight.addColorStop(0.35, "#243742");
  fgRight.addColorStop(0.75, "#101e27");
  fgRight.addColorStop(1, "#091118");
  ctx.fillStyle = fgRight;
  ctx.beginPath();
  ctx.moveTo(w * 0.52, h);
  ctx.lineTo(w * 0.56, h * 0.74);
  ctx.lineTo(w * 0.68, h * 0.6);
  ctx.lineTo(w * 0.82, h * 0.52);
  ctx.lineTo(w, h * 0.56);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Golden grass/moss rim on foreground boulder
  const moss = ctx.createLinearGradient(w * 0.68, h * 0.52, w * 0.94, h * 0.58);
  moss.addColorStop(0, "rgba(218, 198, 108, 0.85)");
  moss.addColorStop(0.6, "rgba(136, 152, 82, 0.75)");
  moss.addColorStop(1, "rgba(56, 82, 58, 0)");
  ctx.fillStyle = moss;
  ctx.beginPath();
  ctx.moveTo(w * 0.68, h * 0.6);
  ctx.quadraticCurveTo(w * 0.78, h * 0.48, w * 0.95, h * 0.55);
  ctx.lineTo(w * 0.92, h * 0.6);
  ctx.quadraticCurveTo(w * 0.78, h * 0.56, w * 0.68, h * 0.63);
  ctx.closePath();
  ctx.fill();

  // Crisp layered sandstone ridge highlights (no blotchy ovals)
  ctx.fillStyle = "rgba(255, 222, 186, 0.22)";
  ctx.beginPath();
  ctx.moveTo(w * 0.56, h * 0.14);
  ctx.lineTo(w * 0.44, h * 0.28);
  ctx.lineTo(w * 0.34, h * 0.35);
  ctx.lineTo(w * 0.38, h * 0.22);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(24, 38, 48, 0.32)";
  ctx.beginPath();
  ctx.moveTo(w * 0.68, h * 0.6);
  ctx.lineTo(w * 0.82, h * 0.54);
  ctx.lineTo(w * 0.94, h * 0.72);
  ctx.lineTo(w * 0.74, h * 0.86);
  ctx.closePath();
  ctx.fill();

  // Subtle warm sunbloom glow in the canyon gap
  const bloom = ctx.createRadialGradient(w * 0.54, h * 0.36, 4, w * 0.54, h * 0.36, w * 0.26);
  bloom.addColorStop(0, "rgba(255, 250, 240, 0.72)");
  bloom.addColorStop(0.5, "rgba(255, 214, 174, 0.22)");
  bloom.addColorStop(1, "rgba(255, 200, 150, 0)");
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, w, h);
}

function renderNordicFjord(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  sky.addColorStop(0, "#1d2d44");
  sky.addColorStop(0.5, "#5c7a99");
  sky.addColorStop(0.85, "#d8b4a0");
  sky.addColorStop(1, "#f4d6be");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Sun glow
  const sun = ctx.createRadialGradient(w * 0.5, h * 0.52, 4, w * 0.5, h * 0.52, w * 0.4);
  sun.addColorStop(0, "rgba(255, 246, 228, 0.95)");
  sun.addColorStop(0.35, "rgba(250, 200, 160, 0.4)");
  sun.addColorStop(1, "rgba(250, 200, 160, 0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Fjord mountain walls
  ctx.fillStyle = "#2b3d4f";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.24);
  ctx.lineTo(w * 0.28, h * 0.46);
  ctx.lineTo(w * 0.45, h * 0.58);
  ctx.lineTo(0, h * 0.64);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#1e2e3d";
  ctx.beginPath();
  ctx.moveTo(w, h * 0.2);
  ctx.lineTo(w * 0.7, h * 0.44);
  ctx.lineTo(w * 0.54, h * 0.58);
  ctx.lineTo(w, h * 0.64);
  ctx.closePath();
  ctx.fill();

  // Mirror water
  const water = ctx.createLinearGradient(0, h * 0.58, 0, h);
  water.addColorStop(0, "#d8b39d");
  water.addColorStop(0.3, "#58718a");
  water.addColorStop(1, "#12202e");
  ctx.fillStyle = water;
  ctx.fillRect(0, h * 0.58, w, h * 0.42);

  // Reflected light shimmer
  for (let i = 0; i < 36; i++) {
    const y = h * 0.6 + i * (h * 0.011);
    const span = w * (0.28 - i * 0.005);
    ctx.fillStyle = `rgba(255, 232, 206, ${Math.max(0.04, 0.38 - i * 0.01)})`;
    ctx.fillRect(w * 0.5 - span * 0.5, y, span, 2);
  }
}

let cachedArtworks: CanyonArtwork[] | null = null;

export function getTransitionsArtworks(): CanyonArtwork[] {
  if (cachedArtworks) return cachedArtworks;
  if (typeof document === "undefined") return [];

  const specs: { id: string; label: string; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void }[] = [
    { id: "canyon", label: "峡谷晨光", draw: renderSunlitCanyon },
    { id: "fjord", label: "北欧峡湾", draw: renderNordicFjord },
  ];

  cachedArtworks = specs.map((spec) => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (ctx) spec.draw(ctx, 512, 512);
    return {
      id: spec.id,
      label: spec.label,
      dataUrl: canvas.toDataURL("image/png"),
    };
  });

  return cachedArtworks;
}
