// 来源：https://r.assistant-ui.com/elements-media-player.json（assistant-ui/assistant-ui，MIT）
// 移植说明：原样移植 AudioPlayer、VideoPlayer 与 mediaOrigins 隐私预加载校验；演示采用离线合成 WAV、本地 MP4 与内嵌 SVG 封面。
import { useEffect, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { AudioPlayer, VideoPlayer } from "./media-player";
import { createSynthWavUrl } from "./synth-audio";
import demoClipVideo from "./demo-clip.mp4";

const ARTWORK_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#18181b"/>
        <stop offset="55%" stop-color="#2563eb"/>
        <stop offset="100%" stop-color="#38bdf8"/>
      </linearGradient>
    </defs>
    <rect width="80" height="80" rx="16" fill="url(#g)"/>
    <circle cx="40" cy="40" r="18" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>
    <circle cx="40" cy="40" r="6" fill="#ffffff"/>
  </svg>`,
)}`;

const VIDEO_POSTER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270">
    <defs>
      <linearGradient id="vg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="50%" stop-color="#1d4ed8"/>
        <stop offset="100%" stop-color="#06b6d4"/>
      </linearGradient>
    </defs>
    <rect width="480" height="270" fill="url(#vg)"/>
    <text x="28" y="44" fill="rgba(255,255,255,0.68)" font-family="ui-monospace, monospace" font-size="12">TOOL OUTPUT · VIDEO</text>
    <text x="28" y="76" fill="#ffffff" font-family="ui-sans-serif, system-ui, sans-serif" font-size="19" font-weight="600">Product walkthrough clip</text>
  </svg>`,
)}`;

const VARIANTS = [
  { key: "audio", label: "音频卡片" },
  { key: "video", label: "视频卡片" },
  { key: "privacy", label: "外域防护 & 错误态" },
] as const;

type TabKey = (typeof VARIANTS)[number]["key"];

export default function AssistantUIMediaPlayerDemo() {
  const [tab, setTab] = useState<TabKey>("audio");
  const [audioUrls, setAudioUrls] = useState<{ voice: string; note: string } | null>(
    null,
  );
  const [trustedVideo, setTrustedVideo] = useState(false);

  useEffect(() => {
    const voice = createSynthWavUrl(14, 246.94, [1, 1.25, 1.5, 2]);
    const note = createSynthWavUrl(10, 293.66, [1, 1.2, 1.5, 1.8]);
    setAudioUrls({ voice, note });
    return () => {
      URL.revokeObjectURL(voice);
      URL.revokeObjectURL(note);
    };
  }, []);

  if (!audioUrls) return null;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4">
      <VariantTabs
        items={VARIANTS}
        value={tab}
        onChange={setTab}
        ariaLabel="媒体形态"
      />

      {tab === "audio" && (
        <div className="flex w-full flex-col items-center gap-3">
          <AudioPlayer
            src={audioUrls.voice}
            title="Daily Standup Summary (TTS)"
            artwork={ARTWORK_SVG}
            durationMs={14_000}
          />
          <AudioPlayer
            src={audioUrls.note}
            title="Quick voice reply · No artwork"
            durationMs={10_000}
          />
        </div>
      )}

      {tab === "video" && (
        <div className="w-full max-w-md">
          <VideoPlayer
            src={demoClipVideo}
            poster={VIDEO_POSTER_SVG}
            title="Generated UI interaction preview"
            ratio="16:9"
            durationMs={8_000}
          />
        </div>
      )}

      {tab === "privacy" && (
        <div className="flex w-full max-w-md flex-col gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {trustedVideo
                  ? "已放行本地源（立即加载封面与控件）"
                  : "未在 mediaOrigins 白名单的外域视频（点击前不发起请求）"}
              </span>
              <button
                type="button"
                onClick={() => setTrustedVideo((v) => !v)}
                className="cursor-pointer rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground hover:bg-muted"
              >
                {trustedVideo ? "切回外域拦截态" : "切换为放行本地源"}
              </button>
            </div>
            <VideoPlayer
              key={trustedVideo ? "local" : "remote"}
              src={
                trustedVideo
                  ? demoClipVideo
                  : "https://media.example.invalid/deferred-preview.mp4"
              }
              poster={VIDEO_POSTER_SVG}
              title={
                trustedVideo
                  ? "Trusted local preview"
                  : "Deferred remote video (untrusted origin)"
              }
              ratio="16:9"
              durationMs={8_000}
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs text-muted-foreground">
              损坏音源自动进入错误回退态：
            </span>
            <AudioPlayer
              src="data:audio/wav;base64,UklGRg=="
              title="Corrupted audio attachment"
            />
          </div>
        </div>
      )}
    </div>
  );
}
