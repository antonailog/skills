// 来源：https://vidstack.io/docs/player/components/layouts/default-layout/ | 许可证：MIT (vidstack/player LICENSE)
// 移植改动：package.json 仅安装核心包 vidstack（未安装 @vidstack/react），故直接采用官方 vidstack Web Components（<media-player>、<media-video-layout>、<media-audio-layout>）及默认主题样式，功能与视觉与 @vidstack/react DefaultVideoLayout / DefaultAudioLayout 一致；使用本地生成的 MP4/M4A 音视频、海报与动态 VTT 缩略图/章节/字幕轨，免外网依赖并支持离线交互演示。

import "vidstack/player/styles/default/theme.css";
import "vidstack/player/styles/default/layouts/video.css";
import "vidstack/player/styles/default/layouts/audio.css";
import "vidstack/player";
import "vidstack/player/layouts/default";
import "vidstack/player/ui";
import "./vidstack-player.css";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import videoUrl from "./demo-video.mp4";
import audioUrl from "./demo-audio.m4a";
import posterUrl from "./demo-poster.jpg";
import thumbsUrl from "./demo-thumbs.jpg";

type LayoutMode = "video" | "audio";

const VARIANTS = [
  { key: "video", label: "视频布局（章节 + 缩略图）" },
  { key: "audio", label: "音频布局（DefaultAudioLayout）" },
] as const;

function buildThumbnailsVtt(spriteHref: string) {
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
      .map(([start, end, xywh]) => `${start} --> ${end}\n${spriteHref}#xywh=${xywh}`)
      .join("\n\n")
  );
}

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
Chapter 1: Warm Sunset — hover the timeline to preview VTT thumbnails.

00:00:04.200 --> 00:00:07.800
Chapter 2: Deep Ocean — double-click left or right to seek ±10s.

00:00:08.200 --> 00:00:11.800
Chapter 3: Aurora Night — open Settings for speed, captions & chapters.

00:00:12.200 --> 00:00:15.800
Chapter 4: Emerald Dawn — built with Vidstack Default Layout.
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

function VidstackVideoDemo({
  thumbsVttUrl,
  chaptersVttUrl,
  captionsVttUrl,
}: {
  thumbsVttUrl: string;
  chaptersVttUrl: string;
  captionsVttUrl: string;
}) {
  const playerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const player = playerRef.current as
      | (HTMLElement & {
          textTracks?: {
            clear: () => void;
            add: (track: Record<string, unknown>) => void;
          };
        })
      | null;
    if (!player?.textTracks) return;
    player.textTracks.clear();
    player.textTracks.add({
      src: chaptersVttUrl,
      kind: "chapters",
      language: "en-US",
      default: true,
    });
    player.textTracks.add({
      src: captionsVttUrl,
      kind: "subtitles",
      label: "English",
      language: "en-US",
      default: false,
    });
  }, [chaptersVttUrl, captionsVttUrl]);

  return React.createElement(
    "media-player",
    {
      ref: playerRef,
      title: "Chromatic Horizon · Showreel",
      src: videoUrl,
      playsInline: true,
      "cross-origin": "",
      "key-target": "player",
    },
    React.createElement(
      "media-provider",
      null,
      React.createElement("media-poster", {
        class: "vds-poster",
        src: posterUrl,
        alt: "Chromatic Horizon showreel poster",
      }),
    ),
    React.createElement("media-video-layout", {
      thumbnails: thumbsVttUrl,
    }),
  );
}

function VidstackAudioDemo({
  chaptersVttUrl,
}: {
  chaptersVttUrl: string;
}) {
  const playerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const player = playerRef.current as
      | (HTMLElement & {
          textTracks?: {
            clear: () => void;
            add: (track: Record<string, unknown>) => void;
          };
        })
      | null;
    if (!player?.textTracks) return;
    player.textTracks.clear();
    player.textTracks.add({
      src: chaptersVttUrl,
      kind: "chapters",
      language: "en-US",
      default: true,
    });
  }, [chaptersVttUrl]);

  return React.createElement(
    "media-player",
    {
      ref: playerRef,
      title: "Chromatic Ambient · Episode 01",
      src: audioUrl,
      "view-type": "audio",
      "key-target": "player",
    },
    React.createElement("media-provider", null),
    React.createElement("media-audio-layout", null),
  );
}

export default function VidstackPlayerDemo() {
  const [mode, setMode] = useState<LayoutMode>("video");

  const spriteHref = useMemo(() => {
    if (typeof window === "undefined") return thumbsUrl;
    return new URL(thumbsUrl, window.location.href).href;
  }, []);

  const thumbsVttContent = useMemo(
    () => buildThumbnailsVtt(spriteHref),
    [spriteHref],
  );

  const thumbsVttUrl = useBlobUrl(thumbsVttContent, "text/vtt");
  const chaptersVttUrl = useBlobUrl(CHAPTERS_VTT, "text/vtt");
  const captionsVttUrl = useBlobUrl(CAPTIONS_VTT, "text/vtt");

  return (
    <div className="vidstack-player-scope flex w-full max-w-[600px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={mode}
          onChange={setMode}
          ariaLabel="Vidstack 布局模式"
        />
      </div>

      {mode === "video" ? (
        <VidstackVideoDemo
          thumbsVttUrl={thumbsVttUrl}
          chaptersVttUrl={chaptersVttUrl}
          captionsVttUrl={captionsVttUrl}
        />
      ) : (
        <div className="py-4">
          <VidstackAudioDemo chaptersVttUrl={chaptersVttUrl} />
        </div>
      )}
    </div>
  );
}
