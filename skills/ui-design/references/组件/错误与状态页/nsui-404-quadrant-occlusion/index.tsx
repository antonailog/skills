// 来源：https://design.helpmarq.com/components/hero-404-quadrant-occlusion （MIT，nikolas-sapa/ns-ui）
// 移植说明：将 --ns-muted 作用域化为 --nsui-quadrant-muted 并从组件根元素读取（支持亮暗主题自动重绘）；外层适配 560px 迷你应用框并挂载底部返回插槽与网格颗粒度切换。

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import "./quadrant.css";

// bit order: TL=1, TR=2, BL=4, BR=8
const QUAD_GLYPH = [
  " ", // 0
  "▘", // 1  TL
  "▝", // 2  TR
  "▀", // 3  TL+TR (top half)
  "▖", // 4  BL
  "▌", // 5  TL+BL (left half)
  "▞", // 6  TR+BL
  "▛", // 7  TL+TR+BL
  "▗", // 8  BR
  "▚", // 9  TL+BR
  "▐", // 10 TR+BR (right half)
  "▜", // 11 TL+TR+BR
  "▄", // 12 BL+BR (bottom half)
  "▙", // 13 TL+BL+BR
  "▟", // 14 TR+BL+BR
  "█", // 15 full block
];

const SUB_DX = [0.25, 0.75, 0.25, 0.75];
const SUB_DY = [0.25, 0.25, 0.75, 0.75];
const MASK_OVERSAMPLE = 2;
const COVERAGE_THRESHOLD = 0.42;
const ORBIT_HARMONIC_K = 3;
const ORBIT_HARMONIC_AMP = 0.22;
const POINTER_BIAS_EASE = 0.06;
const DT_MAX = 0.05;

const STATIC_OFFSET_X = 0.62;
const STATIC_OFFSET_Y = -0.12;

export interface QuadrantOcclusion404Props {
  cellSize?: number;
  occluderRadius?: number;
  children?: ReactNode;
  className?: string;
}

