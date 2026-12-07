// Offscreen canvas artworks for beamline-image-generation
// Generates an alpenglow granite peak reflected in an alpine lake (matching the Beamline demo),
// plus coastal mist & desert dunes scenes for cycling via "Generate again".

export interface BeamlineArtwork {
  id: string;
  prompt: string;
  canvas: HTMLCanvasElement;
  dataUrl: string;
}

function drawAlpenglowLake(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Pastel dawn sky
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.52);
  sky.addColorStop(0, "#9fb8d4");
  sky.addColorStop(0.45, "#c5d1df");
  sky.addColorStop(0.8, "#e6d2d3");
  sky.addColorStop(1, "#f0d3ca");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.55);

  // Soft pink dawn clouds
  const cloudL = ctx.createRadialGradient(w * 0.22, h * 0.12, 10, w * 0.22, h * 0.12, w * 0.34);
  cloudL.addColorStop(0, "rgba(247, 206, 200, 0.85)");
  cloudL.addColorStop(1, "rgba(247, 206, 200, 0)");
  ctx.fillStyle = cloudL;
  ctx.fillRect(0, 0, w, h * 0.4);

  // Distant side ridges
  ctx.fillStyle = "#5c6876";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.44);
  ctx.lineTo(w * 0.18, h * 0.36);
  ctx.lineTo(w * 0.34, h * 0.48);
  ctx.lineTo(0, h * 0.56);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#4c5a69";
  ctx.beginPath();
  ctx.moveTo(w, h * 0.32);
  ctx.lineTo(w * 0.82, h * 0.4);
  ctx.lineTo(w * 0.68, h * 0.5);
  ctx.lineTo(w, h * 0.56);
  ctx.closePath();
  ctx.fill();

  // Iconic central sunlit granite monolith peak (alpenglow)
  const peak = ctx.createLinearGradient(w * 0.32, h * 0.12, w * 0.68, h * 0.52);
  peak.addColorStop(0, "#e5b099");
  peak.addColorStop(0.42, "#c8907d");
  peak.addColorStop(0.75, "#877576");
  peak.addColorStop(1, "#4a535e");
  ctx.fillStyle = peak;
  ctx.beginPath();
  ctx.moveTo(w * 0.18, h * 0.54);
  ctx.lineTo(w * 0.36, h * 0.28);
  ctx.lineTo(w * 0.42, h * 0.14);
  ctx.lineTo(w * 0.51, h * 0.11);
  ctx.lineTo(w * 0.58, h * 0.13);
  ctx.lineTo(w * 0.63, h * 0.28);
  ctx.lineTo(w * 0.84, h * 0.54);
  ctx.closePath();
  ctx.fill();

  // Shaded granite facets on the peak
  ctx.fillStyle = "rgba(42, 52, 66, 0.42)";
  ctx.beginPath();
  ctx.moveTo(w * 0.49, h * 0.12);
  ctx.lineTo(w * 0.44, h * 0.32);
  ctx.lineTo(w * 0.32, h * 0.52);
  ctx.lineTo(w * 0.53, h * 0.52);
  ctx.lineTo(w * 0.56, h * 0.32);
  ctx.closePath();
  ctx.fill();

  // Mirror lake base
  const lake = ctx.createLinearGradient(0, h * 0.52, 0, h);
  lake.addColorStop(0, "#354959");
  lake.addColorStop(0.35, "#59738c");
  lake.addColorStop(0.75, "#7e9bb8");
  lake.addColorStop(1, "#4e6d8c");
  ctx.fillStyle = lake;
  ctx.fillRect(0, h * 0.52, w, h * 0.48);

  // Inverted reflection of the pink granite peak in the lake
  const refl = ctx.createLinearGradient(w * 0.34, h * 0.54, w * 0.64, h * 0.9);
  refl.addColorStop(0, "rgba(176, 126, 112, 0.8)");
  refl.addColorStop(0.55, "rgba(216, 158, 138, 0.72)");
  refl.addColorStop(1, "rgba(180, 146, 148, 0.45)");
  ctx.fillStyle = refl;
  ctx.beginPath();
  ctx.moveTo(w * 0.24, h * 0.53);
  ctx.lineTo(w * 0.76, h * 0.53);
  ctx.lineTo(w * 0.61, h * 0.78);
  ctx.lineTo(w * 0.52, h * 0.89);
  ctx.lineTo(w * 0.42, h * 0.84);
  ctx.lineTo(w * 0.34, h * 0.72);
  ctx.closePath();
  ctx.fill();

  // Horizontal subtle water ripples
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  for (let i = 0; i < 36; i++) {
    const ry = h * 0.54 + i * (h * 0.0125);
    ctx.fillRect(0, ry, w, 1.2);
  }

  // Midground treeline along water edge
  ctx.fillStyle = "#1d2c24";
  for (let x = 0; x < w; x += 11) {
    const th = 14 + Math.abs(Math.sin(x * 0.13)) * 22;
    ctx.beginPath();
    ctx.moveTo(x, h * 0.53);
    ctx.lineTo(x + 5.5, h * 0.53 - th);
    ctx.lineTo(x + 11, h * 0.53);
    ctx.closePath();
    ctx.fill();
  }

  // Tall foreground spruce pines on left bank
  const drawPine = (px: number, baseY: number, height: number, width: number, color: string) => {
    ctx.fillStyle = color;
    for (let layer = 0; layer < 5; layer++) {
      const ly = baseY - (height * (layer + 1)) / 5.4;
      const lw = width * (1 - layer * 0.16);
      ctx.beginPath();
      ctx.moveTo(px, ly - height * 0.26);
      ctx.lineTo(px - lw * 0.5, ly + height * 0.12);
      ctx.lineTo(px + lw * 0.5, ly + height * 0.12);
      ctx.closePath();
      ctx.fill();
    }
  };

  drawPine(w * 0.05, h * 0.76, h * 0.54, w * 0.14, "#0d1712");
  drawPine(w * 0.13, h * 0.72, h * 0.44, w * 0.11, "#132119");
  drawPine(w * 0.2, h * 0.66, h * 0.34, w * 0.09, "#17291f");
  drawPine(w * 0.94, h * 0.82, h * 0.5, w * 0.16, "#0c1510");

  // Dark foreground shore rocks
  ctx.fillStyle = "#101714";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.7);
  ctx.quadraticCurveTo(w * 0.18, h * 0.76, w * 0.36, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w * 0.76, h);
  ctx.quadraticCurveTo(w * 0.84, h * 0.84, w, h * 0.86);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
}

