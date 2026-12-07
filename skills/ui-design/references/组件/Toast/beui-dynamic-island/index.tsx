// 来源：https://beui.dev/components/motion/dynamic-island （beUI，starc007/ui-components） · 许可证：MIT
// 移植：DynamicIsland 与 DynamicIslandView 照 registry 原样搬运；外层模拟顶部刘海容器（absolute top-4 居中），内置 Compact / Ring / Timer / Call / Music 五个实时活动视图与交互控制。
import { useEffect, useState } from "react";
import {
  Bell,
  BellOff,
  Music2,
  Pause,
  Phone,
  PhoneOff,
  Play,
  SkipBack,
  SkipForward,
  Timer,
  X,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { DynamicIsland, DynamicIslandView } from "./DynamicIsland";

type IslandTab = "compact" | "ring" | "timer" | "call" | "music";

const VARIANTS: { key: IslandTab; label: string }[] = [
  { key: "compact", label: "Compact" },
  { key: "ring", label: "Ring" },
  { key: "timer", label: "Timer" },
  { key: "call", label: "Call" },
  { key: "music", label: "Music" },
];

const TRACKS = [
  { title: "Midnight City", artist: "M83 · Hurry Up, We're Dreaming" },
  { title: "Windowlicker", artist: "Aphex Twin · Warp" },
  { title: "Dayvan Cowboy", artist: "Boards of Canada · Campfire" },
];

function formatClock(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function Demo() {
  const [tab, setTab] = useState<IslandTab>("timer");
  const [silent, setSilent] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(165);
  const [timerRunning, setTimerRunning] = useState(true);
  const [callState, setCallState] = useState<"incoming" | "active">("incoming");
  const [playing, setPlaying] = useState(true);
  const [trackIndex, setTrackIndex] = useState(0);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 165));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const activeView = tab === "compact" ? null : tab;
  const track = TRACKS[trackIndex];

  const handleTabChange = (next: IslandTab) => {
    if (next === "call") setCallState("incoming");
    if (next === "ring") setSilent((s) => !s);
    setTab(next);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={tab} onChange={handleTabChange} />

      <div className="relative h-[240px] w-full overflow-hidden rounded-2xl border border-border bg-background">
        {/* Subtle phone status-bar framing */}
        <div className="pointer-events-none flex items-center justify-between px-6 pt-5 text-[11px] font-medium text-muted-foreground/60 tabular-nums">
          <span>9:41</span>
          <span>5G · 92%</span>
        </div>

        <div className="absolute top-3.5 left-1/2 z-10 -translate-x-1/2">
          <DynamicIsland
            view={activeView}
            compact={
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-emerald-400" />
                <span className="tabular-nums opacity-90">{formatClock(secondsLeft)}</span>
              </div>
            }
          >
            {/* Ring / Silent */}
            <DynamicIslandView id="ring" className="px-5 py-3">
              <div className="flex items-center gap-3">
                <span
                  className={`flex size-8 items-center justify-center rounded-full ${
                    silent ? "bg-rose-500/20 text-rose-400" : "bg-emerald-500/20 text-emerald-400"
                  }`}
                >
                  {silent ? <BellOff className="size-4" /> : <Bell className="size-4" />}
                </span>
                <div className="pr-2 text-left">
                  <p className="text-xs font-semibold leading-tight">
                    {silent ? "Silent" : "Ring"}
                  </p>
                  <p className="text-[11px] opacity-65">
                    {silent ? "Alerts muted" : "Haptics & sound on"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSilent((s) => !s)}
                  className="cursor-pointer rounded-full bg-background/15 px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-80"
                >
                  Toggle
                </button>
              </div>
            </DynamicIslandView>

            {/* Live Timer */}
            <DynamicIslandView id="timer" className="px-5 py-3.5">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={timerRunning ? "Pause timer" : "Resume timer"}
                    onClick={() => setTimerRunning((r) => !r)}
                    className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-amber-500/25 text-amber-400 transition-transform active:scale-95"
                  >
                    {timerRunning ? <Pause className="size-4" /> : <Play className="size-4" />}
                  </button>
                  <button
                    type="button"
                    aria-label="Cancel timer"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(165);
                      setTab("compact");
                    }}
                    className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-background/15 transition-opacity hover:opacity-80"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <div className="flex items-baseline gap-2 pl-2">
                  <span className="flex items-center gap-1 text-[11px] text-amber-400">
                    <Timer className="size-3.5" />
                    Timer
                  </span>
                  <span className="font-mono text-2xl font-light tracking-tight text-amber-400 tabular-nums">
                    {formatClock(secondsLeft)}
                  </span>
                </div>
              </div>
            </DynamicIslandView>

            {/* Incoming / Active Call */}
            <DynamicIslandView id="call" className="px-5 py-3.5">
              <div className="flex items-center gap-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-xs font-semibold text-white">
                  MC
                </div>
                <div className="min-w-[110px] text-left">
                  <p className="text-[11px] opacity-65">
                    {callState === "incoming" ? "mobile" : "00:14 · connected"}
                  </p>
                  <p className="text-sm font-semibold leading-tight">Maya Chen</p>
                </div>
                <div className="flex items-center gap-2 pl-1">
                  <button
                    type="button"
                    aria-label="Decline call"
                    onClick={() => setTab("compact")}
                    className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-rose-500 text-white transition-transform active:scale-95"
                  >
                    <PhoneOff className="size-4" />
                  </button>
                  {callState === "incoming" && (
                    <button
                      type="button"
                      aria-label="Accept call"
                      onClick={() => setCallState("active")}
                      className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-emerald-500 text-white transition-transform active:scale-95"
                    >
                      <Phone className="size-4" />
                    </button>
                  )}
                </div>
              </div>
            </DynamicIslandView>

            {/* Music Player */}
            <DynamicIslandView id="music" className="px-5 py-4">
              <div className="flex w-[280px] flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 via-purple-500 to-indigo-500 text-white">
                    <Music2 className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="truncate text-sm font-semibold leading-tight">
                      {track.title}
                    </p>
                    <p className="truncate text-xs opacity-65">{track.artist}</p>
                  </div>
                  <div className="flex h-4 items-end gap-0.5 pr-1" aria-hidden="true">
                    {[0.55, 0.95, 0.45, 0.8].map((h, i) => (
                      <span
                        key={i}
                        className="w-0.5 rounded-full bg-fuchsia-400 transition-all duration-300"
                        style={{ height: playing ? `${Math.round(h * 16)}px` : "4px" }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-center gap-6">
                  <button
                    type="button"
                    aria-label="Previous track"
                    onClick={() =>
                      setTrackIndex((i) => (i - 1 + TRACKS.length) % TRACKS.length)
                    }
                    className="cursor-pointer p-1 opacity-75 transition-opacity hover:opacity-100"
                  >
                    <SkipBack className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={playing ? "Pause" : "Play"}
                    onClick={() => setPlaying((p) => !p)}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-background/15 transition-transform active:scale-95"
                  >
                    {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
                  </button>
                  <button
                    type="button"
                    aria-label="Next track"
                    onClick={() => setTrackIndex((i) => (i + 1) % TRACKS.length)}
                    className="cursor-pointer p-1 opacity-75 transition-opacity hover:opacity-100"
                  >
                    <SkipForward className="size-4" />
                  </button>
                </div>
              </div>
            </DynamicIslandView>
          </DynamicIsland>
        </div>

        <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center font-mono text-[11px] text-muted-foreground/75">
          切换上方视图观察胶囊按实测宽高弹簧变形与模糊交叉淡入
        </p>
      </div>
    </div>
  );
}
