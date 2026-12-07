// 自建仿制：参考 https://bencho.dev/blocks/copy-field，不是原作代码
// 依据原站实拍截图与公开交互说明自建：含 Code / Link 双视图、双页合并自绘对勾形变图标、文字柔和光泽扫过动效、Web Audio 轻音效与 Fill / Stroke / Corner / Volume 参数控制

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import "./style.css";

type ViewMode = "code" | "link";
type FillMode = "auto" | "light" | "dark";

const VIEW_TABS = [
  { key: "code", label: "Code" },
  { key: "link", label: "Link" },
] as const;

const CODE_FILENAME = "Launch.tsx";
const CODE_CONTENT = `import { Confetti } from "bencho";

export function Launch() {
  return (
    <Confetti
      amount={120}
      spread={90}
      palette="colour"
    />
  );
}`;

const SHARE_LINK = "https://bencho.dev/share/launch-v2";

function playCopiedSound(volumePercent: number) {
  if (volumePercent <= 0 || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const gainScale = Math.min(1, Math.max(0, volumePercent / 100)) * 0.12;

    // Subtle crisp two-tone tactile chime
    const freqs = [880, 1318.5];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.042;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(gainScale, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.12);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 260);
  } catch {
    // Ignore audio context errors in restricted environments
  }
}

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    ta.style.pointerEvents = "none";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Morphing Copy Icon:
 * Two overlapping rounded pages merge together toward center while shrinking out,
 * and a checkmark smoothly draws itself in place.
 */
function MorphingCopyIcon({
  copied,
  isDark,
}: {
  copied: boolean;
  isDark: boolean;
}) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="overflow-visible"
    >
      {/* Back page: slides inward onto front page and fades as they merge */}
      <motion.rect
        x="4.25"
        y="4.25"
        width="10.5"
        height="10.5"
        rx="2.3"
        stroke="currentColor"
        strokeWidth="1.65"
        fill="none"
        initial={false}
        animate={
          copied
            ? { x: 2.5, y: 2.5, scale: 0.72, opacity: 0 }
            : { x: 0, y: 0, scale: 1, opacity: 1 }
        }
        style={{ transformOrigin: "12px 12px" }}
        transition={{
          duration: copied ? 0.18 : 0.24,
          delay: copied ? 0 : 0.08,
          ease: [0.22, 1, 0.36, 1],
        }}
      />

      {/* Front page: filled with card background to cleanly overlap back page, then merges & fades */}
      <motion.rect
        x="9.25"
        y="9.25"
        width="10.5"
        height="10.5"
        rx="2.3"
        stroke="currentColor"
        strokeWidth="1.65"
        fill={isDark ? "#17171a" : "#ffffff"}
        initial={false}
        animate={
          copied
            ? { x: -2.5, y: -2.5, scale: 0.72, opacity: 0 }
            : { x: 0, y: 0, scale: 1, opacity: 1 }
        }
        style={{ transformOrigin: "12px 12px" }}
        transition={{
          duration: copied ? 0.18 : 0.24,
          delay: copied ? 0 : 0.08,
          ease: [0.22, 1, 0.36, 1],
        }}
      />

      {/* Self-drawing checkmark */}
      <motion.path
        d="M5.5 12.75L10 17.25L18.75 7.5"
        stroke={isDark ? "#4ade80" : "#16a34a"}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={
          copied
            ? { pathLength: 1, opacity: 1, scale: 1 }
            : { pathLength: 0, opacity: 0, scale: 0.85 }
        }
        style={{ transformOrigin: "12px 12px" }}
        transition={{
          pathLength: {
            duration: copied ? 0.26 : 0.14,
            delay: copied ? 0.1 : 0,
            ease: [0.22, 1, 0.36, 1],
          },
          opacity: {
            duration: copied ? 0.12 : 0.1,
            delay: copied ? 0.08 : 0,
          },
          scale: {
            duration: 0.22,
            delay: copied ? 0.1 : 0,
            ease: [0.22, 1, 0.36, 1],
          },
        }}
      />
    </svg>
  );
}

