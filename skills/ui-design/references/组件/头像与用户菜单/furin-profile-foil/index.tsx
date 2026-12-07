// 来源：https://furin.dev/components/profile-foil/ （MTVelazquez/furin） · 许可证：MIT（MTVelazquez/furin LICENSE）
// 移植：完整保留原作 198 行 ProfileFoil 与 133 行 ProfileFoil.css（零依赖纯 CSS 3D 透视 + 8 层全息金属/褶皱/彩虹薄膜/光栅/高光/星点/噪点叠加、IntersectionObserver 视口休眠、平滑阻尼跟踪光标与自动摇摆）；补充关闭 autoplay 后移出指针平滑阻尼归零逻辑，并提供色相预设、自动摇摆开关与光泽强度调节。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ProfileFoil } from "./ProfileFoil";

const PRESETS = [
  { key: "prism", label: "经典全息（0°）", hue: 0, serial: "No. 0482" },
  { key: "aurora", label: "极光青蓝（150°）", hue: 150, serial: "No. 0819" },
  { key: "amethyst", label: "紫金流光（280°）", hue: 280, serial: "No. 1024" },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

export default function Demo() {
  const [presetKey, setPresetKey] = useState<PresetKey>("prism");
  const [autoplay, setAutoplay] = useState(true);
  const [intensity, setIntensity] = useState(1);

  const preset = PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0];

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col items-center gap-4">
      <VariantTabs items={PRESETS} value={presetKey} onChange={setPresetKey} />

      <div className="w-full overflow-hidden rounded-2xl border border-border bg-neutral-950/95 px-4 py-2 shadow-xs">
        <ProfileFoil
          hue={preset.hue}
          serial={preset.serial}
          intensity={intensity}
          autoplay={autoplay}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
        <button
          type="button"
          onClick={() => setAutoplay((v) => !v)}
          className={`cursor-pointer rounded-md border px-2.5 py-1 transition-colors ${
            autoplay
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-background text-foreground hover:bg-muted"
          }`}
        >
          {autoplay ? "自动摇摆：开" : "仅悬停倾斜"}
        </button>

        <div className="flex items-center gap-1.5">
          <span>光泽强度</span>
          {[0.6, 1, 1.4].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setIntensity(v)}
              className={`cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                intensity === v
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {v.toFixed(1)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
