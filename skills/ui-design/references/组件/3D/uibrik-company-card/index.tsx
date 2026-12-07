// 自建仿制：参考 https://uibrik.com/components/company-card，不是原作代码
// 使用 Three.js WebGL 实体倒角厚卡几何 + 自定义光学着色器（等高线浮雕、全息微闪、隐藏水印、光栅衍射、彩虹色散厚边、点击波纹）

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RotateCw, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

type MaterialPresetKey = "obsidian" | "gold" | "lenticular" | "pearl";

interface MaterialPreset {
  key: MaterialPresetKey;
  label: string;
  fromHex: string;
  toHex: string;
  accentHex: string;
  foilHex: string;
  edgeStrength: number;
  glitterAmount: number;
  holoStrength: number;
  lenticular: number;
  pearl: number;
  grain: number;
}

const PRESETS: Record<MaterialPresetKey, MaterialPreset> = {
  obsidian: {
    key: "obsidian",
    label: "Obsidian 闪粉",
    fromHex: "#03020d",
    toHex: "#5a2ee8",
    accentHex: "#9b7cff",
    foilHex: "#e673ff",
    edgeStrength: 1.0,
    glitterAmount: 1.0,
    holoStrength: 0.95,
    lenticular: 0.0,
    pearl: 0.16,
    grain: 0.55,
  },
  gold: {
    key: "gold",
    label: "Gold 烫金",
    fromHex: "#0c0905",
    toHex: "#493110",
    accentHex: "#f5c55a",
    foilHex: "#ffd977",
    edgeStrength: 0.72,
    glitterAmount: 0.45,
    holoStrength: 0.35,
    lenticular: 0.0,
    pearl: 0.1,
    grain: 0.68,
  },
  lenticular: {
    key: "lenticular",
    label: "Lenticular 光栅",
    fromHex: "#060918",
    toHex: "#20398c",
    accentHex: "#42b8e8",
    foilHex: "#7ef9ff",
    edgeStrength: 1.12,
    glitterAmount: 0.25,
    holoStrength: 0.85,
    lenticular: 0.62,
    pearl: 0.18,
    grain: 0.35,
  },
  pearl: {
    key: "pearl",
    label: "Pearl 珠光",
    fromHex: "#151226",
    toHex: "#7b65d9",
    accentHex: "#e6b8ff",
    foilHex: "#ffe6ff",
    edgeStrength: 0.95,
    glitterAmount: 0.5,
    holoStrength: 0.75,
    lenticular: 0.0,
    pearl: 0.82,
    grain: 0.42,
  },
};

const PRESET_TABS = (Object.values(PRESETS) as MaterialPreset[]).map((p) => ({
  key: p.key,
  label: p.label,
}));