function LaunchCodeBlock({ isDark }: { isDark: boolean }) {
  const kw = isDark ? "text-[#f472b6]" : "text-[#c02660]";
  const fn = isDark ? "text-[#a78bfa]" : "text-[#6344c6]";
  const tag = isDark ? "text-[#34d399]" : "text-[#1e7a52]";
  const attr = isDark ? "text-[#60a5fa]" : "text-[#2c65b5]";
  const str = isDark ? "text-[#fbbf24]" : "text-[#a95b1c]";
  const ident = isDark ? "text-[#f4f4f5]" : "text-[#18181b]";
  const punct = isDark ? "text-[#71717a]" : "text-[#8e8e95]";

  return (
    <pre className="m-0 overflow-x-auto font-mono text-[13.5px] leading-[1.68] tracking-[-0.01em] select-text">
      <code>
        <span className={kw}>import</span>{" "}
        <span className={punct}>{"{"}</span>{" "}
        <span className={ident}>Confetti</span>{" "}
        <span className={punct}>{"}"}</span>{" "}
        <span className={kw}>from</span>{" "}
        <span className={str}>&quot;bencho&quot;</span>
        <span className={punct}>;</span>
        {"\n\n"}
        <span className={kw}>export</span> <span className={kw}>function</span>{" "}
        <span className={fn}>Launch</span>
        <span className={punct}>() {"{"}</span>
        {"\n  "}
        <span className={kw}>return</span> <span className={punct}>(</span>
        {"\n    "}
        <span className={punct}>&lt;</span>
        <span className={tag}>Confetti</span>
        {"\n      "}
        <span className={attr}>amount</span>
        <span className={punct}>={"{"}</span>
        <span className={attr}>120</span>
        <span className={punct}>{"}"}</span>
        {"\n      "}
        <span className={attr}>spread</span>
        <span className={punct}>={"{"}</span>
        <span className={attr}>90</span>
        <span className={punct}>{"}"}</span>
        {"\n      "}
        <span className={attr}>palette</span>
        <span className={punct}>=</span>
        <span className={str}>&quot;colour&quot;</span>
        {"\n    "}
        <span className={punct}>/&gt;</span>
        {"\n  "}
        <span className={punct}>);</span>
        {"\n"}
        <span className={punct}>{"}"}</span>
      </code>
    </pre>
  );
}

