// 自建仿制：参考 https://hextaui.com/blocks/image-studio，不是原作代码
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Heart,
  Maximize2,
  MoreHorizontal,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  renderHextaArtwork,
  type HextaAspect,
  type HextaStyle,
} from "./artwork";
import "./styles.css";

type GenEffect = "ASCII" | "Dither";
type RevealMode = "Scan" | "Refine";
type FailMode = "No" | "Safety" | "Timeout";

interface StudioTile {
  id: string;
  index: number;
  status: "generating" | "ready" | "safety" | "timeout";
  progress: number;
  src: string;
  seed: number;
  size: string;
  palette: [string, string, string, string];
  favorite: boolean;
  upscaled?: boolean;
}

interface StudioRun {
  id: string;
  prompt: string;
  avoid: string;
  aspect: HextaAspect;
  style: HextaStyle;
  model: string;
  createdAt: string;
  palette: [string, string, string, string];
  elapsedSec: number;
  stageLabel: string;
  stopped?: boolean;
  tiles: StudioTile[];
}

const ASPECT_OPTIONS: { value: HextaAspect; label: string; desc: string }[] = [
  { value: "1:1", label: "1:1", desc: "Square" },
  { value: "4:5", label: "4:5", desc: "Portrait" },
  { value: "3:2", label: "3:2", desc: "Photo" },
  { value: "16:9", label: "16:9", desc: "Widescreen" },
  { value: "9:16", label: "9:16", desc: "Story" },
];

const STYLE_OPTIONS: { value: HextaStyle; desc: string }[] = [
  { value: "No style", desc: "Only your prompt" },
  { value: "Cinematic", desc: "Wide lenses, film grade, soft haze" },
  { value: "35mm film", desc: "Grain, halation, natural color" },
  { value: "Soft studio", desc: "Seamless backdrop, window light" },
  { value: "Moody editorial", desc: "Low key, deep shadows" },
  { value: "Minimal", desc: "Lots of negative space" },
];

const COUNT_OPTIONS: (1 | 2 | 4)[] = [1, 2, 4];

const ASPECT_CLASS: Record<HextaAspect, string> = {
  "1:1": "aspect-square",
  "4:5": "aspect-[4/5]",
  "3:2": "aspect-[3/2]",
  "16:9": "aspect-[16/9]",
  "9:16": "aspect-[9/16]",
};

