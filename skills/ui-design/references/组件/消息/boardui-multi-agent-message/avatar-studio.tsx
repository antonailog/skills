import * as React from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { drawMoodFace, PaperAvatar } from "./paper-avatar";
import {
  getPalette,
  MOOD_RING,
  STUDIO_SHAPES,
  STUDIO_SWATCH_IDS,
  type AvatarMood,
  type AvatarShape,
} from "./types";

function MoodDotCanvas({
  mood,
  paletteId,
  size = 38,
}: {
  mood: AvatarMood;
  paletteId: string;
  size?: number;
}) {
  const ref = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const pal = getPalette(paletteId);
    const r = size * 0.48;
    const cx = size / 2;
    const cy = size / 2;

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    if (pal.rainbow) {
      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, "#f9c6df");
      grad.addColorStop(0.5, "#cde7ff");
      grad.addColorStop(1, "#d8c4ff");
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = pal.face;
    }
    ctx.fill();

    ctx.translate(cx, cy);
    drawMoodFace(ctx, mood, r * 1.12, 0, 0, 0, false);
    ctx.restore();
  }, [mood, paletteId, size]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="block rounded-full"
      aria-hidden="true"
    />
  );
}

export function AvatarStudio() {
  const [moodIdx, setMoodIdx] = React.useState(3); // curious (matches screenshot 3)
  const [shape, setShape] = React.useState<AvatarShape>("diamond");
  const [paletteId, setPaletteId] = React.useState<string>("purple");
  const [thinking, setThinking] = React.useState(false);

  const mood = MOOD_RING[moodIdx]?.id ?? "curious";
  const ringRadius = 116;
  const stageSize = 286;

  const handleRingKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      setMoodIdx((i) => (i + 1) % MOOD_RING.length);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      setMoodIdx((i) => (i - 1 + MOOD_RING.length) % MOOD_RING.length);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-col items-center rounded-[26px] border border-neutral-200/90 bg-white px-5 pt-4 pb-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      {/* Header matching screenshot 3 */}
      <div className="flex w-full items-center justify-between">
        <div className="w-20" />
        <div className="text-[15.5px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          Product planner 2
        </div>
        <div className="flex w-20 justify-end">
          <button
            type="button"
            aria-pressed={thinking}
            onClick={() => setThinking((t) => !t)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
              thinking
                ? "border-[#1769ff] bg-[#1769ff]/10 text-[#1769ff] dark:bg-[#1769ff]/20 dark:text-blue-300"
                : "border-neutral-200 bg-neutral-100/80 text-neutral-600 hover:bg-neutral-200/70 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
            )}
          >
            <Sparkles className="size-3" />
            思考态
          </button>
        </div>
      </div>

      {/* Circular 16-mood picker around the large animated paper avatar */}
      <div
        role="radiogroup"
        aria-label="Mood selector"
        tabIndex={0}
        onKeyDown={handleRingKeyDown}
        className="relative mt-2 flex items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#1769ff]/50"
        style={{ width: stageSize, height: stageSize }}
      >
        {/* Center large animated paper avatar */}
        <div className="relative z-10 flex flex-col items-center">
          <PaperAvatar
            shape={shape}
            paletteId={paletteId}
            mood={mood}
            size={146}
            thinking={thinking}
            seed={42}
          />
          {thinking && (
            <span className="boardui-multi-agent-message-thinking-text -mt-2 text-xs font-medium">
              Thinking...
            </span>
          )}
        </div>

        {/* 16 mood buttons arranged around the circle */}
        {MOOD_RING.map((item, i) => {
          const angle = (i / MOOD_RING.length) * Math.PI * 2 - Math.PI / 2;
          const x = Math.cos(angle) * ringRadius;
          const y = Math.sin(angle) * ringRadius;
          const active = i === moodIdx;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={item.label}
              title={item.label}
              onClick={() => {
                setMoodIdx(i);
                setThinking(false);
              }}
              style={{
                transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`,
              }}
              className={cn(
                "absolute flex size-9 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110",
                active
                  ? "z-20 scale-110 ring-[2.5px] ring-[#1769ff] ring-offset-2 ring-offset-white dark:ring-offset-neutral-900"
                  : "z-10 opacity-95 hover:opacity-100",
              )}
            >
              <MoodDotCanvas mood={item.id} paletteId={paletteId} size={34} />
            </button>
          );
        })}
      </div>

      {/* Shape picker strip */}
      <div className="mt-3 flex w-full items-center justify-center gap-2">
        {STUDIO_SHAPES.map((s) => {
          const active = s.id === shape;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={active}
              aria-label={s.label}
              title={s.label}
              onClick={() => setShape(s.id)}
              className={cn(
                "flex size-13 cursor-pointer items-center justify-center rounded-2xl border transition-all",
                active
                  ? "border-neutral-300 bg-neutral-100/90 shadow-xs dark:border-neutral-600 dark:bg-neutral-800"
                  : "border-transparent bg-transparent hover:bg-neutral-100/60 dark:hover:bg-neutral-800/50",
              )}
            >
              <PaperAvatar
                shape={s.id}
                paletteId={paletteId}
                mood="neutral"
                size={40}
                hideFace
                animate={false}
                seed={7}
                className="opacity-95"
              />
            </button>
          );
        })}
      </div>

      {/* Color palette swatches */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 rounded-full border border-neutral-200/80 bg-neutral-50/80 px-3 py-2 dark:border-neutral-800 dark:bg-neutral-950/60">
        {STUDIO_SWATCH_IDS.map((pid) => {
          const pal = getPalette(pid);
          const active = pid === paletteId;
          return (
            <button
              key={pid}
              type="button"
              aria-pressed={active}
              aria-label={pal.label}
              title={pal.label}
              onClick={() => setPaletteId(pid)}
              style={{ background: pal.swatch }}
              className={cn(
                "size-6 cursor-pointer rounded-full shadow-inner transition-transform hover:scale-110",
                active &&
                  "scale-110 ring-2 ring-neutral-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-neutral-950",
              )}
            />
          );
        })}
      </div>
    </div>
  );
}
