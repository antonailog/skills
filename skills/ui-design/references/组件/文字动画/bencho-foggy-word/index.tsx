// 自建仿制：参考 https://bencho.dev/blocks/foggy-word，不是原作代码
// 说明：原站为 Bencho Pro 闭源组件，未登录仅展示静态图与参数表；本实现依据实拍截图与官方 props 描述，以双层离屏 Canvas + 浮点雾场 + 物理水珠滑落 + 柔和 Web Audio 合成还原擦雾显字与回雾交互。

import { useRef, useState } from "react";
import { Play, Wind } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  FoggyWord,
  type FoggyBehind,
  type FoggyWordHandle,
} from "./FoggyWord";

const BEHIND_TABS: readonly { key: FoggyBehind; label: string }[] = [
  { key: "Word", label: "Word 文字" },
  { key: "Image", label: "Image 照片" },
];

const WORD_PRESETS = ["Hello", "Steam", "Foggy"] as const;

interface PillSliderProps {
  label: string;
  valueText: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (next: number) => void;
}

function PillSlider({
  label,
  valueText,
  value,
  min,
  max,
  step = 1,
  onChange,
}: PillSliderProps) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return (
    <label className="bencho-foggy-word-slider">
      <span
        className="bencho-foggy-word-slider-fill"
        style={{ width: `${Math.max(pct, 6)}%` }}
        aria-hidden
      />
      <span className="relative z-[1] font-medium text-neutral-600 dark:text-neutral-300">
        {label}
      </span>
      <span className="relative z-[1] font-mono text-[12px] font-medium text-neutral-900 dark:text-neutral-100">
        {valueText}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="bencho-foggy-word-slider-input"
        aria-label={label}
      />
    </label>
  );
}

export default function BenchoFoggyWordDemo() {
  const foggyRef = useRef<FoggyWordHandle>(null);
  const [show, setShow] = useState<FoggyBehind>("Word");
  const [word, setWord] = useState<string>("Hello");
  const [brush, setBrush] = useState(18);
  const [back, setBack] = useState(20);
  const [drips, setDrips] = useState(40);
  const [fog, setFog] = useState(60);
  const [corner, setCorner] = useState(20);
  const [volume, setVolume] = useState(100);

  return (
    <div className="flex w-full flex-col items-center gap-4 py-2">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={BEHIND_TABS} value={show} onChange={setShow} />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => foggyRef.current?.playDemo()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <Play className="size-3.5" />
            自动擦拭
          </button>
          <button
            type="button"
            onClick={() => foggyRef.current?.refog()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <Wind className="size-3.5" />
            哈气重雾
          </button>
        </div>
      </div>

      {/* 主磨砂水雾玻璃舞台 */}
      <div className="flex min-h-[256px] w-full flex-col items-center justify-center rounded-2xl border border-neutral-200/80 bg-[#f4f4f5] px-5 py-6 dark:border-neutral-800 dark:bg-[#111113]">
        <FoggyWord
          ref={foggyRef}
          show={show}
          word={word}
          fog={fog}
          brush={brush}
          back={back}
          drips={drips}
          corner={corner}
          volume={volume}
        />
      </div>

      {show === "Word" && (
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {WORD_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setWord(preset)}
              className={
                word === preset
                  ? "cursor-pointer rounded-md bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white dark:bg-white dark:text-neutral-900"
                  : "cursor-pointer rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
              }
            >
              {preset}
            </button>
          ))}
        </div>
      )}

      {/* 原站 6 项核心调参面板 */}
      <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
        <PillSlider
          label="Wipe"
          valueText={`${brush}px`}
          value={brush}
          min={12}
          max={80}
          onChange={setBrush}
        />
        <PillSlider
          label="Fog back"
          valueText={`${back}s`}
          value={back}
          min={2}
          max={60}
          onChange={setBack}
        />
        <PillSlider
          label="Drips"
          valueText={`${drips}`}
          value={drips}
          min={0}
          max={100}
          onChange={setDrips}
        />
        <PillSlider
          label="Fog"
          valueText={`${fog}`}
          value={fog}
          min={0}
          max={100}
          onChange={setFog}
        />
        <PillSlider
          label="Corner"
          valueText={`${corner}px`}
          value={corner}
          min={0}
          max={40}
          onChange={setCorner}
        />
        <PillSlider
          label="Volume"
          valueText={`${volume}%`}
          value={volume}
          min={0}
          max={100}
          onChange={setVolume}
        />
      </div>

      <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">
        划过水雾玻璃擦出清晰字迹，按住画面哈气重新起雾；静置后会按回雾时长缓缓重新凝结
      </p>
    </div>
  );
}
