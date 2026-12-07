// 自建仿制：参考 https://beamline.io/components/image-studio，不是原作代码
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Image as ImageIcon,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  renderBeamlineArtwork,
  type BeamlineShape,
  type BeamlineStyle,
} from "./artwork";
import "./styles.css";

interface VariationItem {
  id: string;
  index: number;
  src: string;
  progress: number; // 0..100
  status: "generating" | "ready";
  upscaled?: boolean;
  upscaling?: boolean;
}

interface StudioBatch {
  id: string;
  prompt: string;
  avoid: string;
  shape: BeamlineShape;
  style: BeamlineStyle;
  count: 1 | 2 | 4;
  seedOffset: number;
  variations: VariationItem[];
}

const SHAPES: BeamlineShape[] = ["Square", "Landscape", "Portrait", "Wide"];
const STYLES: BeamlineStyle[] = ["Photo", "Illustration", "3D render", "Line art"];
const VARIATION_COUNTS: (1 | 2 | 4)[] = [1, 2, 4];

const SHAPE_ASPECT: Record<BeamlineShape, string> = {
  Square: "aspect-square",
  Landscape: "aspect-[4/3]",
  Portrait: "aspect-[3/4]",
  Wide: "aspect-[16/9]",
};

function makeCompletedBatch(
  id: string,
  prompt: string,
  shape: BeamlineShape,
  style: BeamlineStyle,
  count: 1 | 2 | 4,
  seedOffset = 0,
  avoid = "",
): StudioBatch {
  return {
    id,
    prompt,
    avoid,
    shape,
    style,
    count,
    seedOffset,
    variations: Array.from({ length: count }, (_, i) => ({
      id: `${id}-v${i + 1}`,
      index: i + 1,
      src: renderBeamlineArtwork(prompt, shape, style, i, seedOffset),
      progress: 100,
      status: "ready",
    })),
  };
}

