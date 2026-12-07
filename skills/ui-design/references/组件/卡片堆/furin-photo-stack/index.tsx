// Source: https://furin.dev/components/photo-stack/ | License: MIT
// Demo wrapper: showcases printed canvas photo stack with hover-fan vs always-open toggle via VariantTabs, plus prev/next controls and current scene label.
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { PhotoStack, type PhotoStackHandle } from "./photo-stack";

const MODES = [
  { key: "hover", label: "悬停扇开" },
  { key: "open", label: "常驻扇开" },
] as const;

type Mode = (typeof MODES)[number]["key"];

const SCENE_NAMES = [
  "Dusk Ridge",
  "Amber Dunes",
  "Misty Pines",
  "Midnight Skyline",
  "Calm Horizon",
];

export default function FurinPhotoStackDemo() {
  const [mode, setMode] = useState<Mode>("hover");
  const [topIndex, setTopIndex] = useState(0);
  const stackRef = useRef<PhotoStackHandle>(null);

  return (
    <div className="flex w-full flex-col items-center gap-2 py-2">
      <VariantTabs
        items={MODES}
        value={mode}
        onChange={setMode}
        ariaLabel="展开模式"
      />

      <PhotoStack
        stackRef={stackRef}
        count={5}
        size={168}
        fan={12}
        fanOnHover={mode === "hover"}
        onTopChange={setTopIndex}
      />

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => stackRef.current?.prev()}
          aria-label="上一张照片"
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-medium text-neutral-700 shadow-2xs transition-colors hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
        >
          <ChevronLeft className="size-3.5" />
          上一张
        </button>
        <span className="min-w-[132px] text-center text-xs font-medium text-neutral-600 tabular-nums dark:text-neutral-300">
          {topIndex + 1} / {SCENE_NAMES.length} · {SCENE_NAMES[topIndex]}
        </span>
        <button
          type="button"
          onClick={() => stackRef.current?.next()}
          aria-label="下一张照片"
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-medium text-neutral-700 shadow-2xs transition-colors hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
        >
          翻到底部
          <ChevronRight className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
