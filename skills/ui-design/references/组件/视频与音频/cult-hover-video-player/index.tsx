// 来源：https://www.cult-ui.com/docs/components/hover-video-player | 许可证：MIT (nolly-studio/cult-ui LICENSE.md)
// 移植改动：将 next/image 替换为原生 <img>，本地补齐 Radix Slider 封装，适配 Tailwind v4 透明度类（bg-opacity-50 -> bg-black/40）与外框 PaddingWrapper CSS 变量，移除调试 console.log；默认开启 muted={true} 确保鼠标移入即可直接静音播放预览；使用本地生成的 MP4 与海报封面图支持零外网依赖演示。

import { useState } from "react";
import { Loader2, Play } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  HoverVideoPaddingWrapper,
  HoverVideoPlayer,
} from "./hover-video-player";
import videoUrl from "./demo-video.mp4";
import posterUrl from "./demo-poster.jpg";

type CultVariant = "controls" | "gallery";

const VARIANTS = [
  { key: "controls", label: "悬停预览 + 控件条（移出复位）" },
  { key: "gallery", label: "纯净海报卡片（移出暂停保留进度）" },
] as const;

export default function CultHoverVideoPlayerDemo() {
  const [variant, setVariant] = useState<CultVariant>("controls");

  return (
    <div className="flex w-full max-w-[600px] flex-col gap-3">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={setVariant}
        ariaLabel="Cult UI Hover Video Player 变体"
      />

      {variant === "controls" ? (
        <HoverVideoPlayer
          key="controls"
          videoSrc={videoUrl}
          thumbnailSrc={posterUrl}
          muted
          loop
          enableControls
          restartOnPaused
          playbackStartDelay={120}
          className="aspect-video w-full rounded-xl border border-border/60 shadow-sm"
          pausedOverlay={
            <div className="flex flex-col items-center gap-2 text-white">
              <span className="flex size-12 items-center justify-center rounded-full bg-black/55 ring-1 ring-white/25 backdrop-blur-sm">
                <Play className="ml-0.5 size-5 fill-current" />
              </span>
              <span className="rounded-full bg-black/50 px-2.5 py-0.5 text-xs font-medium backdrop-blur-xs">
                悬停卡片自动静音预览
              </span>
            </div>
          }
          loadingOverlay={
            <Loader2 className="size-8 animate-spin text-white/90" />
          }
        />
      ) : (
        <div className="p-2">
          <HoverVideoPaddingWrapper width={16} height={9} className="w-full">
            <HoverVideoPlayer
              key="gallery"
              videoSrc={videoUrl}
              thumbnailSrc={posterUrl}
              muted
              loop
              enableControls={false}
              restartOnPaused={false}
              className="size-full rounded-xl"
              pausedOverlay={
                <div className="flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white ring-1 ring-white/20 backdrop-blur-sm">
                  <Play className="size-3.5 fill-current" />
                  Hover to preview
                </div>
              }
              hoverOverlay={
                <span className="absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white/95 ring-1 ring-white/15 backdrop-blur-sm">
                  Previewing · Muted
                </span>
              }
              loadingOverlay={
                <Loader2 className="size-7 animate-spin text-white/90" />
              }
            />
          </HoverVideoPaddingWrapper>
        </div>
      )}
    </div>
  );
}
