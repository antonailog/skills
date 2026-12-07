// 来源：https://smoothui.dev/r/video-modal.json（educlopez/smoothui，MIT）
// 移植说明：使用离线内嵌 MP4 与 SVG 封面演示共享元素变形视频弹层，提供自定义控件栏与原生控件栏切换。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import VideoModal from "./video-modal";
import demoVideo from "./demo.mp4";

const POSTER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
    <defs>
      <radialGradient id="g1" cx="28%" cy="25%" r="72%">
        <stop offset="0%" stop-color="#6366f1" stop-opacity="0.95"/>
        <stop offset="52%" stop-color="#0ea5e9" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </radialGradient>
      <radialGradient id="g2" cx="80%" cy="78%" r="55%">
        <stop offset="0%" stop-color="#ec4899" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="#0f172a"/>
    <rect width="1280" height="720" fill="url(#g1)"/>
    <rect width="1280" height="720" fill="url(#g2)"/>
    <g fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.5">
      <circle cx="640" cy="360" r="180"/>
      <circle cx="640" cy="360" r="270"/>
      <line x1="96" y1="608" x2="1184" y2="608" stroke="rgba(255,255,255,0.22)" stroke-width="4" stroke-linecap="round"/>
      <line x1="96" y1="608" x2="430" y2="608" stroke="rgba(255,255,255,0.75)" stroke-width="4" stroke-linecap="round"/>
    </g>
    <text x="72" y="92" fill="rgba(255,255,255,0.72)" font-family="ui-sans-serif, system-ui, sans-serif" font-size="22" font-weight="600" letter-spacing="2">SMOOTHUI SHOWREEL</text>
    <text x="72" y="142" fill="#ffffff" font-family="ui-sans-serif, system-ui, sans-serif" font-size="40" font-weight="700">Motion Craft &amp; Micro-Interactions</text>
    <text x="1184" y="652" text-anchor="end" fill="rgba(255,255,255,0.72)" font-family="ui-monospace, monospace" font-size="22">0:12</text>
  </svg>`
)}`;

const VARIANTS = [
  { key: "custom", label: "自定义控件栏" },
  { key: "native", label: "原生控件栏" },
] as const;

type Mode = (typeof VARIANTS)[number]["key"];

export default function SmoothUIVideoModalDemo() {
  const [mode, setMode] = useState<Mode>("custom");

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4">
      <VariantTabs
        items={VARIANTS}
        value={mode}
        onChange={setMode}
        ariaLabel="控件栏模式"
      />

      <VideoModal
        key={mode}
        src={demoVideo}
        poster={POSTER_SVG}
        title="SmoothUI Motion Craft Showreel"
        showCustomControls={mode === "custom"}
      />

      <p className="text-center text-xs text-muted-foreground">
        点击缩略图平滑变形展开 · 弹层内支持拖拽寻道、←/→ 步进 5s、静音、全屏与 Esc 收起
      </p>
    </div>
  );
}
