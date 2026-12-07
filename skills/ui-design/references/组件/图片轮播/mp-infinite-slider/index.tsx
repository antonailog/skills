// 来源: https://motion-primitives.com/c/infinite-slider.json | 许可: MIT (ibelick/motion-primitives)
// 移植改动: 保留 InfiniteSlider 核心 useMeasure + motionValue 无缝变速逻辑（补充未测量时的保护和 speed 同步）；用 VariantTabs 还原官方「悬停变速 / 双轨正反向 / 纵向双列反向」三种典型展示形态，内联 SVG 封面确保离线无断图。
"use client";

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { InfiniteSlider } from "./infinite-slider";

type Mode = "hover" | "dual" | "vertical";

const MODES: readonly { key: Mode; label: string }[] = [
  { key: "hover", label: "悬停变速" },
  { key: "dual", label: "横向正反向" },
  { key: "vertical", label: "纵向双列" },
];

interface Cover {
  id: string;
  title: string;
  artist: string;
  bg: string;
  accent: string;
  ink: string;
  motif: "rings" | "bars" | "sun" | "grid" | "wave" | "diamond";
}

const COVERS: Cover[] = [
  {
    id: "aphex",
    title: "Ambient Works",
    artist: "Selected 85–92",
    bg: "#18181b",
    accent: "#f97316",
    ink: "#fafafa",
    motif: "rings",
  },
  {
    id: "sakamoto",
    title: "Async",
    artist: "Ryuichi S.",
    bg: "#e4e4e7",
    accent: "#18181b",
    ink: "#18181b",
    motif: "bars",
  },
  {
    id: "tycho",
    title: "Dive",
    artist: "Coastal Synth",
    bg: "#fef3c7",
    accent: "#ea580c",
    ink: "#78350f",
    motif: "sun",
  },
  {
    id: "kraft",
    title: "Computer World",
    artist: "Düsseldorf 81",
    bg: "#0f172a",
    accent: "#38bdf8",
    ink: "#e0f2fe",
    motif: "grid",
  },
  {
    id: "nils",
    title: "Spaces",
    artist: "Felt Piano",
    bg: "#ecfdf5",
    accent: "#059669",
    ink: "#064e3b",
    motif: "wave",
  },
  {
    id: "fourtet",
    title: "Sixteen Oceans",
    artist: "London Tape",
    bg: "#2e1065",
    accent: "#c084fc",
    ink: "#f3e8ff",
    motif: "diamond",
  },
];

