// 自建仿制：参考 https://www.boardui.com/templates/ai-image-generation，不是原作代码
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Folder,
  GitBranch,
  Image as ImageIcon,
  ImagePlus,
  Infinity as InfinityIcon,
  Maximize2,
  Mic,
  Minimize2,
  MoreHorizontal,
  PanelRight,
  Plus,
  RotateCcw,
  Share,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  renderBoardGalleryArt,
  renderBoardPromptArt,
  type BoardGallerySeed,
  type BoardStyleId,
} from "./artwork";
import "./styles.css";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text?: string;
  status?: "generating" | "done";
  elapsedSec?: number;
  imageSrc?: string;
  promptRef?: string;
  feedback?: "up" | "down" | null;
}

interface GalleryItem {
  id: string;
  title: string;
  prompt: string;
  src: string;
  aspect: "tall" | "square" | "portrait" | "short";
  isNew?: boolean;
}

const MODELS = ["Composer 2.5", "GPT-5.6 Sol", "Fable 5", "Sonnet 5"] as const;
type ModelName = (typeof MODELS)[number];

const EFFORT_LABELS = ["Fast", "Low", "Medium", "High", "Max"] as const;
const AGENT_MODES = ["Agent", "Ask", "Plan"] as const;
type AgentMode = (typeof AGENT_MODES)[number];

const INITIAL_PROMPT =
  "Create a vintage editorial illustration of Lionel Messi dribbling in Argentina's home kit against a blue background.";

const STYLE_PRESETS: {
  id: BoardStyleId;
  name: string;
  tag: string;
  swatches: [string, string, string];
  samplePrompt: string;
}[] = [
  {
    id: "vintage-editorial",
    name: "Vintage Editorial",
    tag: "Gouache · Grain",
    swatches: ["#3b76c9", "#f4f6fa", "#e6a17c"],
    samplePrompt: "A vintage editorial illustration of a cyclist climbing a coastal pass at sunrise",
  },
  {
    id: "risograph",
    name: "Risograph Print",
    tag: "Halftone · Duo",
    swatches: ["#e11d48", "#2563eb", "#fde047"],
    samplePrompt: "Risograph poster of a midnight jazz trio in a neon club",
  },
  {
    id: "gouache",
    name: "Gouache City",
    tag: "Warm · Painterly",
    swatches: ["#f2b824", "#d98a5b", "#5f7896"],
    samplePrompt: "Painterly gouache street corner with yellow taxis after summer rain",
  },
  {
    id: "collage",
    name: "Botanical Collage",
    tag: "Cutout · Lush",
    swatches: ["#0e0f12", "#e87b88", "#8ba88e"],
    samplePrompt: "Surreal botanical paper collage portrait surrounded by spring blossoms",
  },
  {
    id: "ink",
    name: "Neo-Tokyo Ink",
    tag: "Line · Bold",
    swatches: ["#c93832", "#3a5f78", "#f0ede6"],
    samplePrompt: "Retro manga ink illustration of a courier leaning on a vintage scooter",
  },
  {
    id: "poster",
    name: "Editorial Poster",
    tag: "Serif · Minimal",
    swatches: ["#b83333", "#f8f4ee", "#b4865a"],
    samplePrompt: "Minimalist fashion poster with crisp serif typography on crimson backdrop",
  },
];

