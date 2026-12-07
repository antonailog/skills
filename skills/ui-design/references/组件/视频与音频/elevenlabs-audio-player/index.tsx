// 来源：https://raw.githubusercontent.com/elevenlabs/ui/main/apps/www/public/r/audio-player.json（elevenlabs/ui，MIT）
// 移植说明：使用离线实时合成 WAV 音频替代外链 CDN MP3，演示播放列表互斥播放、Radix 进度拖拽、0.25x–2x 倍速菜单/按钮组与静音控制。
import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  AudioPlayerButton,
  AudioPlayerDuration,
  AudioPlayerProgress,
  AudioPlayerProvider,
  AudioPlayerSpeed,
  AudioPlayerSpeedButtonGroup,
  AudioPlayerTime,
  type AudioPlayerItem,
  useAudioPlayer,
} from "./audio-player";
import { createSynthWavUrl, type SynthTrackSpec } from "./synth-audio";

interface TrackMeta {
  title: string;
  artist: string;
  durationLabel: string;
}

const TRACK_SPECS: SynthTrackSpec[] = [
  {
    id: "track-01",
    title: "II - 00 · Morning Synth",
    artist: "ElevenLabs Demo",
    durationSec: 16,
    baseFreq: 220,
    chordRatios: [1, 1.25, 1.5, 2],
    pulseHz: 0.5,
  },
  {
    id: "track-02",
    title: "II - 01 · Glass Arpeggio",
    artist: "ElevenLabs Demo",
    durationSec: 20,
    baseFreq: 261.63,
    chordRatios: [1, 1.2, 1.5, 1.875],
    pulseHz: 0.75,
  },
  {
    id: "track-03",
    title: "II - 02 · Warm Broadcast",
    artist: "ElevenLabs Demo",
    durationSec: 18,
    baseFreq: 196,
    chordRatios: [1, 1.25, 1.5, 1.75],
    pulseHz: 0.4,
  },
  {
    id: "track-04",
    title: "II - 03 · Night Studio",
    artist: "ElevenLabs Demo",
    durationSec: 22,
    baseFreq: 246.94,
    chordRatios: [1, 1.189, 1.498, 2],
    pulseHz: 0.6,
  },
];

const VARIANTS = [
  { key: "playlist", label: "多曲目播放列表" },
  { key: "compact", label: "紧凑播放条" },
] as const;

type ViewMode = (typeof VARIANTS)[number]["key"];

function MuteButton() {
  const player = useAudioPlayer();
  return (
    <Button
      variant="ghost"
      size="icon"
      type="button"
      aria-label={player.isMuted ? "Unmute" : "Mute"}
      onClick={player.toggleMute}
      className="size-8 shrink-0 cursor-pointer"
    >
      {player.isMuted ? (
        <VolumeX className="size-4" />
      ) : (
        <Volume2 className="size-4" />
      )}
    </Button>
  );
}

function PlaylistView({
  tracks,
}: {
  tracks: AudioPlayerItem<TrackMeta>[];
}) {
  const player = useAudioPlayer<TrackMeta>();

  useEffect(() => {
    if (!player.activeItem && tracks[0]) {
      player.setActiveItem(tracks[0]);
    }
  }, [player, tracks]);

  const currentMeta = player.activeItem?.data ?? tracks[0]?.data;

  return (
    <div className="w-full overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
      <div className="divide-y">
        {tracks.map((track, idx) => {
          const active = player.isItemActive(track.id);
          return (
            <div
              key={track.id}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 transition-colors",
                active ? "bg-muted/60" : "hover:bg-muted/30"
              )}
            >
              <span className="w-5 text-center font-mono text-xs text-muted-foreground">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <AudioPlayerButton
                item={track}
                variant={active ? "default" : "outline"}
                size="icon"
                className="size-8 shrink-0 rounded-full"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {track.data?.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {track.data?.artist}
                </p>
              </div>
              <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                {track.data?.durationLabel}
              </span>
            </div>
          );
        })}
      </div>

      <div className="border-t bg-muted/30 px-4 py-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium">
              {currentMeta?.title ?? "Select a track"}
            </p>
          </div>
          <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
            {player.playbackRate === 1 ? "1x" : `${player.playbackRate}x`}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <AudioPlayerButton
            variant="outline"
            size="icon"
            className="size-8 shrink-0"
          />
          <AudioPlayerTime className="min-w-[34px] text-xs" />
          <AudioPlayerProgress className="flex-1" />
          <AudioPlayerDuration className="min-w-[34px] text-right text-xs" />
          <MuteButton />
          <AudioPlayerSpeed size="icon-sm" />
        </div>
      </div>
    </div>
  );
}

function CompactBarView({
  track,
}: {
  track: AudioPlayerItem<TrackMeta>;
}) {
  const player = useAudioPlayer<TrackMeta>();

  useEffect(() => {
    if (!player.activeItem && track) {
      player.setActiveItem(track);
    }
  }, [player, track]);

  return (
    <div className="w-full space-y-3 rounded-xl border bg-card p-4 text-card-foreground shadow-xs">
      <div className="flex items-center gap-3">
        <AudioPlayerButton
          item={track}
          variant="default"
          size="icon"
          className="size-9 shrink-0 rounded-full"
        />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-medium">
              {track.data?.title}
            </span>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <AudioPlayerTime className="text-xs" />
              <span>/</span>
              <AudioPlayerDuration className="text-xs" />
            </div>
          </div>
          <AudioPlayerProgress className="w-full" />
        </div>
        <MuteButton />
      </div>

      <div className="flex items-center justify-between border-t pt-3">
        <span className="text-xs text-muted-foreground">播放倍速</span>
        <AudioPlayerSpeedButtonGroup speeds={[0.5, 1, 1.5, 2]} />
      </div>
    </div>
  );
}

export default function ElevenLabsAudioPlayerDemo() {
  const [mode, setMode] = useState<ViewMode>("playlist");
  const [tracks, setTracks] = useState<AudioPlayerItem<TrackMeta>[]>([]);

  useEffect(() => {
    const created: AudioPlayerItem<TrackMeta>[] = TRACK_SPECS.map((spec) => ({
      id: spec.id,
      src: createSynthWavUrl(spec),
      data: {
        title: spec.title,
        artist: spec.artist,
        durationLabel: `0:${String(spec.durationSec).padStart(2, "0")}`,
      },
    }));
    setTracks(created);
    return () => {
      created.forEach((t) => URL.revokeObjectURL(t.src));
    };
  }, []);

  if (tracks.length === 0) return null;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4">
      <VariantTabs
        items={VARIANTS}
        value={mode}
        onChange={setMode}
        ariaLabel="播放器形态"
      />

      <AudioPlayerProvider<TrackMeta> key={mode}>
        {mode === "playlist" ? (
          <PlaylistView tracks={tracks} />
        ) : (
          <CompactBarView track={tracks[0]} />
        )}
      </AudioPlayerProvider>
    </div>
  );
}
