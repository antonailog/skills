import type { ImageGenerationImage } from "./image-generation-panel";

type SceneSpec = {
  id: string;
  alt: string;
  seed: string;
  sky: [string, string, string];
  glow: [number, number, string];
  horizon: [string, string];
  accent: string;
  towerX: number;
};

const SCENE_SETS: SceneSpec[][] = [
  [
    {
      id: "lighthouse-1",
      alt: "Lighthouse at amber dusk, wide view",
      seed: "481029",
      sky: ["#0f172a", "#4c1d95", "#fb923c"],
      glow: [0.32, 0.56, "rgba(253, 224, 71, 0.85)"],
      horizon: ["#1e293b", "#020617"],
      accent: "#ef4444",
      towerX: 0.68,
    },
    {
      id: "lighthouse-2",
      alt: "Lighthouse in indigo twilight fog",
      seed: "481030",
      sky: ["#020617", "#1e3a8a", "#38bdf8"],
      glow: [0.62, 0.44, "rgba(186, 230, 253, 0.85)"],
      horizon: ["#0f172a", "#082f49"],
      accent: "#f97316",
      towerX: 0.34,
    },
    {
      id: "lighthouse-3",
      alt: "Lighthouse under rose violet dusk clouds",
      seed: "481031",
      sky: ["#1f102e", "#9d174d", "#fda4af"],
      glow: [0.5, 0.52, "rgba(254, 240, 138, 0.8)"],
      horizon: ["#3b0764", "#170720"],
      accent: "#f8fafc",
      towerX: 0.54,
    },
    {
      id: "lighthouse-4",
      alt: "Lighthouse over emerald northern sea",
      seed: "481032",
      sky: ["#042f2e", "#0f766e", "#a7f3d0"],
      glow: [0.42, 0.48, "rgba(253, 230, 138, 0.78)"],
      horizon: ["#064e3b", "#022c22"],
      accent: "#fb7185",
      towerX: 0.72,
    },
  ],
  [
    {
      id: "variation-1",
      alt: "Coastal cliff beacon in golden hour",
      seed: "912441",
      sky: ["#1c1917", "#b45309", "#fde68a"],
      glow: [0.58, 0.5, "rgba(254, 249, 195, 0.9)"],
      horizon: ["#451a03", "#1c1917"],
      accent: "#dc2626",
      towerX: 0.36,
    },
    {
      id: "variation-2",
      alt: "Stormy lighthouse beam over cobalt waves",
      seed: "912442",
      sky: ["#0c0a09", "#1d4ed8", "#93c5fd"],
      glow: [0.4, 0.42, "rgba(224, 242, 254, 0.82)"],
      horizon: ["#172554", "#020617"],
      accent: "#facc15",
      towerX: 0.66,
    },
    {
      id: "variation-3",
      alt: "Minimal dusk headland with magenta sky",
      seed: "912443",
      sky: ["#2e1065", "#c026d3", "#f9a8d4"],
      glow: [0.28, 0.55, "rgba(253, 224, 71, 0.8)"],
      horizon: ["#4a044e", "#1e1b4b"],
      accent: "#ffffff",
      towerX: 0.62,
    },
    {
      id: "variation-4",
      alt: "Nordic twilight lighthouse with aurora glow",
      seed: "912444",
      sky: ["#020617", "#065f46", "#6ee7b7"],
      glow: [0.7, 0.36, "rgba(167, 243, 208, 0.85)"],
      horizon: ["#0f172a", "#020617"],
      accent: "#f43f5e",
      towerX: 0.3,
    },
  ],
];

function drawScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  spec: SceneSpec,
) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  sky.addColorStop(0, spec.sky[0]);
  sky.addColorStop(0.52, spec.sky[1]);
  sky.addColorStop(1, spec.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(
    w * spec.glow[0],
    h * spec.glow[1],
    w * 0.02,
    w * spec.glow[0],
    h * spec.glow[1],
    w * 0.42,
  );
  glow.addColorStop(0, spec.glow[2]);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Sea
  const sea = ctx.createLinearGradient(0, h * 0.62, 0, h);
  sea.addColorStop(0, spec.horizon[0]);
  sea.addColorStop(1, spec.horizon[1]);
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.62, w, h * 0.38);

  // Long exposure water streaks
  for (let i = 0; i < 8; i++) {
    const rw = w * (0.34 - i * 0.03);
    ctx.fillStyle = `rgba(255,255,255,${0.26 - i * 0.025})`;
    ctx.fillRect(w * spec.glow[0] - rw / 2, h * (0.65 + i * 0.04), rw, Math.max(1, h * 0.01));
  }

  // Headland silhouette
  const tx = w * spec.towerX;
  ctx.fillStyle = "#09090b";
  ctx.beginPath();
  ctx.moveTo(tx - w * 0.24, h * 0.72);
  ctx.lineTo(tx - w * 0.08, h * 0.56);
  ctx.lineTo(tx + w * 0.14, h * 0.58);
  ctx.lineTo(tx + w * 0.32, h * 0.76);
  ctx.lineTo(tx + w * 0.32, h);
  ctx.lineTo(tx - w * 0.28, h);
  ctx.closePath();
  ctx.fill();

  // Lighthouse tower
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.moveTo(tx - w * 0.032, h * 0.26);
  ctx.lineTo(tx + w * 0.032, h * 0.26);
  ctx.lineTo(tx + w * 0.052, h * 0.58);
  ctx.lineTo(tx - w * 0.052, h * 0.58);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = spec.accent;
  ctx.fillRect(tx - w * 0.04, h * 0.35, w * 0.08, h * 0.06);

  // Lantern + beam
  ctx.fillStyle = "#fef08a";
  ctx.fillRect(tx - w * 0.024, h * 0.21, w * 0.048, h * 0.05);
  const beamDir = spec.towerX > 0.5 ? -1 : 1;
  const beam = ctx.createLinearGradient(
    tx,
    h * 0.23,
    tx + beamDir * w * 0.55,
    h * 0.14,
  );
  beam.addColorStop(0, "rgba(254, 249, 195, 0.78)");
  beam.addColorStop(1, "rgba(254, 249, 195, 0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(tx, h * 0.22);
  ctx.lineTo(tx + beamDir * w * 0.6, h * 0.08);
  ctx.lineTo(tx + beamDir * w * 0.6, h * 0.28);
  ctx.lineTo(tx, h * 0.25);
  ctx.closePath();
  ctx.fill();
}

export function buildBatchImages(setIndex: number): ImageGenerationImage[] {
  if (typeof document === "undefined") return [];
  const specs = SCENE_SETS[setIndex % SCENE_SETS.length];

  return specs.map((spec) => {
    const full = document.createElement("canvas");
    full.width = 480;
    full.height = 480;
    const fctx = full.getContext("2d");
    if (fctx) drawScene(fctx, 480, 480, spec);

    const tiny = document.createElement("canvas");
    tiny.width = 20;
    tiny.height = 20;
    const tctx = tiny.getContext("2d");
    if (tctx) {
      tctx.imageSmoothingEnabled = true;
      tctx.drawImage(full, 0, 0, 20, 20);
    }

    return {
      id: `${spec.id}-b${setIndex}`,
      alt: spec.alt,
      seed: spec.seed,
      src: full.toDataURL("image/png"),
      preview: tiny.toDataURL("image/png"),
    };
  });
}