const INITIAL_GALLERY_SEEDS: BoardGallerySeed[] = [
  {
    id: "g-hoopoe",
    title: "Hoopoes & Citrus",
    prompt: "Editorial flat illustration of two hoopoe birds perched on citrus branches",
    aspect: "tall",
    kind: "hoopoe",
  },
  {
    id: "g-nyc",
    title: "Midtown Taxis",
    prompt: "Painterly gouache view of yellow taxis in sunlit Midtown Manhattan",
    aspect: "portrait",
    kind: "nyc",
  },
  {
    id: "g-cloud",
    title: "Cloud Blossom",
    prompt: "Surreal editorial portrait with pink blossoms blooming from storm clouds",
    aspect: "tall",
    kind: "cloud-head",
  },
  {
    id: "g-floral",
    title: "Botanical Waltz",
    prompt: "Dark botanical floral collage framing a dancer in white",
    aspect: "portrait",
    kind: "floral",
  },
  {
    id: "g-cat",
    title: "Cheers Cat",
    prompt: "Bold pop-art comic illustration of a white cat holding a beer mug",
    aspect: "tall",
    kind: "cat",
  },
  {
    id: "g-jacket",
    title: "Red Bomber",
    prompt: "90s anime editorial sketch of a rider in an oversized red bomber jacket",
    aspect: "tall",
    kind: "jacket",
  },
  {
    id: "g-mag",
    title: "Crimson Issue",
    prompt: "Minimalist fashion magazine cover on deep crimson background",
    aspect: "short",
    kind: "magazine",
  },
  {
    id: "g-bookshop",
    title: "Blue Bookshop",
    prompt: "Charming blue storefront bookshop illustration with glowing shelves",
    aspect: "portrait",
    kind: "bookshop",
  },
];

