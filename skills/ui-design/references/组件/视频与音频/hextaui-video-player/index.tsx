// 来源：https://hextaui.com/docs/video-player | 许可证：MIT (preetsuthar17/HextaUI 开源仓库免费组件，非 HextaUI Pro 闭源块)
// 移植改动：保留 HextaUI Video Player 完整 @base-ui/react 控件架构与 overlay / bar 双布局；禁用 globalShortcuts（保留组件聚焦快捷键）以免与其他候选冲突；在当前目录补齐 Base UI Menu/Tooltip/Spinner/Kbd 封装，将自定义动画类加 hextaui-video-player- 前缀；使用本地生成的 MP4、封面图与 VTT 字幕轨支持完整三态交互。

import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  VideoPlayer,
  VideoPlayerCaptionsButton,
  VideoPlayerContent,
  VideoPlayerControls,
  VideoPlayerFullscreenButton,
  VideoPlayerPictureInPictureButton,
  VideoPlayerPlayButton,
  VideoPlayerPlaybackRate,
  VideoPlayerSeekBar,
  VideoPlayerSeekButton,
  VideoPlayerSpacer,
  VideoPlayerTime,
  VideoPlayerVolume,
} from "./video-player";
import videoUrl from "./demo-video.mp4";
import posterUrl from "./demo-poster.jpg";

type HextaMode = "overlay" | "bar" | "error";

const VARIANTS = [
  { key: "overlay", label: "Overlay 悬浮布局" },
  { key: "bar", label: "Bar 独立底栏" },
  { key: "error", label: "加载错误态" },
] as const;

const CAPTIONS_VTT = `WEBVTT

00:00:00.200 --> 00:00:03.800
HextaUI Video Player — switch between Overlay and Bar layouts.

00:00:04.200 --> 00:00:07.800
Scrub the seek bar for live hover time preview and smooth seeking.

00:00:08.200 --> 00:00:11.800
Focus the player to try shortcuts: K play/pause, J/L ±10s, M mute, C captions.

00:00:12.200 --> 00:00:15.800
Built on @base-ui/react with zero external video runtime dependencies.
`;

export default function HextaUIVideoPlayerDemo() {
  const [mode, setMode] = useState<HextaMode>("overlay");
  const [broken, setBroken] = useState(true);
  const demoBoxRef = useRef<HTMLDivElement | null>(null);

  const captionsUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return URL.createObjectURL(new Blob([CAPTIONS_VTT], { type: "text/vtt" }));
  }, []);

  useEffect(() => {
    return () => {
      if (captionsUrl) URL.revokeObjectURL(captionsUrl);
    };
  }, [captionsUrl]);

  return (
    <div
      ref={demoBoxRef}
      className="relative flex w-full max-w-[600px] flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={mode}
          onChange={(next) => {
            setMode(next);
            if (next === "error") setBroken(true);
          }}
          ariaLabel="HextaUI Video Player 布局"
        />
        {mode === "error" && (
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => setBroken((prev) => !prev)}
          >
            <RotateCcw className="size-3" />
            {broken ? "恢复正常视频源" : "模拟加载失败"}
          </Button>
        )}
      </div>

      <VideoPlayer
        key={`${mode}-${mode === "error" ? String(broken) : "ok"}`}
        variant={mode === "bar" ? "bar" : "overlay"}
        globalShortcuts={false}
        portalContainer={demoBoxRef}
        errorMessage="无法加载视频源，请检查网络或点击上方按钮恢复演示源。"
        className="w-full shadow-sm"
      >
        <VideoPlayerContent
          src={mode === "error" && broken ? "invalid://missing-video.mp4" : videoUrl}
          poster={mode === "error" && broken ? undefined : posterUrl}
          crossOrigin="anonymous"
          playsInline
          preload="metadata"
        >
          {!(mode === "error" && broken) && captionsUrl && (
            <track
              kind="captions"
              src={captionsUrl}
              srcLang="en"
              label="English"
              default
            />
          )}
        </VideoPlayerContent>
        <VideoPlayerControls>
          <VideoPlayerSeekBar />
          <VideoPlayerPlayButton />
          <VideoPlayerSeekButton offset={-10} />
          <VideoPlayerSeekButton offset={10} />
          <VideoPlayerVolume />
          <VideoPlayerTime />
          <VideoPlayerSpacer />
          <VideoPlayerCaptionsButton />
          <VideoPlayerPlaybackRate />
          <VideoPlayerPictureInPictureButton />
          <VideoPlayerFullscreenButton />
        </VideoPlayerControls>
      </VideoPlayer>
    </div>
  );
}
