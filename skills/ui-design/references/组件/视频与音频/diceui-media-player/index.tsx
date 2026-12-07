// 来源：https://diceui.com/docs/components/radix/media-player | 许可证：MIT (sadmann7/diceui LICENSE)
// 移植改动：保留 Dice UI Media Player 完整组合式原语与 media-chrome/react/media-store 状态引擎；将 IconPlaceholder 替换为对应 lucide-react 图标，在当前目录提供基于 @base-ui/react 的 Menu/Tooltip 原语封装（非模态并支持 portal 进 Demo 框）；使用本地生成的 MP4/M4A 音视频、海报、缩略图雪碧图与 VTT 章节/字幕轨，支持视频、音频与错误重试三态切换。

import { useEffect, useMemo, useRef, useState } from "react";
import { Music2Icon, RotateCcwIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  MediaPlayer,
  MediaPlayerAudio,
  MediaPlayerCaptions,
  MediaPlayerControls,
  MediaPlayerControlsOverlay,
  MediaPlayerDownload,
  MediaPlayerError,
  MediaPlayerFullscreen,
  MediaPlayerLoading,
  MediaPlayerLoop,
  MediaPlayerPiP,
  MediaPlayerPlay,
  MediaPlayerPlaybackSpeed,
  MediaPlayerSeek,
  MediaPlayerSeekBackward,
  MediaPlayerSeekForward,
  MediaPlayerSettings,
  MediaPlayerTime,
  MediaPlayerVideo,
  MediaPlayerVolume,
} from "./media-player";
import videoUrl from "./demo-video.mp4";
import audioUrl from "./demo-audio.m4a";
import posterUrl from "./demo-poster.jpg";
import thumbsUrl from "./demo-thumbs.jpg";

type DiceMode = "video" | "audio" | "error";

const VARIANTS = [
  { key: "video", label: "视频播放器" },
  { key: "audio", label: "音频播放器" },
  { key: "error", label: "错误重试态" },
] as const;

const CHAPTERS_VTT = `WEBVTT

00:00:00.000 --> 00:00:04.000
Warm Sunset · 暖阳开场

00:00:04.000 --> 00:00:08.000
Deep Ocean · 深海流光

00:00:08.000 --> 00:00:12.000
Aurora Night · 极光频谱

00:00:12.000 --> 00:00:16.000
Emerald Dawn · 翡翠晨曦
`;

const CAPTIONS_VTT = `WEBVTT

00:00:00.200 --> 00:00:03.800
Dice UI Media Player — composable video & audio primitives.

00:00:04.200 --> 00:00:07.800
Hover the seek bar to inspect chapters and time preview.

00:00:08.200 --> 00:00:11.800
Adjust playback speed, captions, PiP, or fullscreen from controls.

00:00:12.200 --> 00:00:15.800
Powered by @base-ui/react and media-chrome state store.
`;

function useBlobUrl(content: string, type: string) {
  const url = useMemo(() => {
    if (typeof window === "undefined") return "";
    return URL.createObjectURL(new Blob([content], { type }));
  }, [content, type]);

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  return url;
}

