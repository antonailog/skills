// 来源：https://magicui.design/r/hero-video-dialog.json（magicuidesign/magicui，MIT）
// 移植说明：使用离线内嵌 MP4 替代外部 YouTube iframe，保留亮/暗双主题海报封面与 8 种弹簧入场动效切换。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { HeroVideoDialog, type AnimationStyle } from "./hero-video-dialog";
import demoVideo from "./demo.mp4";

const makeHeroPoster = (dark: boolean) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${dark ? "#09090b" : "#fafafa"}"/>
          <stop offset="100%" stop-color="${dark ? "#18181b" : "#f1f5f9"}"/>
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stop-color="${dark ? "#6366f1" : "#818cf8"}" stop-opacity="${dark ? "0.28" : "0.18"}"/>
          <stop offset="100%" stop-color="${dark ? "#09090b" : "#ffffff"}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#bg)"/>
      <rect width="1280" height="720" fill="url(#glow)"/>
      <rect x="64" y="56" width="1152" height="608" rx="22" fill="${dark ? "#111114" : "#ffffff"}" stroke="${dark ? "#27272a" : "#e2e8f0"}" stroke-width="2"/>
      <circle cx="104" cy="96" r="7" fill="#ef4444" opacity="0.8"/>
      <circle cx="128" cy="96" r="7" fill="#f59e0b" opacity="0.8"/>
      <circle cx="152" cy="96" r="7" fill="#22c55e" opacity="0.8"/>
      <rect x="200" y="84" width="320" height="24" rx="12" fill="${dark ? "#27272a" : "#f1f5f9"}"/>
      <line x1="64" y1="132" x2="1216" y2="132" stroke="${dark ? "#27272a" : "#e2e8f0"}" stroke-width="1.5"/>
      <rect x="104" y="168" width="230" height="456" rx="14" fill="${dark ? "#18181b" : "#f8fafc"}" stroke="${dark ? "#27272a" : "#e2e8f0"}"/>
      <rect x="126" y="196" width="140" height="16" rx="8" fill="${dark ? "#3f3f46" : "#cbd5e1"}"/>
      <rect x="126" y="232" width="186" height="36" rx="10" fill="${dark ? "#27272a" : "#e2e8f0"}"/>
      <rect x="126" y="282" width="160" height="14" rx="7" fill="${dark ? "#27272a" : "#e2e8f0"}"/>
      <rect x="126" y="312" width="174" height="14" rx="7" fill="${dark ? "#27272a" : "#e2e8f0"}"/>
      <rect x="126" y="342" width="136" height="14" rx="7" fill="${dark ? "#27272a" : "#e2e8f0"}"/>
      <rect x="366" y="168" width="810" height="210" rx="16" fill="${dark ? "#18181b" : "#f8fafc"}" stroke="${dark ? "#27272a" : "#e2e8f0"}"/>
      <text x="404" y="228" fill="${dark ? "#a1a1aa" : "#64748b"}" font-family="ui-sans-serif, system-ui, sans-serif" font-size="20" font-weight="600">PRODUCT WALKTHROUGH · 0:12</text>
      <text x="404" y="278" fill="${dark ? "#fafafa" : "#0f172a"}" font-family="ui-sans-serif, system-ui, sans-serif" font-size="38" font-weight="700">Ship Interactive Demos Faster</text>
      <rect x="404" y="308" width="420" height="16" rx="8" fill="${dark ? "#27272a" : "#e2e8f0"}"/>
      <rect x="366" y="404" width="254" height="220" rx="16" fill="${dark ? "#18181b" : "#f8fafc"}" stroke="${dark ? "#27272a" : "#e2e8f0"}"/>
      <rect x="644" y="404" width="254" height="220" rx="16" fill="${dark ? "#18181b" : "#f8fafc"}" stroke="${dark ? "#27272a" : "#e2e8f0"}"/>
      <rect x="922" y="404" width="254" height="220" rx="16" fill="${dark ? "#18181b" : "#f8fafc"}" stroke="${dark ? "#27272a" : "#e2e8f0"}"/>
      <path d="M398 566 L448 524 L498 544 L548 486 L592 502" fill="none" stroke="#6366f1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M676 566 L726 534 L776 498 L826 512 L870 468" fill="none" stroke="#14b8a6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M954 556 L1004 510 L1054 526 L1104 474 L1148 486" fill="none" stroke="#a855f7" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
  )}`;

const LIGHT_POSTER = makeHeroPoster(false);
const DARK_POSTER = makeHeroPoster(true);

const ANIMATION_STYLES: readonly { key: AnimationStyle; label: string }[] = [
  { key: "from-center", label: "居中" },
  { key: "from-bottom", label: "底部" },
  { key: "from-top", label: "顶部" },
  { key: "from-left", label: "左侧" },
  { key: "from-right", label: "右侧" },
  { key: "fade", label: "淡入" },
  { key: "top-in-bottom-out", label: "上进下出" },
  { key: "left-in-right-out", label: "左进右出" },
];

export default function MagicUIHeroVideoDialogDemo() {
  const [style, setStyle] = useState<AnimationStyle>("from-center");

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4">
      <VariantTabs
        items={ANIMATION_STYLES}
        value={style}
        onChange={setStyle}
        ariaLabel="入场动效"
      />

      <div className="relative w-full">
        <HeroVideoDialog
          className="block dark:hidden"
          animationStyle={style}
          videoSrc={demoVideo}
          thumbnailSrc={LIGHT_POSTER}
          thumbnailAlt="Hero Video Light Preview"
        />
        <HeroVideoDialog
          className="hidden dark:block"
          animationStyle={style}
          videoSrc={demoVideo}
          thumbnailSrc={DARK_POSTER}
          thumbnailAlt="Hero Video Dark Preview"
        />
      </div>

      <p className="text-center text-xs text-muted-foreground">
        当前动效：<code className="font-mono">{style}</code> · 悬停封面查看光晕缩放，点击展开弹层
      </p>
    </div>
  );
}