function CopyField({
  view,
  isDark,
  stroke,
  corner,
  volume,
}: {
  view: ViewMode;
  isDark: boolean;
  stroke: boolean;
  corner: number;
  volume: number;
}) {
  const [copied, setCopied] = useState(false);
  const [sheenRun, setSheenRun] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Reset copied visual state when switching view mode
  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setCopied(false);
  }, [view]);

  const handleCopy = useCallback(async () => {
    const payload = view === "code" ? CODE_CONTENT : SHARE_LINK;
    await copyTextSafely(payload);
    playCopiedSound(volume);
    setCopied(true);
    setSheenRun((n) => n + 1);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 1850);
  }, [view, volume]);

  const surfaceClass = isDark
    ? "bg-[#17171a] text-zinc-100"
    : "bg-white text-zinc-900";

  const borderClass = stroke
    ? isDark
      ? "border border-white/15"
      : "border border-black/12"
    : isDark
      ? "border border-white/[0.04]"
      : "border border-black/[0.03]";

  const shadowStyle = isDark
    ? "0 2px 6px rgba(0,0,0,0.35), 0 12px 28px rgba(0,0,0,0.3)"
    : "0 1px 2px rgba(0,0,0,0.03), 0 8px 24px rgba(0,0,0,0.045)";

  const copyBtnClass = cn(
    "relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2",
    isDark
      ? "text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-100 focus-visible:ring-white/25"
      : "text-[#78787f] hover:bg-black/[0.045] hover:text-zinc-900 focus-visible:ring-black/20",
  );

  if (view === "link") {
    return (
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
        style={{
          borderRadius: `${corner}px`,
          boxShadow: shadowStyle,
        }}
        className={cn(
          "relative flex w-full max-w-[368px] items-center justify-between gap-2.5 overflow-hidden py-2.5 pl-4.5 pr-2.5 transition-[background-color,border-color,border-radius] duration-200",
          surfaceClass,
          borderClass,
        )}
      >
        <div className="relative min-w-0 flex-1 overflow-hidden py-0.5">
          <span
            className={cn(
              "block truncate font-sans text-[14px] font-normal tracking-[-0.01em] select-all",
              isDark ? "text-zinc-200" : "text-zinc-800",
            )}
          >
            <span className={isDark ? "text-zinc-500" : "text-zinc-400"}>
              https://
            </span>
            bencho.dev/share/launch-v2
          </span>
          {sheenRun > 0 && (
            <span
              key={sheenRun}
              aria-hidden="true"
              className={cn(
                "bencho-copy-field-sheen-layer",
                isDark
                  ? "bencho-copy-field-sheen-dark"
                  : "bencho-copy-field-sheen-light",
              )}
            />
          )}
        </div>

        <motion.button
          type="button"
          onClick={handleCopy}
          whileTap={{ scale: 0.92 }}
          aria-label={copied ? "Copied link" : "Copy link"}
          title={copied ? "Copied" : "Copy link"}
          className={copyBtnClass}
          style={{
            borderRadius: `${Math.max(6, Math.min(corner - 6, 16))}px`,
          }}
        >
          <MorphingCopyIcon copied={copied} isDark={isDark} />
        </motion.button>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      style={{
        borderRadius: `${corner}px`,
        boxShadow: shadowStyle,
      }}
      className={cn(
        "relative w-full max-w-[336px] overflow-hidden transition-[background-color,border-color,border-radius] duration-200",
        surfaceClass,
        borderClass,
      )}
    >
      {/* Header */}
      <div
        className={cn(
          "flex items-center justify-between border-b px-5 py-3.5",
          isDark ? "border-white/[0.08]" : "border-[#efefef]",
        )}
      >
        <span
          className={cn(
            "text-[14px] font-medium tracking-[-0.01em]",
            isDark ? "text-zinc-400" : "text-[#7a7a82]",
          )}
        >
          {CODE_FILENAME}
        </span>

        <motion.button
          type="button"
          onClick={handleCopy}
          whileTap={{ scale: 0.92 }}
          aria-label={copied ? "Copied code" : "Copy code"}
          title={copied ? "Copied" : "Copy code"}
          className={cn(copyBtnClass, "-mr-1")}
        >
          <MorphingCopyIcon copied={copied} isDark={isDark} />
        </motion.button>
      </div>

      {/* Code Content with Sheen Sweep */}
      <div className="relative overflow-hidden px-5 py-5">
        <LaunchCodeBlock isDark={isDark} />
        {sheenRun > 0 && (
          <span
            key={sheenRun}
            aria-hidden="true"
            className={cn(
              "bencho-copy-field-sheen-layer",
              isDark
                ? "bencho-copy-field-sheen-dark"
                : "bencho-copy-field-sheen-light",
            )}
          />
        )}
      </div>
    </motion.div>
  );
}

