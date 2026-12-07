// 自建仿制：参考 https://21st.dev/@designali-in/components/ai-gen，不是原作代码
// 说明：按原站预览 iframe 实拍与现场交互观察自建实现，还原 AI Multi-Modal Generation 卡片、Image/Video/3D Avatar 三标签、带润色按钮的 Prompt 输入区、Advanced Mode 七项生图参数表单、洋红紫渐变生成态及 Recent Generations 成图结果页。

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Box,
  ChevronDown,
  Cpu,
  Download,
  Film,
  Image as ImageIcon,
  Maximize2,
  MessageCircle,
  Monitor,
  Palette,
  Play,
  Sparkles,
  Sun,
  User,
  Wand2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { renderDesignaliPreview, type GenParams } from "./artwork";
import "./designali-ai-gen.css";

type Modality = "image" | "video" | "avatar";
type ViewState = "settings" | "generating" | "result";

const VIEW_TABS: readonly { key: ViewState; label: string }[] = [
  { key: "settings", label: "参数表单" },
  { key: "generating", label: "生成中" },
  { key: "result", label: "成图结果" },
];

const MODEL_OPTIONS = [
  { value: "stable-diffusion-xl", label: "Stable Diffusion XL" },
  { value: "midjourney-v5", label: "Midjourney v5" },
  { value: "dall-e-3", label: "DALL-E 3" },
  { value: "imagen", label: "Imagen" },
] as const;

const RESOLUTION_OPTIONS = ["512×512", "768×768", "1024×1024", "1536×1536"] as const;
const STYLE_OPTIONS = ["Professional", "Artistic", "Casual", "Vintage"] as const;
const BACKGROUND_OPTIONS = [
  "Studio",
  "Gradient",
  "Solid Color",
  "Transparent",
  "Outdoor",
  "Office",
] as const;
const LIGHTING_OPTIONS = ["Soft", "Dramatic", "Natural", "Studio"] as const;
const ASPECT_RATIO_OPTIONS = [
  "1:1 Square",
  "4:5 Portrait",
  "3:4 Portrait",
  "16:9 Landscape",
] as const;
const POSE_OPTIONS = ["Headshot", "Half Body", "Full Body", "Profile"] as const;

const ENHANCED_PROMPTS = [
  "Professional portrait with blue background, studio lighting",
  "Editorial studio portrait, soft rim light on cobalt backdrop, crisp 85mm lens bokeh",
  "Artistic high-contrast portrait with subtle magenta rim glow, architectural shadows",
  "Natural window light portrait, warm vintage film grain, muted neutral tones",
] as const;

interface HistoryEntry {
  id: string;
  date: string;
  dataUrl: string;
  resolution: string;
  model: string;
  style: string;
  aspectRatio: string;
  mode: Modality;
}