function CoverTile({ cover, size = 128 }: { cover: Cover; size?: number }) {
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-md border border-border/60 shadow-xs select-none"
      style={{ width: size, height: size, backgroundColor: cover.bg }}
    >
      <svg
        aria-hidden="true"
        className="h-full w-full"
        viewBox="0 0 128 128"
      >
        {cover.motif === "rings" && (
          <>
            <circle cx="64" cy="54" r="36" fill="none" stroke={cover.accent} strokeWidth="3" />
            <circle cx="64" cy="54" r="22" fill="none" stroke={cover.ink} strokeOpacity="0.4" strokeWidth="2" />
            <circle cx="64" cy="54" r="9" fill={cover.accent} />
          </>
        )}
        {cover.motif === "bars" && (
          <>
            <rect x="24" y="24" width="12" height="54" rx="2" fill={cover.accent} />
            <rect x="44" y="34" width="12" height="44" rx="2" fill={cover.accent} fillOpacity="0.7" />
            <rect x="64" y="18" width="12" height="60" rx="2" fill={cover.accent} />
            <rect x="84" y="42" width="12" height="36" rx="2" fill={cover.accent} fillOpacity="0.5" />
          </>
        )}
        {cover.motif === "sun" && (
          <>
            <circle cx="64" cy="54" r="28" fill={cover.accent} />
            <rect x="0" y="64" width="128" height="64" fill={cover.ink} fillOpacity="0.12" />
            <line x1="28" y1="74" x2="100" y2="74" stroke={cover.accent} strokeWidth="2.5" />
            <line x1="38" y1="82" x2="90" y2="82" stroke={cover.accent} strokeWidth="2" />
          </>
        )}
        {cover.motif === "grid" && (
          <>
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={24 + c * 22}
                  y={16 + r * 18}
                  width="14"
                  height="10"
                  rx="2"
                  fill={cover.accent}
                  fillOpacity={(r + c) % 3 === 0 ? 1 : 0.25}
                />
              )),
            )}
          </>
        )}
        {cover.motif === "wave" && (
          <>
            <path d="M0 54 Q32 24 64 54 T128 54" fill="none" stroke={cover.accent} strokeWidth="3.5" />
            <path d="M0 70 Q32 40 64 70 T128 70" fill="none" stroke={cover.accent} strokeOpacity="0.55" strokeWidth="2.5" />
            <path d="M0 86 Q32 56 64 86 T128 86" fill="none" stroke={cover.accent} strokeOpacity="0.3" strokeWidth="2" />
          </>
        )}
        {cover.motif === "diamond" && (
          <>
            <polygon points="64,16 102,54 64,92 26,54" fill={cover.accent} fillOpacity="0.85" />
            <polygon points="64,32 86,54 64,76 42,54" fill={cover.ink} fillOpacity="0.9" />
          </>
        )}
      </svg>
      <div
        className="absolute inset-x-0 bottom-0 px-2.5 py-2"
        style={{
          color: cover.ink,
          background:
            "linear-gradient(to top, rgba(0,0,0,0.28) 0%, transparent 100%)",
        }}
      >
        <p className="truncate text-[11px] font-semibold leading-tight">
          {cover.title}
        </p>
        <p className="truncate text-[10px] opacity-75">{cover.artist}</p>
      </div>
    </div>
  );
}

export default function MpInfiniteSliderDemo() {
  const [mode, setMode] = useState<Mode>("hover");
  const [reverse, setReverse] = useState(false);

  return (
    <div className="flex w-full flex-col items-center gap-5 py-3">
      <VariantTabs items={MODES} value={mode} onChange={setMode} />

      {mode === "hover" && (
        <div className="flex w-full flex-col items-center gap-3">
          <div className="w-full max-w-xl rounded-xl border border-border bg-card/70 p-4">
            <InfiniteSlider gap={16} speed={60} speedOnHover={18} reverse={reverse}>
              {COVERS.map((cover) => (
                <CoverTile key={cover.id} cover={cover} size={128} />
              ))}
            </InfiniteSlider>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>悬停轨道平滑减速至 18 px/s，移出无跳变恢复 60 px/s</span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 select-none text-foreground">
              <input
                type="checkbox"
                checked={reverse}
                onChange={(e) => setReverse(e.target.checked)}
                className="accent-foreground"
              />
              反向
            </label>
          </div>
        </div>
      )}

      {mode === "dual" && (
        <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl border border-border bg-card/70 p-4">
          <InfiniteSlider gap={16} speed={55} speedOnHover={20}>
            {COVERS.map((cover) => (
              <CoverTile key={cover.id} cover={cover} size={104} />
            ))}
          </InfiniteSlider>
          <InfiniteSlider gap={16} speed={55} speedOnHover={20} reverse>
            {[...COVERS].reverse().map((cover) => (
              <CoverTile key={cover.id} cover={cover} size={104} />
            ))}
          </InfiniteSlider>
        </div>
      )}

      {mode === "vertical" && (
        <div className="flex items-center justify-center gap-4 rounded-xl border border-border bg-card/70 p-4">
          <InfiniteSlider
            direction="vertical"
            gap={14}
            speed={45}
            speedOnHover={15}
            className="h-[300px]"
          >
            {COVERS.map((cover) => (
              <CoverTile key={cover.id} cover={cover} size={112} />
            ))}
          </InfiniteSlider>
          <InfiniteSlider
            direction="vertical"
            reverse
            gap={14}
            speed={45}
            speedOnHover={15}
            className="h-[300px]"
          >
            {[...COVERS].reverse().map((cover) => (
              <CoverTile key={cover.id} cover={cover} size={112} />
            ))}
          </InfiniteSlider>
        </div>
      )}
    </div>
  );
}