/** Compact Bencho-style filled bar slider */
function BarSlider({
  label,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix: string;
  onChange: (next: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const showTick = (pct >= 36 && pct <= 76) || pct >= 98;
  return (
    <label className="relative flex h-9 cursor-pointer items-center justify-between overflow-hidden rounded-xl bg-neutral-200/70 px-3 text-[12.5px] select-none dark:bg-neutral-800/80">
      <span
        aria-hidden="true"
        style={{ width: `${pct}%` }}
        className="pointer-events-none absolute inset-y-0 left-0 rounded-xl bg-neutral-300/80 transition-[width] duration-75 dark:bg-neutral-700/85"
      >
        {showTick && (
          <span className="absolute top-1/2 right-1.5 h-3.5 w-[2px] -translate-y-1/2 rounded-full bg-neutral-500/50 dark:bg-neutral-300/40" />
        )}
      </span>
      <span className="relative z-10 font-medium text-neutral-600 dark:text-neutral-300">
        {label}
      </span>
      <span className="relative z-10 pr-1 font-medium tabular-nums text-neutral-900 dark:text-neutral-100">
        {value}
        {suffix}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="absolute inset-0 z-20 m-0 h-full w-full cursor-pointer opacity-0"
      />
    </label>
  );
}

export default function BenchoCopyFieldDemo() {
  const [view, setView] = useState<ViewMode>("code");
  const [fill, setFill] = useState<FillMode>("auto");
  const [stroke, setStroke] = useState(false);
  const [corner, setCorner] = useState(20);
  const [volume, setVolume] = useState(100);
  const [pageDark, setPageDark] = useState(false);

  useEffect(() => {
    const syncDark = () => {
      setPageDark(document.documentElement.classList.contains("dark"));
    };
    syncDark();
    const observer = new MutationObserver(syncDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const resolvedDark = fill === "auto" ? pageDark : fill === "dark";

  return (
    <div className="flex w-full flex-col items-center gap-5 py-1">
      {/* Top view switcher */}
      <div className="flex w-full items-center justify-center">
        <VariantTabs
          items={VIEW_TABS}
          value={view}
          onChange={setView}
          ariaLabel="视图模式"
        />
      </div>

      {/* Preview canvas */}
      <div
        className={cn(
          "flex min-h-[340px] w-full items-center justify-center rounded-2xl px-4 py-8 transition-colors duration-200",
          resolvedDark
            ? "bg-[#0d0d10]"
            : "bg-[#f3f3f4]",
        )}
      >
        <CopyField
          view={view}
          isDark={resolvedDark}
          stroke={stroke}
          corner={corner}
          volume={volume}
        />
      </div>

      {/* Bencho-style parameter bar */}
      <div className="grid w-full max-w-[480px] grid-cols-2 gap-2">
        {/* Fill */}
        <div className="flex h-9 items-center justify-between rounded-xl bg-neutral-200/70 px-3 text-[12.5px] dark:bg-neutral-800/80">
          <span className="font-medium text-neutral-600 dark:text-neutral-300">
            Fill
          </span>
          <div className="inline-flex items-center gap-0.5">
            {(["auto", "light", "dark"] as const).map((opt) => {
              const active = fill === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setFill(opt)}
                  className={cn(
                    "cursor-pointer rounded-md px-2 py-0.5 text-[11.5px] font-medium capitalize transition-colors",
                    active
                      ? "bg-white text-neutral-900 shadow-xs dark:bg-neutral-950 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200",
                  )}
                >
                  {opt === "auto" ? "Auto" : opt === "light" ? "Light" : "Dark"}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stroke */}
        <button
          type="button"
          onClick={() => setStroke((s) => !s)}
          className="flex h-9 cursor-pointer items-center justify-between rounded-xl bg-neutral-200/70 px-3 text-[12.5px] transition-colors hover:bg-neutral-200 dark:bg-neutral-800/80 dark:hover:bg-neutral-800"
        >
          <span className="font-medium text-neutral-600 dark:text-neutral-300">
            Stroke
          </span>
          <span className="font-medium text-neutral-900 dark:text-neutral-100">
            {stroke ? "On" : "Off"}
          </span>
        </button>

        {/* Corner */}
        <BarSlider
          label="Corner"
          value={corner}
          min={0}
          max={26}
          suffix="px"
          onChange={setCorner}
        />

        {/* Volume */}
        <BarSlider
          label="Volume"
          value={volume}
          min={0}
          max={100}
          suffix="%"
          onChange={setVolume}
        />
      </div>
    </div>
  );
}