/** 圆形波纹脉冲点阵画布（还原 BoardUI 原站 Generating image 动画） */
function RadialDotPulseCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;

    const render = (now: number) => {
      const t = now * 0.0022;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = 148;
      if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const isDark = document.documentElement.classList.contains("dark");
      const dotColor = isDark ? "235, 235, 240" : "30, 32, 38";
      const grid = 19;
      const pad = 10;
      const step = (size - pad * 2) / (grid - 1);
      const center = (grid - 1) / 2;
      const maxR = center;

      for (let r = 0; r < grid; r++) {
        for (let c = 0; c < grid; c++) {
          const dx = c - center;
          const dy = r - center;
          const dist = Math.hypot(dx, dy);
          if (dist > maxR + 0.15) continue;

          const norm = dist / maxR;
          // Concentric ripple wave (inner core + expanding ring)
          const ringWave = Math.sin(norm * Math.PI * 3.1 - t * 1.45) * 0.5 + 0.5;
          const core = Math.max(0, 1 - norm * 2.8) * 0.65;
          const edge = Math.exp(-Math.pow((norm - 0.84) / 0.18, 2)) * 0.85;
          const weight = Math.min(1, Math.max(core, edge * (0.45 + 0.55 * ringWave), ringWave * 0.38));

          const radius = 0.55 + weight * 1.05;
          const alpha = 0.08 + weight * 0.68;

          ctx.fillStyle = `rgba(${dotColor}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(pad + c * step, pad + r * step, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} className="size-[148px]" />;
}

export default function BoardUIAiImageGenerationDemo() {
  const initialGallery = useMemo<GalleryItem[]>(
    () =>
      INITIAL_GALLERY_SEEDS.map((s) => ({
        id: s.id,
        title: s.title,
        prompt: s.prompt,
        aspect: s.aspect,
        src: renderBoardGalleryArt(s),
      })),
    [],
  );

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>(initialGallery);

  // Composer & model states
  const [input, setInput] = useState("");
  const [model, setModel] = useState<ModelName>("Fable 5");
  const [effort, setEffort] = useState(2); // 0..4 => Medium
  const [agentMode, setAgentMode] = useState<AgentMode>("Agent");
  const [contextPct, setContextPct] = useState(57);
  const [selectedStyle, setSelectedStyle] = useState<BoardStyleId>("vintage-editorial");
  const [activeStylePill, setActiveStylePill] = useState<BoardStyleId | null>(null);

  // Right sidebar states
  const [sideTab, setSideTab] = useState<"gallery" | "styles">("gallery");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarWide, setSidebarWide] = useState(false);

  // Non-modal popovers inside container
  const [openPop, setOpenPop] = useState<"model" | "agent" | "plus" | null>(null);
  const [previewItem, setPreviewItem] = useState<{ src: string; prompt: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => {
      window.clearTimeout(id);
      window.clearInterval(id);
    });
    timersRef.current = [];
  }, []);

  const runPromptGeneration = useCallback(
    (promptText: string, styleId: BoardStyleId, resetThread = false) => {
      const clean = promptText.trim();
      if (!clean) return;

      const userMsgId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const aiMsgId = `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const artUrl = renderBoardPromptArt(clean, styleId);

      const nextPair: ChatMessage[] = [
        { id: userMsgId, role: "user", text: clean },
        {
          id: aiMsgId,
          role: "assistant",
          status: "generating",
          elapsedSec: 1,
          promptRef: clean,
          feedback: null,
        },
      ];

      if (resetThread) {
        setMessages(nextPair);
        setGallery(initialGallery);
        setContextPct(57);
      } else {
        setMessages((prev) => [...prev, ...nextPair]);
      }

      window.setTimeout(() => {
        chatScrollRef.current?.scrollTo({
          top: chatScrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 40);

      // Tick seconds 1s -> 2s -> 3s -> 4s then complete & push to Gallery top
      let sec = 1;
      const tickId = window.setInterval(() => {
        sec += 1;
        if (sec <= 4) {
          setMessages((prev) =>
            prev.map((m) => (m.id === aiMsgId ? { ...m, elapsedSec: sec } : m)),
          );
        }
        if (sec >= 4) {
          window.clearInterval(tickId);
          const finishId = window.setTimeout(() => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === aiMsgId
                  ? { ...m, status: "done", imageSrc: artUrl, elapsedSec: 4 }
                  : m,
              ),
            );
            setGallery((prev) => [
              {
                id: `gen-${aiMsgId}`,
                title: clean.slice(0, 24),
                prompt: clean,
                src: artUrl,
                aspect: "portrait",
                isNew: true,
              },
              ...prev.filter((item) => item.id !== `gen-${aiMsgId}`),
            ]);
            setContextPct((p) => Math.min(96, p + (resetThread ? 0 : 4)));
            window.setTimeout(() => {
              chatScrollRef.current?.scrollTo({
                top: chatScrollRef.current.scrollHeight,
                behavior: "smooth",
              });
            }, 60);
          }, 450);
          timersRef.current.push(finishId);
        }
      }, 850);

      timersRef.current.push(tickId as unknown as number);
    },
    [initialGallery],
  );

  // 挂载时自动播放原站经典的梅西插画 4 秒圆形点阵生成到入库动画
  useEffect(() => {
    runPromptGeneration(INITIAL_PROMPT, "vintage-editorial", true);
    return () => clearAllTimers();
  }, [clearAllTimers, runPromptGeneration]);

  const handleSend = () => {
    if (!input.trim()) return;
    runPromptGeneration(input, activeStylePill ?? selectedStyle, false);
    setInput("");
    setOpenPop(null);
  };

  const handleReplay = () => {
    clearAllTimers();
    runPromptGeneration(INITIAL_PROMPT, "vintage-editorial", true);
  };

  const setFeedback = (msgId: string, dir: "up" | "down") => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId ? { ...m, feedback: m.feedback === dir ? null : dir } : m,
      ),
    );
  };

  const handleCopy = (msgId: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(msgId);
    window.setTimeout(() => setCopiedId((cur) => (cur === msgId ? null : cur)), 1400);
  };

  const isAnyGenerating = messages.some((m) => m.status === "generating");

  return (
    <div
      className="relative flex h-[560px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-[#f7f7f8] text-neutral-900 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100"
      onClick={() => {
        if (openPop) setOpenPop(null);
      }}
    >
      {/* 左侧主对话生图工作区 */}
      <section className="flex min-w-0 flex-1 flex-col bg-[#fafafb] dark:bg-neutral-950">
        {/* 顶栏面包屑 */}
        <header className="flex h-10 shrink-0 items-center justify-between gap-2 px-3.5 text-[11.5px] text-neutral-500 dark:text-neutral-400">
          <div className="flex min-w-0 items-center gap-1.5">
            <Folder className="size-3.5 shrink-0 text-neutral-400" />
            <span className="truncate">vibl coding project</span>
            <ChevronRight className="size-3 shrink-0 text-neutral-300 dark:text-neutral-600" />
            <span className="truncate font-medium text-neutral-800 dark:text-neutral-100">
              image generation
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              title="Replay 4s generation demo"
              onClick={handleReplay}
              className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 text-[10.5px] font-medium text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
            >
              <RotateCcw className="size-2.5" />
              <span>Replay</span>
            </button>
            <button
              type="button"
              aria-label="Share"
              onClick={() => handleCopy("share", INITIAL_PROMPT)}
              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-900 dark:hover:bg-neutral-800"
            >
              {copiedId === "share" ? (
                <Check className="size-3.5 text-emerald-600" />
              ) : (
                <Share className="size-3.5" />
              )}
            </button>
            {!sidebarOpen && (
              <button
                type="button"
                aria-label="Open gallery sidebar"
                onClick={() => setSidebarOpen(true)}
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-900 dark:hover:bg-neutral-800"
              >
                <PanelRight className="size-3.5" />
              </button>
            )}
            <button
              type="button"
              aria-label="More options"
              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-900 dark:hover:bg-neutral-800"
            >
              <MoreHorizontal className="size-3.5" />
            </button>
          </div>
        </header>

        {/* 对话消息流 */}
        <div
          ref={chatScrollRef}
          className="boardui-ai-image-generation-scroll flex flex-1 flex-col gap-4 overflow-y-auto px-3.5 pt-6 pb-4"
        >
          <div className="mt-auto space-y-4">
            {messages.map((msg) =>
              msg.role === "user" ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[82%] rounded-2xl border border-neutral-200/70 bg-white px-3.5 py-2.5 text-[12px] leading-relaxed text-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100">
                    {msg.text}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex justify-start">
                  <AnimatePresence mode="wait">
                    {msg.status === "generating" ? (
                      <motion.div
                        key="gen"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.22 }}
                        className="w-[172px] rounded-2xl border border-neutral-200/80 bg-white p-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-neutral-800 dark:bg-neutral-900"
                      >
                        <div className="flex items-center justify-center py-0.5">
                          <RadialDotPulseCanvas />
                        </div>
                        <div className="mt-1.5 flex items-center justify-between px-0.5 text-[11px]">
                          <span className="boardui-ai-image-generation-shimmer-text font-medium">
                            Generating image
                          </span>
                          <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-medium text-neutral-500 tabular-nums dark:bg-neutral-800 dark:text-neutral-400">
                            {msg.elapsedSec ?? 1} s
                          </span>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="done"
                        initial={{ opacity: 0, filter: "blur(8px)", scale: 0.98 }}
                        animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                        transition={{ duration: 0.42 }}
                        className="space-y-2"
                      >
                        <div className="text-[12px] font-medium text-neutral-800 dark:text-neutral-200">
                          Image generated
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            msg.imageSrc &&
                            setPreviewItem({
                              src: msg.imageSrc,
                              prompt: msg.promptRef ?? "",
                            })
                          }
                          className="group relative block w-[166px] cursor-zoom-in overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-100 shadow-xs transition-shadow hover:shadow-md dark:border-neutral-800"
                        >
                          <img
                            src={msg.imageSrc}
                            alt={msg.promptRef}
                            draggable={false}
                            className="aspect-[5/6] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </button>
                        {/* 赞 / 踩 / 复制操作条 */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label="Thumbs up"
                            onClick={() => setFeedback(msg.id, "up")}
                            className={cn(
                              "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border transition-colors",
                              msg.feedback === "up"
                                ? "border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-400"
                                : "border-neutral-200/80 bg-white text-neutral-500 hover:text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400",
                            )}
                          >
                            <ThumbsUp className="size-3" />
                          </button>
                          <button
                            type="button"
                            aria-label="Thumbs down"
                            onClick={() => setFeedback(msg.id, "down")}
                            className={cn(
                              "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border transition-colors",
                              msg.feedback === "down"
                                ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-400"
                                : "border-neutral-200/80 bg-white text-neutral-500 hover:text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400",
                            )}
                          >
                            <ThumbsDown className="size-3" />
                          </button>
                          <button
                            type="button"
                            aria-label="Copy prompt"
                            onClick={() => handleCopy(msg.id, msg.promptRef ?? "")}
                            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-neutral-200/80 bg-white text-neutral-500 transition-colors hover:text-neutral-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                          >
                            {copiedId === msg.id ? (
                              <Check className="size-3 text-emerald-600" />
                            ) : (
                              <Copy className="size-3" />
                            )}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ),
            )}
          </div>
        </div>

        {/* 底部对话输入与模型控制区 */}
        <footer
          className="relative shrink-0 px-3 pt-1 pb-2.5"
          onClick={(e) => e.stopPropagation()}
        >
          {/* 已选风格参考胶囊 */}
          {activeStylePill && (
            <div className="mb-1.5 flex items-center gap-1.5 px-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10.5px] font-medium text-blue-600 dark:bg-blue-950/70 dark:text-blue-300">
                <Sparkles className="size-2.5" />
                Style: {STYLE_PRESETS.find((s) => s.id === activeStylePill)?.name}
                <button
                  type="button"
                  onClick={() => setActiveStylePill(null)}
                  className="ml-0.5 cursor-pointer hover:text-blue-800"
                >
                  <X className="size-2.5" />
                </button>
              </span>
            </div>
          )}

          {/* 白色圆角药丸输入框 */}
          <div className="relative flex items-center gap-1.5 rounded-full border border-neutral-200/90 bg-white py-1 pr-1.5 pl-2 shadow-[0_2px_10px_rgba(0,0,0,0.04)] dark:border-neutral-800 dark:bg-neutral-900">
            <button
              type="button"
              aria-label="Quick prompts"
              onClick={() => setOpenPop((p) => (p === "plus" ? null : "plus"))}
              className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <Plus className="size-4" />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask me anything"
              className="min-w-0 flex-1 bg-transparent text-[12px] text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500"
            />

            {/* 模型切换按钮（Fable 5 ⌄） */}
            <button
              type="button"
              onClick={() => setOpenPop((p) => (p === "model" ? null : "model"))}
              className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-full px-2 py-1 text-[11px] font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <span>{model}</span>
              <ChevronDown className="size-3 text-neutral-400" />
            </button>

            <button
              type="button"
              aria-label="Voice prompt"
              onClick={() =>
                setInput("A gouache illustration of yellow taxis crossing a rainy avenue at dusk")
              }
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-neutral-200/80 text-neutral-600 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <Mic className="size-3.5" />
            </button>

            <button
              type="button"
              aria-label="Send prompt"
              disabled={!input.trim() || isAnyGenerating}
              onClick={handleSend}
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white shadow-xs transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ArrowUp className="size-3.5" />
            </button>

            {/* + 快速示例弹出层 */}
            {openPop === "plus" && (
              <div className="absolute bottom-full left-0 z-30 mb-2 w-60 rounded-xl border border-neutral-200 bg-white p-1.5 text-xs shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
                <div className="px-2 py-1 text-[10.5px] font-medium text-neutral-400">
                  Try an editorial prompt
                </div>
                {STYLE_PRESETS.slice(0, 3).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setInput(preset.samplePrompt);
                      setActiveStylePill(preset.id);
                      setOpenPop(null);
                    }}
                    className="block w-full cursor-pointer truncate rounded-lg px-2 py-1.5 text-left text-[11px] text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    {preset.samplePrompt}
                  </button>
                ))}
              </div>
            )}

            {/* Models & Effort 弹出面板（精准还原原站 boardui_models.png） */}
            {openPop === "model" && (
              <div className="absolute right-8 bottom-full z-30 mb-2 w-52 rounded-2xl border border-neutral-200 bg-white p-2.5 text-xs shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
                <div className="mb-1.5 px-1.5 text-[11px] font-medium text-neutral-400">
                  Models
                </div>
                <div className="space-y-0.5">
                  {MODELS.map((m) => {
                    const active = model === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setModel(m)}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-[11.5px] font-medium transition-colors",
                          active
                            ? "bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-white"
                            : "text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800/60",
                        )}
                      >
                        <span>{m}</span>
                        <span
                          className={cn(
                            "flex size-3.5 items-center justify-center rounded-full border",
                            active
                              ? "border-blue-600 bg-blue-600"
                              : "border-neutral-300 dark:border-neutral-600",
                          )}
                        >
                          {active && <span className="size-1.5 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 border-t border-neutral-100 pt-2.5 dark:border-neutral-800">
                  <div className="mb-1 flex items-center justify-between px-1 text-[11px]">
                    <span className="text-neutral-500">
                      Effort{" "}
                      <strong className="font-semibold text-neutral-900 dark:text-neutral-100">
                        {EFFORT_LABELS[effort]}
                      </strong>
                    </span>
                  </div>
                  <div className="mb-1 flex justify-between px-1 text-[10px] text-neutral-400">
                    <span>Faster</span>
                    <span>Smarter</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-800">
                    {EFFORT_LABELS.map((lbl, idx) => (
                      <button
                        key={lbl}
                        type="button"
                        aria-label={`Effort ${lbl}`}
                        onClick={() => setEffort(idx)}
                        className={cn(
                          "h-4 cursor-pointer rounded-md transition-colors",
                          idx === effort
                            ? "bg-white shadow-xs dark:bg-neutral-200"
                            : "hover:bg-neutral-200/70 dark:hover:bg-neutral-700",
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 最底一行仓库与 Agent 状态条 */}
          <div className="mt-1.5 flex items-center justify-between px-1.5 text-[10.5px] text-neutral-500 dark:text-neutral-400">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1">
                <GitBranch className="size-3 text-neutral-400" />
                Main
              </span>
              <span className="inline-flex items-center gap-1">
                <Folder className="size-3 text-neutral-400" />
                project-sea
                <ChevronDown className="size-2.5 text-neutral-400" />
              </span>
            </div>

            <div className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOpenPop((p) => (p === "agent" ? null : "agent"))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1 py-0.5 hover:bg-neutral-200/60 hover:text-neutral-800 dark:hover:bg-neutral-800"
              >
                <InfinityIcon className="size-3" />
                <span>{agentMode}</span>
                <ChevronDown className="size-2.5 text-neutral-400" />
              </button>

              {openPop === "agent" && (
                <div className="absolute right-10 bottom-full z-30 mb-1.5 w-28 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
                  {AGENT_MODES.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setAgentMode(m);
                        setOpenPop(null);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-[11px] hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      <span>{m}</span>
                      {agentMode === m && <Check className="size-3 text-blue-600" />}
                    </button>
                  ))}
                </div>
              )}

              <span className="inline-flex items-center gap-1 rounded-full bg-neutral-200/70 px-1.5 py-0.5 text-[10px] font-medium text-neutral-600 tabular-nums dark:bg-neutral-800 dark:text-neutral-300">
                <span className="inline-block size-2.5 rounded-full border-2 border-neutral-400 border-t-neutral-800 dark:border-neutral-600 dark:border-t-neutral-200" />
                {contextPct}%
              </span>
            </div>
          </div>
        </footer>
      </section>

      {/* 右侧 Gallery / Styles 瀑布流灵感侧栏 */}
      {sidebarOpen && (
        <aside
          className={cn(
            "flex shrink-0 flex-col border-l border-neutral-200/80 bg-white transition-[width] duration-200 dark:border-neutral-800 dark:bg-neutral-900/90",
            sidebarWide ? "w-[56%]" : "w-[41%] min-w-[205px]",
          )}
        >
          {/* 顶栏 Gallery / Styles 切换 + 右侧 3 图标 */}
          <header className="flex h-10 shrink-0 items-center justify-between gap-1 px-2.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSideTab("gallery")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11.5px] font-medium transition-colors",
                  sideTab === "gallery"
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100",
                )}
              >
                <ImageIcon className="size-3" />
                <span>Gallery</span>
              </button>
              <button
                type="button"
                onClick={() => setSideTab("styles")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11.5px] font-medium transition-colors",
                  sideTab === "styles"
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100",
                )}
              >
                <Sparkles className="size-3" />
                <span>Styles</span>
              </button>
            </div>

            <div className="flex items-center gap-0.5 text-neutral-500">
              <button
                type="button"
                title="Generate random editorial art"
                onClick={() => {
                  const pick = STYLE_PRESETS[Math.floor(Math.random() * STYLE_PRESETS.length)];
                  runPromptGeneration(pick.samplePrompt, pick.id, false);
                  setSideTab("gallery");
                }}
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800"
              >
                <ImagePlus className="size-3.5" />
              </button>
              <button
                type="button"
                title={sidebarWide ? "Restore width" : "Expand gallery"}
                onClick={() => setSidebarWide((w) => !w)}
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800"
              >
                {sidebarWide ? (
                  <Minimize2 className="size-3.5" />
                ) : (
                  <Maximize2 className="size-3.5" />
                )}
              </button>
              <button
                type="button"
                title="Hide sidebar"
                onClick={() => setSidebarOpen(false)}
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800"
              >
                <PanelRight className="size-3.5" />
              </button>
            </div>
          </header>

          {/* 右侧主体：Gallery 瀑布流 或 Styles 预设 */}
          <div className="boardui-ai-image-generation-scroll flex-1 overflow-y-auto px-2.5 pb-3">
            {sideTab === "gallery" ? (
              <div className={cn("gap-2 space-y-2", sidebarWide ? "columns-3" : "columns-2")}>
                {gallery.map((item) => (
                  <motion.div
                    layout
                    key={item.id}
                    initial={item.isNew ? { opacity: 0, scale: 0.9 } : false}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35 }}
                    className="group relative mb-2 break-inside-avoid overflow-hidden rounded-xl border border-neutral-200/70 bg-neutral-100 dark:border-neutral-800"
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewItem({ src: item.src, prompt: item.prompt })}
                      className="block w-full cursor-zoom-in"
                    >
                      <img
                        src={item.src}
                        alt={item.title}
                        draggable={false}
                        className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>

                    {item.isNew && (
                      <span className="pointer-events-none absolute top-1.5 left-1.5 rounded-full bg-blue-600/90 px-1.5 py-0.5 text-[9px] font-semibold text-white shadow-xs backdrop-blur-xs">
                        New
                      </span>
                    )}

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/65 via-black/20 to-transparent p-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setInput(item.prompt);
                        }}
                        className="pointer-events-auto cursor-pointer rounded-md bg-white/90 px-1.5 py-0.5 text-[9.5px] font-medium text-neutral-900 shadow-xs hover:bg-white"
                      >
                        Use prompt
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="space-y-2 pt-1">
                <div className="px-0.5 text-[10.5px] font-medium text-neutral-400">
                  Style presets
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {STYLE_PRESETS.map((preset) => {
                    const active = (activeStylePill ?? selectedStyle) === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setSelectedStyle(preset.id);
                          setActiveStylePill(preset.id);
                          setInput(preset.samplePrompt);
                        }}
                        className={cn(
                          "flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-2 text-left transition-all",
                          active
                            ? "border-blue-500 bg-blue-50/60 dark:border-blue-500/70 dark:bg-blue-950/30"
                            : "border-neutral-200/80 bg-neutral-50/50 hover:border-neutral-300 hover:bg-white dark:border-neutral-800 dark:bg-neutral-900/50",
                        )}
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[11.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                            {preset.name}
                          </div>
                          <div className="truncate text-[10px] text-neutral-500">{preset.tag}</div>
                        </div>
                        <div className="flex shrink-0 items-center -space-x-1">
                          {preset.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="size-4 rounded-full ring-2 ring-white dark:ring-neutral-900"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>
      )}

      {/* 框内预览 Lightbox（不用 Radix Dialog） */}
      <AnimatePresence>
        {previewItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setPreviewItem(null)}
            className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/80 p-5 backdrop-blur-sm"
          >
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setPreviewItem(null)}
              className="absolute top-3 right-3 inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="size-4" />
            </button>
            <img
              src={previewItem.src}
              alt={previewItem.prompt}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[78%] max-w-full rounded-2xl object-contain shadow-2xl"
            />
            {previewItem.prompt && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-3 flex max-w-md items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] text-neutral-100 backdrop-blur-md"
              >
                <span className="truncate">{previewItem.prompt}</span>
                <button
                  type="button"
                  onClick={() => {
                    setInput(previewItem.prompt);
                    setPreviewItem(null);
                  }}
                  className="shrink-0 cursor-pointer rounded-full bg-blue-600 px-2.5 py-0.5 text-[10.5px] font-medium text-white hover:bg-blue-500"
                >
                  Reuse
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
