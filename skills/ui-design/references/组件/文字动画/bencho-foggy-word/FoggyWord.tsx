import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { FoggyAudioEngine } from "./sound";
import "./FoggyWord.css";

export type FoggyBehind = "Word" | "Image";

export interface FoggyWordProps {
  /** 玻璃背后显示的内容："Word" 大字或 "Image" 风景照 */
  show?: FoggyBehind;
  /** Word 模式下展示的单词，默认 "Hello" */
  word?: string;
  /** 雾气浓厚程度 0–100，默认 60 */
  fog?: number;
  /** 擦拭笔刷宽度 12–80 px，默认 18 */
  brush?: number;
  /** 擦除区域重新起雾所需秒数 2–60 s，默认 20 */
  back?: number;
  /** 擦拭时产生滑落水珠的频率 0–100，默认 40 */
  drips?: number;
  /** 玻璃面板圆角 0–40 px，默认 20 */
  corner?: number;
  /** 交互音效音量 0–100，默认 100 */
  volume?: number;
  className?: string;
}

export interface FoggyWordHandle {
  /** 播放一次自动擦拭演示路径 */
  playDemo: () => void;
  /** 立即呼气使整块玻璃重新均匀起雾 */
  refog: () => void;
}

interface StaticBead {
  nx: number;
  ny: number;
  r: number;
  alpha: number;
}

interface RunningDrop {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  life: number;
  maxLife: number;
  wobblePhase: number;
}

