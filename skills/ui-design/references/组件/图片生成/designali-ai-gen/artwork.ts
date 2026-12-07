// Dynamic offscreen canvas generator for designali-ai-gen
// Synthesizes portrait / video / 3D avatar preview artwork reflecting the user's selected
// Style, Background, Lighting, Aspect Ratio, and Pose parameters without external image URLs.

export interface GenParams {
  mode: "image" | "video" | "avatar";
  model: string;
  resolution: string;
  style: string;
  background: string;
  lighting: string;
  aspectRatio: string;
  pose: string;
  seed: number;
}

function getDimensions(aspectRatio: string): [number, number] {
  if (aspectRatio.startsWith("16:9")) return [640, 360];
  if (aspectRatio.startsWith("4:5")) return [480, 600];
  if (aspectRatio.startsWith("3:4")) return [480, 640];
  return [512, 512];
}

export function renderDesignaliPreview(params: GenParams): string {
  if (typeof document === "undefined") return "";
  const [w, h] = getDimensions(params.aspectRatio);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // 1. Background fill based on user selection
  if (params.background === "Transparent") {
    const sq = 16;
    for (let y = 0; y < h; y += sq) {
      for (let x = 0; x < w; x += sq) {
        ctx.fillStyle = ((x / sq + y / sq) | 0) % 2 === 0 ? "#e5e7eb" : "#f9fafb";
        ctx.fillRect(x, y, sq, sq);
      }
    }
  } else {
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    if (params.background === "Gradient") {
      bgGrad.addColorStop(0, params.seed % 2 === 0 ? "#312e81" : "#581c87");
      bgGrad.addColorStop(0.55, params.seed % 2 === 0 ? "#7e22ce" : "#be185d");
      bgGrad.addColorStop(1, "#ec4899");
    } else if (params.background === "Solid Color") {
      bgGrad.addColorStop(0, "#1e3a8a");
      bgGrad.addColorStop(1, "#1e40af");
    } else if (params.background === "Outdoor") {
      bgGrad.addColorStop(0, "#7dd3fc");
      bgGrad.addColorStop(0.55, "#bae6fd");
      bgGrad.addColorStop(1, "#6ee7b7");
    } else if (params.background === "Office") {
      bgGrad.addColorStop(0, "#334155");
      bgGrad.addColorStop(0.5, "#475569");
      bgGrad.addColorStop(1, "#1e293b");
    } else {
      // Studio blue backdrop matching the default prompt
      bgGrad.addColorStop(0, params.seed % 2 === 0 ? "#1d4ed8" : "#0369a1");
      bgGrad.addColorStop(0.55, params.seed % 2 === 0 ? "#2563eb" : "#0284c7");
      bgGrad.addColorStop(1, "#1e3a8a");
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);
  }

  // 2. Lighting aura
  const lightX = params.lighting === "Dramatic" ? w * 0.22 : params.lighting === "Natural" ? w * 0.78 : w * 0.5;
  const lightY = params.lighting === "Dramatic" ? h * 0.26 : h * 0.32;
  const lightGlow = ctx.createRadialGradient(lightX, lightY, 12, lightX, lightY, Math.max(w, h) * 0.65);
  if (params.lighting === "Dramatic") {
    lightGlow.addColorStop(0, "rgba(244, 114, 182, 0.55)");
    lightGlow.addColorStop(0.5, "rgba(56, 189, 248, 0.2)");
    lightGlow.addColorStop(1, "rgba(0, 0, 0, 0.45)");
  } else if (params.lighting === "Natural") {
    lightGlow.addColorStop(0, "rgba(254, 243, 199, 0.65)");
    lightGlow.addColorStop(0.6, "rgba(253, 186, 116, 0.16)");
    lightGlow.addColorStop(1, "rgba(15, 23, 42, 0.15)");
  } else if (params.lighting === "Soft") {
    lightGlow.addColorStop(0, "rgba(255, 255, 255, 0.35)");
    lightGlow.addColorStop(1, "rgba(15, 23, 42, 0.15)");
  } else {
    // Studio key light
    lightGlow.addColorStop(0, "rgba(224, 242, 254, 0.48)");
    lightGlow.addColorStop(0.55, "rgba(147, 197, 253, 0.12)");
    lightGlow.addColorStop(1, "rgba(15, 23, 42, 0.35)");
  }
  ctx.fillStyle = lightGlow;
  ctx.fillRect(0, 0, w, h);

  // 3. Stylized Portrait / 3D Avatar / Video Subject
  const cx = w * 0.5;
  const scale = params.pose === "Headshot" ? 1.16 : params.pose === "Full Body" ? 0.78 : 0.96;
  const headY = h * (params.pose === "Full Body" ? 0.34 : 0.42);
  const headR = Math.min(w, h) * 0.17 * scale;

  // Rim halo behind subject
  const rim = ctx.createRadialGradient(cx, headY, headR * 0.5, cx, headY, headR * 2.4);
  rim.addColorStop(0, params.style === "Artistic" ? "rgba(232, 121, 249, 0.48)" : "rgba(255, 255, 255, 0.35)");
  rim.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, w, h);

  // Shoulders / jacket
  const coatGrad = ctx.createLinearGradient(cx - headR * 2, headY + headR, cx + headR * 2, h);
  if (params.style === "Vintage") {
    coatGrad.addColorStop(0, "#78350f");
    coatGrad.addColorStop(1, "#451a03");
  } else if (params.style === "Artistic") {
    coatGrad.addColorStop(0, "#6d28d9");
    coatGrad.addColorStop(0.5, "#4c1d95");
    coatGrad.addColorStop(1, "#1e1b4b");
  } else if (params.style === "Casual") {
    coatGrad.addColorStop(0, "#0f766e");
    coatGrad.addColorStop(1, "#134e4a");
  } else {
    coatGrad.addColorStop(0, "#1e293b");
    coatGrad.addColorStop(1, "#0f172a");
  }
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.ellipse(cx, headY + headR * 2.35, headR * 1.95, headR * 1.6, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(cx + headR * 1.95, h);
  ctx.lineTo(cx - headR * 1.95, h);
  ctx.closePath();
  ctx.fill();

  // Collar accent
  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.beginPath();
  ctx.moveTo(cx - headR * 0.38, headY + headR * 1.02);
  ctx.lineTo(cx, headY + headR * 1.65);
  ctx.lineTo(cx + headR * 0.38, headY + headR * 1.02);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = "#e6b89c";
  ctx.fillRect(cx - headR * 0.28, headY + headR * 0.72, headR * 0.56, headR * 0.45);

  // Stylized head / 3D clay avatar sphere
  const skinGrad = ctx.createRadialGradient(
    cx - headR * 0.28,
    headY - headR * 0.28,
    headR * 0.1,
    cx,
    headY,
    headR * 1.15,
  );
  if (params.mode === "avatar") {
    skinGrad.addColorStop(0, "#fef3c7");
    skinGrad.addColorStop(0.6, "#f5c29b");
    skinGrad.addColorStop(1, "#c48466");
  } else {
    skinGrad.addColorStop(0, "#f9d6be");
    skinGrad.addColorStop(0.65, "#e2a988");
    skinGrad.addColorStop(1, "#a66c54");
  }
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.ellipse(cx, headY, headR * 0.84, headR * 1.02, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted hair silhouette
  ctx.fillStyle = params.seed % 2 === 0 ? "#1f2430" : "#3b2316";
  ctx.beginPath();
  ctx.ellipse(cx, headY - headR * 0.34, headR * 0.9, headR * 0.72, 0, Math.PI * 0.92, Math.PI * 2.08);
  ctx.quadraticCurveTo(cx + headR * 0.85, headY - headR * 0.05, cx + headR * 0.68, headY - headR * 0.25);
  ctx.quadraticCurveTo(cx, headY - headR * 0.55, cx - headR * 0.76, headY - headR * 0.16);
  ctx.closePath();
  ctx.fill();

  // Minimal editorial eyewear / specular highlight for artistic/3D feel
  if (params.mode === "avatar" || params.style === "Artistic") {
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx - headR * 0.28, headY - headR * 0.02, headR * 0.2, 0, Math.PI * 2);
    ctx.arc(cx + headR * 0.28, headY - headR * 0.02, headR * 0.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Vintage sepia grain overlay if style === Vintage
  if (params.style === "Vintage") {
    ctx.fillStyle = "rgba(180, 125, 65, 0.22)";
    ctx.fillRect(0, 0, w, h);
  }

  // Artistic paint accent strokes
  if (params.style === "Artistic") {
    ctx.strokeStyle = "rgba(244, 114, 182, 0.35)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, headY + headR * 0.2, headR * 1.55, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  return canvas.toDataURL("image/png");
}
