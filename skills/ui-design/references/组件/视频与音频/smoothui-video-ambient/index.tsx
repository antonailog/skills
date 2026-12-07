// 来源：https://smoothui.dev/docs/components/video-ambient | 许可证：MIT (educlopez/smoothui LICENSE)
// 移植改动：完整保留 SmoothUI VideoAmbient 源码（双通道 24×14 Canvas 实时抽帧 Ambilight 环境光 + 静态海报降级光晕 + 视口/标签页/减少动态效果节流）；使用本地生成的四色渐变流光 MP4 与封面图实现同源实时抽帧演示，并通过 VariantTabs 对比实时流光、关闭环境光与静态封面光晕降级态。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import VideoAmbient from "./video-ambient";
import videoUrl from "./demo-video.mp4";
import posterUrl from "./demo-poster.jpg";

type AmbientMode = "live" | "off" | "fallback";

const VARIANTS = [
  { key: "live", label: "实时流光（Ambilight）" },
  { key: "off", label: "关闭环境光（A/B 对比）" },
  { key: "fallback", label: "静态封面光晕" },
] as const;

export default function SmoothUIVideoAmbientDemo() {
  const [mode, setMode] = useState<AmbientMode>("live");

  return (
    <div className="flex w-full max-w-[600px] flex-col gap-3">
      <VariantTabs
        items={VARIANTS}
        value={mode}
        onChange={setMode}
        ariaLabel="SmoothUI Video Ambient 模式"
      />

      <div className="relative overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 px-7 py-8 sm:px-10 sm:py-10">
        <VideoAmbient
          key={mode}
          alt="Chromatic Horizon ambient light showreel"
          src={videoUrl}
          poster={posterUrl}
          autoPlay={mode !== "fallback"}
          controls
          glow={mode !== "off"}
          loop
          muted
          rounded={16}
          blur={30}
          scale={1.18}
          intensity={0.92}
          saturation={1.9}
          gain={1.7}
          className="aspect-video w-full"
        />
      </div>
    </div>
  );
}
