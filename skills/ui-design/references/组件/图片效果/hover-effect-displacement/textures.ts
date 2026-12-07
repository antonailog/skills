export type DisplacementKey = "clouds" | "stripes" | "ripples";

function valueNoise2D(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const hash = (ix: number, iy: number) => {
    const n = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * valueNoise2D(x * freq, y * freq, i * 19 + 3);
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

export function createDisplacementMap(kind: DisplacementKey): string {
  if (typeof document === "undefined") return "";
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      let val = 0.5;
      if (kind === "clouds") {
        val = fbm(u * 6, v * 6);
      } else if (kind === "stripes") {
        const wave = Math.sin((u * 14 + v * 4 + fbm(u * 5, v * 5) * 1.4) * Math.PI);
        val = wave * 0.5 + 0.5;
      } else {
        const dx = u - 0.5;
        const dy = v - 0.5;
        const dist = Math.hypot(dx, dy);
        val = Math.sin(dist * 34 - fbm(u * 4, v * 4) * 2.0) * 0.5 + 0.5;
      }
      const byte = Math.max(0, Math.min(255, Math.round(val * 255)));
      const idx = (y * size + x) * 4;
      data[idx] = byte;
      data[idx + 1] = byte;
      data[idx + 2] = byte;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

export function createEditorialImages(): { image1: string; image2: string } {
  if (typeof document === "undefined") return { image1: "", image2: "" };
  const w = 960;
  const h = 640;

  // Image 1: Golden Hour Canyon & Sunlit Architecture
  const c1 = document.createElement("canvas");
  c1.width = w;
  c1.height = h;
  const g1 = c1.getContext("2d");
  if (g1) {
    const bg = g1.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#1c120d");
    bg.addColorStop(0.42, "#9a3412");
    bg.addColorStop(0.76, "#f59e0b");
    bg.addColorStop(1, "#fef3c7");
    g1.fillStyle = bg;
    g1.fillRect(0, 0, w, h);

    const orb = g1.createRadialGradient(w * 0.68, h * 0.34, 16, w * 0.68, h * 0.34, 240);
    orb.addColorStop(0, "#fffbeb");
    orb.addColorStop(0.35, "rgba(253, 224, 71, 0.85)");
    orb.addColorStop(1, "rgba(234, 88, 12, 0)");
    g1.fillStyle = orb;
    g1.fillRect(0, 0, w, h);

    // Sculptural sandstone arches
    g1.fillStyle = "#29150e";
    g1.beginPath();
    g1.moveTo(0, h);
    g1.lineTo(0, h * 0.28);
    g1.quadraticCurveTo(w * 0.25, h * 0.14, w * 0.38, h * 0.52);
    g1.lineTo(w * 0.38, h);
    g1.closePath();
    g1.fill();

    g1.fillStyle = "#431407";
    g1.beginPath();
    g1.moveTo(w * 0.14, h);
    g1.quadraticCurveTo(w * 0.45, h * 0.48, w * 0.82, h * 0.68);
    g1.lineTo(w, h * 0.6);
    g1.lineTo(w, h);
    g1.closePath();
    g1.fill();

    g1.fillStyle = "#c2410c";
    g1.beginPath();
    g1.moveTo(w * 0.34, h);
    g1.quadraticCurveTo(w * 0.66, h * 0.64, w, h * 0.78);
    g1.lineTo(w, h);
    g1.closePath();
    g1.fill();

    // Minimalist architectural window monolith
    g1.fillStyle = "#1c1917";
    g1.fillRect(w * 0.1, h * 0.42, 130, 290);
    g1.fillStyle = "#fde68a";
    g1.beginPath();
    g1.arc(w * 0.1 + 65, h * 0.54, 34, Math.PI, 0);
    g1.lineTo(w * 0.1 + 99, h * 0.74);
    g1.lineTo(w * 0.1 + 31, h * 0.74);
    g1.closePath();
    g1.fill();

    g1.fillStyle = "rgba(255, 251, 235, 0.85)";
    g1.font = "600 18px ui-monospace, SFMono-Regular, Menlo, monospace";
    g1.fillText("01 / SOLAR MONOLITH", 36, 48);
  }

  // Image 2: Midnight Indigo & Bioluminescent Emerald Pavilion
  const c2 = document.createElement("canvas");
  c2.width = w;
  c2.height = h;
  const g2 = c2.getContext("2d");
  if (g2) {
    const bg = g2.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#020617");
    bg.addColorStop(0.45, "#0f172a");
    bg.addColorStop(0.78, "#0e7490");
    bg.addColorStop(1, "#34d399");
    g2.fillStyle = bg;
    g2.fillRect(0, 0, w, h);

    const aurora = g2.createRadialGradient(w * 0.32, h * 0.32, 20, w * 0.32, h * 0.32, 320);
    aurora.addColorStop(0, "rgba(103, 232, 249, 0.95)");
    aurora.addColorStop(0.45, "rgba(56, 189, 248, 0.35)");
    aurora.addColorStop(1, "rgba(15, 23, 42, 0)");
    g2.fillStyle = aurora;
    g2.fillRect(0, 0, w, h);

    const magenta = g2.createRadialGradient(w * 0.78, h * 0.42, 10, w * 0.78, h * 0.42, 260);
    magenta.addColorStop(0, "rgba(232, 121, 249, 0.75)");
    magenta.addColorStop(1, "rgba(15, 23, 42, 0)");
    g2.fillStyle = magenta;
    g2.fillRect(0, 0, w, h);

    // Glass ribbons
    g2.strokeStyle = "rgba(224, 242, 254, 0.82)";
    g2.lineWidth = 22;
    g2.lineCap = "round";
    g2.beginPath();
    g2.moveTo(-40, h * 0.72);
    g2.bezierCurveTo(w * 0.25, h * 0.18, w * 0.62, h * 0.85, w + 40, h * 0.22);
    g2.stroke();

    g2.strokeStyle = "rgba(52, 211, 153, 0.68)";
    g2.lineWidth = 10;
    g2.beginPath();
    g2.moveTo(-40, h * 0.8);
    g2.bezierCurveTo(w * 0.28, h * 0.3, w * 0.65, h * 0.92, w + 40, h * 0.32);
    g2.stroke();

    // Horizon reflections
    g2.fillStyle = "rgba(2, 6, 23, 0.68)";
    g2.fillRect(0, h * 0.68, w, h * 0.32);
    for (let i = 0; i < 12; i++) {
      g2.fillStyle = i % 2 === 0 ? "rgba(103, 232, 249, 0.45)" : "rgba(167, 243, 208, 0.35)";
      g2.fillRect(w * 0.18 + i * 24, h * 0.73 + i * 13, 240 - i * 14, 3.5);
    }

    g2.fillStyle = "rgba(224, 242, 254, 0.9)";
    g2.font = "600 18px ui-monospace, SFMono-Regular, Menlo, monospace";
    g2.fillText("02 / CYAN NOCTURNE", 36, 48);
  }

  return {
    image1: c1.toDataURL("image/png"),
    image2: c2.toDataURL("image/png"),
  };
}