// 生成卡面主纹理（文字层）与工艺遮罩纹理（R=等高线, G=箔印Logo, B=隐藏大水印）
function createCardTextures() {
  const W = 1280;
  const H = 768;

  // 1. 文字排版纹理（透明底，方便叠加在着色器光学表面之上）
  const textCanvas = document.createElement("canvas");
  textCanvas.width = W;
  textCanvas.height = H;
  const tctx = textCanvas.getContext("2d")!;
  tctx.clearRect(0, 0, W, H);

  // 品牌名 + 标语
  tctx.fillStyle = "rgba(255,255,255,0.96)";
  tctx.font = '600 44px -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif';
  tctx.fillText("Halcyon", 214, 174);

  tctx.fillStyle = "rgba(232,226,255,0.78)";
  tctx.font = '400 28px -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif';
  tctx.fillText("Instruments for quiet work", 214, 218);

  // 右上角城市
  tctx.textAlign = "right";
  tctx.fillStyle = "rgba(242,238,255,0.82)";
  tctx.font = '400 27px -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif';
  tctx.fillText("San Francisco", W - 76, 166);

  // 左下角姓名 + 职位
  tctx.textAlign = "left";
  tctx.fillStyle = "rgba(255,255,255,0.96)";
  tctx.font = '600 40px -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif';
  tctx.fillText("Ava Moreno", 76, H - 150);

  tctx.fillStyle = "rgba(225,220,248,0.72)";
  tctx.font = '400 28px -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif';
  tctx.fillText("Head of Design", 76, H - 104);

  // 右下角联系方式
  tctx.textAlign = "right";
  tctx.fillStyle = "rgba(240,234,255,0.82)";
  tctx.font = '400 26px -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif';
  tctx.fillText("halcyon.studio", W - 76, H - 182);
  tctx.fillText("ava@halcyon.studio", W - 76, H - 138);
  tctx.fillText("+1 415 555 0142", W - 76, H - 94);

  // 2. 光学工艺遮罩纹理（R = 地形等高线，G = 左上角 Orbit 箔印徽标，B = 右侧隐藏大水印）
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = W;
  maskCanvas.height = H;
  const mctx = maskCanvas.getContext("2d")!;
  mctx.fillStyle = "#000000";
  mctx.fillRect(0, 0, W, H);

  // R 通道：用平滑标量场的等值线生成自然地形等高线（marching squares 风格的平滑多频场）
  const gridW = 320;
  const gridH = 192;
  const field = new Float32Array(gridW * gridH);
  for (let y = 0; y < gridH; y++) {
    const ny = y / gridH;
    for (let x = 0; x < gridW; x++) {
      const nx = x / gridW;
      const v =
        Math.sin(nx * 5.2 + Math.cos(ny * 4.1) * 1.15) * 0.48 +
        Math.cos(ny * 6.3 - Math.sin(nx * 3.7) * 1.25) * 0.42 +
        Math.sin((nx * 1.2 + ny * 0.9) * 8.4) * 0.24 +
        Math.cos((nx * 0.8 - ny * 1.3) * 11.2) * 0.14;
      field[y * gridW + x] = v;
    }
  }
  const contourCanvas = document.createElement("canvas");
  contourCanvas.width = gridW;
  contourCanvas.height = gridH;
  const cctx = contourCanvas.getContext("2d")!;
  const img = cctx.createImageData(gridW, gridH);
  const levels = 7;
  for (let y = 1; y < gridH - 1; y++) {
    for (let x = 1; x < gridW - 1; x++) {
      const i = y * gridW + x;
      const val = field[i] * levels;
      const gx = (field[i + 1] - field[i - 1]) * levels * 0.5;
      const gy = (field[i + gridW] - field[i - gridW]) * levels * 0.5;
      const grad = Math.hypot(gx, gy) + 1e-4;
      const frac = Math.abs(val - Math.round(val));
      const dist = frac / grad;
      const line = Math.max(0, 1 - dist * 1.55);
      // 左侧到中右侧柔和渐隐，和原图地形线疏密一致
      const fade = Math.max(0, 1 - Math.max(0, x / gridW - 0.56) * 2.4);
      const strength = Math.round(Math.min(1, line * line * fade) * 255);
      const idx = i * 4;
      img.data[idx] = strength;
      img.data[idx + 1] = 0;
      img.data[idx + 2] = 0;
      img.data[idx + 3] = 255;
    }
  }
  cctx.putImageData(img, 0, 0);
  mctx.drawImage(contourCanvas, 0, 0, W, H);

  // G 通道：左上角 Orbit 箔印 Logo（圆环 + 右上卫星圆点）
  mctx.globalCompositeOperation = "lighter";
  mctx.strokeStyle = "#00ff00";
  mctx.lineWidth = 14;
  mctx.beginPath();
  mctx.arc(124, 180, 34, 0, Math.PI * 2);
  mctx.stroke();

  mctx.fillStyle = "#00ff00";
  mctx.beginPath();
  mctx.arc(152, 152, 12, 0, Math.PI * 2);
  mctx.fill();

  // B 通道：右侧隐藏大 Orbit 水印（倾斜受光时浮现）
  mctx.strokeStyle = "#0000ff";
  mctx.lineWidth = 42;
  mctx.beginPath();
  mctx.arc(W * 0.72, H * 0.56, 124, 0, Math.PI * 2);
  mctx.stroke();

  mctx.fillStyle = "#0000ff";
  mctx.beginPath();
  mctx.arc(W * 0.72 + 102, H * 0.56 - 98, 40, 0, Math.PI * 2);
  mctx.fill();

  // 3. 背面纹理（翻转查看厚边和背面时呈现）
  const backCanvas = document.createElement("canvas");
  backCanvas.width = W;
  backCanvas.height = H;
  const bctx = backCanvas.getContext("2d")!;
  const bGrad = bctx.createLinearGradient(0, 0, W, H);
  bGrad.addColorStop(0, "#090812");
  bGrad.addColorStop(1, "#1c1538");
  bctx.fillStyle = bGrad;
  bctx.fillRect(0, 0, W, H);

  // 背面居中细 Orbit 标志
  bctx.strokeStyle = "rgba(216,198,255,0.45)";
  bctx.lineWidth = 10;
  bctx.beginPath();
  bctx.arc(W / 2, H / 2 - 18, 48, 0, Math.PI * 2);
  bctx.stroke();
  bctx.fillStyle = "rgba(216,198,255,0.6)";
  bctx.beginPath();
  bctx.arc(W / 2 + 39, H / 2 - 57, 15, 0, Math.PI * 2);
  bctx.fill();

  bctx.textAlign = "center";
  bctx.fillStyle = "rgba(220,214,242,0.52)";
  bctx.font = '500 22px -apple-system, BlinkMacSystemFont, "Inter", monospace';
  bctx.fillText("HALCYON STUDIO  ·  EDITION 042 / 500", W / 2, H - 78);

  const textTex = new THREE.CanvasTexture(textCanvas);
  textTex.colorSpace = THREE.SRGBColorSpace;
  textTex.anisotropy = 8;

  const maskTex = new THREE.CanvasTexture(maskCanvas);
  maskTex.anisotropy = 8;

  const backTex = new THREE.CanvasTexture(backCanvas);
  backTex.colorSpace = THREE.SRGBColorSpace;
  backTex.anisotropy = 8;

  return { textTex, maskTex, backTex };
}

function createRoundedCardShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

const FRONT_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vPosW = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRONT_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;

  uniform sampler2D uTextMap;
  uniform sampler2D uMaskMap;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec3 uColorFrom;
  uniform vec3 uColorTo;
  uniform vec3 uAccent;
  uniform vec3 uFoil;
  uniform float uGlitterAmount;
  uniform float uHoloStrength;
  uniform float uLenticular;
  uniform float uPearl;
  uniform float uGrain;
  uniform vec2 uRippleCenter;
  uniform float uRippleAge;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  vec3 rainbow(float t) {
    return 0.55 + 0.45 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
  }

  void main() {
    vec2 uv = vUv;
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vPosW);

    // 交互波纹法线扰动
    float rippleGlow = 0.0;
    if (uRippleAge >= 0.0 && uRippleAge < 1.35) {
      float dist = length((uv - uRippleCenter) * vec2(1.66, 1.0));
      float waveFront = uRippleAge * 1.15;
      float ring = exp(-pow((dist - waveFront) * 14.0, 2.0)) * (1.0 - uRippleAge / 1.35);
      rippleGlow = ring * 0.28;
      N = normalize(N + vec3((uv - uRippleCenter) * ring * 0.45, 0.0));
    }

    // 主光源随指针缓慢扫过卡面
    vec3 L = normalize(vec3(uPointer.x * 2.1 + 0.65, uPointer.y * 1.6 + 0.55, 2.2));
    vec3 H = normalize(L + V);
    float ndl = max(dot(N, L), 0.0);
    float ndv = max(dot(N, V), 0.0);
    float spec = pow(max(dot(N, H), 0.0), 28.0);
    float broadSpec = pow(max(dot(N, H), 0.0), 6.0);
    float fresnel = pow(1.0 - ndv, 3.0);

    // 125° 对角基础渐变（Obsidian -> Violet 或其他预设）
    float gradT = clamp(uv.x * 0.78 + (1.0 - uv.y) * 0.36 - 0.1, 0.0, 1.0);
    gradT = smoothstep(0.0, 1.0, gradT);
    vec3 base = mix(uColorFrom, uColorTo, gradT);

    // 右侧柔和环境高光漫射（对齐 uibrik-company-card-1.png 右侧亮紫晕）
    vec2 glowCenter = vec2(0.84 + uPointer.x * 0.14, 0.52 + uPointer.y * 0.14);
    float rightGlow = exp(-dot((uv - glowCenter) * vec2(1.4, 1.05), (uv - glowCenter) * vec2(1.4, 1.05)) * 2.9);
    base += mix(uAccent, vec3(0.74, 0.82, 1.0), 0.3) * rightGlow * (0.34 + broadSpec * 0.26);

    // 材质细颗粒质感（Grain）
    float microGrain = (hash21(floor(uv * vec2(680.0, 410.0))) - 0.5) * 0.045 * uGrain;
    base += microGrain;

    // 读取工艺遮罩
    vec3 mask = texture2D(uMaskMap, uv).rgb;
    float contour = mask.r;
    float foilLogo = mask.g;
    float hiddenMark = mask.b;

    // 地形等高线浮雕（克制细腻，不抢文字层级）
    vec3 contourColor = mix(uAccent, vec3(1.0), 0.45);
    base += contourColor * contour * (0.075 + broadSpec * 0.13 + fresnel * 0.08);

    // 右侧隐藏 Orbit 水印（随光扫过若隐若现）
    float hiddenLight = smoothstep(0.2, 0.95, rightGlow + broadSpec * 0.6);
    vec3 hiddenCol = mix(uAccent, rainbow(uv.x * 0.8 + uPointer.x * 0.5), 0.22 * uHoloStrength);
    base = mix(base, base + hiddenCol * 0.16, hiddenMark * (0.3 + hiddenLight * 0.6));

    // 光栅衍射（Lenticular 模式）
    if (uLenticular > 0.01) {
      float ribPhase = uv.x * 190.0 + uPointer.x * 16.0 + uTime * 0.6;
      float rib = 0.5 + 0.5 * sin(ribPhase);
      vec3 prism = rainbow(uv.x * 1.4 - uv.y * 0.4 + uPointer.x * 0.85 + rib * 0.15);
      base += prism * (0.1 + 0.18 * rib) * (0.38 + broadSpec * 0.72) * uLenticular;
    }

    // 珠光虹彩（Pearl 模式）
    if (uPearl > 0.01) {
      vec3 pearlShift = rainbow(ndv * 1.15 + uv.x * 0.35 + uPointer.x * 0.35 + 0.62);
      base = mix(base, base + pearlShift * 0.34, (0.28 + fresnel * 0.72) * uPearl);
    }

    // 全息微闪颗粒（Holo Glitter：稀疏高光星点随视角闪烁）
    if (uGlitterAmount > 0.01) {
      vec2 cell = floor(uv * vec2(175.0, 108.0));
      vec2 f = fract(uv * vec2(175.0, 108.0)) - 0.5;
      float rnd = hash21(cell);
      float rnd2 = hash21(cell + 19.7);
      if (rnd > 0.962) {
        float twinkle = 0.5 + 0.5 * sin(uPointer.x * 12.0 + uPointer.y * 9.0 + rnd2 * 40.0 + uTime * 1.8);
        float star = smoothstep(0.26, 0.0, length(f)) * pow(twinkle, 2.2);
        vec3 sparkCol = mix(vec3(1.0), rainbow(rnd2 + uPointer.x * 0.5), 0.55);
        // 右侧亮区微闪更明显，呼应参考图右上/右侧星点
        float region = 0.25 + 0.75 * smoothstep(0.25, 0.95, uv.x);
        base += sparkCol * star * 1.15 * uGlitterAmount * region;
      }
    }

    // 斜向全息扫光带
    float diag = uv.x * 0.85 + uv.y * 0.55 - (uPointer.x * 0.55 + uPointer.y * 0.35);
    float holoBand = exp(-pow((diag - 0.68) * 3.6, 2.0));
    vec3 holoSpec = rainbow(diag * 1.5 + uPointer.x * 0.6);
    base += holoSpec * holoBand * 0.14 * uHoloStrength * (0.4 + spec * 1.2);

    // 表面菲涅尔高光与镜面扫光 + 波纹高光
    base += vec3(0.86, 0.9, 1.0) * spec * 0.24;
    base += vec3(0.75, 0.82, 1.0) * fresnel * 0.14;
    base += uAccent * rippleGlow;

    // 左上角 Orbit 箔印徽标（带高光渐变与金属闪烁）
    if (foilLogo > 0.05) {
      float foilAngle = uv.x * 4.5 + uv.y * 3.5 + uPointer.x * 2.2 + uPointer.y * 1.6;
      vec3 foilGrad = mix(uFoil, rainbow(foilAngle * 0.35 + 0.75), 0.45 * uHoloStrength);
      float foilSpark = 0.78 + 0.55 * pow(max(0.0, sin(foilAngle * 3.2)), 4.0) + spec * 0.7;
      vec3 foilColor = foilGrad * foilSpark;
      base = mix(base, foilColor, clamp(foilLogo, 0.0, 1.0));
    }

    // 叠加清晰文字层
    vec4 textSample = texture2D(uTextMap, uv);
    vec3 finalCol = mix(base, textSample.rgb, textSample.a);

    // 细微内边缘亮线
    float edgeMask = max(
      smoothstep(0.022, 0.0, min(uv.x, 1.0 - uv.x)),
      smoothstep(0.036, 0.0, min(uv.y, 1.0 - uv.y))
    );
    finalCol += rainbow(uv.x * 1.6 + uv.y * 1.2 + uPointer.x * 0.9) * edgeMask * 0.26 * uHoloStrength;

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