function ParameterRow({
  icon,
  label,
  value,
  options,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (next: string) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3">
      <span className="inline-flex min-w-0 items-center gap-2 text-[13px] text-muted-foreground">
        <span className="shrink-0 text-muted-foreground/85">{icon}</span>
        <span className="truncate">{label}</span>
      </span>
      <span className="relative w-[178px] shrink-0">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-full cursor-pointer appearance-none truncate rounded-lg border border-border bg-background pr-8 pl-3 text-[13px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-neutral-300 focus:border-purple-500 focus:outline-none dark:hover:border-neutral-600"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
      </span>
    </label>
  );
}

export default function DesignaliAiGenDemo() {
  const [mode, setMode] = useState<Modality>("image");
  const [view, setView] = useState<ViewState>("settings");
  const [prompt, setPrompt] = useState<string>(ENHANCED_PROMPTS[0]);
  const [promptIdx, setPromptIdx] = useState(0);
  const [enhancedFlash, setEnhancedFlash] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(true);

  const [model, setModel] = useState<string>("stable-diffusion-xl");
  const [resolution, setResolution] = useState<string>("1024×1024");
  const [style, setStyle] = useState<string>("Artistic");
  const [background, setBackground] = useState<string>("Studio");
  const [lighting, setLighting] = useState<string>("Studio");
  const [aspectRatio, setAspectRatio] = useState<string>("4:5 Portrait");
  const [pose, setPose] = useState<string>("Profile");

  const [progress, setProgress] = useState(0);
  const [seedCounter, setSeedCounter] = useState(1);

  const initialHistory = useMemo<HistoryEntry[]>(() => {
    const today = "2026/11/24";
    const seeds: Partial<GenParams>[] = [
      { style: "Artistic", background: "Studio", lighting: "Studio", seed: 1 },
      { style: "Professional", background: "Gradient", lighting: "Dramatic", seed: 2 },
      { style: "Vintage", background: "Outdoor", lighting: "Natural", seed: 3 },
    ];
    return seeds.map((s, idx) => ({
      id: `init-${idx}`,
      date: today,
      resolution: "1024×1024",
      model: "stable-diffusion-xl",
      style: s.style ?? "Artistic",
      aspectRatio: "4:5 Portrait",
      mode: "image",
      dataUrl: renderDesignaliPreview({
        mode: "image",
        model: "stable-diffusion-xl",
        resolution: "1024×1024",
        style: s.style ?? "Artistic",
        background: s.background ?? "Studio",
        lighting: s.lighting ?? "Studio",
        aspectRatio: "4:5 Portrait",
        pose: "Profile",
        seed: s.seed ?? idx + 1,
      }),
    }));
  }, []);

  const [history, setHistory] = useState<HistoryEntry[]>(initialHistory);
  const [activeResult, setActiveResult] = useState<HistoryEntry | null>(initialHistory[0] ?? null);

  const rafRef = useRef<number | null>(null);

  const cancelAnim = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => cancelAnim, []);

  const startGeneration = () => {
    cancelAnim();
    setView("generating");
    setProgress(8);

    const nextSeed = seedCounter + 1;
    setSeedCounter(nextSeed);

    const start = performance.now();
    const duration = 1800;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const pct = Math.round(8 + (1 - Math.pow(1 - t, 2.2)) * 92);
      setProgress(pct);
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        const previewUrl = renderDesignaliPreview({
          mode,
          model,
          resolution,
          style,
          background,
          lighting,
          aspectRatio,
          pose,
          seed: nextSeed,
        });
        const entry: HistoryEntry = {
          id: `gen-${nextSeed}`,
          date: "2026/11/24",
          dataUrl: previewUrl,
          resolution,
          model,
          style,
          aspectRatio,
          mode,
        };
        setActiveResult(entry);
        setHistory((prev) => [entry, ...prev].slice(0, 3));
        setView("result");
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  const handleViewTabChange = (next: ViewState) => {
    cancelAnim();
    if (next === "generating") {
      setView("generating");
      setProgress(42);
    } else if (next === "result") {
      if (!activeResult && history[0]) setActiveResult(history[0]);
      setView("result");
    } else {
      setView("settings");
    }
  };

  const handlePolishPrompt = () => {
    const nextIdx = (promptIdx + 1) % ENHANCED_PROMPTS.length;
    setPromptIdx(nextIdx);
    setPrompt(ENHANCED_PROMPTS[nextIdx]);
    setEnhancedFlash(true);
    window.setTimeout(() => setEnhancedFlash(false), 700);
  };

  const handleDownload = () => {
    if (!activeResult?.dataUrl) return;
    const link = document.createElement("a");
    link.href = activeResult.dataUrl;
    link.download = `ai-gen-${activeResult.model}-${activeResult.id}.png`;
    link.click();
  };

  const ctaLabel =
    mode === "video"
      ? "Generate Video"
      : mode === "avatar"
        ? "Generate 3D Avatar"
        : "Generate Portrait";

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VIEW_TABS} value={view} onChange={handleViewTabChange} />
        <span className="text-[11px] text-muted-foreground">
          支持修改 7 维参数并实时渲染预览
        </span>
      </div>

      {/* Main Ali Imam AI Gen card */}
      <div className="w-full max-w-[420px] rounded-2xl border border-border/90 bg-card p-5 text-card-foreground shadow-sm">
        {/* Card Header */}
        <div className="mb-4 text-center">
          <h3 className="text-[16px] font-semibold tracking-tight text-foreground">
            AI Multi-Modal Generation
          </h3>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            Create stunning AI-generated content
          </p>
        </div>

        {/* 3-Tab Modality Switcher */}
        <div
          role="tablist"
          aria-label="Generation modality"
          className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-muted/75 p-1"
        >
          {(
            [
              { key: "image", label: "Image", icon: <ImageIcon className="size-3.5" /> },
              { key: "video", label: "Video", icon: <Film className="size-3.5" /> },
              { key: "avatar", label: "3D Avatar", icon: <Box className="size-3.5" /> },
            ] as const
          ).map((item) => {
            const active = mode === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(item.key)}
                className={cn(
                  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-[12.5px] font-medium transition-all",
                  active
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* STATE 1: Parameter Form */}
        {view === "settings" && (
          <div className="space-y-4">
            {/* Prompt Section */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground">
                  <MessageCircle className="size-3.5" />
                  Prompt
                </span>
                <button
                  type="button"
                  onClick={handlePolishPrompt}
                  title="Enhance prompt"
                  className={cn(
                    "inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-purple-600 dark:hover:text-purple-400",
                    enhancedFlash && "bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300",
                  )}
                >
                  <Wand2 className="size-3.5" />
                </button>
              </div>
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe what you want to create..."
                className="w-full resize-y rounded-xl border border-border bg-muted/35 px-3 py-2.5 text-[13px] leading-relaxed text-foreground placeholder:text-muted-foreground/70 focus:border-purple-500 focus:bg-background focus:outline-none"
              />
            </div>

            {/* Advanced Mode Header */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setAdvancedOpen((o) => !o)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <span>Advanced Mode</span>
                <ChevronDown
                  className={cn(
                    "size-3.5 transition-transform duration-200",
                    advancedOpen ? "rotate-180" : "rotate-0",
                  )}
                />
              </button>
              <span className="text-[11px] text-muted-foreground/80">
                {advancedOpen ? "7 parameters" : "Collapsed"}
              </span>
            </div>

            {/* Structured 7-Parameter Panel */}
            {advancedOpen && (
              <div className="space-y-2.5 rounded-xl bg-muted/50 p-3.5">
                <ParameterRow
                  icon={<Cpu className="size-4" />}
                  label="AI Model"
                  value={model}
                  options={MODEL_OPTIONS}
                  onChange={setModel}
                />
                <ParameterRow
                  icon={<Monitor className="size-4" />}
                  label="Resolution"
                  value={resolution}
                  options={RESOLUTION_OPTIONS.map((v) => ({ value: v, label: v }))}
                  onChange={setResolution}
                />
                <ParameterRow
                  icon={<Palette className="size-4" />}
                  label="Style"
                  value={style}
                  options={STYLE_OPTIONS.map((v) => ({ value: v, label: v }))}
                  onChange={setStyle}
                />
                <ParameterRow
                  icon={<ImageIcon className="size-4" />}
                  label="Background"
                  value={background}
                  options={BACKGROUND_OPTIONS.map((v) => ({ value: v, label: v }))}
                  onChange={setBackground}
                />
                <ParameterRow
                  icon={<Sun className="size-4" />}
                  label="Lighting"
                  value={lighting}
                  options={LIGHTING_OPTIONS.map((v) => ({ value: v, label: v }))}
                  onChange={setLighting}
                />
                <ParameterRow
                  icon={<Maximize2 className="size-4" />}
                  label="Aspect Ratio"
                  value={aspectRatio}
                  options={ASPECT_RATIO_OPTIONS.map((v) => ({ value: v, label: v }))}
                  onChange={setAspectRatio}
                />
                <ParameterRow
                  icon={<User className="size-4" />}
                  label="Pose"
                  value={pose}
                  options={POSE_OPTIONS.map((v) => ({ value: v, label: v }))}
                  onChange={setPose}
                />
              </div>
            )}

            {/* Primary Fuchsia-Purple Gradient CTA */}
            <button
              type="button"
              onClick={startGeneration}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d946ef] via-[#a855f7] to-[#7c3aed] px-4 text-[13.5px] font-medium text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.99]"
            >
              <Sparkles className="size-4" />
              <span>{ctaLabel}</span>
            </button>
          </div>
        )}

        {/* STATE 2: Generating Progress */}
        {view === "generating" && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="designali-ai-gen-spinner mb-5 size-12" aria-hidden="true" />
            <p className="text-[14.5px] font-medium text-foreground">
              Creating your masterpiece...
            </p>
            <p className="mt-1 text-[12px] text-muted-foreground">
              This usually takes 10-15 seconds
            </p>
            <div className="mt-5 h-2 w-full max-w-[290px] overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#d946ef] via-[#a855f7] to-[#7c3aed] transition-[width] duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                cancelAnim();
                setView("settings");
              }}
              className="mt-6 cursor-pointer text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Cancel
            </button>
          </div>
        )}

        {/* STATE 3: Result + Recent Generations */}
        {view === "result" && activeResult && (
          <div className="space-y-3.5">
            {/* Generated Preview Frame */}
            <div className="relative overflow-hidden rounded-xl border border-border/80 bg-muted/40">
              <img
                src={activeResult.dataUrl}
                alt="Generated preview"
                className="mx-auto max-h-[260px] w-full object-cover"
              />
              {activeResult.mode === "video" && (
                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                  <Play className="size-3 fill-current" />
                  00:04
                </span>
              )}
              {activeResult.mode === "avatar" && (
                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                  <Box className="size-3" />
                  3D Mesh
                </span>
              )}
            </div>

            {/* Metadata Summary Card */}
            <div className="space-y-1.5 rounded-xl bg-muted/55 px-3.5 py-2.5 text-[12.5px]">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Quality</span>
                <span className="font-medium text-foreground tabular-nums">
                  {activeResult.resolution}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Model</span>
                <span className="font-medium text-foreground">{activeResult.model}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Style</span>
                <span className="font-medium text-foreground">
                  {activeResult.style} · {activeResult.aspectRatio}
                </span>
              </div>
            </div>

            {/* Recent Generations 3-Column Strip */}
            <div className="space-y-1.5">
              <p className="text-[12px] font-medium text-muted-foreground">Recent Generations</p>
              <div className="grid grid-cols-3 gap-2">
                {history.map((item) => {
                  const selected = item.id === activeResult.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveResult(item)}
                      className={cn(
                        "group relative overflow-hidden rounded-lg border text-left transition-all cursor-pointer",
                        selected
                          ? "border-purple-500 ring-2 ring-purple-500/25"
                          : "border-border hover:border-neutral-400",
                      )}
                    >
                      <img
                        src={item.dataUrl}
                        alt={`Generation ${item.id}`}
                        className="aspect-square w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-1.5 pt-3 pb-1 text-[10px] font-medium text-white tabular-nums">
                        {item.date}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setView("settings")}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-[12.5px] font-medium text-foreground transition-colors hover:bg-muted"
              >
                <ArrowLeft className="size-3.5" />
                Back to Settings
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#d946ef] via-[#a855f7] to-[#7c3aed] px-3 text-[12.5px] font-medium text-white shadow-xs transition-opacity hover:opacity-95"
              >
                <Download className="size-3.5" />
                Download
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