/** 呼吸像素点阵生成动画画布（忠实还原 Beamline 暗色圆角像素场） */
function PixelFieldCanvas({
  seed,
  progress,
}: {
  seed: number;
  progress: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const cols = 28;
    const rows = 20;
    const cells = Array.from({ length: cols * rows }, (_, idx) => {
      const x = idx % cols;
      const y = Math.floor(idx / cols);
      const hash = Math.sin((x + 1) * 12.9898 + (y + 1) * 78.233 + seed * 37.719) * 43758.5453;
      const frac = hash - Math.floor(hash);
      return {
        x,
        y,
        phase: frac * Math.PI * 2,
        speed: 1.4 + (frac * 1.9),
        active: frac > 0.34,
        bright: frac > 0.72,
      };
    });

    const render = (time: number) => {
      const t = time * 0.001;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(120, Math.floor(rect.width));
      const h = Math.max(90, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#141416";
      ctx.fillRect(0, 0, w, h);

      const cellW = w / cols;
      const cellH = h / rows;
      const size = Math.max(3, Math.min(cellW, cellH) * 0.62);
      const radius = Math.max(1, size * 0.24);
      const wavePos = (progress / 100) * rows;

      for (const c of cells) {
        if (!c.active) continue;
        const pulse = 0.5 + 0.5 * Math.sin(t * c.speed + c.phase);
        const distToWave = Math.abs(c.y - wavePos);
        const waveBoost = Math.max(0, 1 - distToWave / 5) * 0.32;
        const alpha = Math.min(0.82, (c.bright ? 0.24 : 0.1) + pulse * 0.26 + waveBoost);
        const cx = c.x * cellW + (cellW - size) / 2;
        const cy = c.y * cellH + (cellH - size) / 2;

        ctx.fillStyle = `rgba(182, 188, 198, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.roundRect(cx, cy, size, size, radius);
        ctx.fill();
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [seed, progress]);

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" />;
}

export default function BeamlineImageStudioDemo() {
  const initialBatches = useMemo<StudioBatch[]>(
    () => [
      makeCompletedBatch("b-cliffs", "Pale cliffs over a long curving beach, overcast", "Landscape", "Photo", 4, 0),
      makeCompletedBatch("b-facade", "A white facade of curved balconies, hard noon sun", "Landscape", "Photo", 4, 1),
      makeCompletedBatch("b-harbour", "A quiet harbour at blue hour, long exposure", "Landscape", "Photo", 4, 2),
      makeCompletedBatch("b-vase", "A ceramic vase on a linen shelf, morning light", "Landscape", "Photo", 4, 3),
      makeCompletedBatch("b-lake", "An alpine lake under layered ridges at dusk", "Landscape", "Photo", 4, 4),
    ],
    [],
  );

  const [batches, setBatches] = useState<StudioBatch[]>(initialBatches);
  const [activeBatchId, setActiveBatchId] = useState<string>(initialBatches[0].id);

  // 左侧表单状态（完全对照原站默认填好的下一条 prompt）
  const [prompt, setPrompt] = useState("Terraced houses on a hillside at golden hour");
  const [showAvoid, setShowAvoid] = useState(false);
  const [avoid, setAvoid] = useState("");
  const [shape, setShape] = useState<BeamlineShape>("Landscape");
  const [style, setStyle] = useState<BeamlineStyle>("Photo");
  const [count, setCount] = useState<1 | 2 | 4>(4);
  const [credits, setCredits] = useState(40);
  const [hasGeneratedOnce, setHasGeneratedOnce] = useState(false);

  // 交互反馈状态
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const seedCounterRef = useRef(10);

  const activeBatch = useMemo(
    () => batches.find((b) => b.id === activeBatchId) ?? batches[0],
    [batches, activeBatchId],
  );

  const historyBatches = useMemo(
    () => batches.filter((b) => b.id !== activeBatch.id),
    [batches, activeBatch.id],
  );

  const isGenerating = activeBatch.variations.some((v) => v.status === "generating");

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    const id = window.setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2000);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const startGeneration = useCallback(
    (
      genPrompt: string,
      genShape: BeamlineShape,
      genStyle: BeamlineStyle,
      genCount: 1 | 2 | 4,
      genAvoid: string,
    ) => {
      const trimmed = genPrompt.trim();
      if (!trimmed) return;

      const cost = genCount;
      setCredits((c) => (c >= cost ? c - cost : 40 - cost));
      setHasGeneratedOnce(true);

      const newId = `b-${Date.now()}`;
      const offset = seedCounterRef.current++;
      // 4 张图设置错落的初始百分比和速度，还原截图中 25% / 35% / 45% / 55% 并行推进感
      const baseStarts = [12, 22, 30, 38];
      const speeds = [1.0, 1.16, 1.28, 1.42];

      const initialVars: VariationItem[] = Array.from({ length: genCount }, (_, i) => ({
        id: `${newId}-v${i + 1}`,
        index: i + 1,
        src: renderBeamlineArtwork(trimmed, genShape, genStyle, i, offset),
        progress: baseStarts[i % 4],
        status: "generating",
      }));

      const newBatch: StudioBatch = {
        id: newId,
        prompt: trimmed,
        avoid: genAvoid.trim(),
        shape: genShape,
        style: genStyle,
        count: genCount,
        seedOffset: offset,
        variations: initialVars,
      };

      setBatches((prev) => [newBatch, ...prev]);
      setActiveBatchId(newId);
      setLightboxIdx(null);

      // 分图独立推进定时器（用闭包本地数组跟踪进度，避免 React 19 批处理延迟执行 updater）
      const localProgress = initialVars.map((v) => v.progress);
      const interval = window.setInterval(() => {
        let allDone = true;
        for (let idx = 0; idx < localProgress.length; idx++) {
          if (localProgress[idx] < 100) {
            const inc = Math.round((6 + Math.random() * 5.5) * speeds[idx % 4]);
            localProgress[idx] = Math.min(100, localProgress[idx] + inc);
            if (localProgress[idx] < 100) allDone = false;
          }
        }
        const snapshot = [...localProgress];
        setBatches((prev) =>
          prev.map((batch) => {
            if (batch.id !== newId) return batch;
            return {
              ...batch,
              variations: batch.variations.map((v, idx) => {
                const nextP = snapshot[idx] ?? 100;
                return {
                  ...v,
                  progress: nextP,
                  status: nextP >= 100 ? ("ready" as const) : ("generating" as const),
                };
              }),
            };
          }),
        );
        if (allDone) {
          window.clearInterval(interval);
        }
      }, 160);

      timersRef.current.push(interval as unknown as number);
    },
    [],
  );

  const handleGenerate = () => {
    startGeneration(prompt, shape, style, count, avoid);
  };

  const handleMoreLike = (v: VariationItem) => {
    const refinedPrompt = `${activeBatch.prompt}`;
    setPrompt(refinedPrompt);
    setShape(activeBatch.shape);
    setStyle(activeBatch.style);
    startGeneration(refinedPrompt, activeBatch.shape, activeBatch.style, count, activeBatch.avoid);
    showToast(`Generating more like Variation ${v.index}`);
  };

  const handleUpscale = (batchId: string, varId: string) => {
    setBatches((prev) =>
      prev.map((b) =>
        b.id !== batchId
          ? b
          : {
              ...b,
              variations: b.variations.map((v) =>
                v.id === varId ? { ...v, upscaling: true } : v,
              ),
            },
      ),
    );
    const t = window.setTimeout(() => {
      setBatches((prev) =>
        prev.map((b) =>
          b.id !== batchId
            ? b
            : {
                ...b,
                variations: b.variations.map((v) =>
                  v.id === varId ? { ...v, upscaling: false, upscaled: true } : v,
                ),
              },
        ),
      );
      showToast("Upscaled to 2× resolution");
    }, 1100);
    timersRef.current.push(t);
  };

  const handleDownload = (v: VariationItem) => {
    const a = document.createElement("a");
    a.href = v.src;
    a.download = `beamline-variation-${v.index}.jpg`;
    a.click();
    setDownloadedId(v.id);
    const t = window.setTimeout(() => setDownloadedId((cur) => (cur === v.id ? null : cur)), 1500);
    timersRef.current.push(t);
  };

  const handleReuseBatch = (b: StudioBatch) => {
    setPrompt(b.prompt);
    setShape(b.shape);
    setStyle(b.style);
    setCount(b.count);
    if (b.avoid) {
      setAvoid(b.avoid);
      setShowAvoid(true);
    }
    showToast("Loaded prompt & settings");
  };

  const gridColsClass =
    activeBatch.count === 1 ? "grid-cols-1 max-w-[360px] mx-auto" : "grid-cols-2";

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-neutral-800 bg-[#08080a] text-neutral-100 shadow-lg select-none">
      {/* 主双栏区域 */}
      <div className="flex flex-col sm:flex-row">
        {/* 左侧参数控制栏 */}
        <aside className="flex shrink-0 flex-col justify-between border-b border-white/10 bg-[#060608] p-3 sm:w-[226px] sm:border-r sm:border-b-0">
          <div className="space-y-3.5">
            {/* Prompt */}
            <div className="space-y-1.5">
              <label className="block text-[11.5px] font-medium text-neutral-200">
                Prompt
              </label>
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                    e.preventDefault();
                    handleGenerate();
                  }
                }}
                placeholder="Describe what you want to see..."
                className="w-full resize-none rounded-lg border border-white/12 bg-[#0c0c0f] px-2.5 py-2 text-[12px] leading-[1.45] text-neutral-100 outline-none transition-colors placeholder:text-neutral-500 focus:border-white/30"
              />
            </div>

            {/* + Things to avoid */}
            <div>
              {!showAvoid ? (
                <button
                  type="button"
                  onClick={() => setShowAvoid(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[11.5px] text-neutral-400 transition-colors hover:text-neutral-200"
                >
                  <Plus className="size-3.5" />
                  <span>Things to avoid</span>
                </button>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11.5px] font-medium text-neutral-200">Avoid</label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAvoid(false);
                        setAvoid("");
                      }}
                      className="inline-flex cursor-pointer items-center gap-0.5 text-[10.5px] text-neutral-500 hover:text-neutral-300"
                    >
                      <Minus className="size-3" />
                      Hide
                    </button>
                  </div>
                  <input
                    type="text"
                    value={avoid}
                    onChange={(e) => setAvoid(e.target.value)}
                    placeholder="Text, watermarks, people"
                    className="h-8 w-full rounded-lg border border-white/12 bg-[#0c0c0f] px-2.5 text-[11.5px] text-neutral-100 outline-none transition-colors placeholder:text-neutral-500 focus:border-white/30"
                  />
                </div>
              )}
            </div>

            {/* Shape */}
            <div className="space-y-1.5">
              <div className="text-[11.5px] font-medium text-neutral-200">Shape</div>
              <div className="flex items-center justify-between gap-0.5 rounded-lg border border-white/10 bg-[#0d0d10] p-0.5">
                {SHAPES.map((s) => {
                  const active = shape === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setShape(s)}
                      className={cn(
                        "cursor-pointer whitespace-nowrap rounded-md px-1.5 py-1 text-[9.5px] font-medium transition-all",
                        active
                          ? "bg-white/12 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)]"
                          : "text-neutral-400 hover:text-neutral-200",
                      )}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Style */}
            <div className="space-y-1.5">
              <div className="text-[11.5px] font-medium text-neutral-200">Style</div>
              <div className="flex flex-wrap gap-1.5">
                {STYLES.map((st) => {
                  const active = style === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStyle(st)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all",
                        active
                          ? "border-white bg-white text-neutral-950 shadow-xs"
                          : "border-white/12 bg-white/[0.04] text-neutral-300 hover:border-white/25 hover:text-white",
                      )}
                    >
                      {active && <Check className="size-3 stroke-[2.5]" />}
                      <span>{st}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Variations */}
            <div className="space-y-1.5">
              <div className="text-[11.5px] font-medium text-neutral-200">Variations</div>
              <div className="grid grid-cols-3 rounded-lg border border-white/10 bg-[#0d0d10] p-0.5">
                {VARIATION_COUNTS.map((n) => {
                  const active = count === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setCount(n)}
                      className={cn(
                        "cursor-pointer rounded-md py-1 text-[11px] font-medium tabular-nums transition-all",
                        active
                          ? "bg-white/12 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)]"
                          : "text-neutral-400 hover:text-neutral-200",
                      )}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Generate 按钮与积分信息 */}
          <div className="mt-4 space-y-1.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handleGenerate}
              disabled={!prompt.trim()}
              className={cn(
                "flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-gradient-to-b from-white to-neutral-200 text-[12px] font-semibold text-neutral-950 shadow-sm transition-all hover:from-white hover:to-white disabled:cursor-not-allowed disabled:opacity-40",
                isGenerating && "beamline-image-studio-generating-btn",
              )}
            >
              <Sparkles className="size-3.5" />
              <span>{hasGeneratedOnce || isGenerating ? "Generate again" : "Generate"}</span>
            </motion.button>
            <div className="flex items-center justify-between px-0.5 text-[10.5px] text-neutral-500 tabular-nums">
              <span>
                {count} {count === 1 ? "credit" : "credits"} · ⌘↵
              </span>
              <span>{credits} left</span>
            </div>
          </div>
        </aside>

        {/* 右侧主画布与历史批次条 */}
        <section className="flex min-w-0 flex-1 flex-col bg-[#08080a]">
          {/* 顶部当前批次 Prompt & 标签 */}
          <header className="flex items-center justify-between gap-2 px-3.5 pt-3 pb-2">
            <p className="min-w-0 flex-1 truncate text-[12px] text-neutral-300" title={activeBatch.prompt}>
              {activeBatch.prompt}
            </p>
            <div className="flex shrink-0 items-center gap-1">
              <span className="rounded-full border border-white/12 bg-white/[0.04] px-2 py-0.5 text-[10px] text-neutral-300">
                {activeBatch.style}
              </span>
              <span className="rounded-full border border-white/12 bg-white/[0.04] px-2 py-0.5 text-[10px] text-neutral-300">
                {activeBatch.shape}
              </span>
            </div>
          </header>

          {/* 中央成图 / 并行生成 2×2 网格 */}
          <div className="flex-1 px-3.5 pb-3">
            <div className={cn("grid gap-2.5", gridColsClass)}>
              {activeBatch.variations.map((v, i) => {
                const generating = v.status === "generating";
                const revealRatio = Math.max(0, (v.progress - 62) / 38);
                return (
                  <div
                    key={v.id}
                    className={cn(
                      "group relative overflow-hidden rounded-xl border border-white/10 bg-[#141416]",
                      SHAPE_ASPECT[activeBatch.shape],
                    )}
                  >
                    {/* 成图图层（生成后期逐渐去模糊浮现） */}
                    <img
                      src={v.src}
                      alt={`${activeBatch.prompt} (variation ${v.index})`}
                      draggable={false}
                      className="absolute inset-0 size-full object-cover transition-[opacity,filter,transform] duration-500"
                      style={{
                        opacity: generating ? revealRatio * 0.7 : 1,
                        filter: generating ? `blur(${Math.round((1 - revealRatio) * 14)}px)` : "blur(0px)",
                        transform: generating ? "scale(1.04)" : "scale(1)",
                      }}
                    />

                    {/* 生成中像素点阵覆盖层 + 左下角百分比胶囊 + 贴底细线进度条 */}
                    <AnimatePresence>
                      {generating && (
                        <motion.div
                          initial={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.45 }}
                          className="absolute inset-0"
                        >
                          <div
                            className="absolute inset-0"
                            style={{ opacity: Math.max(0.25, 1 - revealRatio * 0.75) }}
                          >
                            <PixelFieldCanvas seed={activeBatch.seedOffset * 10 + v.index} progress={v.progress} />
                          </div>

                          {/* 左下角 Variation N 百分比胶囊 */}
                          <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-black/65 px-2 py-1 text-[10.5px] font-medium text-neutral-200 backdrop-blur-md tabular-nums">
                            <ImageIcon className="size-3 text-neutral-400" />
                            <span>Variation {v.index}</span>
                            <span className="text-neutral-400">{v.progress}%</span>
                          </div>

                          {/* 贴底细线进度条 */}
                          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
                            <div
                              className="h-full bg-white/85 transition-[width] duration-200"
                              style={{ width: `${v.progress}%` }}
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* 超分处理扫光层 */}
                    {v.upscaling && (
                      <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/45 backdrop-blur-[2px]">
                        <div className="beamline-image-studio-upscale-bar pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                        <span className="rounded-md border border-white/15 bg-black/75 px-2 py-1 text-[10.5px] font-medium text-white">
                          Upscaling 2×…
                        </span>
                      </div>
                    )}

                    {/* 完成态交互层：点击全屏 + 右上角 3 个悬浮操作按钮 */}
                    {!generating && (
                      <>
                        <button
                          type="button"
                          aria-label={`Open variation ${v.index} full screen`}
                          onClick={() => setLightboxIdx(i)}
                          className="absolute inset-0 z-10 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                        />

                        {v.upscaled && (
                          <span className="pointer-events-none absolute bottom-2 left-2 z-20 rounded-md border border-white/20 bg-black/65 px-1.5 py-0.5 text-[9.5px] font-semibold tracking-wide text-emerald-300 backdrop-blur-md">
                            2× HD
                          </span>
                        )}

                        <div className="absolute top-2 right-2 z-20 flex items-center gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
                          <button
                            type="button"
                            title="More like this"
                            aria-label={`More like variation ${v.index}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoreLike(v);
                            }}
                            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/80"
                          >
                            <Wand2 className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Upscale 2×"
                            aria-label={`Upscale variation ${v.index}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleUpscale(activeBatch.id, v.id);
                            }}
                            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/80"
                          >
                            <Maximize2 className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Download"
                            aria-label={`Download variation ${v.index}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(v);
                            }}
                            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/80"
                          >
                            {downloadedId === v.id ? (
                              <Check className="size-3.5 text-emerald-400" />
                            ) : (
                              <Download className="size-3.5" />
                            )}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 底部历史批次缩略回溯条 */}
          <footer className="border-t border-white/10 bg-[#070709] px-3.5 py-2.5">
            <div className="beamline-image-studio-scroll flex gap-2.5 overflow-x-auto pb-0.5">
              {historyBatches.map((b) => (
                <div key={b.id} className="group w-[98px] shrink-0 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveBatchId(b.id);
                      setLightboxIdx(null);
                    }}
                    className="relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-lg border border-white/10 bg-neutral-900 transition-all hover:border-white/30"
                  >
                    <img
                      src={b.variations[0]?.src}
                      alt={b.prompt}
                      draggable={false}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className="min-w-0 flex-1 truncate text-[10px] text-neutral-400"
                      title={b.prompt}
                    >
                      {b.prompt}
                    </span>
                    <button
                      type="button"
                      title="Reuse prompt & settings"
                      aria-label={`Reuse: ${b.prompt}`}
                      onClick={() => handleReuseBatch(b)}
                      className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded text-neutral-500 transition-colors hover:bg-white/10 hover:text-neutral-200"
                    >
                      <RotateCcw className="size-2.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </footer>
        </section>
      </div>

      {/* 框内全屏 Lightbox 预览（不用 Radix Dialog，避免多 Demo 抢 Esc） */}
      <AnimatePresence>
        {lightboxIdx !== null && activeBatch.variations[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 z-40 flex flex-col bg-black/90 backdrop-blur-md"
            onClick={() => setLightboxIdx(null)}
          >
            <div
              className="flex items-center justify-between px-4 py-3 text-xs text-neutral-300"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="tabular-nums">
                {lightboxIdx + 1} / {activeBatch.variations.length}
              </span>
              <span className="mx-4 truncate text-neutral-400">{activeBatch.prompt}</span>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setLightboxIdx(null)}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            <div
              className="relative flex min-h-0 flex-1 items-center justify-center px-12 pb-4"
              onClick={(e) => e.stopPropagation()}
            >
              {activeBatch.variations.length > 1 && (
                <button
                  type="button"
                  aria-label="Previous variation"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + activeBatch.variations.length) %
                        activeBatch.variations.length,
                    )
                  }
                  className="absolute left-3 inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 text-white transition-colors hover:bg-white/15"
                >
                  <ChevronLeft className="size-4" />
                </button>
              )}

              <img
                src={activeBatch.variations[lightboxIdx].src}
                alt={activeBatch.prompt}
                className="max-h-full max-w-full rounded-xl border border-white/15 object-contain shadow-2xl"
              />

              {activeBatch.variations.length > 1 && (
                <button
                  type="button"
                  aria-label="Next variation"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % activeBatch.variations.length)}
                  className="absolute right-3 inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 text-white transition-colors hover:bg-white/15"
                >
                  <ChevronRight className="size-4" />
                </button>
              )}
            </div>

            <div
              className="flex items-center justify-center gap-2 border-t border-white/10 px-4 py-2.5"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  const target = activeBatch.variations[lightboxIdx];
                  setLightboxIdx(null);
                  handleMoreLike(target);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-[11.5px] font-medium text-white hover:bg-white/15"
              >
                <Wand2 className="size-3.5" />
                More like this
              </button>
              <button
                type="button"
                onClick={() =>
                  handleUpscale(activeBatch.id, activeBatch.variations[lightboxIdx].id)
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-[11.5px] font-medium text-white hover:bg-white/15"
              >
                <Maximize2 className="size-3.5" />
                {activeBatch.variations[lightboxIdx].upscaled ? "Upscaled 2×" : "Upscale 2×"}
              </button>
              <button
                type="button"
                onClick={() => handleDownload(activeBatch.variations[lightboxIdx])}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[11.5px] font-semibold text-neutral-950 hover:bg-neutral-200"
              >
                <Download className="size-3.5" />
                Download
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 轻量 Toast 反馈 */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="pointer-events-none absolute right-3 bottom-3 z-50 rounded-lg border border-white/15 bg-neutral-900/95 px-2.5 py-1.5 text-[11px] font-medium text-neutral-100 shadow-lg backdrop-blur-md"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