export function QuadrantOcclusion404({
  cellSize = 16,
  occluderRadius,
  children,
  className = "",
}: QuadrantOcclusion404Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let fg = "";
    let muted = "";
    const readTokens = () => {
      const cs = getComputedStyle(root);
      fg = cs.getPropertyValue("--foreground").trim() || "#171717";
      muted =
        cs.getPropertyValue("--nsui-quadrant-muted").trim() ||
        cs.getPropertyValue("--muted-foreground").trim() ||
        "#666666";
    };
    readTokens();

    let cellW = cellSize;
    let cellH = cellSize;
    let ascent = cellSize;
    let cols = 0;
    let rows = 0;
    let dpr = 1;
    let sized = false;
    let ready = false;
    let disposed = false;

    let cx = 0;
    let cy = 0;
    let orbitRx = 0;
    let orbitRy = 0;
    let baseOccluderR = occluderRadius ?? 0;

    let numeralSub = new Uint8Array(0);
    let subCols = 0;
    let subRows = 0;

    const measureCell = (fontFamily: string) => {
      const off = document.createElement("canvas");
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.font = `${cellSize}px ${fontFamily}`;
      const m = octx.measureText("█");
      cellW = Math.max(4, m.width);
      const a = m.actualBoundingBoxAscent || cellSize * 0.8;
      const d = m.actualBoundingBoxDescent || cellSize * 0.2;
      cellH = Math.max(4, a + d);
      ascent = a;
    };

    const buildNumeralMask = (fontFamily: string) => {
      subCols = cols * 2;
      subRows = rows * 2;
      numeralSub = new Uint8Array(subCols * subRows);
      if (subCols < 2 || subRows < 2) return;

      const w = cols * cellW;
      const h = rows * cellH;
      const os = MASK_OVERSAMPLE;
      const mw = Math.max(1, Math.round(w * os));
      const mh = Math.max(1, Math.round(h * os));

      const mask = document.createElement("canvas");
      mask.width = mw;
      mask.height = mh;
      const mctx = mask.getContext("2d", { willReadFrequently: true });
      if (!mctx) return;
      mctx.clearRect(0, 0, mw, mh);
      const fontPx = Math.min(w, h) * 0.62 * os;
      mctx.font = `700 ${fontPx}px ${fontFamily}`;
      mctx.textAlign = "center";
      mctx.textBaseline = "middle";
      mctx.fillStyle = "#fff";
      mctx.fillText("404", mw / 2, mh / 2);

      const data = mctx.getImageData(0, 0, mw, mh).data;
      const subW = mw / subCols;
      const subH = mh / subRows;
      const sum = new Float64Array(subCols * subRows);
      const count = new Float64Array(subCols * subRows);
      for (let py = 0; py < mh; py++) {
        const sy = Math.min(subRows - 1, Math.floor(py / subH));
        const rowBase = py * mw;
        for (let px = 0; px < mw; px++) {
          const sx = Math.min(subCols - 1, Math.floor(px / subW));
          const idx = sy * subCols + sx;
          sum[idx] += data[(rowBase + px) * 4 + 3]!;
          count[idx] += 255;
        }
      }
      for (let i = 0; i < numeralSub.length; i++) {
        numeralSub[i] =
          count[i]! > 0 && sum[i]! / count[i]! > COVERAGE_THRESHOLD ? 1 : 0;
      }

      cx = w / 2;
      cy = h / 2;
      const minDim = Math.min(w, h);
      orbitRx = minDim * 0.34;
      orbitRy = minDim * 0.22;
      if (occluderRadius == null) baseOccluderR = minDim * 0.16;
    };

    const resize = () => {
      const rect = root.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) {
        sized = false;
        return;
      }
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const fontFamily = getComputedStyle(canvas).fontFamily;
      measureCell(fontFamily);
      ctx.font = `${cellSize}px ${fontFamily}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";

      cols = Math.max(8, Math.ceil(rect.width / cellW));
      rows = Math.max(8, Math.ceil(rect.height / cellH));

      if (ready) buildNumeralMask(fontFamily);
      sized = true;
    };

    const occluderCovered = (
      px: number,
      py: number,
      ox: number,
      oy: number,
      t: number,
    ) => {
      const dx = px - ox;
      const dy = py - oy;
      const dist = Math.hypot(dx, dy);
      const theta = Math.atan2(dy, dx);
      const r =
        baseOccluderR *
        (1 +
          ORBIT_HARMONIC_AMP * Math.sin(ORBIT_HARMONIC_K * theta + t * 0.6));
      return dist <= r;
    };

    const draw = (t: number, ox: number, oy: number) => {
      if (!sized || subCols < 2) return;
      const w = cols * cellW;
      const h = rows * cellH;
      ctx.clearRect(0, 0, w, h);

      for (let gy = 0; gy < rows; gy++) {
        const cellY = gy * cellH;
        for (let gx = 0; gx < cols; gx++) {
          const cellX = gx * cellW;
          let numBits = 0;
          for (let s = 0; s < 4; s++) {
            const sx = Math.min(subCols - 1, (gx * 2 + (s & 1)) | 0);
            const sy = Math.min(subRows - 1, (gy * 2 + (s >> 1)) | 0);
            if (numeralSub[sy * subCols + sx]) numBits |= 1 << s;
          }
          const cellCx = cellX + cellW * 0.5;
          const cellCy = cellY + cellH * 0.5;
          const nearOccluder =
            Math.hypot(cellCx - ox, cellCy - oy) <=
            baseOccluderR * (1 + ORBIT_HARMONIC_AMP) + Math.hypot(cellW, cellH);
          let occBits = 0;
          if (nearOccluder) {
            for (let s = 0; s < 4; s++) {
              const px = cellX + cellW * SUB_DX[s]!;
              const py = cellY + cellH * SUB_DY[s]!;
              if (occluderCovered(px, py, ox, oy, t)) occBits |= 1 << s;
            }
          }
          const numOnly = numBits & ~occBits;
          if (numOnly) {
            ctx.fillStyle = muted;
            ctx.fillText(QUAD_GLYPH[numOnly]!, cellX, cellY + ascent);
          }
          if (occBits) {
            ctx.fillStyle = fg;
            ctx.fillText(QUAD_GLYPH[occBits]!, cellX, cellY + ascent);
          }
        }
      }
    };

    let raf = 0;
    let last = 0;
    let t = 0;
    let biasX = 0;
    let biasY = 0;
    let biasTargetX = 0;
    let biasTargetY = 0;
    let pointerActive = false;

    const orbitPos = (time: number) => ({
      x: cx + orbitRx * Math.sin(0.17 * time),
      y: cy + orbitRy * Math.sin(0.11 * time + 1.3),
    });

    const loop = (now: number) => {
      const dt = last ? Math.min(DT_MAX, (now - last) / 1000) : 1 / 60;
      last = now;
      t += dt;

      const tx = pointerActive ? biasTargetX : 0;
      const ty = pointerActive ? biasTargetY : 0;
      biasX += (tx - biasX) * POINTER_BIAS_EASE;
      biasY += (ty - biasY) * POINTER_BIAS_EASE;

      const base = orbitPos(t);
      draw(t, base.x + biasX, base.y + biasY);
      if (!document.hidden) raf = requestAnimationFrame(loop);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      biasTargetX = (e.clientX - rect.left - cx) * 0.35;
      biasTargetY = (e.clientY - rect.top - cy) * 0.35;
      pointerActive = true;
    };
    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onVis = () => {
      if (!document.hidden && !reduced && ready) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeTimer = null;
        resize();
        if (reduced && ready) {
          draw(
            0,
            cx + orbitRx * STATIC_OFFSET_X,
            cy + orbitRy * STATIC_OFFSET_Y,
          );
        }
      }, 150);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(root);

    const io = new IntersectionObserver((entries) => {
      const visible = entries[0]?.isIntersecting ?? true;
      if (visible && !document.hidden && !reduced && ready && !raf) {
        last = 0;
        raf = requestAnimationFrame(loop);
      } else if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(root);

    const mo = new MutationObserver(() => {
      readTokens();
      if (reduced && ready) {
        draw(0, cx + orbitRx * STATIC_OFFSET_X, cy + orbitRy * STATIC_OFFSET_Y);
      }
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    document.fonts.ready.then(() => {
      if (disposed) return;
      ready = true;
      resize();
      readTokens();
      if (reduced) {
        draw(0, cx + orbitRx * STATIC_OFFSET_X, cy + orbitRy * STATIC_OFFSET_Y);
      } else {
        raf = requestAnimationFrame(loop);
      }
    });

    window.addEventListener("resize", onResize);
    if (!reduced) {
      root.addEventListener("pointermove", onPointerMove);
      root.addEventListener("pointerleave", onPointerLeave);
    }
    document.addEventListener("visibilitychange", onVis);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      if (resizeTimer) clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", onResize);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [cellSize, occluderRadius]);

  return (
    <div
      ref={rootRef}
      className={`nsui-404-quadrant-occlusion-root relative isolate w-full overflow-hidden bg-background font-mono ${
        /\bmin-h-/.test(className) ? "" : "min-h-full"
      } ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute inset-0 block h-full w-full text-foreground"
      />
      <h1 className="sr-only">404 — page not found</h1>
      {children ? (
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-end gap-4 p-8 text-center sm:p-10">
          {children}
        </div>
      ) : null}
    </div>
  );
}