interface BreathPuff {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface DemoStrokeState {
  active: boolean;
  progress: number;
  prevX: number | null;
  prevY: number | null;
}

const GRID_SCALE = 2; // 2 CSS px per fog-field cell

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/** 确定性伪随机生成器，保证初始凝结微水珠分布自然稳定 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateStaticBeads(count: number): StaticBead[] {
  const rand = mulberry32(20260418);
  const beads: StaticBead[] = [];
  for (let i = 0; i < count; i++) {
    const nx = 0.03 + rand() * 0.94;
    const ny = 0.04 + rand() * 0.92;
    // 贴近原站截图：多数为极细腻凝结微珠，少量略大水珠
    const roll = rand();
    const r = roll > 0.88 ? 1.85 + rand() * 0.9 : 0.75 + rand() * 0.95;
    const alpha = 0.36 + rand() * 0.42;
    beads.push({ nx, ny, r, alpha });
  }
  return beads;
}

const STATIC_BEADS = generateStaticBeads(62);

/** 生成微粒雾面纹理，避免雾玻璃像纯平色块 */
function createFrostNoisePattern(
  ctx: CanvasRenderingContext2D,
  dark: boolean,
): CanvasPattern | null {
  const tile = document.createElement("canvas");
  tile.width = 96;
  tile.height = 96;
  const tctx = tile.getContext("2d");
  if (!tctx) return null;
  const img = tctx.createImageData(96, 96);
  const d = img.data;
  const rand = mulberry32(99173);
  for (let i = 0; i < d.length; i += 4) {
    const v = dark ? 190 + Math.floor(rand() * 55) : 230 + Math.floor(rand() * 25);
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v + (dark ? 6 : 2);
    d[i + 3] = Math.floor(rand() * (dark ? 16 : 20));
  }
  tctx.putImageData(img, 0, 0);
  return ctx.createPattern(tile, "repeat");
}

/** 绘制玻璃背后的高清内容（Word 大字或程序化晨雾山湖风景） */
function renderBehindContent(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  show: FoggyBehind,
  word: string,
  dark: boolean,
): void {
  ctx.save();
  if (show === "Word") {
    ctx.fillStyle = dark ? "#141416" : "#f5f5f6";
    ctx.fillRect(0, 0, w, h);

    const text = word.trim() || "Hello";
    const baseSize = Math.min(h * 0.46, w * 0.295);
    const fontFamily =
      '"Inter", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", ui-sans-serif, system-ui, sans-serif';
    ctx.font = `700 ${baseSize}px ${fontFamily}`;
    // 根据文本宽度自动缩放避免超出玻璃边界
    const measured = ctx.measureText(text).width;
    const maxW = w * 0.76;
    const finalSize = measured > maxW ? baseSize * (maxW / measured) : baseSize;

    ctx.font = `700 ${finalSize}px ${fontFamily}`;
    ctx.fillStyle = dark ? "#f3f3f5" : "#1a1a1d";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // 略收紧字距以贴近 Bencho 原站几何大字质感
    if ("letterSpacing" in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
        `${(-finalSize * 0.032).toFixed(2)}px`;
    }
    ctx.fillText(text, w * 0.5, h * 0.515);
  } else {
    // 清晰高对比度晨光山湖风景（零外链，离线单文件 HTML 可稳定呈现）
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.68);
    sky.addColorStop(0, "#1d3557");
    sky.addColorStop(0.38, "#457b9d");
    sky.addColorStop(0.72, "#e09f7d");
    sky.addColorStop(1, "#f6d5a3");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 晨曦暖阳
    const sunX = w * 0.68;
    const sunY = h * 0.36;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, w * 0.28);
    sunGlow.addColorStop(0, "rgba(255, 250, 230, 0.98)");
    sunGlow.addColorStop(0.18, "rgba(255, 224, 166, 0.72)");
    sunGlow.addColorStop(0.55, "rgba(244, 162, 97, 0.22)");
    sunGlow.addColorStop(1, "rgba(244, 162, 97, 0)");
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, w, h * 0.72);

    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.min(w, h) * 0.085, 0, Math.PI * 2);
    ctx.fillStyle = "#fff8e7";
    ctx.fill();

    // 远山
    ctx.beginPath();
    ctx.moveTo(0, h * 0.66);
    ctx.lineTo(w * 0.14, h * 0.44);
    ctx.lineTo(w * 0.29, h * 0.54);
    ctx.lineTo(w * 0.46, h * 0.36);
    ctx.lineTo(w * 0.63, h * 0.52);
    ctx.lineTo(w * 0.81, h * 0.41);
    ctx.lineTo(w, h * 0.55);
    ctx.lineTo(w, h * 0.72);
    ctx.lineTo(0, h * 0.72);
    ctx.closePath();
    const farMtn = ctx.createLinearGradient(0, h * 0.36, 0, h * 0.7);
    farMtn.addColorStop(0, "#4a607a");
    farMtn.addColorStop(1, "#7c8ea3");
    ctx.fillStyle = farMtn;
    ctx.fill();

    // 中景山脊
    ctx.beginPath();
    ctx.moveTo(0, h * 0.7);
    ctx.lineTo(w * 0.12, h * 0.53);
    ctx.lineTo(w * 0.26, h * 0.61);
    ctx.lineTo(w * 0.41, h * 0.48);
    ctx.lineTo(w * 0.58, h * 0.63);
    ctx.lineTo(w * 0.76, h * 0.53);
    ctx.lineTo(w * 0.92, h * 0.6);
    ctx.lineTo(w, h * 0.57);
    ctx.lineTo(w, h * 0.74);
    ctx.lineTo(0, h * 0.74);
    ctx.closePath();
    const midMtn = ctx.createLinearGradient(0, h * 0.48, 0, h * 0.74);
    midMtn.addColorStop(0, "#243b4a");
    midMtn.addColorStop(1, "#35515e");
    ctx.fillStyle = midMtn;
    ctx.fill();

    // 湖面与倒影
    const lake = ctx.createLinearGradient(0, h * 0.66, 0, h);
    lake.addColorStop(0, "#3a5a70");
    lake.addColorStop(0.45, "#264154");
    lake.addColorStop(1, "#13232e");
    ctx.fillStyle = lake;
    ctx.fillRect(0, h * 0.66, w, h * 0.34);

    // 湖面暖色日照波纹
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const ry = h * (0.685 + t * 0.28);
      const rw = w * (0.19 - t * 0.08) * (0.85 + Math.sin(i * 2.1) * 0.2);
      ctx.fillStyle = `rgba(255, 226, 175, ${(0.42 - t * 0.28).toFixed(2)})`;
      ctx.fillRect(sunX - rw * 0.5 + Math.sin(i * 1.7) * 5, ry, rw, 2.2);
    }

    // 前景左侧松林剪影
    ctx.fillStyle = "#0f1c24";
    const trees = [
      [0.05, 0.72, 0.16],
      [0.11, 0.74, 0.21],
      [0.18, 0.76, 0.15],
      [0.86, 0.75, 0.18],
      [0.93, 0.72, 0.22],
    ];
    for (const [tx, baseY, treeH] of trees) {
      const cx = w * tx;
      const by = h * baseY;
      const th = h * treeH;
      ctx.beginPath();
      ctx.moveTo(cx, by - th);
      ctx.lineTo(cx - th * 0.28, by + h * 0.3);
      ctx.lineTo(cx + th * 0.28, by + h * 0.3);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

export const FoggyWord = forwardRef<FoggyWordHandle, FoggyWordProps>(
  function FoggyWord(
    {
      show = "Word",
      word = "Hello",
      fog = 60,
      brush = 18,
      back = 20,
      drips = 40,
      corner = 20,
      volume = 100,
      className,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDark, setIsDark] = useState(false);

    // 将最新参数存入 ref，供 rAF 循环实时读取而不重建动画循环
    const paramsRef = useRef({ show, word, fog, brush, back, drips, volume, dark: isDark });
    paramsRef.current = { show, word, fog, brush, back, drips, volume, dark: isDark };

    const engineRef = useRef<{
      width: number;
      height: number;
      dpr: number;
      gw: number;
      gh: number;
      fogField: Float32Array;
      noiseField: Float32Array;
      sharpCanvas: HTMLCanvasElement;
      fogCanvas: HTMLCanvasElement;
      maskCanvas: HTMLCanvasElement;
      maskImgData: ImageData | null;
      tempCanvas: HTMLCanvasElement;
      drops: RunningDrop[];
      puffs: BreathPuff[];
      pointer: {
        inside: boolean;
        pressing: boolean;
        x: number;
        y: number;
        prevX: number | null;
        prevY: number | null;
        lastMoveTs: number;
        wipeDistAccum: number;
      };
      demo: DemoStrokeState;
      audio: FoggyAudioEngine;
      rebuildLayers: () => void;
    } | null>(null);

    // 监听全局 html.dark 切换
    useEffect(() => {
      const checkDark = () =>
        setIsDark(document.documentElement.classList.contains("dark"));
      checkDark();
      const mo = new MutationObserver(checkDark);
      mo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });
      return () => mo.disconnect();
    }, []);

    useImperativeHandle(ref, () => ({
      playDemo() {
        const eng = engineRef.current;
        if (!eng) return;
        eng.demo = { active: true, progress: 0, prevX: null, prevY: null };
      },
      refog() {
        const eng = engineRef.current;
        if (!eng) return;
        eng.demo.active = false;
        eng.demo.prevX = null;
        eng.demo.prevY = null;
        eng.fogField.fill(1);
        eng.drops.length = 0;
        eng.puffs.push({
          x: eng.width * 0.5,
          y: eng.height * 0.5,
          radius: 18,
          maxRadius: Math.max(eng.width, eng.height) * 0.72,
          alpha: 0.46,
        });
        eng.audio.playSigh(paramsRef.current.volume / 100);
      },
    }));

    // 当 show / word / fog / dark 变化时重建清晰层与雾化层
    useEffect(() => {
      engineRef.current?.rebuildLayers();
    }, [show, word, fog, isDark]);

    useEffect(() => {
      const container = containerRef.current;
      const displayCanvas = canvasRef.current;
      if (!container || !displayCanvas) return;

      const dctx = displayCanvas.getContext("2d");
      if (!dctx) return;

      const sharpCanvas = document.createElement("canvas");
      const fogCanvas = document.createElement("canvas");
      const maskCanvas = document.createElement("canvas");
      const tempCanvas = document.createElement("canvas");
      const audio = new FoggyAudioEngine();

      const rebuildLayers = () => {
        const eng = engineRef.current;
        if (!eng || eng.width <= 0 || eng.height <= 0) return;
        const { width, height, dpr } = eng;
        const { show: curShow, word: curWord, fog: curFog, dark: curDark } =
          paramsRef.current;

        const pw = Math.max(1, Math.round(width * dpr));
        const ph = Math.max(1, Math.round(height * dpr));

        if (sharpCanvas.width !== pw || sharpCanvas.height !== ph) {
          sharpCanvas.width = pw;
          sharpCanvas.height = ph;
          fogCanvas.width = pw;
          fogCanvas.height = ph;
          tempCanvas.width = pw;
          tempCanvas.height = ph;
        }

        // 1. 绘制清晰底层
        const sctx = sharpCanvas.getContext("2d");
        if (sctx) {
          sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          sctx.clearRect(0, 0, width, height);
          renderBehindContent(sctx, width, height, curShow, curWord, curDark);
        }

        // 2. 绘制雾化玻璃层（高斯模糊 + 温润水汽乳白层 + 细腻微粒质感）
        const fctx = fogCanvas.getContext("2d");
        if (fctx) {
          fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          fctx.clearRect(0, 0, width, height);

          // 先铺底色，避免模糊在边缘产生黑边或半透收缩
          fctx.fillStyle = curDark ? "#141416" : "#f5f5f6";
          fctx.fillRect(0, 0, width, height);

          const fogNorm = clamp(curFog, 0, 100) / 100;
          const blurPx = fogNorm * 24;

          fctx.save();
          if (blurPx > 0.25) {
            fctx.filter = `blur(${blurPx.toFixed(1)}px)`;
          }
          // 轻微外扩绘制保证边缘无模糊暗晕
          const pad = Math.ceil(blurPx * 0.7);
          fctx.drawImage(
            sharpCanvas,
            0,
            0,
            pw,
            ph,
            -pad * 0.25,
            -pad * 0.25,
            width + pad * 0.5,
            height + pad * 0.5,
          );
          fctx.restore();

          // 水汽凝结乳白/烟雾覆层（按 fog 浓度调节柔雾深浅）
          const veilAlpha =
            curShow === "Word"
              ? fogNorm * (curDark ? 0.34 : 0.46)
              : fogNorm * (curDark ? 0.48 : 0.54);
          fctx.fillStyle = curDark
            ? `rgba(24, 26, 30, ${veilAlpha.toFixed(3)})`
            : `rgba(245, 246, 248, ${veilAlpha.toFixed(3)})`;
          fctx.fillRect(0, 0, width, height);

          // 柔和径向水汽不均匀光感
          const radial = fctx.createRadialGradient(
            width * 0.48,
            height * 0.44,
            width * 0.08,
            width * 0.5,
            height * 0.5,
            width * 0.65,
          );
          if (curDark) {
            radial.addColorStop(0, `rgba(255, 255, 255, ${(fogNorm * 0.07).toFixed(3)})`);
            radial.addColorStop(1, "rgba(0, 0, 0, 0.08)");
          } else {
            radial.addColorStop(0, `rgba(255, 255, 255, ${(fogNorm * 0.22).toFixed(3)})`);
            radial.addColorStop(1, `rgba(225, 228, 232, ${(fogNorm * 0.14).toFixed(3)})`);
          }
          fctx.fillStyle = radial;
          fctx.fillRect(0, 0, width, height);

          // 微粒雾面纹理
          const pattern = createFrostNoisePattern(fctx, curDark);
          if (pattern && fogNorm > 0.05) {
            fctx.save();
            fctx.globalAlpha = fogNorm * 0.85;
            fctx.fillStyle = pattern;
            fctx.fillRect(0, 0, width, height);
            fctx.restore();
          }
        }
      };

      const eng = {
        width: 380,
        height: 240,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        gw: 190,
        gh: 120,
        fogField: new Float32Array(190 * 120).fill(1),
        noiseField: new Float32Array(190 * 120),
        sharpCanvas,
        fogCanvas,
        maskCanvas,
        maskImgData: null as ImageData | null,
        tempCanvas,
        drops: [] as RunningDrop[],
        puffs: [] as BreathPuff[],
        pointer: {
          inside: false,
          pressing: false,
          x: 0,
          y: 0,
          prevX: null as number | null,
          prevY: null as number | null,
          lastMoveTs: 0,
          wipeDistAccum: 0,
        },
        demo: {
          active: false,
          progress: 0,
          prevX: null as number | null,
          prevY: null as number | null,
        },
        audio,
        rebuildLayers,
      };
      engineRef.current = eng;

      const resize = (nextW: number, nextH: number) => {
        const w = Math.max(120, Math.round(nextW));
        const h = Math.max(80, Math.round(nextH));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        eng.width = w;
        eng.height = h;
        eng.dpr = dpr;

        displayCanvas.width = Math.round(w * dpr);
        displayCanvas.height = Math.round(h * dpr);

        const gw = Math.max(40, Math.ceil(w / GRID_SCALE));
        const gh = Math.max(30, Math.ceil(h / GRID_SCALE));
        if (gw !== eng.gw || gh !== eng.gh || !eng.maskImgData) {
          eng.gw = gw;
          eng.gh = gh;
          eng.fogField = new Float32Array(gw * gh).fill(1);
          eng.noiseField = new Float32Array(gw * gh);
          const rand = mulberry32(4173);
          for (let i = 0; i < eng.noiseField.length; i++) {
            eng.noiseField[i] = 0.76 + rand() * 0.48;
          }
          maskCanvas.width = gw;
          maskCanvas.height = gh;
          const mctx = maskCanvas.getContext("2d");
          eng.maskImgData = mctx ? mctx.createImageData(gw, gh) : null;
        }
        rebuildLayers();
      };

      const initialRect = container.getBoundingClientRect();
      resize(initialRect.width || 380, initialRect.height || 240);

      const ro = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (rect && rect.width > 0 && rect.height > 0) {
          resize(rect.width, rect.height);
        }
      });
      ro.observe(container);

      /** 沿线段在雾场中擦除水雾，并按 drips 概率抖落滑行水珠 */
      const wipeSegment = (
        x0: number,
        y0: number,
        x1: number,
        y1: number,
        radiusPx: number,
        allowDrips: boolean,
      ) => {
        const dx = x1 - x0;
        const dy = y1 - y0;
        const dist = Math.hypot(dx, dy);
        const step = Math.max(2, radiusPx * 0.22);
        const steps = Math.max(1, Math.ceil(dist / step));

        const gRadius = Math.max(1.5, radiusPx / GRID_SCALE);
        const gRadiusSq = gRadius * gRadius;
        const { gw, gh, fogField } = eng;

        let clearedEnergy = 0;

        for (let s = 0; s <= steps; s++) {
          const t = steps === 0 ? 1 : s / steps;
          const cx = (x0 + dx * t) / GRID_SCALE;
          const cy = (y0 + dy * t) / GRID_SCALE;

          const minX = Math.max(0, Math.floor(cx - gRadius));
          const maxX = Math.min(gw - 1, Math.ceil(cx + gRadius));
          const minY = Math.max(0, Math.floor(cy - gRadius));
          const maxY = Math.min(gh - 1, Math.ceil(cy + gRadius));

          for (let gy = minY; gy <= maxY; gy++) {
            const dyG = gy - cy;
            const row = gy * gw;
            for (let gx = minX; gx <= maxX; gx++) {
              const dxG = gx - cx;
              const dSq = dxG * dxG + dyG * dyG;
              if (dSq >= gRadiusSq) continue;
              const norm = Math.sqrt(dSq) / gRadius;
              // 核心完全清晰，边缘柔和过渡
              const strength =
                norm < 0.58 ? 1 : Math.pow(1 - (norm - 0.58) / 0.42, 1.55);
              const idx = row + gx;
              const before = fogField[idx];
              const target = before * (1 - strength * 0.94);
              if (target < before) {
                clearedEnergy += before - target;
                fogField[idx] = target < 0.015 ? 0 : target;
              }
            }
          }
        }

        // 依据擦拭距离和 drips 密度生成滑落水珠
        const dripsRate = clamp(paramsRef.current.drips, 0, 100);
        if (allowDrips && dripsRate > 0 && clearedEnergy > 2 && eng.drops.length < 36) {
          eng.pointer.wipeDistAccum += dist;
          const threshold = 92 - dripsRate * 0.72; // drips 越高阈值越短
          if (eng.pointer.wipeDistAccum >= Math.max(14, threshold)) {
            eng.pointer.wipeDistAccum = 0;
            const edgeAngle = Math.PI * 0.25 + Math.random() * Math.PI * 0.5;
            const dropX = clamp(
              x1 + Math.cos(edgeAngle) * radiusPx * (0.25 + Math.random() * 0.45),
              6,
              eng.width - 6,
            );
            const dropY = clamp(
              y1 + Math.sin(edgeAngle) * radiusPx * 0.35,
              6,
              eng.height - 10,
            );
            eng.drops.push({
              x: dropX,
              y: dropY,
              r: 1.9 + Math.random() * 1.9,
              vy: 8 + Math.random() * 16,
              vx: (Math.random() - 0.5) * 4,
              life: 0,
              maxLife: 2.6 + Math.random() * 3.4,
              wobblePhase: Math.random() * Math.PI * 2,
            });
          }
        }
      };

      /** 按压哈气：以指针为中心柔雾扩散回填 */
      const breatheAt = (x: number, y: number, dt: number) => {
        const radiusPx = clamp(paramsRef.current.brush * 3.1, 48, 130);
        const gRadius = radiusPx / GRID_SCALE;
        const gRadiusSq = gRadius * gRadius;
        const cx = x / GRID_SCALE;
        const cy = y / GRID_SCALE;
        const { gw, gh, fogField } = eng;

        const minX = Math.max(0, Math.floor(cx - gRadius));
        const maxX = Math.min(gw - 1, Math.ceil(cx + gRadius));
        const minY = Math.max(0, Math.floor(cy - gRadius));
        const maxY = Math.min(gh - 1, Math.ceil(cy + gRadius));

        const rate = dt * 2.2;
        for (let gy = minY; gy <= maxY; gy++) {
          const dyG = gy - cy;
          const row = gy * gw;
          for (let gx = minX; gx <= maxX; gx++) {
            const dxG = gx - cx;
            const dSq = dxG * dxG + dyG * dyG;
            if (dSq >= gRadiusSq) continue;
            const falloff = 1 - Math.sqrt(dSq) / gRadius;
            const idx = row + gx;
            fogField[idx] = Math.min(1, fogField[idx] + rate * falloff * falloff);
          }
        }
      };

      const getLocalPos = (e: PointerEvent) => {
        const rect = displayCanvas.getBoundingClientRect();
        return {
          x: clamp(e.clientX - rect.left, 0, eng.width),
          y: clamp(e.clientY - rect.top, 0, eng.height),
        };
      };

      const onPointerEnter = (e: PointerEvent) => {
        const pos = getLocalPos(e);
        eng.pointer.inside = true;
        eng.pointer.x = pos.x;
        eng.pointer.y = pos.y;
        eng.pointer.prevX = pos.x;
        eng.pointer.prevY = pos.y;
        eng.pointer.lastMoveTs = performance.now();
      };

      const onPointerMove = (e: PointerEvent) => {
        const pos = getLocalPos(e);
        const now = performance.now();
        const dtMs = Math.max(8, now - eng.pointer.lastMoveTs);
        const prevX = eng.pointer.prevX ?? pos.x;
        const prevY = eng.pointer.prevY ?? pos.y;
        const dist = Math.hypot(pos.x - prevX, pos.y - prevY);

        eng.pointer.inside = true;
        eng.pointer.x = pos.x;
        eng.pointer.y = pos.y;
        eng.pointer.prevX = pos.x;
        eng.pointer.prevY = pos.y;
        eng.pointer.lastMoveTs = now;

        // 停止自动演示，交还给用户手动控制
        eng.demo.active = false;

        if (!eng.pointer.pressing) {
          const wipeRadius = clamp(paramsRef.current.brush, 12, 80);
          wipeSegment(prevX, prevY, pos.x, pos.y, wipeRadius, true);
          const speed = (dist / dtMs) * 1000;
          audio.updateWipe(speed, paramsRef.current.volume / 100);
        }
      };

      const onPointerDown = (e: PointerEvent) => {
        const pos = getLocalPos(e);
        eng.demo.active = false;
        eng.pointer.inside = true;
        eng.pointer.pressing = true;
        eng.pointer.x = pos.x;
        eng.pointer.y = pos.y;
        eng.pointer.prevX = pos.x;
        eng.pointer.prevY = pos.y;
        audio.silenceWipe();
        audio.playSigh(paramsRef.current.volume / 100);
        eng.puffs.push({
          x: pos.x,
          y: pos.y,
          radius: 10,
          maxRadius: clamp(paramsRef.current.brush * 3.2, 56, 140),
          alpha: 0.42,
        });
      };

      const onPointerUp = () => {
        eng.pointer.pressing = false;
      };

      const onPointerLeave = () => {
        eng.pointer.inside = false;
        eng.pointer.pressing = false;
        eng.pointer.prevX = null;
        eng.pointer.prevY = null;
        audio.silenceWipe();
      };

      displayCanvas.addEventListener("pointerenter", onPointerEnter);
      displayCanvas.addEventListener("pointermove", onPointerMove);
      displayCanvas.addEventListener("pointerdown", onPointerDown);
      displayCanvas.addEventListener("pointerup", onPointerUp);
      displayCanvas.addEventListener("pointercancel", onPointerUp);
      displayCanvas.addEventListener("pointerleave", onPointerLeave);

      let rafId = 0;
      let lastTs = performance.now();

      const drawDroplet = (
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        r: number,
        alpha: number,
        elongated: boolean,
        dark: boolean,
      ) => {
        if (alpha <= 0.02) return;
        const ry = elongated ? r * 1.28 : r * 1.04;
        ctx.save();
        ctx.globalAlpha = alpha;

        // 底部微弱折射阴影
        ctx.beginPath();
        ctx.ellipse(x + r * 0.14, y + ry * 0.24, r * 1.04, ry * 1.02, 0, 0, Math.PI * 2);
        ctx.fillStyle = dark ? "rgba(0, 0, 0, 0.42)" : "rgba(0, 0, 0, 0.14)";
        ctx.fill();

        // 水珠本体折射渐变
        const bodyGrad = ctx.createRadialGradient(
          x - r * 0.28,
          y - ry * 0.28,
          r * 0.1,
          x,
          y + ry * 0.12,
          ry * 1.15,
        );
        if (dark) {
          bodyGrad.addColorStop(0, "rgba(255, 255, 255, 0.46)");
          bodyGrad.addColorStop(0.55, "rgba(180, 196, 214, 0.18)");
          bodyGrad.addColorStop(1, "rgba(255, 255, 255, 0.32)");
        } else {
          bodyGrad.addColorStop(0, "rgba(255, 255, 255, 0.92)");
          bodyGrad.addColorStop(0.55, "rgba(218, 224, 232, 0.36)");
          bodyGrad.addColorStop(1, "rgba(148, 156, 168, 0.28)");
        }
        ctx.beginPath();
        ctx.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = bodyGrad;
        ctx.fill();

        ctx.strokeStyle = dark
          ? "rgba(255, 255, 255, 0.22)"
          : "rgba(130, 140, 152, 0.26)";
        ctx.lineWidth = 0.6;
        ctx.stroke();

        // 左上角高光点
        ctx.beginPath();
        ctx.arc(x - r * 0.32, y - ry * 0.32, Math.max(0.45, r * 0.28), 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
        ctx.fill();

        ctx.restore();
      };

      const frame = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;

        const { back: backSec, fog: curFog, dark: curDark, brush: curBrush } =
          paramsRef.current;
        const { width, height, dpr, gw, gh, fogField, noiseField } = eng;

        // 指针静止超过 80ms 时柔和收起擦拭音
        if (now - eng.pointer.lastMoveTs > 80) {
          audio.silenceWipe();
        }

        // 自动演示路径：横扫穿过大字并轻折返回，直观呈现擦拭 + 水珠 + 回雾
        if (eng.demo.active) {
          eng.demo.progress += dt * 0.56;
          const p = eng.demo.progress;
          if (p >= 1) {
            eng.demo.active = false;
            eng.demo.prevX = null;
            eng.demo.prevY = null;
          } else {
            // 两条优雅的横斜擦痕扫过 "Hello"
            let tx: number;
            let ty: number;
            if (p < 0.55) {
              const u = p / 0.55;
              const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
              tx = width * (0.14 + ease * 0.72);
              ty = height * (0.56 - Math.sin(ease * Math.PI) * 0.14);
            } else {
              const u = (p - 0.55) / 0.45;
              const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
              tx = width * (0.84 - ease * 0.62);
              ty = height * (0.45 + Math.sin(ease * Math.PI) * 0.13);
            }
            const px = eng.demo.prevX ?? tx;
            const py = eng.demo.prevY ?? ty;
            wipeSegment(px, py, tx, ty, clamp(curBrush * 1.15, 16, 80), true);
            eng.demo.prevX = tx;
            eng.demo.prevY = ty;
          }
        }

        // 按住哈气回雾
        if (eng.pointer.pressing && eng.pointer.inside) {
          breatheAt(eng.pointer.x, eng.pointer.y, dt);
        }

        // 1. 雾气随 back 秒数缓慢自然重新凝结
        const recoverRate = dt / Math.max(1.5, backSec);
        for (let i = 0; i < fogField.length; i++) {
          const v = fogField[i];
          if (v < 1) {
            const next = v + recoverRate * noiseField[i];
            fogField[i] = next >= 0.998 ? 1 : next;
          }
        }

        // 2. 更新滑落水珠物理并在经过处划出细长水痕
        for (let i = eng.drops.length - 1; i >= 0; i--) {
          const drop = eng.drops[i];
          drop.life += dt;
          const prevX = drop.x;
          const prevY = drop.y;

          // 重力加速 + 玻璃表面张力微弱停顿摇摆
          const stickFactor = 0.65 + 0.35 * Math.sin(drop.life * 6.5 + drop.wobblePhase);
          drop.vy = Math.min(95, drop.vy + 26 * dt * stickFactor);
          drop.x += (drop.vx + Math.sin(drop.life * 5 + drop.wobblePhase) * 3.5) * dt;
          drop.y += drop.vy * dt;

          // 水珠滑过处切出一道清晰的细轨
          wipeSegment(prevX, prevY, drop.x, drop.y, Math.max(2.4, drop.r * 1.15), false);

          // 随滑行消耗体积
          drop.r = Math.max(0.8, drop.r - dt * 0.14);

          if (drop.y > height + 8 || drop.life > drop.maxLife || drop.r <= 0.85) {
            eng.drops.splice(i, 1);
          }
        }

        // 3. 更新哈气白雾扩散光晕
        for (let i = eng.puffs.length - 1; i >= 0; i--) {
          const puff = eng.puffs[i];
          puff.radius += (puff.maxRadius - puff.radius) * Math.min(1, dt * 4.5);
          puff.alpha -= dt * 0.62;
          if (puff.alpha <= 0.01) {
            eng.puffs.splice(i, 1);
          }
        }

        // 4. 将雾场写入遮罩画布（未擦区域为 100% 雾层覆盖，避免清晰底层边缘透出；fog=0 时直接显示清晰层）
        const mctx = maskCanvas.getContext("2d");
        const imgData = eng.maskImgData;
        const fogStrength = clamp(curFog, 0, 100) / 100;
        if (mctx && imgData && fogStrength > 0.005) {
          const data = imgData.data;
          for (let i = 0; i < fogField.length; i++) {
            const p = i * 4;
            data[p] = 255;
            data[p + 1] = 255;
            data[p + 2] = 255;
            data[p + 3] = Math.round(fogField[i] * 255);
          }
          mctx.putImageData(imgData, 0, 0);
        }

        // 5. 合成最终画面：底层清晰画面 + 按遮罩裁切后的雾化层
        const pw = displayCanvas.width;
        const ph = displayCanvas.height;

        dctx.setTransform(1, 0, 0, 1, 0, 0);
        dctx.clearRect(0, 0, pw, ph);
        dctx.drawImage(sharpCanvas, 0, 0);

        if (fogStrength > 0.005) {
          const tctx = tempCanvas.getContext("2d");
          if (tctx) {
            tctx.setTransform(1, 0, 0, 1, 0, 0);
            tctx.globalCompositeOperation = "source-over";
            tctx.clearRect(0, 0, pw, ph);
            tctx.drawImage(fogCanvas, 0, 0);
            tctx.globalCompositeOperation = "destination-in";
            tctx.imageSmoothingEnabled = true;
            tctx.drawImage(maskCanvas, 0, 0, pw, ph);
            tctx.globalCompositeOperation = "source-over";
          }
          dctx.drawImage(tempCanvas, 0, 0);
        }

        // 6. 绘制凝结微水珠、滑落水珠与哈气蒸汽
        dctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (fogStrength > 0.05) {
          for (let i = 0; i < STATIC_BEADS.length; i++) {
            const b = STATIC_BEADS[i];
            const bx = b.nx * width;
            const by = b.ny * height;
            const gx = clamp(Math.floor(bx / GRID_SCALE), 0, gw - 1);
            const gy = clamp(Math.floor(by / GRID_SCALE), 0, gh - 1);
            const localFog = fogField[gy * gw + gx];
            const beadAlpha = b.alpha * localFog * Math.min(1, fogStrength * 1.25);
            if (beadAlpha > 0.06) {
              drawDroplet(dctx, bx, by, b.r, beadAlpha, false, curDark);
            }
          }
        }

        for (let i = 0; i < eng.drops.length; i++) {
          const drop = eng.drops[i];
          const fadeOut = 1 - Math.max(0, (drop.life - drop.maxLife * 0.72) / (drop.maxLife * 0.28));
          drawDroplet(dctx, drop.x, drop.y, drop.r, 0.92 * fadeOut, true, curDark);
        }

        for (let i = 0; i < eng.puffs.length; i++) {
          const puff = eng.puffs[i];
          const grad = dctx.createRadialGradient(
            puff.x,
            puff.y,
            0,
            puff.x,
            puff.y,
            puff.radius,
          );
          grad.addColorStop(
            0,
            curDark
              ? `rgba(220, 228, 240, ${(puff.alpha * 0.45).toFixed(3)})`
              : `rgba(255, 255, 255, ${puff.alpha.toFixed(3)})`,
          );
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
          dctx.fillStyle = grad;
          dctx.beginPath();
          dctx.arc(puff.x, puff.y, puff.radius, 0, Math.PI * 2);
          dctx.fill();
        }

        rafId = requestAnimationFrame(frame);
      };

      rafId = requestAnimationFrame(frame);

      return () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        displayCanvas.removeEventListener("pointerenter", onPointerEnter);
        displayCanvas.removeEventListener("pointermove", onPointerMove);
        displayCanvas.removeEventListener("pointerdown", onPointerDown);
        displayCanvas.removeEventListener("pointerup", onPointerUp);
        displayCanvas.removeEventListener("pointercancel", onPointerUp);
        displayCanvas.removeEventListener("pointerleave", onPointerLeave);
        audio.dispose();
        engineRef.current = null;
      };
    }, []);

    return (
      <div
        ref={containerRef}
        style={{ borderRadius: `${clamp(corner, 0, 40)}px` }}
        className={`bencho-foggy-word-pane aspect-[380/240] w-full max-w-[420px] ${
          show === "Image"
            ? "ring-1 ring-black/[0.08] dark:ring-white/[0.12]"
            : "ring-1 ring-black/[0.025] dark:ring-white/[0.06]"
        } ${className ?? ""}`}
        role="img"
        aria-label={
          show === "Word"
            ? `起雾玻璃后的文字 ${word}，移动光标可擦除水雾，按住可哈气重新起雾`
            : "起雾玻璃后的风景照片，移动光标可擦除水雾，按住可哈气重新起雾"
        }
      >
        <canvas ref={canvasRef} className="block size-full" />
      </div>
    );
  },
);
