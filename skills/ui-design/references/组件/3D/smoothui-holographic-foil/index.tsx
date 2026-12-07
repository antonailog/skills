// 来源：https://smoothui.dev/docs/components/holographic-foil（https://smoothui.dev/r/holographic-foil.json），许可证：MIT（educlopez/smoothui）
// 移植说明：完整保留原作 HolographicFoil 弹簧倾斜与 4 种物理全息膜预设（prism / aurora / gold / oil）；使用 VariantTabs 切换材质，卡面配半透明几何纹章以透出底层全息衍射。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import HolographicFoil, { type HolographicFoilPattern } from "./HolographicFoil";

const PATTERNS: readonly { key: HolographicFoilPattern; label: string; edition: string; subtitle: string }[] = [
  { key: "prism", label: "Prism 棱镜", edition: "NO. 042 / 100", subtitle: "Full-spectrum holographic diffraction" },
  { key: "aurora", label: "Aurora 极光", edition: "NO. 018 / 100", subtitle: "Cool cyan-violet polar sheen" },
  { key: "gold", label: "Gold 烫金", edition: "NO. 007 / 100", subtitle: "Warm amber & gilded foil bands" },
  { key: "oil", label: "Oil 油膜", edition: "NO. 089 / 100", subtitle: "Low-chroma thin-film interference" },
];

export default function SmoothuiHolographicFoilDemo() {
  const [pattern, setPattern] = useState<HolographicFoilPattern>("prism");
  const current = PATTERNS.find((p) => p.key === pattern) ?? PATTERNS[0];

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs
        items={PATTERNS.map(({ key, label }) => ({ key, label }))}
        value={pattern}
        onChange={setPattern}
      />

      <div className="py-3">
        <HolographicFoil
          pattern={pattern}
          intensity={0.78}
          glare={0.65}
          sheenSpeed={1}
          tilt
          className="h-[380px] w-[272px] select-none"
        >
          <div className="flex h-full flex-col justify-between p-5 text-white">
            {/* Top header */}
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-white/20 bg-black/45 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.18em] text-white/90 uppercase backdrop-blur-xs">
                {pattern}
              </span>
              <span className="font-mono text-[11px] tracking-wider text-white/75 tabular-nums">
                {current.edition}
              </span>
            </div>

            {/* Translucent geometric artwork letting the foil print shine through */}
            <div className="my-auto flex items-center justify-center">
              <svg
                viewBox="0 0 180 180"
                className="h-44 w-44 drop-shadow-[0_0_24px_rgba(255,255,255,0.18)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="smoothui-holo-ring" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.65)" />
                    <stop offset="50%" stopColor="rgba(255,255,255,0.15)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.55)" />
                  </linearGradient>
                </defs>
                <circle cx="90" cy="90" r="74" fill="none" stroke="url(#smoothui-holo-ring)" strokeWidth="1" strokeDasharray="3 5" />
                <circle cx="90" cy="90" r="56" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
                <polygon
                  points="90,26 144,120 36,120"
                  fill="rgba(255,255,255,0.07)"
                  stroke="rgba(255,255,255,0.55)"
                  strokeWidth="1.2"
                />
                <polygon
                  points="90,154 36,60 144,60"
                  fill="none"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="1"
                />
                <circle cx="90" cy="90" r="14" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.7)" strokeWidth="1.2" />
              </svg>
            </div>

            {/* Bottom info with solid dark scrim so text stays sharp */}
            <div className="rounded-xl border border-white/15 bg-black/55 p-3.5 backdrop-blur-sm">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold tracking-tight text-white">Collector Pass</h3>
                <span className="font-mono text-[10px] tracking-widest text-white/60 uppercase">FOIL ED.</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-white/75">{current.subtitle}</p>
            </div>
          </div>
        </HolographicFoil>
      </div>

      <p className="text-xs text-muted-foreground">移动鼠标倾斜卡片，观察全息光带色相位移与高光扫过</p>
    </div>
  );
}
