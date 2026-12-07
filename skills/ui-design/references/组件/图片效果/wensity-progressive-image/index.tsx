// 来源：https://ui.wensity.com/components/progressive-image-loading (wensity/registry) | 许可证：MIT
// 移植改动：完整保留零依赖内置 BlurHash 解码器、LQIP / 主色 / Shimmer 占位、柔焦锐化显影与静默错误回退；将内联注入的 shimmer 关键帧迁至局部 CSS 并加 wensity-progressive-image- 前缀；Demo 使用延时派发的离线 Blob URL 复现真实非缓存加载过程，支持 5 种状态切换、停留在占位态与一键重放。

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ProgressiveImageLoading } from "./progressive-image-loading";

type ModeKey = "blurhash" | "lqip" | "color" | "shimmer" | "error";

const MODES: readonly { key: ModeKey; label: string }[] = [
  { key: "blurhash", label: "BlurHash" },
  { key: "lqip", label: "LQIP 低清" },
  { key: "color", label: "主色占位" },
  { key: "shimmer", label: "Shimmer" },
  { key: "error", label: "加载失败" },
];

// Valid 4x3 BlurHash matching a coastal twilight / misty blue-green horizon palette
const SAMPLE_BLURHASH = "LEHV6nWB2yk8pyo0adR*.7kCMdnj";

const HIGH_RES_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640">
  <defs>
    <linearGradient id="wpSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#9cb7d4"/>
      <stop offset="52%" stop-color="#d8e3ec"/>
      <stop offset="100%" stop-color="#f2dcc2"/>
    </linearGradient>
    <linearGradient id="wpSea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#607b94"/>
      <stop offset="100%" stop-color="#293a4d"/>
    </linearGradient>
    <linearGradient id="wpCliff" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#5d6e62"/>
      <stop offset="100%" stop-color="#2c3a34"/>
    </linearGradient>
  </defs>
  <rect width="960" height="640" fill="url(#wpSky)"/>
  <circle cx="670" cy="170" r="64" fill="#fff8e8" opacity="0.9"/>
  <path d="M0 370 Q180 285 370 340 T760 305 L960 345 L960 440 L0 440 Z" fill="#899eb0"/>
  <path d="M-20 430 L170 295 L350 385 L520 330 L680 415 L980 390 L980 470 L-20 470 Z" fill="url(#wpCliff)"/>
  <rect x="0" y="425" width="960" height="215" fill="url(#wpSea)"/>
  <!-- Sailboat silhouette -->
  <g transform="translate(590, 385)">
    <polygon points="18,0 18,46 0,46" fill="#f8fafc"/>
    <polygon points="22,8 40,46 22,46" fill="#e2e8f0"/>
    <path d="M-6 48 L48 48 L38 58 L4 58 Z" fill="#1e293b"/>
  </g>
  <g stroke="#f6e3c8" stroke-opacity="0.5" stroke-width="2.5" stroke-linecap="round">
    <line x1="600" y1="468" x2="740" y2="468"/>
    <line x1="628" y1="494" x2="718" y2="494"/>
    <line x1="646" y1="520" x2="696" y2="520"/>
  </g>
</svg>`;

const LQIP_DATA_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 16" width="24" height="16">
    <rect width="24" height="10" fill="#c7d6e4"/>
    <rect y="6" width="24" height="5" fill="#e7d6be"/>
    <circle cx="17" cy="4" r="2.2" fill="#fff7e2"/>
    <polygon points="0,11 5,7 10,10 14,8 24,10 24,12 0,12" fill="#46584f"/>
    <rect y="11" width="24" height="5" fill="#425970"/>
  </svg>`,
)}`;

function SimulatedErrorImage({ onError }: { onError?: () => void }) {
  useEffect(() => {
    onError?.();
  }, [onError]);
  return null;
}

type DemoStage = "placeholder" | "developing" | "ready" | "error";

const STAGE_LABEL: Record<DemoStage, string> = {
  placeholder: "占位展示中",
  developing: "柔焦锐化显影中…",
  ready: "高清就绪（零布局偏移）",
  error: "加载失败回退态",
};

export default function WensityProgressiveImageDemo() {
  const [mode, setMode] = useState<ModeKey>("blurhash");
  const [holdPlaceholder, setHoldPlaceholder] = useState(false);
  const [runId, setRunId] = useState(0);
  const [src, setSrc] = useState<string | undefined>(undefined);
  const [stage, setStage] = useState<DemoStage>("placeholder");
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setSrc(undefined);
    setStage("placeholder");

    if (holdPlaceholder && mode !== "error") {
      return;
    }

    const delay = mode === "error" ? 450 : 950;
    const timer = window.setTimeout(() => {
      if (mode === "error") {
        setSrc("simulated-error");
        return;
      }
      const blob = new Blob([HIGH_RES_SVG], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      blobUrlRef.current = url;
      setSrc(url);
    }, delay);

    return () => {
      window.clearTimeout(timer);
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [mode, runId, holdPlaceholder]);

  const handleLoad = () => {
    setStage("developing");
    window.setTimeout(() => {
      setStage((cur) => (cur === "developing" ? "ready" : cur));
    }, 760);
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <div className="flex items-center gap-1.5">
          {mode !== "error" && (
            <button
              type="button"
              onClick={() => setHoldPlaceholder((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              {holdPlaceholder ? (
                <>
                  <Play className="size-3.5" />
                  继续加载
                </>
              ) : (
                <>
                  <Pause className="size-3.5" />
                  停在占位态
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setHoldPlaceholder(false);
              setRunId((n) => n + 1);
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <RotateCcw className="size-3.5" />
            重放加载
          </button>
        </div>
      </div>

      <div className="w-full max-w-[520px]">
        <ProgressiveImageLoading
          key={`${mode}-${runId}`}
          src={src}
          alt="Nordic fjord sailboat at dusk"
          ratio={3 / 2}
          loading="eager"
          duration={700}
          placeholder={
            mode === "blurhash" || mode === "lqip"
              ? "blur"
              : mode === "color"
                ? "color"
                : "shimmer"
          }
          blurhash={mode === "blurhash" ? SAMPLE_BLURHASH : undefined}
          blurDataURL={mode === "lqip" ? LQIP_DATA_URL : undefined}
          color={mode === "color" ? "#5d7388" : undefined}
          as={mode === "error" ? SimulatedErrorImage : "img"}
          onLoad={handleLoad}
          onError={() => setStage("error")}
          className="rounded-xl border border-neutral-200 shadow-sm dark:border-neutral-800"
        />
      </div>

      <div className="flex w-full max-w-[520px] items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
        <span>状态：{STAGE_LABEL[stage]}</span>
        <span className="font-mono">aspect-ratio: 3 / 2</span>
      </div>
    </div>
  );
}
