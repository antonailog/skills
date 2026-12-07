// 自建仿制：参考 https://bencho.dev/blocks/date-reel，不是原作代码
// 按原站截图与说明自研实现：4 列 3D 圆柱透视滚轮（日期/时/分/AM·PM）、指针拖拽轻拂惯性滑行与弹簧磁吸卡位、滚轮滚动与方向键支持、12h/24h 制式切换及曲率/惯性/描边调节。

import { useState } from "react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  DateReel,
  formatFullDateTime,
  type ClockFormat,
  type DateReelValue,
} from "./DateReel";

const CLOCK_MODES = [
  { key: "12h", label: "12 小时制（12h）" },
  { key: "24h", label: "24 小时制（24h）" },
] as const;

const DEFAULT_VALUE: DateReelValue = {
  dayOffset: 1, // Mon, Oct 26 (Today = Sun, Oct 25)
  hour24: 9,
  minute: 0,
};

export default function BenchoDateReelDemo() {
  const [clock, setClock] = useState<ClockFormat>("12h");
  const [value, setValue] = useState<DateReelValue>(DEFAULT_VALUE);
  const [curve, setCurve] = useState<number>(40);
  const [glide, setGlide] = useState<number>(50);
  const [stroke, setStroke] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);

  const handleReset = () => {
    setValue(DEFAULT_VALUE);
    setCurve(40);
    setGlide(50);
    setStroke(false);
  };

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs items={CLOCK_MODES} value={clock} onChange={setClock} />

      <div className="flex items-center justify-center py-2">
        <DateReel
          value={value}
          onChange={setValue}
          clock={clock}
          curve={curve}
          glide={glide}
          corner={20}
          stroke={stroke}
          volume={muted ? 0 : 45}
        />
      </div>

      <div className="flex w-full max-w-[360px] flex-col gap-2.5 rounded-xl border border-neutral-200/80 bg-white/80 px-3.5 py-2.5 text-xs text-neutral-600 backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-900/75 dark:text-neutral-300">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-neutral-900 tabular-nums dark:text-neutral-100">
            {formatFullDateTime(value, clock)}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStroke((s) => !s)}
              className="cursor-pointer rounded-md border border-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-600 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              描边：{stroke ? "开" : "关"}
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "开启刻度音效" : "静音"}
              title={muted ? "开启刻度音效" : "静音"}
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-neutral-200 text-neutral-600 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="重置"
              title="重置默认时间与参数"
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-neutral-200 text-neutral-600 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-0.5">
          <label className="flex flex-col gap-1">
            <span className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
              <span>曲率 Curve</span>
              <span className="tabular-nums text-neutral-700 dark:text-neutral-200">
                {curve}
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={curve}
              onChange={(e) => setCurve(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-neutral-100"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
              <span>惯性 Glide</span>
              <span className="tabular-nums text-neutral-700 dark:text-neutral-200">
                {glide}
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={glide}
              onChange={(e) => setGlide(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-neutral-100"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
