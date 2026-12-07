// 来源：https://bencho.dev/blocks/tilt (cabralorenzo/bencho) | 许可证：MIT
// 移植改动：完整保留手写弹簧积分器、反向按压下陷倾角（rx=-sy, ry=+sx）、translateZ 下沉、收紧阴影与双层暗陷/对角高光；CSS 类名与 token 加 bpt- 前缀隔离；补充预设切换、tilt/corner/shade 滑块调参及自动按压轨迹演示按钮。

import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { BUTTERFLY_ART, SUNSET_ART, Tilt } from "./tilt";

type PresetKey = "default" | "sunset" | "deep";

const PRESETS: readonly { key: PresetKey; label: string }[] = [
  { key: "default", label: "原作灰阶" },
  { key: "sunset", label: "暖霞封面" },
  { key: "deep", label: "深压手感" },
];

export default function BenchoPressTiltDemo() {
  const [preset, setPreset] = useState<PresetKey>("default");
  const [tilt, setTilt] = useState(10);
  const [corner, setCorner] = useState(20);
  const [shade, setShade] = useState(60);
  const [demoing, setDemoing] = useState(false);
  const [simPoint, setSimPoint] = useState<{ x: number; y: number } | null>(null);

  const handlePresetChange = (key: PresetKey) => {
    setPreset(key);
    if (key === "deep") {
      setTilt(16);
      setCorner(24);
      setShade(85);
    } else {
      setTilt(10);
      setCorner(20);
      setShade(60);
    }
  };

  useEffect(() => {
    if (!demoing) {
      setSimPoint(null);
      return;
    }
    const waypoints: { x: number; y: number }[] = [
      { x: -0.75, y: -0.65 },
      { x: 0.75, y: -0.55 },
      { x: 0.65, y: 0.72 },
      { x: -0.65, y: 0.68 },
    ];
    let step = 0;
    setSimPoint(waypoints[0]);
    const interval = setInterval(() => {
      step += 1;
      if (step >= waypoints.length) {
        clearInterval(interval);
        setSimPoint(null);
        setDemoing(false);
      } else {
        setSimPoint(waypoints[step]);
      }
    }, 520);
    return () => clearInterval(interval);
  }, [demoing]);

  return (
    <div className="bpt-root flex w-full flex-col items-center gap-5">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs items={PRESETS} value={preset} onChange={handlePresetChange} />
        <button
          type="button"
          onClick={() => setDemoing((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
        >
          <Play className="size-3.5" />
          {demoing ? "演示中…" : "演示按压"}
        </button>
      </div>

      <div className="flex w-full items-center justify-center py-4">
        <Tilt
          tilt={tilt}
          corner={corner}
          shade={shade}
          image={preset === "sunset" ? SUNSET_ART : BUTTERFLY_ART}
          simulatedPoint={simPoint}
        />
      </div>

      <div className="grid w-full max-w-md grid-cols-3 gap-3 rounded-xl border border-neutral-200 bg-white/80 px-4 py-3 text-xs dark:border-neutral-800 dark:bg-neutral-900/80">
        <label className="flex flex-col gap-1">
          <span className="flex justify-between text-neutral-500 dark:text-neutral-400">
            <span>Tilt</span>
            <span className="font-mono text-neutral-800 dark:text-neutral-200">{tilt}°</span>
          </span>
          <input
            type="range"
            min={2}
            max={20}
            value={tilt}
            onChange={(e) => setTilt(Number(e.target.value))}
            className="w-full accent-neutral-900 dark:accent-white"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="flex justify-between text-neutral-500 dark:text-neutral-400">
            <span>Corner</span>
            <span className="font-mono text-neutral-800 dark:text-neutral-200">{corner}px</span>
          </span>
          <input
            type="range"
            min={0}
            max={40}
            value={corner}
            onChange={(e) => setCorner(Number(e.target.value))}
            className="w-full accent-neutral-900 dark:accent-white"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="flex justify-between text-neutral-500 dark:text-neutral-400">
            <span>Shade</span>
            <span className="font-mono text-neutral-800 dark:text-neutral-200">{shade}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={shade}
            onChange={(e) => setShade(Number(e.target.value))}
            className="w-full accent-neutral-900 dark:accent-white"
          />
        </label>
      </div>
    </div>
  );
}