export default function DiceUIMediaPlayerDemo() {
  const [mode, setMode] = useState<DiceMode>("video");
  const [simulatedError, setSimulatedError] = useState(true);
  const demoBoxRef = useRef<HTMLDivElement | null>(null);
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(
    null,
  );

  const chaptersUrl = useBlobUrl(CHAPTERS_VTT, "text/vtt");
  const captionsUrl = useBlobUrl(CAPTIONS_VTT, "text/vtt");

  const spriteHref = useMemo(() => {
    if (typeof window === "undefined") return thumbsUrl;
    return new URL(thumbsUrl, window.location.href).href;
  }, []);

  const thumbsVtt = useMemo(() => {
    const cues = [
      ["00:00:00.000", "00:00:02.000", "0,0,160,90"],
      ["00:00:02.000", "00:00:04.000", "160,0,160,90"],
      ["00:00:04.000", "00:00:06.000", "320,0,160,90"],
      ["00:00:06.000", "00:00:08.000", "480,0,160,90"],
      ["00:00:08.000", "00:00:10.000", "0,90,160,90"],
      ["00:00:10.000", "00:00:12.000", "160,90,160,90"],
      ["00:00:12.000", "00:00:14.000", "320,90,160,90"],
      ["00:00:14.000", "00:00:16.000", "480,90,160,90"],
    ];
    return (
      "WEBVTT\n\n" +
      cues
        .map(
          ([start, end, xywh]) =>
            `${start} --> ${end}\n${spriteHref}#xywh=${xywh}`,
        )
        .join("\n\n")
    );
  }, [spriteHref]);

  const thumbsVttUrl = useBlobUrl(thumbsVtt, "text/vtt");

  const mockMediaError = useMemo(
    () =>
      ({
        code: 2,
        message: "Network stream interrupted",
        MEDIA_ERR_ABORTED: 1,
        MEDIA_ERR_NETWORK: 2,
        MEDIA_ERR_DECODE: 3,
        MEDIA_ERR_SRC_NOT_SUPPORTED: 4,
      }) as MediaError,
    [],
  );

  return (
    <div
      ref={(node) => {
        demoBoxRef.current = node;
        setPortalContainer(node);
      }}
      className="relative flex w-full max-w-[600px] flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={mode}
          onChange={(next) => {
            setMode(next);
            if (next === "error") setSimulatedError(true);
          }}
          ariaLabel="Dice UI Media Player 模式"
        />
        {mode === "error" && !simulatedError && (
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => setSimulatedError(true)}
          >
            <RotateCcwIcon className="size-3" />
            再次触发错误
          </Button>
        )}
      </div>

      {mode === "video" && (
        <MediaPlayer
          key="dice-video"
          autoHide
          portalContainer={portalContainer}
          className="aspect-video w-full border border-border/60 shadow-sm"
        >
          <MediaPlayerVideo
            crossOrigin="anonymous"
            playsInline
            poster={posterUrl}
            preload="metadata"
            className="size-full object-cover"
          >
            <source src={videoUrl} type="video/mp4" />
            <track
              kind="chapters"
              src={chaptersUrl}
              srcLang="en"
              label="Chapters"
              default
            />
            <track
              kind="metadata"
              label="thumbnails"
              src={thumbsVttUrl}
              default
            />
            <track
              kind="subtitles"
              src={captionsUrl}
              srcLang="en"
              label="English"
            />
          </MediaPlayerVideo>
          <MediaPlayerLoading />
          <MediaPlayerError />
          <MediaPlayerControls className="flex-col items-start gap-2.5">
            <MediaPlayerControlsOverlay />
            <MediaPlayerSeek />
            <div className="flex w-full items-center gap-1.5">
              <div className="flex flex-1 items-center gap-1">
                <MediaPlayerPlay />
                <MediaPlayerSeekBackward seconds={5} />
                <MediaPlayerSeekForward seconds={5} />
                <MediaPlayerVolume expandable />
                <MediaPlayerTime />
              </div>
              <div className="flex items-center gap-1">
                <MediaPlayerCaptions />
                <MediaPlayerSettings />
                <MediaPlayerPiP />
                <MediaPlayerFullscreen />
                <MediaPlayerDownload />
              </div>
            </div>
          </MediaPlayerControls>
        </MediaPlayer>
      )}

      {mode === "audio" && (
        <div className="py-2">
          <MediaPlayer
            key="dice-audio"
            portalContainer={portalContainer}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 shadow-sm"
          >
            <MediaPlayerAudio src={audioUrl} preload="metadata" />
            <div className="mb-3 flex items-center gap-3 px-1">
              <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10">
                <img
                  src={posterUrl}
                  alt="Track artwork"
                  className="size-full object-cover"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                  <Music2Icon className="size-4 text-white" />
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-zinc-100">
                  Chromatic Horizon · Ambient Synth
                </div>
                <div className="truncate text-xs text-zinc-400">
                  Dice UI Audio Mode · 0:16
                </div>
              </div>
              <MediaPlayerPlaybackSpeed />
              <MediaPlayerLoop />
            </div>
            <MediaPlayerControls className="relative inset-auto flex-col items-stretch gap-2 p-0 opacity-100">
              <MediaPlayerSeek withTime />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <MediaPlayerPlay />
                  <MediaPlayerSeekBackward seconds={5} />
                  <MediaPlayerSeekForward seconds={5} />
                </div>
                <MediaPlayerVolume />
              </div>
            </MediaPlayerControls>
          </MediaPlayer>
        </div>
      )}

      {mode === "error" && (
        <MediaPlayer
          key="dice-error"
          portalContainer={portalContainer}
          className="aspect-video w-full border border-border/60 shadow-sm"
        >
          <MediaPlayerVideo
            crossOrigin="anonymous"
            playsInline
            poster={posterUrl}
            preload="metadata"
            src={videoUrl}
            className="size-full object-cover"
          />
          <MediaPlayerError
            error={simulatedError ? mockMediaError : null}
            onRetry={() => setSimulatedError(false)}
            onReload={() => setSimulatedError(false)}
          />
          <MediaPlayerControls className="flex-col items-start gap-2.5">
            <MediaPlayerControlsOverlay />
            <MediaPlayerSeek />
            <div className="flex w-full items-center gap-1.5">
              <div className="flex flex-1 items-center gap-1">
                <MediaPlayerPlay />
                <MediaPlayerVolume expandable />
                <MediaPlayerTime />
              </div>
              <MediaPlayerFullscreen />
            </div>
          </MediaPlayerControls>
        </MediaPlayer>
      )}
    </div>
  );
}