/** 实时蓝色 Dither 点阵 / ASCII 字符生成占位画布（还原 Hexta Studio 原站效果） */
function HextaGeneratingCanvas({
  effect,
  progress,
  seed,
}: {
  effect: GenEffect;
  progress: number;
  seed: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const chars = " .:-=+*#%@";

    const render = (now: number) => {
      const t = now * 0.0014;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(80, Math.floor(rect.width));
      const h = Math.max(80, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Soft airy studio surface
      ctx.fillStyle = "#f4f7ff";
      ctx.fillRect(0, 0, w, h);

      const scanY = (progress / 100) * h;

      if (effect === "Dither") {
        const step = 4;
        for (let y = 0; y < h; y += step) {
          for (let x = 0; x < w; x += step) {
            const nx = x / w;
            const ny = y / h;
            const wave =
              Math.sin(nx * 6.5 + t + seed) * Math.cos(ny * 5.2 - t * 0.8) * 0.5 + 0.5;
            const bayer = ((x / step) % 2) * 0.25 + ((y / step) % 2) * 0.25;
            const distScan = Math.abs(y - scanY);
            const nearScan = distScan < 14 ? (1 - distScan / 14) * 0.65 : 0;
            const intensity = wave * 0.55 + nearScan;
            if (intensity > bayer + 0.14) {
              const alpha = Math.min(0.9, 0.16 + intensity * 0.55);
              ctx.fillStyle =
                nearScan > 0.25
                  ? `rgba(37, 99, 235, ${alpha.toFixed(2)})`
                  : `rgba(96, 134, 245, ${(alpha * 0.72).toFixed(2)})`;
              ctx.fillRect(x, y, step - 1, step - 1);
            }
          }
        }
      } else {
        ctx.font = "9px ui-monospace, SFMono-Regular, Menlo, monospace";
        const colW = 8;
        const rowH = 11;
        for (let y = rowH; y < h; y += rowH) {
          for (let x = 3; x < w - 4; x += colW) {
            const v =
              0.5 +
              0.5 *
                Math.sin(x * 0.055 + t * 1.4 + seed) *
                Math.cos(y * 0.06 - t * 1.1);
            const nearScan = Math.abs(y - scanY) < 16;
            const idx = Math.min(chars.length - 1, Math.floor(v * chars.length));
            ctx.fillStyle = nearScan ? "rgba(37, 99, 235, 0.85)" : "rgba(79, 114, 224, 0.55)";
            ctx.fillText(chars[idx], x, y);
          }
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [effect, progress, seed]);

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" />;
}

function buildInitialRuns(): StudioRun[] {
  const ceramicPrompt = "Sculptural handmade ceramic vessels on warm plaster plinths, studio light";
  const c0 = renderHextaArtwork(ceramicPrompt, "1:1", "Soft studio", 0, 1);
  const c1 = renderHextaArtwork(ceramicPrompt, "1:1", "Soft studio", 1, 1);
  const c3 = renderHextaArtwork(ceramicPrompt, "1:1", "Soft studio", 2, 1);

  const tokyoPrompt =
    "Rain-soaked Tokyo side street at night, neon reflections on wet asphalt, 35mm";
  const tArts = [0, 1, 2, 3].map((i) =>
    renderHextaArtwork(tokyoPrompt, "9:16", "35mm film", i, 2),
  );

  return [
    {
      id: "run-ceramic",
      prompt: ceramicPrompt,
      avoid: "text, logos",
      aspect: "1:1",
      style: "Soft studio",
      model: "Hexta Image 2",
      createdAt: "10:18 AM",
      palette: ["#d9d0c3", "#cc5826", "#15465d", "#181412"],
      elapsedSec: 4,
      stageLabel: "Ready",
      tiles: [
        {
          id: "c-0",
          index: 1,
          status: "ready",
          progress: 100,
          src: c0.src,
          seed: 441201,
          size: c0.size,
          palette: c0.palette,
          favorite: false,
        },
        {
          id: "c-1",
          index: 2,
          status: "ready",
          progress: 100,
          src: c1.src,
          seed: 441202,
          size: c1.size,
          palette: c1.palette,
          favorite: false,
        },
        {
          id: "c-2",
          index: 3,
          status: "safety",
          progress: 100,
          src: "",
          seed: 441203,
          size: c1.size,
          palette: c1.palette,
          favorite: false,
        },
        {
          id: "c-3",
          index: 4,
          status: "ready",
          progress: 100,
          src: c3.src,
          seed: 441204,
          size: c3.size,
          palette: c3.palette,
          favorite: false,
        },
      ],
    },
    {
      id: "run-tokyo",
      prompt: tokyoPrompt,
      avoid: "text, logos",
      aspect: "9:16",
      style: "35mm film",
      model: "Hexta Image 2",
      createdAt: "10:24 AM",
      palette: ["#242759", "#e11d64", "#2297d8", "#0d1321"],
      elapsedSec: 5,
      stageLabel: "Ready",
      tiles: tArts.map((art, i) => ({
        id: `t-${i}`,
        index: i + 1,
        status: "ready",
        progress: 100,
        src: art.src,
        seed: 884120 + i,
        size: art.size,
        palette: art.palette,
        favorite: i === 0,
      })),
    },
  ];
}

export default function HextaImageStudioDemo() {
  const initialRuns = useMemo(() => buildInitialRuns(), []);
  const [runs, setRuns] = useState<StudioRun[]>(initialRuns);
  const [credits, setCredits] = useState(412);

  // Composer state
  const [prompt, setPrompt] = useState("");
  const [avoid, setAvoid] = useState("text, logos");
  const [showAvoidChip, setShowAvoidChip] = useState(false);
  const [aspect, setAspect] = useState<HextaAspect>("16:9");
  const [style, setStyle] = useState<HextaStyle>("Cinematic");
  const [imageCount, setImageCount] = useState<1 | 2 | 4>(4);

  // Header & filter state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [demoPanelOpen, setDemoPanelOpen] = useState(false);

  // Demo controls state (mirrors HextaUI Pro Demo panel)
  const [slowNetwork, setSlowNetwork] = useState(false);
  const [genEffect, setGenEffect] = useState<GenEffect>("Dither");
  const [revealMode, setRevealMode] = useState<RevealMode>("Scan");
  const [failThird, setFailThird] = useState<FailMode>("No");

  // Active popovers (non-modal, inside container)
  const [openMenu, setOpenMenu] = useState<"aspect" | "style" | "count" | "plus" | null>(null);

  // Lightbox
  const [lightbox, setLightbox] = useState<{ runId: string; tileId: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const feedRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<Map<string, number>>(new Map());
  const seedRef = useRef(10);

  // 初始把滚动区轻微下移一点，使顶部陶瓷批露出一半（连同安全拦截格）、下方完整呈现东京 9:16 四图，高度贴合原站截图首屏
  useEffect(() => {
    const el = feedRef.current;
    if (el) {
      el.scrollTop = 98;
    }
    return () => {
      timersRef.current.forEach((id) => window.clearInterval(id));
      timersRef.current.clear();
    };
  }, []);

  const flashToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 1800);
  }, []);

  const stopRun = useCallback((runId: string) => {
    const t = timersRef.current.get(runId);
    if (t) {
      window.clearInterval(t);
      timersRef.current.delete(runId);
    }
    setRuns((prev) =>
      prev.map((r) =>
        r.id !== runId
          ? r
          : {
              ...r,
              stopped: true,
              stageLabel: "Stopped",
              tiles: r.tiles.map((tile) =>
                tile.status === "generating"
                  ? { ...tile, status: "timeout", progress: 100 }
                  : tile,
              ),
            },
      ),
    );
  }, []);

  const triggerRun = useCallback(
    (
      runPrompt: string,
      runAspect: HextaAspect,
      runStyle: HextaStyle,
      runCount: 1 | 2 | 4,
      runAvoid: string,
    ) => {
      const clean = runPrompt.trim();
      if (!clean) return;

      const cost = runCount * 2;
      setCredits((c) => Math.max(0, c - cost));
      const runId = `run-${Date.now()}`;
      const offset = seedRef.current++;
      const nowLabel = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

      const arts = Array.from({ length: runCount }, (_, i) =>
        renderHextaArtwork(clean, runAspect, runStyle, i, offset),
      );

      const newRun: StudioRun = {
        id: runId,
        prompt: clean,
        avoid: runAvoid,
        aspect: runAspect,
        style: runStyle,
        model: "Hexta Image 2",
        createdAt: nowLabel,
        palette: arts[0].palette,
        elapsedSec: 0,
        stageLabel: "Composing",
        tiles: arts.map((art, i) => ({
          id: `${runId}-t${i}`,
          index: i + 1,
          status: "generating",
          progress: 4 + i * 3,
          src: art.src,
          seed: 510000 + offset * 17 + i,
          size: art.size,
          palette: art.palette,
          favorite: false,
        })),
      };

      setRuns((prev) => [...prev, newRun]);
      setOpenMenu(null);

      window.setTimeout(() => {
        feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: "smooth" });
      }, 60);

      const tickMs = slowNetwork ? 300 : 160;
      const startTime = Date.now();
      const activeFail = failThird;
      const localTiles = newRun.tiles.map((t) => ({
        progress: t.progress,
        status: t.status as StudioTile["status"],
      }));

      const intervalId = window.setInterval(() => {
        const elapsed = Math.max(1, Math.round((Date.now() - startTime) / 1000));
        let done = true;
        for (let idx = 0; idx < localTiles.length; idx++) {
          const item = localTiles[idx];
          if (item.status !== "generating") continue;
          const step = (slowNetwork ? 6 : 11) + ((idx + 1) % 3) * 2;
          item.progress = Math.min(100, item.progress + step);
          if (idx === 2 && activeFail !== "No" && item.progress >= 60) {
            item.progress = 100;
            item.status = activeFail === "Safety" ? "safety" : "timeout";
          } else if (item.progress >= 100) {
            item.status = "ready";
          } else {
            done = false;
          }
        }
        const snap = localTiles.map((x) => ({ ...x }));
        const avg = Math.round(snap.reduce((acc, item) => acc + item.progress, 0) / snap.length);
        const stageLabel =
          done ? "Ready" : avg < 45 ? "Composing" : avg < 85 ? "Refining" : "Finishing";

        setRuns((prev) =>
          prev.map((r) => {
            if (r.id !== runId) return r;
            return {
              ...r,
              elapsedSec: elapsed,
              stageLabel,
              tiles: r.tiles.map((tile, idx) =>
                snap[idx]
                  ? { ...tile, progress: snap[idx].progress, status: snap[idx].status }
                  : tile,
              ),
            };
          }),
        );
        if (done) {
          window.clearInterval(intervalId);
          timersRef.current.delete(runId);
        }
      }, tickMs);

      timersRef.current.set(runId, intervalId);
    },
    [failThird, slowNetwork],
  );

  const handleSubmit = () => {
    if (!prompt.trim()) return;
    triggerRun(prompt, aspect, style, imageCount, avoid);
    setPrompt("");
  };

  const toggleFavorite = (runId: string, tileId: string) => {
    setRuns((prev) =>
      prev.map((r) =>
        r.id !== runId
          ? r
          : {
              ...r,
              tiles: r.tiles.map((t) =>
                t.id === tileId ? { ...t, favorite: !t.favorite } : t,
              ),
            },
      ),
    );
  };

  const retryTile = (runId: string, tileId: string) => {
    setRuns((prev) =>
      prev.map((r) =>
        r.id !== runId
          ? r
          : {
              ...r,
              tiles: r.tiles.map((t) =>
                t.id === tileId ? { ...t, status: "ready", progress: 100 } : t,
              ),
            },
      ),
    );
    flashToast("Image regenerated");
  };

  const deleteTile = (runId: string, tileId: string) => {
    setRuns((prev) =>
      prev
        .map((r) =>
          r.id !== runId ? r : { ...r, tiles: r.tiles.filter((t) => t.id !== tileId) },
        )
        .filter((r) => r.tiles.length > 0),
    );
    setLightbox(null);
    flashToast("Image deleted");
  };

  const handleCopyPrompt = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1400);
  };

  const resetDemo = () => {
    timersRef.current.forEach((id) => window.clearInterval(id));
    timersRef.current.clear();
    setRuns(buildInitialRuns());
    setCredits(412);
    setSlowNetwork(false);
    setGenEffect("Dither");
    setRevealMode("Scan");
    setFailThird("No");
    setOnlyFavorites(false);
    setSearchQuery("");
    setLightbox(null);
    window.setTimeout(() => {
      if (feedRef.current) feedRef.current.scrollTop = 98;
    }, 30);
  };

  const visibleRuns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return runs
      .map((r) => ({
        ...r,
        tiles: onlyFavorites ? r.tiles.filter((t) => t.favorite) : r.tiles,
      }))
      .filter((r) => r.tiles.length > 0 && (!q || r.prompt.toLowerCase().includes(q)));
  }, [runs, searchQuery, onlyFavorites]);

  // All ready tiles flattened for Lightbox navigation
  const allReadyTiles = useMemo(
    () =>
      runs.flatMap((r) =>
        r.tiles
          .filter((t) => t.status === "ready")
          .map((t) => ({ run: r, tile: t })),
      ),
    [runs],
  );

  const lightboxIndex = useMemo(() => {
    if (!lightbox) return -1;
    return allReadyTiles.findIndex(
      (item) => item.run.id === lightbox.runId && item.tile.id === lightbox.tileId,
    );
  }, [allReadyTiles, lightbox]);

  const currentLightbox = lightboxIndex >= 0 ? allReadyTiles[lightboxIndex] : null;

  return (
    <div
      className="relative flex h-[590px] w-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white text-neutral-900 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
      onClick={() => {
        if (openMenu) setOpenMenu(null);
      }}
    >
      {/* 顶栏 */}
      <header className="relative z-20 flex shrink-0 items-center justify-between gap-2 border-b border-neutral-100 bg-white/95 px-3.5 py-2.5 backdrop-blur-md dark:border-neutral-800/80 dark:bg-neutral-950/95">
        <div className="flex items-center gap-2">
          <span className="hextaui-image-studio-orb size-6 shrink-0 rounded-full shadow-xs ring-1 ring-black/10" />
          <span className="text-[13px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            Hexta Studio
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {searchOpen && (
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter prompts..."
              className="h-7 w-28 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 text-[11px] outline-none focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900"
            />
          )}

          {/* 积分胶囊 */}
          <div className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-[11.5px] font-medium text-neutral-800 tabular-nums dark:bg-neutral-800 dark:text-neutral-200">
            <Zap className="size-3 fill-amber-400 text-amber-500" />
            <span>{credits}</span>
            <span className="text-neutral-500 dark:text-neutral-400">credits</span>
          </div>

          <button
            type="button"
            aria-label="Search prompts"
            onClick={() => setSearchOpen((v) => !v)}
            className={cn(
              "inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
              searchOpen && "bg-neutral-100 text-neutral-900 dark:bg-neutral-800",
            )}
          >
            <Search className="size-3.5" />
          </button>

          <button
            type="button"
            aria-label="Filter favorites"
            aria-pressed={onlyFavorites}
            onClick={() => setOnlyFavorites((v) => !v)}
            className={cn(
              "inline-flex size-7 cursor-pointer items-center justify-center rounded-full transition-colors",
              onlyFavorites
                ? "bg-rose-50 text-rose-500 dark:bg-rose-950/60"
                : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800",
            )}
          >
            <Heart className={cn("size-3.5", onlyFavorites && "fill-rose-500")} />
          </button>

          {/* Demo 控制开关 */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setDemoPanelOpen((v) => !v);
            }}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-neutral-200 bg-white px-2.5 text-[11.5px] font-medium text-neutral-800 shadow-2xs transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
          >
            <SlidersHorizontal className="size-3" />
            <span>Demo</span>
            <ChevronDown
              className={cn(
                "size-3 text-neutral-400 transition-transform",
                demoPanelOpen && "rotate-180",
              )}
            />
          </button>
        </div>

        {/* Demo Controls 非模态浮动面板 */}
        <AnimatePresence>
          {demoPanelOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.14 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute top-12 right-3 z-40 w-[238px] rounded-xl border border-neutral-200 bg-white p-3 text-xs shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
            >
              <div className="mb-2.5 flex items-start justify-between">
                <div>
                  <div className="font-semibold text-neutral-900 dark:text-neutral-100">
                    Demo controls
                  </div>
                  <div className="text-[10.5px] text-neutral-500">
                    Simulated model & reveal modes
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title="Reset demo"
                    onClick={resetDemo}
                    className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    <RotateCcw className="size-3" />
                  </button>
                  <button
                    type="button"
                    aria-label="Close demo controls"
                    onClick={() => setDemoPanelOpen(false)}
                    className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-3 border-t border-neutral-100 pt-2.5 dark:border-neutral-800">
                {/* Slow network */}
                <label className="flex cursor-pointer items-center justify-between gap-2">
                  <div>
                    <div className="text-[11.5px] font-medium text-neutral-800 dark:text-neutral-200">
                      Slow network
                    </div>
                    <div className="text-[10px] text-neutral-500">Slower progressive steps</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={slowNetwork}
                    onClick={() => setSlowNetwork((v) => !v)}
                    className={cn(
                      "relative h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors",
                      slowNetwork ? "bg-neutral-900 dark:bg-white" : "bg-neutral-200 dark:bg-neutral-700",
                    )}
                  >
                    <span
                      className={cn(
                        "block size-4 translate-y-0.5 rounded-full bg-white shadow-xs transition-transform dark:bg-neutral-900",
                        slowNetwork ? "translate-x-[18px]" : "translate-x-0.5",
                      )}
                    />
                  </button>
                </label>

                {/* Effect */}
                <div className="space-y-1">
                  <div className="text-[10.5px] font-medium text-neutral-500">Effect</div>
                  <div className="grid grid-cols-2 rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 dark:border-neutral-800 dark:bg-neutral-950">
                    {(["ASCII", "Dither"] as GenEffect[]).map((eff) => (
                      <button
                        key={eff}
                        type="button"
                        onClick={() => setGenEffect(eff)}
                        className={cn(
                          "cursor-pointer rounded-md py-1 text-[11px] font-medium transition-colors",
                          genEffect === eff
                            ? "bg-white text-neutral-900 shadow-2xs dark:bg-neutral-800 dark:text-white"
                            : "text-neutral-500 hover:text-neutral-800",
                        )}
                      >
                        {eff}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reveal */}
                <div className="space-y-1">
                  <div className="text-[10.5px] font-medium text-neutral-500">Reveal</div>
                  <div className="grid grid-cols-2 rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 dark:border-neutral-800 dark:bg-neutral-950">
                    {(["Scan", "Refine"] as RevealMode[]).map((rev) => (
                      <button
                        key={rev}
                        type="button"
                        onClick={() => setRevealMode(rev)}
                        className={cn(
                          "cursor-pointer rounded-md py-1 text-[11px] font-medium transition-colors",
                          revealMode === rev
                            ? "bg-white text-neutral-900 shadow-2xs dark:bg-neutral-800 dark:text-white"
                            : "text-neutral-500 hover:text-neutral-800",
                        )}
                      >
                        {rev}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Next batch fail third */}
                <div className="space-y-1">
                  <div className="text-[10.5px] font-medium text-neutral-500">
                    Fail the third image
                  </div>
                  <div className="grid grid-cols-3 rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 dark:border-neutral-800 dark:bg-neutral-950">
                    {(["No", "Safety", "Timeout"] as FailMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setFailThird(mode)}
                        className={cn(
                          "cursor-pointer rounded-md py-1 text-[10.5px] font-medium transition-colors",
                          failThird === mode
                            ? "bg-white text-neutral-900 shadow-2xs dark:bg-neutral-800 dark:text-white"
                            : "text-neutral-500 hover:text-neutral-800",
                        )}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 中区多轮纵向时间轴 Feed */}
      <div
        ref={feedRef}
        className="hextaui-image-studio-scroll flex-1 space-y-6 overflow-y-auto px-3.5 pt-3 pb-5"
      >
        {visibleRuns.map((run) => {
          const isRunning = run.tiles.some((t) => t.status === "generating");
          const readyCount = run.tiles.filter((t) => t.status === "ready").length;
          const avgProgress = Math.round(
            run.tiles.reduce((sum, t) => sum + t.progress, 0) / run.tiles.length,
          );
          const colsClass =
            run.tiles.length === 1
              ? "grid-cols-1 max-w-[260px]"
              : run.tiles.length === 2 || run.aspect === "16:9"
                ? "grid-cols-2"
                : "grid-cols-4";

          return (
            <section key={run.id} className="space-y-2.5">
              {/* 批次标题与元数据行 */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <h4 className="text-[12.5px] leading-snug font-medium text-neutral-900 dark:text-neutral-100">
                    {run.prompt}
                  </h4>

                  {isRunning ? (
                    <div className="flex items-center gap-2 text-[11px] text-neutral-500 tabular-nums">
                      <span className="hextaui-image-studio-spinner size-3 shrink-0 rounded-full" />
                      <span className="font-medium text-blue-600 dark:text-blue-400">
                        {run.stageLabel}
                      </span>
                      <span>{avgProgress}%</span>
                      <span>
                        {readyCount} of {run.tiles.length} ready
                      </span>
                      <span>{run.elapsedSec}s</span>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                      <span className="inline-flex items-center gap-1">
                        <Square className="size-2.5 text-neutral-400" />
                        {run.aspect}
                      </span>
                      <span>·</span>
                      <span>{run.style}</span>
                      <span>·</span>
                      <span>{run.model}</span>
                      <span>·</span>
                      <span>{run.createdAt}</span>
                      {/* 自动提取主色调圆点 */}
                      <span className="ml-1 inline-flex items-center gap-1" title="Extracted palette">
                        {run.palette.map((color, idx) => (
                          <span
                            key={idx}
                            className="size-2.5 rounded-full ring-1 ring-black/10 dark:ring-white/15"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </span>
                    </div>
                  )}
                </div>

                {/* 右侧 Stop / Copy / Rerun */}
                <div className="flex shrink-0 items-center gap-1 pt-0.5">
                  {isRunning ? (
                    <button
                      type="button"
                      onClick={() => stopRun(run.id)}
                      className="cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold text-neutral-800 transition-colors hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
                    >
                      Stop
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        title="Copy prompt"
                        aria-label="Copy prompt"
                        onClick={() => handleCopyPrompt(run.id, run.prompt)}
                        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                      >
                        {copiedId === run.id ? (
                          <Check className="size-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        title="Run prompt again"
                        aria-label="Run prompt again"
                        onClick={() =>
                          triggerRun(run.prompt, run.aspect, run.style, 4, run.avoid)
                        }
                        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                      >
                        <RefreshCw className="size-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* 结果图格（含安全策略拦截槽与生成渐显槽） */}
              <div className={cn("grid gap-2", colsClass)}>
                {run.tiles.map((tile) => {
                  if (tile.status === "safety") {
                    return (
                      <div
                        key={tile.id}
                        className={cn(
                          "flex flex-col items-center justify-center gap-1.5 rounded-xl border border-neutral-200/90 bg-neutral-50/90 p-2.5 text-center dark:border-neutral-800 dark:bg-neutral-900/70",
                          ASPECT_CLASS[run.aspect],
                        )}
                      >
                        <AlertTriangle className="size-4 text-amber-600 dark:text-amber-400" />
                        <div className="space-y-0.5 text-[10px] leading-tight text-neutral-500 dark:text-neutral-400">
                          <p className="font-medium text-neutral-600 dark:text-neutral-300">
                            Blocked by the safety filter.
                          </p>
                          <p>Try rewording the prompt.</p>
                        </div>
                      </div>
                    );
                  }

                  if (tile.status === "timeout") {
                    return (
                      <div
                        key={tile.id}
                        className={cn(
                          "flex flex-col items-center justify-center gap-1.5 rounded-xl border border-neutral-200/90 bg-neutral-50/90 p-2.5 text-center dark:border-neutral-800 dark:bg-neutral-900/70",
                          ASPECT_CLASS[run.aspect],
                        )}
                      >
                        <p className="text-[10.5px] font-medium text-neutral-600 dark:text-neutral-300">
                          Timed out
                        </p>
                        <button
                          type="button"
                          onClick={() => retryTile(run.id, tile.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-[10px] font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                        >
                          <RefreshCw className="size-2.5" />
                          Retry
                        </button>
                      </div>
                    );
                  }

                  const generating = tile.status === "generating";
                  const scanClip =
                    revealMode === "Scan"
                      ? `inset(0 0 ${Math.max(0, 100 - tile.progress)}% 0)`
                      : undefined;

                  return (
                    <div
                      key={tile.id}
                      className={cn(
                        "group relative overflow-hidden rounded-xl border border-neutral-200/70 bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900",
                        ASPECT_CLASS[run.aspect],
                      )}
                    >
                      {/* 生成中 Dither / ASCII 画布 */}
                      {generating && (
                        <HextaGeneratingCanvas
                          effect={genEffect}
                          progress={tile.progress}
                          seed={tile.seed % 100}
                        />
                      )}

                      {/* 成图与 Scan / Refine 显影 */}
                      <img
                        src={tile.src}
                        alt={run.prompt}
                        draggable={false}
                        className="absolute inset-0 size-full object-cover transition-[filter,opacity] duration-300"
                        style={{
                          clipPath: generating ? scanClip : undefined,
                          opacity: generating
                            ? revealMode === "Scan"
                              ? 0.92
                              : tile.progress / 100
                            : 1,
                          filter:
                            generating && revealMode === "Refine"
                              ? `blur(${Math.round(((100 - tile.progress) / 100) * 16)}px)`
                              : "blur(0px)",
                        }}
                      />

                      {/* 完成态点击与悬浮操作 */}
                      {!generating && (
                        <>
                          <button
                            type="button"
                            aria-label={`Inspect image ${tile.index}`}
                            onClick={() => setLightbox({ runId: run.id, tileId: tile.id })}
                            className="absolute inset-0 z-10 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          />

                          {/* 右上角收藏心形（已收藏常驻，未收藏悬停显现） */}
                          <button
                            type="button"
                            aria-label={tile.favorite ? "Unfavorite" : "Favorite"}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(run.id, tile.id);
                            }}
                            className={cn(
                              "absolute top-1.5 right-1.5 z-20 inline-flex size-6 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition-opacity",
                              tile.favorite
                                ? "opacity-100"
                                : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
                            )}
                          >
                            <Heart
                              className={cn(
                                "size-3",
                                tile.favorite && "fill-rose-400 text-rose-400",
                              )}
                            />
                          </button>

                          {/* 左下角悬浮精修胶囊条 */}
                          <div className="absolute bottom-1.5 left-1.5 z-20 flex items-center gap-0.5 rounded-full bg-black/65 px-1.5 py-1 text-white opacity-0 backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
                            <button
                              type="button"
                              title="Refine this image"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPrompt(`Refine: ${run.prompt}`);
                                flashToast("Loaded into composer for refinement");
                              }}
                              className="inline-flex size-5 cursor-pointer items-center justify-center rounded-full hover:bg-white/20"
                            >
                              <Pencil className="size-2.5" />
                            </button>
                            <button
                              type="button"
                              title="Vary this image"
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerRun(run.prompt, run.aspect, run.style, 4, run.avoid);
                              }}
                              className="inline-flex size-5 cursor-pointer items-center justify-center rounded-full hover:bg-white/20"
                            >
                              <Sparkles className="size-2.5" />
                            </button>
                            <button
                              type="button"
                              title="Details & actions"
                              onClick={(e) => {
                                e.stopPropagation();
                                setLightbox({ runId: run.id, tileId: tile.id });
                              }}
                              className="inline-flex size-5 cursor-pointer items-center justify-center rounded-full hover:bg-white/20"
                            >
                              <MoreHorizontal className="size-2.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {visibleRuns.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center text-xs text-neutral-500">
            <p>No matching generations</p>
            <button
              type="button"
              onClick={() => {
                setOnlyFavorites(false);
                setSearchQuery("");
              }}
              className="cursor-pointer rounded-md border border-neutral-200 px-2.5 py-1 text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300"
            >
              Show all
            </button>
          </div>
        )}
      </div>

      {/* 底部固定圆角提示词作曲栏 */}
      <div
        className="relative z-20 shrink-0 bg-gradient-to-t from-white via-white to-white/80 px-3 pt-1 pb-3 dark:from-neutral-950 dark:via-neutral-950 dark:to-neutral-950/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rounded-2xl border border-neutral-200/90 bg-neutral-50/90 p-1.5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900/90">
          {/* 白色圆角输入卡片 */}
          <div className="rounded-xl border border-neutral-200/80 bg-white px-3 pt-2.5 pb-2 dark:border-neutral-800 dark:bg-neutral-950">
            <textarea
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder="Describe an image"
              className="w-full resize-none bg-transparent text-[12.5px] leading-snug text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500"
            />
            <div className="mt-1 flex items-center justify-between gap-2">
              <div className="relative flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Add options"
                  onClick={() => setOpenMenu((m) => (m === "plus" ? null : "plus"))}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800"
                >
                  <Plus className="size-4" />
                </button>
                {showAvoidChip && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[10.5px] text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                    Avoid: {avoid}
                    <button
                      type="button"
                      onClick={() => setShowAvoidChip(false)}
                      className="cursor-pointer hover:text-neutral-900"
                    >
                      <X className="size-2.5" />
                    </button>
                  </span>
                )}

                {openMenu === "plus" && (
                  <div className="absolute bottom-full left-0 z-30 mb-2 w-52 rounded-xl border border-neutral-200 bg-white p-2 text-xs shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="mb-1 px-1.5 text-[10.5px] font-medium text-neutral-500">
                      Quick prompts
                    </div>
                    {[
                      "A glowing glass terrarium on a wooden desk, morning light",
                      "Minimalist concrete tea house overlooking misty pines, 35mm",
                    ].map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => {
                          setPrompt(sample);
                          setOpenMenu(null);
                        }}
                        className="block w-full cursor-pointer truncate rounded-lg px-2 py-1.5 text-left text-[11px] text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                      >
                        {sample}
                      </button>
                    ))}
                    <div className="mt-1 border-t border-neutral-100 pt-1 dark:border-neutral-800">
                      <button
                        type="button"
                        onClick={() => {
                          setShowAvoidChip(true);
                          setOpenMenu(null);
                        }}
                        className="block w-full cursor-pointer rounded-lg px-2 py-1.5 text-left text-[11px] text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                      >
                        + Attach negative prompt ({avoid})
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                aria-label="Generate"
                disabled={!prompt.trim()}
                onClick={handleSubmit}
                className={cn(
                  "inline-flex size-7 cursor-pointer items-center justify-center rounded-full transition-colors",
                  prompt.trim()
                    ? "bg-neutral-900 text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-950"
                    : "bg-neutral-100 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-500",
                )}
              >
                <ArrowUp className="size-3.5" />
              </button>
            </div>
          </div>

          {/* 底部参数选择条 */}
          <div className="relative mt-1.5 flex items-center justify-between gap-2 px-2 pb-0.5 text-[11.5px] text-neutral-600 dark:text-neutral-400">
            <div className="flex flex-wrap items-center gap-1">
              {/* Aspect Ratio 弹出菜单 */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === "aspect" ? null : "aspect"))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-neutral-700 transition-colors hover:bg-neutral-200/60 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  <Square className="size-3 text-neutral-500" />
                  <span>{aspect}</span>
                </button>
                {openMenu === "aspect" && (
                  <div className="absolute bottom-full left-0 z-30 mb-2 w-40 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="px-2 py-1 text-[10.5px] font-medium text-neutral-400">
                      Aspect ratio
                    </div>
                    {ASPECT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setAspect(opt.value);
                          setOpenMenu(null);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      >
                        <div>
                          <div className="text-[11.5px] font-medium text-neutral-900 dark:text-neutral-100">
                            {opt.label}
                          </div>
                          <div className="text-[10px] text-neutral-500">{opt.desc}</div>
                        </div>
                        {aspect === opt.value && <Check className="size-3.5 text-neutral-900 dark:text-white" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Style 弹出菜单 */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === "style" ? null : "style"))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-neutral-700 transition-colors hover:bg-neutral-200/60 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  <Palette className="size-3 text-neutral-500" />
                  <span>{style}</span>
                </button>
                {openMenu === "style" && (
                  <div className="absolute bottom-full left-0 z-30 mb-2 w-52 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="px-2 py-1 text-[10.5px] font-medium text-neutral-400">Style</div>
                    {STYLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setStyle(opt.value);
                          setOpenMenu(null);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      >
                        <div className="min-w-0">
                          <div className="text-[11.5px] font-medium text-neutral-900 dark:text-neutral-100">
                            {opt.value}
                          </div>
                          <div className="truncate text-[10px] text-neutral-500">{opt.desc}</div>
                        </div>
                        {style === opt.value && (
                          <Check className="size-3.5 shrink-0 text-neutral-900 dark:text-white" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Count 弹出菜单 */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === "count" ? null : "count"))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-neutral-700 transition-colors hover:bg-neutral-200/60 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  <SlidersHorizontal className="size-3 text-neutral-500" />
                  <span>
                    {imageCount} {imageCount === 1 ? "image" : "images"}
                  </span>
                </button>
                {openMenu === "count" && (
                  <div className="absolute bottom-full left-0 z-30 mb-2 w-32 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="px-2 py-1 text-[10.5px] font-medium text-neutral-400">Count</div>
                    {COUNT_OPTIONS.map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => {
                          setImageCount(n);
                          setOpenMenu(null);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-[11.5px] hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      >
                        <span>
                          {n} {n === 1 ? "image" : "images"}
                        </span>
                        {imageCount === n && <Check className="size-3.5" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <span className="shrink-0 text-[11px] text-neutral-500 tabular-nums">
              ~ {imageCount * 2} credits
            </span>
          </div>
        </div>
      </div>

      {/* 框内分栏详情 Lightbox（还原 HextaUI Inspector 侧栏） */}
      <AnimatePresence>
        {currentLightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 z-40 flex flex-col bg-white sm:flex-row dark:bg-neutral-950"
          >
            {/* 左侧大图区 */}
            <div className="relative flex min-h-0 flex-1 flex-col bg-neutral-50 dark:bg-neutral-900/50">
              <div className="flex items-center justify-between px-3.5 py-2.5 text-[11.5px] text-neutral-500">
                <span className="tabular-nums">
                  {lightboxIndex + 1} / {allReadyTiles.length}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Favorite"
                    onClick={() =>
                      toggleFavorite(currentLightbox.run.id, currentLightbox.tile.id)
                    }
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg hover:bg-neutral-200/70 dark:hover:bg-neutral-800"
                  >
                    <Heart
                      className={cn(
                        "size-3.5",
                        currentLightbox.tile.favorite && "fill-rose-500 text-rose-500",
                      )}
                    />
                  </button>
                  <button
                    type="button"
                    aria-label="Close inspector"
                    onClick={() => setLightbox(null)}
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg hover:bg-neutral-200/70 dark:hover:bg-neutral-800"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center px-9 pb-5">
                {allReadyTiles.length > 1 && (
                  <button
                    type="button"
                    aria-label="Previous"
                    onClick={() => {
                      const prev =
                        allReadyTiles[
                          (lightboxIndex - 1 + allReadyTiles.length) % allReadyTiles.length
                        ];
                      setLightbox({ runId: prev.run.id, tileId: prev.tile.id });
                    }}
                    className="absolute left-2 inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-xs hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                )}

                <img
                  src={currentLightbox.tile.src}
                  alt={currentLightbox.run.prompt}
                  className="max-h-full max-w-full rounded-xl object-contain shadow-md"
                />

                {allReadyTiles.length > 1 && (
                  <button
                    type="button"
                    aria-label="Next"
                    onClick={() => {
                      const next = allReadyTiles[(lightboxIndex + 1) % allReadyTiles.length];
                      setLightbox({ runId: next.run.id, tileId: next.tile.id });
                    }}
                    className="absolute right-2 inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-xs hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                )}
              </div>
            </div>

            {/* 右侧元数据与动作栏 */}
            <aside className="hextaui-image-studio-scroll flex w-full shrink-0 flex-col justify-between overflow-y-auto border-t border-neutral-200 bg-white p-3.5 text-xs sm:w-[225px] sm:border-t-0 sm:border-l dark:border-neutral-800 dark:bg-neutral-950">
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10.5px] text-neutral-500">
                    <span>Prompt</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyPrompt("lb-prompt", currentLightbox.run.prompt)
                      }
                      className="inline-flex cursor-pointer items-center gap-1 font-medium text-neutral-700 hover:text-neutral-950 dark:text-neutral-300"
                    >
                      {copiedId === "lb-prompt" ? (
                        <Check className="size-3 text-emerald-600" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      Copy
                    </button>
                  </div>
                  <p className="text-[11.5px] leading-snug text-neutral-900 dark:text-neutral-100">
                    {currentLightbox.run.prompt}
                  </p>
                  {currentLightbox.run.avoid && (
                    <p className="text-[10.5px] text-neutral-500">
                      Avoid: {currentLightbox.run.avoid}
                    </p>
                  )}
                </div>

                {/* Palette 4 色横条 */}
                <div className="space-y-1">
                  <div className="text-[10.5px] text-neutral-500">Palette</div>
                  <div className="flex h-5 overflow-hidden rounded-lg ring-1 ring-black/10">
                    {currentLightbox.tile.palette.map((c, idx) => (
                      <div key={idx} className="flex-1" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                </div>

                {/* 元数据 2×2 卡片 */}
                <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-neutral-200 text-[10.5px] dark:border-neutral-800">
                  <div className="border-r border-b border-neutral-200 p-2 dark:border-neutral-800">
                    <div className="text-neutral-400">Model</div>
                    <div className="font-medium text-neutral-900 dark:text-neutral-100">
                      {currentLightbox.run.model}
                    </div>
                  </div>
                  <div className="border-b border-neutral-200 p-2 dark:border-neutral-800">
                    <div className="text-neutral-400">Style</div>
                    <div className="font-medium text-neutral-900 dark:text-neutral-100">
                      {currentLightbox.run.style}
                    </div>
                  </div>
                  <div className="border-r border-b border-neutral-200 p-2 dark:border-neutral-800">
                    <div className="text-neutral-400">Aspect</div>
                    <div className="font-medium text-neutral-900 dark:text-neutral-100">
                      {currentLightbox.run.aspect}
                    </div>
                  </div>
                  <div className="border-b border-neutral-200 p-2 dark:border-neutral-800">
                    <div className="text-neutral-400">Seed</div>
                    <div className="font-medium tabular-nums text-neutral-900 dark:text-neutral-100">
                      {currentLightbox.tile.seed}
                    </div>
                  </div>
                  <div className="col-span-2 p-2">
                    <div className="text-neutral-400">Size</div>
                    <div className="font-medium tabular-nums text-neutral-900 dark:text-neutral-100">
                      {currentLightbox.tile.size}
                    </div>
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPrompt(`Refine: ${currentLightbox.run.prompt}`);
                      setLightbox(null);
                      flashToast("Loaded for refinement");
                    }}
                    className="flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-neutral-900 text-[11.5px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                  >
                    <Pencil className="size-3" />
                    Refine this image
                  </button>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const r = currentLightbox.run;
                        setLightbox(null);
                        triggerRun(r.prompt, r.aspect, r.style, 4, r.avoid);
                      }}
                      className="inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-lg border border-neutral-200 text-[10.5px] font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:text-neutral-300"
                    >
                      <Sparkles className="size-3" />
                      Vary subtly
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const r = currentLightbox.run;
                        setLightbox(null);
                        triggerRun(`${r.prompt}, alternate angle`, r.aspect, r.style, 4, r.avoid);
                      }}
                      className="inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-lg border border-neutral-200 text-[10.5px] font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:text-neutral-300"
                    >
                      <Sparkles className="size-3" />
                      Vary strongly
                    </button>
                  </div>

                  <div className="space-y-0.5 pt-1 text-[11px]">
                    <button
                      type="button"
                      onClick={() => flashToast("Upscaled image queued (2×)")}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                      <Maximize2 className="size-3.5 text-neutral-400" />
                      Upscale
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPrompt(currentLightbox.run.prompt);
                        setAspect(currentLightbox.run.aspect);
                        setStyle(currentLightbox.run.style);
                        setLightbox(null);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                      <RefreshCw className="size-3.5 text-neutral-400" />
                      Reuse prompt
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const a = document.createElement("a");
                        a.href = currentLightbox.tile.src;
                        a.download = `hexta-studio-${currentLightbox.tile.seed}.jpg`;
                        a.click();
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                      <Download className="size-3.5 text-neutral-400" />
                      Download
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  deleteTile(currentLightbox.run.id, currentLightbox.tile.id)
                }
                className="mt-3 flex w-full cursor-pointer items-center gap-2 rounded-md border-t border-neutral-100 px-2 pt-2.5 pb-1 text-[11px] font-medium text-rose-600 hover:text-rose-700 dark:border-neutral-800"
              >
                <Trash2 className="size-3.5" />
                Delete
              </button>
            </aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 轻量 Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="pointer-events-none absolute top-14 left-1/2 z-50 -translate-x-1/2 rounded-full bg-neutral-900 px-3 py-1 text-[11px] font-medium text-white shadow-lg dark:bg-white dark:text-neutral-950"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
