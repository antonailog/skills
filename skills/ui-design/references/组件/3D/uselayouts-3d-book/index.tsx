// 来源：https://uselayouts.com/docs/components/3d-book（https://raw.githubusercontent.com/iurvish/uselayouts/main/registry/default/example/3d-book.tsx），许可证：MIT（iurvish/uselayouts）
// 移植说明：完整保留原作纯 React + CSS 3D 15 页精装书与指针横向连续翻页逻辑；将 hsl(var(--muted/background)) 适配为 Tailwind v4 oklch 语义变量 var(--muted/background)；新增顶部翻页演示/状态切换方便试用。

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";

const PRESETS = [
  { key: "pointer", label: "跟随指针" },
  { key: "half", label: "半开展示" },
  { key: "open", label: "完全翻开" },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

export default function InteractiveBookDemo() {
  const bookRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const [preset, setPreset] = useState<PresetKey>("pointer");
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  const stopAnim = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => stopAnim, [stopAnim]);

  const animateTo = useCallback(
    (from: number, to: number, durationMs = 650, onDone?: () => void) => {
      stopAnim();
      const start = performance.now();
      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / durationMs);
        // smooth cubic ease-in-out
        const eased = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
        setProgress(from + (to - from) * eased);
        if (raw < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          onDone?.();
        }
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [stopAnim]
  );

  const handlePresetChange = (next: PresetKey) => {
    setPreset(next);
    if (next === "pointer") {
      animateTo(progress, 0, 500);
    } else if (next === "half") {
      animateTo(progress, 0.52, 600);
    } else {
      animateTo(progress, 0.96, 650);
    }
  };

  const handleReplay = () => {
    setPreset("pointer");
    animateTo(0, 1, 900, () => {
      animateTo(1, 0, 900);
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!bookRef.current) return;
    stopAnim();
    if (preset !== "pointer") setPreset("pointer");

    const rect = bookRef.current.getBoundingClientRect();
    const cursorX = e.clientX;
    const bookCenterX = rect.left + rect.width / 2;

    const distanceFromCenter = (cursorX - bookCenterX) / (rect.width / 2);
    const targetProgress = lerp(1, 0, (distanceFromCenter + 1) / 2);

    setProgress(Math.max(0, Math.min(1, targetProgress)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    handlePointerMove(e);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setProgress(0);
  };

  const handlePointerLeave = () => {
    if (!isDragging && preset === "pointer") {
      setProgress(0);
    }
  };

  const totalPages = 15;
  const pages = [];

  for (let i = 1; i <= totalPages; i++) {
    const rotationAngle = (i + 1) * 10; // -20, -30, -40... -160

    pages.push(
      <div
        key={i}
        className="absolute h-56 w-40 rounded-lg border border-border bg-background sm:h-72 sm:w-52 sm:rounded-2xl"
        style={
          {
            transformStyle: "preserve-3d",
            transformOrigin: "left",
            transform: `rotateY(calc(var(--book-progress) * ${-rotationAngle}deg))`,
            zIndex: 50 + i,
            backfaceVisibility: "visible",
            "--book-progress": progress,
          } as React.CSSProperties
        }
      />
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs items={PRESETS} value={preset} onChange={handlePresetChange} />
        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-[13px] font-medium text-neutral-700 shadow-sm transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          <RotateCcw className="size-3.5" />
          重放翻页
        </button>
      </div>

      <div className="flex h-[340px] w-full items-center justify-center">
        <div
          ref={bookRef}
          className="h-56 w-40 translate-x-16 touch-none will-change-transform sm:h-72 sm:w-52 sm:translate-x-24"
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          style={
            {
              perspective: "1500px",
              transformStyle: "preserve-3d",
              "--book-progress": progress,
            } as React.CSSProperties
          }
        >
          {/* Back Cover (underneath all pages) */}
          <div
            className="absolute h-56 w-40 rounded-lg border-2 border-border sm:h-72 sm:w-52 sm:rounded-2xl"
            style={{
              transformStyle: "preserve-3d",
              transformOrigin: "left",
              background:
                "radial-gradient(var(--muted) 0 1px, var(--background) 1px 100%) 0 0 / 4px 4px",
              boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
              zIndex: 1,
            }}
          />

          {/* Pages */}
          {pages}

          {/* Front Cover */}
          <div
            className="absolute h-56 w-40 overflow-hidden bg-muted sm:h-72 sm:w-52"
            style={
              {
                transformStyle: "preserve-3d",
                transformOrigin: "left center",
                transform: `rotateY(calc(var(--book-progress) * -165deg))`,
                boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
                borderRadius: "0 8px 8px 0",
                zIndex: 200,
                "--book-progress": progress,
              } as React.CSSProperties
            }
          >
            {/* Cover shadow overlay */}
            <div
              className="pointer-events-none absolute inset-0 z-30"
              style={{
                borderRadius: "0 8px 8px 0",
                boxShadow:
                  "0 0 0 0.85px rgba(0, 0, 0, 0.1) inset, 2px 0 1px 0 rgba(0, 0, 0, 0.1) inset, -1.5px 0 1px 0 rgba(0, 0, 0, 0.1) inset, 0 2px 2px 0 rgba(255, 255, 255, 0.1) inset, 0 8px 16px 0 rgba(0, 0, 0, 0.05)",
              }}
            />

            {/* Red top section */}
            <div
              className="absolute top-0 right-0 left-0 z-10 h-[40%] p-1.5 pl-2 sm:p-3 sm:pl-4"
              style={{
                backgroundColor: "rgb(187, 1, 58)",
              }}
            />

            {/* Spine edge */}
            <div className="absolute top-0 bottom-0 left-0 z-30 flex w-2 flex-row justify-end sm:w-3.5">
              <div className="h-full w-0.5 bg-background/25" />
              <div className="h-full w-0.5 bg-foreground/15" />
            </div>

            {/* Title */}
            <div
              className="pointer-events-none absolute right-1.5 bottom-1.5 left-3 z-20 select-none text-sm font-medium text-muted-foreground/30 sm:left-6 sm:text-2xl"
              style={{
                textShadow: "0 0 2px var(--background)",
                backfaceVisibility: "hidden",
              }}
            >
              Notebook
            </div>

            {/* Back label */}
            <div
              className="absolute top-1/2 right-1/2 text-center text-xs font-semibold text-primary sm:text-base"
              style={{
                transform: "translate(50%, -50%) rotateY(180deg) scaleX(-1)",
                backfaceVisibility: "hidden",
              }}
            >
              Back Page
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        在书本上左右移动光标或拖拽连续控制开合进度（当前 {Math.round(progress * 100)}%）
      </p>
    </div>
  );
}
