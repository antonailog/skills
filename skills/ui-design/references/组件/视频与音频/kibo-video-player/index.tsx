// 来源：https://www.kibo-ui.com/components/video-player | 许可证：MIT (shadcnblocks/kibo license.md；media-chrome 为 MIT)
// 移植改动：完整保留 Kibo UI 原作 125 行组合式 media-chrome 封装与语义变量映射；扩展倍速/全屏示例变体以覆盖调研状态；使用本地生成的 MP4 与封面图确保零外网依赖播放。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  VideoPlayer,
  VideoPlayerContent,
  VideoPlayerControlBar,
  VideoPlayerFullscreenButton,
  VideoPlayerMuteButton,
  VideoPlayerPlayButton,
  VideoPlayerPlaybackRateButton,
  VideoPlayerSeekBackwardButton,
  VideoPlayerSeekForwardButton,
  VideoPlayerTimeDisplay,
  VideoPlayerTimeRange,
  VideoPlayerVolumeRange,
} from "./video-player";
import videoUrl from "./demo-video.mp4";
import posterUrl from "./demo-poster.jpg";

type KiboVariant = "default" | "extended";

const VARIANTS = [
  { key: "default", label: "默认组合控件栏" },
  { key: "extended", label: "含倍速与全屏" },
] as const;

export default function KiboVideoPlayerDemo() {
  const [variant, setVariant] = useState<KiboVariant>("default");

  return (
    <div className="flex w-full max-w-[600px] flex-col gap-3">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={setVariant}
        ariaLabel="Kibo Video Player 变体"
      />

      <VideoPlayer
        key={variant}
        hotkeys="noarrows"
        className="aspect-video w-full overflow-hidden rounded-lg border bg-background shadow-xs"
      >
        <VideoPlayerContent
          crossOrigin="anonymous"
          muted={false}
          playsInline
          poster={posterUrl}
          preload="metadata"
          slot="media"
          src={videoUrl}
          className="h-full w-full object-cover"
        />
        <VideoPlayerControlBar>
          <VideoPlayerPlayButton />
          <VideoPlayerSeekBackwardButton seekOffset={5} />
          <VideoPlayerSeekForwardButton seekOffset={5} />
          <VideoPlayerTimeRange />
          <VideoPlayerTimeDisplay showDuration />
          {variant === "extended" && <VideoPlayerPlaybackRateButton />}
          <VideoPlayerMuteButton />
          <VideoPlayerVolumeRange />
          {variant === "extended" && <VideoPlayerFullscreenButton />}
        </VideoPlayerControlBar>
      </VideoPlayer>
    </div>
  );
}
