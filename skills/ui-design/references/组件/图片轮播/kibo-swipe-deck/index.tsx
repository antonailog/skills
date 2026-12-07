// 来源: https://www.kibo-ui.com/r/deck.json | 许可: MIT (shadcnblocks/kibo license.md)
// 移植改动: 将 @radix-ui/react-use-controllable-state 替换为内置等价受控 hook，补齐卸载定时器清理；使用内联 SVG 卡片配图避免离线断图，配受控左/右甩按钮、方向回调计数与空态重置。
"use client";

import { Heart, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Deck, DeckCards, DeckEmpty, DeckItem } from "./deck";

type Mode = "default" | "controlled";

const MODES: readonly { key: Mode; label: string }[] = [
  { key: "default", label: "默认甩牌栈" },
  { key: "controlled", label: "四层深栈 · 低阈值" },
];

interface PhotoCard {
  id: string;
  title: string;
  subtitle: string;
  palette: [string, string, string];
  shape: "arch" | "horizon" | "prism" | "orbit" | "dune";
}

const CARDS: PhotoCard[] = [
  {
    id: "kyoto",
    title: "Kyoto Cedar Pavilion",
    subtitle: "Architecture · 01",
    palette: ["#1e293b", "#f97316", "#fed7aa"],
    shape: "arch",
  },
  {
    id: "lofoten",
    title: "Lofoten Blue Hour",
    subtitle: "Landscape · 02",
    palette: ["#0f172a", "#38bdf8", "#bae6fd"],
    shape: "horizon",
  },
  {
    id: "marrakech",
    title: "Terracotta Courtyard",
    subtitle: "Interior · 03",
    palette: ["#451a03", "#ea580c", "#fde68a"],
    shape: "prism",
  },
  {
    id: "iceland",
    title: "Basalt Coastline",
    subtitle: "Editorial · 04",
    palette: ["#18181b", "#10b981", "#a7f3d0"],
    shape: "orbit",
  },
  {
    id: "atacama",
    title: "Atacama Salt Mirror",
    subtitle: "Minimal · 05",
    palette: ["#312e81", "#c084fc", "#f5d0fe"],
    shape: "dune",
  },
];

function CardArtwork({
  palette: [bg, accent, light],
  shape,
}: {
  palette: [string, string, string];
  shape: PhotoCard["shape"];
}) {
  return (
    <svg
      aria-hidden="true"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 280 340"
    >
      <rect width="280" height="340" fill={bg} />
      {shape === "arch" && (
        <>
          <circle cx="140" cy="118" r="56" fill={accent} />
          <path
            d="M36 340V160a104 104 0 0 1 208 0v180H196V164a56 56 0 0 0-112 0v176Z"
            fill={light}
            fillOpacity="0.9"
          />
        </>
      )}
      {shape === "horizon" && (
        <>
          <circle cx="204" cy="92" r="34" fill={light} />
          <polygon points="0,210 78,124 148,196 220,132 280,190 280,340 0,340" fill={accent} />
          <polygon points="0,255 110,188 188,242 280,196 280,340 0,340" fill={bg} fillOpacity="0.55" />
        </>
      )}
      {shape === "prism" && (
        <>
          <rect x="34" y="42" width="212" height="196" rx="16" fill={accent} fillOpacity="0.85" />
          <circle cx="140" cy="140" r="54" fill={light} />
          <rect x="64" y="186" width="152" height="112" rx="10" fill={bg} fillOpacity="0.45" />
        </>
      )}
      {shape === "orbit" && (
        <>
          <circle cx="140" cy="148" r="92" fill="none" stroke={light} strokeOpacity="0.35" strokeWidth="2" />
          <circle cx="140" cy="148" r="62" fill="none" stroke={light} strokeOpacity="0.6" strokeWidth="2" />
          <circle cx="140" cy="148" r="32" fill={accent} />
          <circle cx="202" cy="98" r="10" fill={light} />
        </>
      )}
      {shape === "dune" && (
        <>
          <circle cx="94" cy="96" r="42" fill={light} />
          <path d="M0 194 Q90 144 176 188 T280 164 V340 H0 Z" fill={accent} />
          <path d="M0 248 Q120 202 280 242 V340 H0 Z" fill={bg} fillOpacity="0.5" />
        </>
      )}
    </svg>
  );
}