function drawBasaltCoast(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
  sky.addColorStop(0, "#1c2432");
  sky.addColorStop(0.55, "#4a5c72");
  sky.addColorStop(0.88, "#9fb2c2");
  sky.addColorStop(1, "#e5c5a8");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const sea = ctx.createLinearGradient(0, h * 0.56, 0, h);
  sea.addColorStop(0, "#687b8e");
  sea.addColorStop(0.4, "#293b4d");
  sea.addColorStop(1, "#0f1722");
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.56, w, h * 0.44);

  // Basalt stacks
  ctx.fillStyle = "#17202b";
  ctx.beginPath();
  ctx.moveTo(w * 0.24, h * 0.68);
  ctx.lineTo(w * 0.3, h * 0.32);
  ctx.lineTo(w * 0.37, h * 0.36);
  ctx.lineTo(w * 0.42, h * 0.68);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#1f2a38";
  ctx.beginPath();
  ctx.moveTo(w * 0.58, h * 0.66);
  ctx.lineTo(w * 0.66, h * 0.24);
  ctx.lineTo(w * 0.76, h * 0.28);
  ctx.lineTo(w * 0.84, h * 0.66);
  ctx.closePath();
  ctx.fill();

  // Sea mist glow
  const mist = ctx.createRadialGradient(w * 0.5, h * 0.62, 10, w * 0.5, h * 0.62, w * 0.48);
  mist.addColorStop(0, "rgba(230, 236, 242, 0.45)");
  mist.addColorStop(1, "rgba(230, 236, 242, 0)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, h * 0.45, w, h * 0.35);
}

function drawDesertDunes(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55);
  sky.addColorStop(0, "#1c2d4a");
  sky.addColorStop(0.55, "#607c9e");
  sky.addColorStop(1, "#efc8a2");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Back sunlit dune
  ctx.fillStyle = "#d99b66";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.58);
  ctx.quadraticCurveTo(w * 0.32, h * 0.38, w * 0.66, h * 0.54);
  ctx.quadraticCurveTo(w * 0.85, h * 0.62, w, h * 0.48);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Mid shadow dune
  ctx.fillStyle = "#8a563b";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.72);
  ctx.quadraticCurveTo(w * 0.44, h * 0.48, w * 0.78, h * 0.66);
  ctx.lineTo(w, h * 0.62);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Foreground sweeping ridge
  const fg = ctx.createLinearGradient(0, h * 0.64, w, h);
  fg.addColorStop(0, "#e7ad72");
  fg.addColorStop(0.52, "#b87447");
  fg.addColorStop(1, "#4e2f24");
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.84);
  ctx.bezierCurveTo(w * 0.3, h * 0.62, w * 0.68, h * 0.72, w, h * 0.56);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

let cachedBeamlineArtworks: BeamlineArtwork[] | null = null;

export function getBeamlineArtworks(): BeamlineArtwork[] {
  if (cachedBeamlineArtworks) return cachedBeamlineArtworks;
  if (typeof document === "undefined") return [];

  const specs = [
    {
      id: "alpenglow",
      prompt: "Granite alpine peak lit by pink alpenglow, reflected in a still pine-fringed lake at dawn",
      draw: drawAlpenglowLake,
    },
    {
      id: "coast",
      prompt: "Towering dark basalt sea stacks emerging through cool morning ocean mist at golden horizon",
      draw: drawBasaltCoast,
    },
    {
      id: "dunes",
      prompt: "Sweeping golden desert sand dunes under twilight indigo sky, crisp ridge shadows",
      draw: drawDesertDunes,
    },
  ];

  cachedBeamlineArtworks = specs.map((s) => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (ctx) s.draw(ctx, 512, 512);
    return {
      id: s.id,
      prompt: s.prompt,
      canvas,
      dataUrl: canvas.toDataURL("image/png"),
    };
  });

  return cachedBeamlineArtworks;
}