const CELL_SIZES = [
  { key: "16", label: "默认 16px", size: 16 },
  { key: "12", label: "高密 12px", size: 12 },
  { key: "22", label: "粗像素 22px", size: 22 },
] as const;

type CellSizeKey = (typeof CELL_SIZES)[number]["key"];

export default function Nsui404QuadrantOcclusionDemo() {
  const [sizeKey, setSizeKey] = useState<CellSizeKey>("16");
  const [status, setStatus] = useState<string | null>(null);
  const cellSize = CELL_SIZES.find((s) => s.key === sizeKey)?.size ?? 16;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={CELL_SIZES.map(({ key, label }) => ({ key, label }))}
          value={sizeKey}
          onChange={setSizeKey}
        />
        <span className="font-mono text-xs text-muted-foreground">
          移动鼠标可柔和偏置遮挡圆盘轨道
        </span>
      </div>
      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <QuadrantOcclusion404 cellSize={cellSize} className="h-full min-h-0">
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-full border border-border/80 bg-background/85 px-4 py-2 backdrop-blur-sm">
            <span className="font-mono text-xs text-muted-foreground">
              {status ?? "404 · Page not found"}
            </span>
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                setStatus("Returned to /");
              }}
              className="rounded-sm font-mono text-xs font-medium text-foreground underline underline-offset-4 hover:opacity-75"
            >
              Return home
            </a>
          </div>
        </QuadrantOcclusion404>
      </div>
    </div>
  );
}