export default function KiboSwipeDeckDemo() {
  const [mode, setMode] = useState<Mode>("default");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [lastSwipe, setLastSwipe] = useState<string | null>(null);
  const [stats, setStats] = useState({ liked: 0, passed: 0 });
  const [resetSeed, setResetSeed] = useState(0);

  const isDone = currentIndex >= CARDS.length;

  const handleReset = () => {
    setCurrentIndex(0);
    setLastSwipe(null);
    setStats({ liked: 0, passed: 0 });
    setResetSeed((s) => s + 1);
  };

  const handleModeChange = (next: Mode) => {
    setMode(next);
    setCurrentIndex(0);
    setLastSwipe(null);
    setStats({ liked: 0, passed: 0 });
    setResetSeed((s) => s + 1);
  };

  const triggerSwipe = (dir: "left" | "right") => {
    if (isDone) return;
    const card = CARDS[currentIndex];
    setDirection(dir);
    setCurrentIndex((prev) => prev + 1);
    if (card) {
      setLastSwipe(
        dir === "right" ? `喜欢 · ${card.title}` : `跳过 · ${card.title}`,
      );
      setStats((s) => ({
        liked: s.liked + (dir === "right" ? 1 : 0),
        passed: s.passed + (dir === "left" ? 1 : 0),
      }));
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-4 overflow-hidden py-3">
      <VariantTabs items={MODES} value={mode} onChange={handleModeChange} />

      <div className="flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
        <span>
          进度：{Math.min(currentIndex + 1, CARDS.length)} / {CARDS.length}
        </span>
        <span>·</span>
        <span>跳过 {stats.passed}</span>
        <span>·</span>
        <span>喜欢 {stats.liked}</span>
      </div>

      <Deck className="h-80 w-64">
        <DeckCards
          key={`${mode}-${resetSeed}`}
          currentIndex={currentIndex}
          indexChangeDirection={direction}
          onCurrentIndexChange={setCurrentIndex}
          onSwipe={(index, dir) => {
            const card = CARDS[index];
            if (!card) return;
            setLastSwipe(
              dir === "right" ? `喜欢 · ${card.title}` : `跳过 · ${card.title}`,
            );
            setStats((s) => ({
              liked: s.liked + (dir === "right" ? 1 : 0),
              passed: s.passed + (dir === "left" ? 1 : 0),
            }));
          }}
          scale={mode === "controlled" ? 0.07 : 0.05}
          stackSize={mode === "controlled" ? 4 : 3}
          threshold={mode === "controlled" ? 100 : 150}
        >
          {CARDS.map((card) => (
            <DeckItem
              className="relative overflow-hidden p-0"
              key={card.id}
            >
              <CardArtwork palette={card.palette} shape={card.shape} />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 text-white">
                <p className="text-[11px] font-medium uppercase tracking-wider text-white/75">
                  {card.subtitle}
                </p>
                <p className="text-base font-semibold tracking-tight">
                  {card.title}
                </p>
              </div>
            </DeckItem>
          ))}
        </DeckCards>
        <DeckEmpty className="flex-col gap-3 bg-card/80 p-6 text-center">
          <p className="text-sm font-medium text-foreground">No more cards</p>
          <p className="text-xs text-muted-foreground">
            已浏览全部 {CARDS.length} 张卡片
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
          >
            <RotateCcw className="size-3.5" />
            重新开始
          </button>
        </DeckEmpty>
      </Deck>

      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={isDone}
          onClick={() => triggerSwipe("left")}
          aria-label="Swipe left"
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X className="size-4" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset deck"
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
        </button>
        <button
          type="button"
          disabled={isDone}
          onClick={() => triggerSwipe("right")}
          aria-label="Swipe right"
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-rose-500 shadow-xs transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Heart className="size-4" />
        </button>
      </div>

      <p className="min-h-4 text-xs text-muted-foreground">
        {lastSwipe ?? "左右拖拽顶卡甩出（超出阈值触发回调），或点击下方按钮控制"}
      </p>
    </div>
  );
}
