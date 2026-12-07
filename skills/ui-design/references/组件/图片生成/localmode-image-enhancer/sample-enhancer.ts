/**
 * Offline procedural sample photo + real Canvas upscaling/sharpening helper
 * so the LocalMode Image Enhancer works cleanly with zero network/ONNX model downloads.
 */

export type EnhanceModeId = "upscale-2x" | "upscale-4x" | "restore";

export interface EnhancedResult {
  url: string;
  width: number;
  height: number;
}

function drawCoastalLighthouseScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: "original" | EnhanceModeId,
) {
  const isRestore = variant === "restore";
  const is4x = variant === "upscale-4x" || variant === "restore";

  // 1. Sky gradient (richer tonal recovery on Restore)
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  if (variant === "original") {
    sky.addColorStop(0, "#2b3752");
    sky.addColorStop(0.52, "#59637e");
    sky.addColorStop(0.84, "#a68576");
    sky.addColorStop(1, "#cfa583");
  } else if (isRestore) {
    sky.addColorStop(0, "#0f1c38");
    sky.addColorStop(0.45, "#2b4270");
    sky.addColorStop(0.78, "#c26c5a");
    sky.addColorStop(1, "#f6bb76");
  } else {
    sky.addColorStop(0, "#172544");
    sky.addColorStop(0.48, "#3e537c");
    sky.addColorStop(0.8, "#be7765");
    sky.addColorStop(1, "#ebb17b");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.64);

  // Subtle stars in upper twilight sky
  const starCount = variant === "original" ? 10 : is4x ? 46 : 26;
  for (let i = 0; i < starCount; i++) {
    const sx = ((Math.sin(i * 127.1 + 3.1) * 43758.5453) % 1 + 1) % 1;
    const sy = ((Math.sin(i * 269.5 + 1.7) * 19134.2341) % 1 + 1) % 1;
    const r = (i % 5 === 0 ? 1.45 : 0.85) * (w / 640);
    ctx.fillStyle = `rgba(255, 248, 232, ${0.35 + (i % 4) * 0.16})`;
    ctx.beginPath();
    ctx.arc(sx * w, sy * h * 0.36, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm sun glow near horizon
  const sunGlow = ctx.createRadialGradient(
    w * 0.28,
    h * 0.56,
    w * 0.01,
    w * 0.28,
    h * 0.56,
    w * 0.34,
  );
  sunGlow.addColorStop(0, isRestore ? "rgba(255, 224, 152, 0.92)" : "rgba(255, 214, 156, 0.72)");
  sunGlow.addColorStop(0.35, isRestore ? "rgba(245, 148, 92, 0.4)" : "rgba(232, 146, 102, 0.28)");
  sunGlow.addColorStop(1, "rgba(232, 146, 102, 0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, w, h * 0.66);

  // Layered soft clouds
  const clouds = [
    { x: 0.18, y: 0.24, rx: 0.18, ry: 0.025, a: 0.22 },
    { x: 0.44, y: 0.33, rx: 0.22, ry: 0.022, a: 0.18 },
    { x: 0.76, y: 0.21, rx: 0.19, ry: 0.024, a: 0.15 },
    { x: 0.34, y: 0.44, rx: 0.26, ry: 0.018, a: 0.26 },
  ];
  for (const c of clouds) {
    ctx.fillStyle = `rgba(255, 216, 186, ${c.a})`;
    ctx.beginPath();
    ctx.ellipse(c.x * w, c.y * h, c.rx * w, c.ry * h, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Distant mountain ridge
  ctx.fillStyle = isRestore ? "#25314d" : "#343f58";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.6);
  ctx.lineTo(w * 0.1, h * 0.49);
  ctx.lineTo(w * 0.21, h * 0.54);
  ctx.lineTo(w * 0.35, h * 0.45);
  ctx.lineTo(w * 0.48, h * 0.53);
  ctx.lineTo(w * 0.6, h * 0.47);
  ctx.lineTo(w * 0.75, h * 0.55);
  ctx.lineTo(w, h * 0.51);
  ctx.lineTo(w, h * 0.62);
  ctx.closePath();
  ctx.fill();

  // 3. Ocean water + sunset reflection
  const sea = ctx.createLinearGradient(0, h * 0.6, 0, h);
  if (isRestore) {
    sea.addColorStop(0, "#1d3153");
    sea.addColorStop(0.45, "#152542");
    sea.addColorStop(1, "#0b1426");
  } else {
    sea.addColorStop(0, "#293b5a");
    sea.addColorStop(0.45, "#1d2d48");
    sea.addColorStop(1, "#121d30");
  }
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.6, w, h * 0.4);

  // Shimmering water ripples
  const rippleCount = variant === "original" ? 18 : is4x ? 78 : 44;
  for (let i = 0; i < rippleCount; i++) {
    const t = i / rippleCount;
    const y = h * (0.61 + t * 0.37);
    const spread = w * (0.04 + t * 0.19);
    const rx = w * 0.28 + Math.sin(i * 4.3) * spread * 0.45;
    const rw = (w * 0.02 + (1 - t) * w * 0.055) * (0.6 + ((i * 7) % 5) * 0.15);
    const rh = Math.max(1, (h / 428) * (1.1 + t * 1.4));
    ctx.fillStyle =
      i % 3 === 0
        ? `rgba(255, 206, 134, ${0.42 * (1 - t * 0.55)})`
        : `rgba(170, 202, 240, ${0.2 * (1 - t * 0.4)})`;
    ctx.fillRect(rx - rw / 2, y, rw, rh);
  }

  // 4. Rocky headland on right
  ctx.fillStyle = isRestore ? "#1a1f2b" : "#242a36";
  ctx.beginPath();
  ctx.moveTo(w * 0.49, h * 0.72);
  ctx.quadraticCurveTo(w * 0.56, h * 0.63, w * 0.68, h * 0.6);
  ctx.lineTo(w * 0.86, h * 0.59);
  ctx.lineTo(w, h * 0.64);
  ctx.lineTo(w, h);
  ctx.lineTo(w * 0.42, h);
  ctx.quadraticCurveTo(w * 0.45, h * 0.84, w * 0.49, h * 0.72);
  ctx.closePath();
  ctx.fill();

  // Rock facet highlights (shows sharp texture on 2x/4x)
  ctx.fillStyle = isRestore ? "#2f394e" : "#353e50";
  ctx.beginPath();
  ctx.moveTo(w * 0.55, h * 0.74);
  ctx.lineTo(w * 0.67, h * 0.63);
  ctx.lineTo(w * 0.76, h * 0.69);
  ctx.lineTo(w * 0.63, h * 0.83);
  ctx.closePath();
  ctx.fill();

  // Fine cliff ridges
  ctx.strokeStyle = "rgba(255, 205, 160, 0.18)";
  ctx.lineWidth = Math.max(1, w / 480);
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(w * (0.54 + i * 0.06), h * (0.69 + (i % 2) * 0.04));
    ctx.lineTo(w * (0.62 + i * 0.055), h * (0.63 + (i % 3) * 0.03));
    ctx.stroke();
  }

  // 5. Lighthouse tower (sharp architectural geometry + stripes + lantern room)
  const lx = w * 0.69;
  const baseY = h * 0.61;
  const topY = h * 0.25;
  const botW = w * 0.078;
  const topW = w * 0.044;

  // Lighthouse beam
  const beam = ctx.createLinearGradient(lx, topY, w * 0.04, h * 0.16);
  beam.addColorStop(0, isRestore ? "rgba(255, 238, 168, 0.52)" : "rgba(255, 232, 168, 0.38)");
  beam.addColorStop(1, "rgba(255, 232, 168, 0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(lx - topW * 0.4, topY - h * 0.02);
  ctx.lineTo(0, h * 0.06);
  ctx.lineTo(0, h * 0.34);
  ctx.lineTo(lx - topW * 0.4, topY + h * 0.02);
  ctx.closePath();
  ctx.fill();

  // Tower white body
  ctx.fillStyle = isRestore ? "#f8f7f2" : "#eae6dc";
  ctx.beginPath();
  ctx.moveTo(lx - botW / 2, baseY);
  ctx.lineTo(lx - topW / 2, topY);
  ctx.lineTo(lx + topW / 2, topY);
  ctx.lineTo(lx + botW / 2, baseY);
  ctx.closePath();
  ctx.fill();

  // Tower red bands (clipped inside tower trapezoid)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(lx - botW / 2, baseY);
  ctx.lineTo(lx - topW / 2, topY);
  ctx.lineTo(lx + topW / 2, topY);
  ctx.lineTo(lx + botW / 2, baseY);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = isRestore ? "#c9382b" : "#b8443a";
  const towerH = baseY - topY;
  ctx.fillRect(lx - botW, topY + towerH * 0.18, botW * 2, towerH * 0.17);
  ctx.fillRect(lx - botW, topY + towerH * 0.56, botW * 2, towerH * 0.18);

  // Cylinder shading on right half of tower
  const shade = ctx.createLinearGradient(lx - botW / 2, 0, lx + botW / 2, 0);
  shade.addColorStop(0, "rgba(255, 230, 195, 0.16)");
  shade.addColorStop(0.52, "rgba(0, 0, 0, 0)");
  shade.addColorStop(1, "rgba(12, 18, 34, 0.38)");
  ctx.fillStyle = shade;
  ctx.fillRect(lx - botW, topY, botW * 2, towerH);
  ctx.restore();

  // Gallery deck + crisp railing posts
  const railW = topW * 1.48;
  ctx.fillStyle = "#1f2736";
  ctx.fillRect(lx - railW / 2, topY - h * 0.012, railW, h * 0.016);
  ctx.strokeStyle = "#d9dee8";
  ctx.lineWidth = Math.max(1, w / 520);
  const railTop = topY - h * 0.032;
  ctx.strokeRect(lx - railW / 2, railTop, railW, h * 0.02);
  const posts = is4x ? 8 : 5;
  for (let p = 1; p < posts; p++) {
    const px = lx - railW / 2 + (railW * p) / posts;
    ctx.beginPath();
    ctx.moveTo(px, railTop);
    ctx.lineTo(px, topY - h * 0.012);
    ctx.stroke();
  }

  // Glowing lantern room + mullions
  const lanternW = topW * 0.84;
  const lanternH = h * 0.056;
  const lanternY = topY - h * 0.012 - lanternH;
  ctx.fillStyle = "#fff1b8";
  ctx.fillRect(lx - lanternW / 2, lanternY, lanternW, lanternH);
  ctx.strokeStyle = "#222938";
  ctx.lineWidth = Math.max(1, w / 520);
  ctx.strokeRect(lx - lanternW / 2, lanternY, lanternW, lanternH);
  for (let m = 1; m <= 3; m++) {
    const mx = lx - lanternW / 2 + (lanternW * m) / 4;
    ctx.beginPath();
    ctx.moveTo(mx, lanternY);
    ctx.lineTo(mx, lanternY + lanternH);
    ctx.stroke();
  }

  // Dome cap + lightning spire
  ctx.fillStyle = "#222938";
  ctx.beginPath();
  ctx.arc(lx, lanternY, lanternW * 0.54, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(lx, lanternY - lanternW * 0.54);
  ctx.lineTo(lx, lanternY - lanternW * 0.96);
  ctx.stroke();

  // Lighthouse windows along shaft
  for (const wy of [0.39, 0.78]) {
    const winW = w * 0.011;
    const winH = h * 0.028;
    const yPos = topY + towerH * wy;
    ctx.fillStyle = "#ffd68a";
    ctx.fillRect(lx - winW / 2, yPos, winW, winH);
    ctx.strokeStyle = "#1f2736";
    ctx.lineWidth = Math.max(1, w / 640);
    ctx.strokeRect(lx - winW / 2, yPos, winW, winH);
  }

  // 6. Keeper's cottage beside lighthouse with warm glowing window panes
  const cx = w * 0.78;
  const cy = h * 0.555;
  const cw = w * 0.11;
  const ch = h * 0.068;
  ctx.fillStyle = isRestore ? "#ece7dc" : "#dcd7cc";
  ctx.fillRect(cx, cy, cw, ch);
  ctx.fillStyle = "#2d3546";
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.01, cy);
  ctx.lineTo(cx + cw * 0.5, cy - h * 0.044);
  ctx.lineTo(cx + cw + w * 0.01, cy);
  ctx.closePath();
  ctx.fill();

  // Cottage windows with mullions
  for (const wx of [0.2, 0.58]) {
    const xPos = cx + cw * wx;
    const yPos = cy + ch * 0.28;
    const ww = cw * 0.22;
    const wh = ch * 0.42;
    ctx.fillStyle = "#ffcf73";
    ctx.fillRect(xPos, yPos, ww, wh);
    ctx.strokeStyle = "#2b3242";
    ctx.lineWidth = Math.max(1, w / 640);
    ctx.strokeRect(xPos, yPos, ww, wh);
    ctx.beginPath();
    ctx.moveTo(xPos + ww / 2, yPos);
    ctx.lineTo(xPos + ww / 2, yPos + wh);
    ctx.moveTo(xPos, yPos + wh / 2);
    ctx.lineTo(xPos + ww, yPos + wh / 2);
    ctx.stroke();
  }

  // 7. Small sailboat silhouette on left lake/sea (fine detail test)
  const bx = w * 0.23;
  const by = h * 0.695;
  ctx.fillStyle = "#162033";
  ctx.beginPath();
  ctx.moveTo(bx - w * 0.025, by);
  ctx.lineTo(bx + w * 0.028, by);
  ctx.lineTo(bx + w * 0.018, by + h * 0.015);
  ctx.lineTo(bx - w * 0.018, by + h * 0.015);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f4e6d2";
  ctx.beginPath();
  ctx.moveTo(bx, by - h * 0.075);
  ctx.lineTo(bx + w * 0.022, by - h * 0.005);
  ctx.lineTo(bx, by - h * 0.005);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#e3cdb4";
  ctx.beginPath();
  ctx.moveTo(bx - w * 0.004, by - h * 0.062);
  ctx.lineTo(bx - w * 0.02, by - h * 0.006);
  ctx.lineTo(bx - w * 0.004, by - h * 0.006);
  ctx.closePath();
  ctx.fill();
}

export interface SampleAssets {
  original: { url: string; width: number; height: number };
  results: Record<EnhanceModeId, EnhancedResult>;
}

let cachedSamples: SampleAssets | null = null;

function renderCanvasDataUrl(
  width: number,
  height: number,
  variant: "original" | EnhanceModeId,
): string {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  if (variant === "original") {
    // Draw at very low resolution first, then scale up with blur + grain to simulate a degraded low-res source
    const tiny = document.createElement("canvas");
    tiny.width = 112;
    tiny.height = 75;
    const tctx = tiny.getContext("2d");
    if (tctx) {
      drawCoastalLighthouseScene(tctx, tiny.width, tiny.height, "original");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "low";
      ctx.filter = "blur(1.4px) saturate(0.84) contrast(0.92)";
      ctx.drawImage(tiny, 0, 0, width, height);
      ctx.filter = "none";

      // Subtle organic sensor grain (non-periodic 2D hash)
      const imgData = ctx.getImageData(0, 0, width, height);
      const data = imgData.data;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;
          const h1 = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
          const n = (h1 - Math.floor(h1) - 0.5) * 18;
          data[i] = Math.max(0, Math.min(255, data[i] + n));
          data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
          data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }
  } else {
    drawCoastalLighthouseScene(ctx, width, height, variant);
  }

  return canvas.toDataURL("image/png");
}

export function getSampleAssets(): SampleAssets {
  if (cachedSamples) return cachedSamples;

  const origW = 320;
  const origH = 214;
  cachedSamples = {
    original: {
      url: renderCanvasDataUrl(origW, origH, "original"),
      width: origW,
      height: origH,
    },
    results: {
      "upscale-2x": {
        url: renderCanvasDataUrl(origW * 2, origH * 2, "upscale-2x"),
        width: origW * 2,
        height: origH * 2,
      },
      "upscale-4x": {
        url: renderCanvasDataUrl(origW * 4, origH * 4, "upscale-4x"),
        width: origW * 4,
        height: origH * 4,
      },
      restore: {
        url: renderCanvasDataUrl(origW * 4, origH * 4, "restore"),
        width: origW * 4,
        height: origH * 4,
      },
    },
  };
  return cachedSamples;
}

/**
 * Real canvas-based upscaling + unsharp-mask pass for user-uploaded images.
 */
export async function enhanceUploadedImage(
  src: string,
  modeId: EnhanceModeId,
  scale: number,
): Promise<EnhancedResult> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Failed to decode uploaded image"));
    el.src = src;
  });

  const targetW = Math.min(2048, Math.max(1, img.naturalWidth * scale));
  const targetH = Math.min(2048, Math.max(1, img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.filter =
    modeId === "restore"
      ? "contrast(1.1) saturate(1.12) brightness(1.02)"
      : modeId === "upscale-4x"
        ? "contrast(1.07) saturate(1.06)"
        : "contrast(1.04) saturate(1.03)";
  ctx.drawImage(img, 0, 0, targetW, targetH);
  ctx.filter = "none";

  // Lightweight unsharp pass (skip for huge canvases to keep frame smooth)
  if (targetW * targetH <= 1_600_000) {
    const srcData = ctx.getImageData(0, 0, targetW, targetH);
    const out = ctx.createImageData(targetW, targetH);
    const s = srcData.data;
    const d = out.data;
    const amount = modeId === "restore" ? 0.55 : modeId === "upscale-4x" ? 0.45 : 0.3;

    for (let y = 1; y < targetH - 1; y++) {
      for (let x = 1; x < targetW - 1; x++) {
        const i = (y * targetW + x) * 4;
        for (let c = 0; c < 3; c++) {
          const center = s[i + c];
          const avg =
            (s[i - 4 + c] +
              s[i + 4 + c] +
              s[i - targetW * 4 + c] +
              s[i + targetW * 4 + c]) *
            0.25;
          d[i + c] = Math.max(0, Math.min(255, center + (center - avg) * amount));
        }
        d[i + 3] = s[i + 3];
      }
    }
    ctx.putImageData(out, 0, 0);
  }

  return {
    url: canvas.toDataURL("image/png"),
    width: targetW,
    height: targetH,
  };
}