const EDGE_VERTEX = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vPosW;
  varying vec3 vPosL;
  void main() {
    vPosL = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vPosW = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

// 倒角厚边彩虹色散着色器（还原 uibrik 实体厚边折射彩光）
const EDGE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  varying vec3 vPosL;
  uniform vec2 uPointer;
  uniform float uTime;
  uniform float uEdgeStrength;
  uniform vec3 uAccent;

  vec3 rainbow(float t) {
    return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
  }

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vPosW);
    float ndv = abs(dot(N, V));
    float angle = atan(vPosL.y, vPosL.x) / 6.28318 + 0.5;
    float dispersion = angle * 2.4 + (uPointer.x * 0.75 + uPointer.y * 0.45) + ndv * 0.6 + uTime * 0.04;
    vec3 spectrum = rainbow(dispersion);
    vec3 darkSlab = vec3(0.08, 0.07, 0.14);
    float sheen = pow(1.0 - ndv, 1.4) * 0.65 + 0.35;
    vec3 col = mix(darkSlab, mix(uAccent, spectrum, 0.85), clamp(sheen * uEdgeStrength, 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function UibrikCompanyCardDemo() {
  const [presetKey, setPresetKey] = useState<MaterialPresetKey>("obsidian");
  const [flipped, setFlipped] = useState(false);
  const [glError, setGlError] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const presetRef = useRef<MaterialPreset>(PRESETS[presetKey]);
  presetRef.current = PRESETS[presetKey];

  const flipRef = useRef(flipped);
  flipRef.current = flipped;

  const pointerRef = useRef({
    targetX: 0.28,
    targetY: -0.18,
    currX: 0.28,
    currY: -0.18,
    hovering: false,
    dragging: false,
    dragRotY: 0,
    dragRotX: 0,
    lastX: 0,
    lastY: 0,
    rippleCenter: new THREE.Vector2(0.5, 0.5),
    rippleAge: 9.0,
  });

  useEffect(() => {
    const container = stageRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setGlError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 16 / 10, 0.1, 40);
    camera.position.set(0, 0, 5.2);

    const cardW = 3.32;
    const cardH = 2.0;
    const cardR = 0.145;
    const depth = 0.042;
    const bevel = 0.018;

    const { textTex, maskTex, backTex } = createCardTextures();

    const frontUniforms = {
      uTextMap: { value: textTex },
      uMaskMap: { value: maskTex },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.28, -0.18) },
      uColorFrom: { value: new THREE.Color(PRESETS.obsidian.fromHex) },
      uColorTo: { value: new THREE.Color(PRESETS.obsidian.toHex) },
      uAccent: { value: new THREE.Color(PRESETS.obsidian.accentHex) },
      uFoil: { value: new THREE.Color(PRESETS.obsidian.foilHex) },
      uGlitterAmount: { value: PRESETS.obsidian.glitterAmount },
      uHoloStrength: { value: PRESETS.obsidian.holoStrength },
      uLenticular: { value: PRESETS.obsidian.lenticular },
      uPearl: { value: PRESETS.obsidian.pearl },
      uGrain: { value: PRESETS.obsidian.grain },
      uRippleCenter: { value: new THREE.Vector2(0.5, 0.5) },
      uRippleAge: { value: 9.0 },
    };

    const edgeUniforms = {
      uPointer: { value: new THREE.Vector2(0.28, -0.18) },
      uTime: { value: 0 },
      uEdgeStrength: { value: PRESETS.obsidian.edgeStrength },
      uAccent: { value: new THREE.Color(PRESETS.obsidian.accentHex) },
    };

    const cardGroup = new THREE.Group();
    scene.add(cardGroup);

    // 实体厚边外壳（带倒角）
    const shape = createRoundedCardShape(cardW, cardH, cardR);
    const slabGeo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 4,
      curveSegments: 24,
    });
    slabGeo.translate(0, 0, -depth / 2);

    const edgeMat = new THREE.ShaderMaterial({
      vertexShader: EDGE_VERTEX,
      fragmentShader: EDGE_FRAGMENT,
      uniforms: edgeUniforms,
    });

    const slabMesh = new THREE.Mesh(slabGeo, [edgeMat, edgeMat]);
    cardGroup.add(slabMesh);

    // 正面圆角平面（严格对齐 UV 0..1）
    const faceGeo = new THREE.ShapeGeometry(shape, 24);
    const pos = faceGeo.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = (pos.getX(i) + cardW / 2) / cardW;
      uvs[i * 2 + 1] = (pos.getY(i) + cardH / 2) / cardH;
    }
    faceGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));

    const frontMat = new THREE.ShaderMaterial({
      vertexShader: FRONT_VERTEX,
      fragmentShader: FRONT_FRAGMENT,
      uniforms: frontUniforms,
    });
    const frontMesh = new THREE.Mesh(faceGeo, frontMat);
    frontMesh.position.z = depth / 2 + bevel + 0.0015;
    cardGroup.add(frontMesh);

    // 背面圆角平面
    const backMat = new THREE.MeshBasicMaterial({ map: backTex });
    const backMesh = new THREE.Mesh(faceGeo, backMat);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -(depth / 2 + bevel + 0.0015);
    cardGroup.add(backMesh);

    // 响应式尺寸
    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(280, Math.round(rect.width));
      const h = Math.max(240, Math.round(rect.height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // 窄屏时略拉远相机确保卡片完整且边缘彩虹倒角清晰
      camera.position.z = w < 440 ? 6.0 : 5.15;
      camera.updateProjectionMatrix();
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    let rafId = 0;
    let lastTs = performance.now();
    let currentFlipAngle = 0;
    const targetColorFrom = new THREE.Color();
    const targetColorTo = new THREE.Color();
    const targetAccent = new THREE.Color();
    const targetFoil = new THREE.Color();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const elapsed = now * 0.001;
      const p = pointerRef.current;
      const preset = presetRef.current;

      // 无悬停时缓慢呼吸微倾（保留轻微立体厚边角度，与参考截图一致）
      if (!p.hovering && !p.dragging) {
        p.targetX = Math.sin(elapsed * 0.55) * 0.24 + 0.16;
        p.targetY = Math.cos(elapsed * 0.45) * 0.15 - 0.1;
        p.dragRotX += (0 - p.dragRotX) * Math.min(1, dt * 4.5);
        p.dragRotY += (0 - p.dragRotY) * Math.min(1, dt * 4.5);
      }

      const ease = Math.min(1, dt * 8.5);
      p.currX += (p.targetX - p.currX) * ease;
      p.currY += (p.targetY - p.currY) * ease;

      const targetFlip = flipRef.current ? Math.PI : 0;
      currentFlipAngle += (targetFlip - currentFlipAngle) * Math.min(1, dt * 7.5);

      cardGroup.rotation.y = currentFlipAngle + p.currX * 0.3 + p.dragRotY;
      cardGroup.rotation.x = -p.currY * 0.24 + p.dragRotX;
      cardGroup.rotation.z = -p.currX * 0.035;

      // 波纹推进
      if (p.rippleAge < 1.5) {
        p.rippleAge += dt;
      }

      // 平滑插值切换材质预设
      const colEase = Math.min(1, dt * 7);
      targetColorFrom.set(preset.fromHex);
      targetColorTo.set(preset.toHex);
      targetAccent.set(preset.accentHex);
      targetFoil.set(preset.foilHex);

      frontUniforms.uColorFrom.value.lerp(targetColorFrom, colEase);
      frontUniforms.uColorTo.value.lerp(targetColorTo, colEase);
      frontUniforms.uAccent.value.lerp(targetAccent, colEase);
      frontUniforms.uFoil.value.lerp(targetFoil, colEase);
      frontUniforms.uGlitterAmount.value += (preset.glitterAmount - frontUniforms.uGlitterAmount.value) * colEase;
      frontUniforms.uHoloStrength.value += (preset.holoStrength - frontUniforms.uHoloStrength.value) * colEase;
      frontUniforms.uLenticular.value += (preset.lenticular - frontUniforms.uLenticular.value) * colEase;
      frontUniforms.uPearl.value += (preset.pearl - frontUniforms.uPearl.value) * colEase;
      frontUniforms.uGrain.value += (preset.grain - frontUniforms.uGrain.value) * colEase;
      frontUniforms.uTime.value = elapsed;
      frontUniforms.uPointer.value.set(p.currX, p.currY);
      frontUniforms.uRippleCenter.value.copy(p.rippleCenter);
      frontUniforms.uRippleAge.value = p.rippleAge;

      edgeUniforms.uTime.value = elapsed;
      edgeUniforms.uPointer.value.set(p.currX, p.currY);
      edgeUniforms.uEdgeStrength.value += (preset.edgeStrength - edgeUniforms.uEdgeStrength.value) * colEase;
      edgeUniforms.uAccent.value.lerp(targetAccent, colEase);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      slabGeo.dispose();
      faceGeo.dispose();
      frontMat.dispose();
      edgeMat.dispose();
      backMat.dispose();
      textTex.dispose();
      maskTex.dispose();
      backTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="flex w-full flex-col gap-3">
      {/* 工艺材质预设切换 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={PRESET_TABS} value={presetKey} onChange={setPresetKey} />
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-sm transition-colors hover:border-neutral-500 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-500"
        >
          <RotateCw className="size-3.5" />
          {flipped ? "正面" : "翻转"}
        </button>
      </div>

      {/* 深黑 WebGL 展台（突出彩虹厚边与全息光学表面） */}
      <div
        ref={stageRef}
        onPointerEnter={() => {
          pointerRef.current.hovering = true;
        }}
        onPointerLeave={() => {
          pointerRef.current.hovering = false;
          pointerRef.current.dragging = false;
        }}
        onPointerMove={(e) => {
          const el = stageRef.current;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
          pointerRef.current.targetX = Math.max(-1, Math.min(1, nx));
          pointerRef.current.targetY = Math.max(-1, Math.min(1, ny));

          if (pointerRef.current.dragging) {
            const dx = e.clientX - pointerRef.current.lastX;
            const dy = e.clientY - pointerRef.current.lastY;
            pointerRef.current.lastX = e.clientX;
            pointerRef.current.lastY = e.clientY;
            pointerRef.current.dragRotY = Math.max(-1.1, Math.min(1.1, pointerRef.current.dragRotY + dx * 0.008));
            pointerRef.current.dragRotX = Math.max(-0.65, Math.min(0.65, pointerRef.current.dragRotX + dy * 0.006));
          }
        }}
        onPointerDown={(e) => {
          const el = stageRef.current;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const u = (e.clientX - rect.left) / rect.width;
          const v = 1 - (e.clientY - rect.top) / rect.height;
          pointerRef.current.rippleCenter.set(u, v);
          pointerRef.current.rippleAge = 0;
          pointerRef.current.dragging = true;
          pointerRef.current.lastX = e.clientX;
          pointerRef.current.lastY = e.clientY;
        }}
        onPointerUp={() => {
          pointerRef.current.dragging = false;
        }}
        className={cn(
          "relative flex h-[340px] w-full cursor-grab items-center justify-center overflow-hidden rounded-2xl border border-neutral-800 bg-[#050508] select-none active:cursor-grabbing",
        )}
      >
        {glError ? (
          <div className="text-center text-xs text-neutral-400">当前环境不支持 WebGL 渲染</div>
        ) : (
          <canvas ref={canvasRef} className="block size-full touch-none" aria-label="WebGL 3D Company Card" />
        )}

        {/* 左下微提示 */}
        <div className="pointer-events-none absolute bottom-3 left-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 text-[11px] text-neutral-400 backdrop-blur-sm">
          <Sparkles className="size-3 text-violet-400" />
          移动倾角 · 拖拽端详厚边 · 点击光学波纹
        </div>
      </div>
    </div>
  );
}
