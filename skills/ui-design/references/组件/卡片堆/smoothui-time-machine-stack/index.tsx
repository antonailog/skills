// Source: https://smoothui.dev/docs/components/time-machine-stack | License: MIT
// Demo wrapper: macOS Time Machine style version-snapshot stack with controlled index, wheel/drag/keyboard/back-card-click navigation, and timeline stepper controls.
import { useState } from "react";
import { ChevronDown, ChevronUp, Clock } from "lucide-react";
import TimeMachineStack, {
  type TimeMachineStackItem,
} from "./time-machine-stack";

interface SnapshotData {
  id: string;
  version: string;
  timestamp: string;
  title: string;
  summary: string;
  image: string;
  accent: string;
}

const SNAPSHOTS: SnapshotData[] = [
  {
    id: "snap-1",
    version: "v2.4",
    timestamp: "Today · 14:32",
    title: "Spatial Motion System",
    summary: "GPU-composited Z-depth transitions with spring settling.",
    image:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=80",
    accent: "from-violet-600/80 to-indigo-900/90",
  },
  {
    id: "snap-2",
    version: "v2.3",
    timestamp: "Yesterday · 19:05",
    title: "Adaptive Color Surfaces",
    summary: "Perceptual oklch neutral ramps calibrated for dark & light UI.",
    image:
      "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=900&q=80",
    accent: "from-sky-600/80 to-slate-900/90",
  },
  {
    id: "snap-3",
    version: "v2.2",
    timestamp: "Nov 18 · 11:20",
    title: "Tactile Gesture Engine",
    summary: "Pointer velocity thresholds and document-safe wheel handoff.",
    image:
      "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=80",
    accent: "from-amber-600/80 to-stone-900/90",
  },
  {
    id: "snap-4",
    version: "v2.1",
    timestamp: "Nov 12 · 16:40",
    title: "Editorial Layout Grid",
    summary: "Fluid container proportions with optical card headroom.",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
    accent: "from-emerald-600/80 to-teal-950/90",
  },
  {
    id: "snap-5",
    version: "v2.0",
    timestamp: "Nov 04 · 09:15",
    title: "Zero-Jitter Rendering",
    summary: "Single transform pipeline avoiding layout thrash under 3D perspective.",
    image:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80",
    accent: "from-rose-600/80 to-neutral-950/90",
  },
  {
    id: "snap-6",
    version: "v1.9",
    timestamp: "Oct 28 · 21:50",
    title: "Initial Archive Snapshot",
    summary: "Baseline milestone preserved in the chronological stack.",
    image:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
    accent: "from-cyan-700/80 to-slate-950/90",
  },
];

const ITEMS: TimeMachineStackItem[] = SNAPSHOTS.map((snap) => ({
  id: snap.id,
  content: (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-neutral-950 text-white">
      <img
        src={snap.image}
        alt={snap.title}
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
      />
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${snap.accent}`}
      />
      <div className="relative z-10 flex items-center justify-between px-4 pt-3.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white/95 backdrop-blur-md">
          <Clock className="size-3" />
          {snap.timestamp}
        </span>
        <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-white backdrop-blur-md">
          {snap.version}
        </span>
      </div>
      <div className="relative z-10 space-y-1 px-4 pb-4">
        <h4 className="text-base font-semibold tracking-tight text-white">
          {snap.title}
        </h4>
        <p className="text-xs leading-relaxed text-white/80">{snap.summary}</p>
      </div>
    </div>
  ),
}));

export default function TimeMachineStackDemo() {
  const [index, setIndex] = useState(0);
  const last = ITEMS.length - 1;

  return (
    <div className="flex w-full flex-col items-center gap-4 py-2">
      <div className="w-full max-w-[440px]">
        <TimeMachineStack
          className="h-[340px]"
          items={ITEMS}
          index={index}
          onIndexChange={setIndex}
          depth={50}
          offsetY={34}
          scaleStep={0.055}
          visibleCount={4}
          perspective={1400}
        />
      </div>

      <div className="flex w-full max-w-[440px] items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          aria-label="回到更新快照"
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-medium text-neutral-700 shadow-2xs transition-colors hover:bg-neutral-50 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
        >
          <ChevronUp className="size-3.5" />
          更新
        </button>

        <div className="flex items-center gap-1.5">
          {SNAPSHOTS.map((snap, i) => (
            <button
              key={snap.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`跳转到 ${snap.version}`}
              className={`h-1.5 cursor-pointer rounded-full transition-all ${
                i === index
                  ? "w-5 bg-neutral-900 dark:bg-white"
                  : "w-1.5 bg-neutral-400/60 hover:bg-neutral-600 dark:bg-neutral-600 dark:hover:bg-neutral-400"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIndex((i) => Math.min(last, i + 1))}
          disabled={index === last}
          aria-label="穿越到更早快照"
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-medium text-neutral-700 shadow-2xs transition-colors hover:bg-neutral-50 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
        >
          更早
          <ChevronDown className="size-3.5" />
        </button>
      </div>

      <p className="text-xs text-neutral-500 dark:text-neutral-400">
        在卡片区滚轮、上下拖拽、按 ↑↓ 键，或直接点击后排深度卡片置顶（{index + 1}/{ITEMS.length}）
      </p>
    </div>
  );
}
