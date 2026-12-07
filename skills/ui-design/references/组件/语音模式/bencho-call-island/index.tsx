// 自建仿制：参考 https://bencho.dev/blocks/call-island，不是原作代码
// 说明：照原站灵动岛通话胶囊外观（Black / White 双主题、Bounce 弹性参数与 Volume 音量参数）自建；
// 原站游客点击会触发登录跳转，故展开后的通话波形、静音、扬声器与挂断交互按灵动岛范式自建实现。

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronUpIcon,
  MicIcon,
  MicOffIcon,
  PhoneIcon,
  PhoneOffIcon,
  RotateCcwIcon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

type IslandTheme = "black" | "white";
type CallState = "compact" | "expanded" | "ended";

const THEME_TABS: readonly { key: IslandTheme; label: string }[] = [
  { key: "black", label: "Black 纯黑岛" },
  { key: "white", label: "White 纯白岛" },
];

function formatCallTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function LiveCallBars({
  active,
  volume,
  isWhite,
}: {
  active: boolean;
  volume: number;
  isWhite: boolean;
}) {
  const [levels, setLevels] = useState<number[]>([0.35, 0.72, 0.52, 0.86, 0.42]);

  useEffect(() => {
    if (!active) {
      setLevels([0.16, 0.16, 0.16, 0.16, 0.16]);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const v = volume / 100;
      const next = [0, 1, 2, 3, 4].map((i) => {
        const wave =
          0.42 +
          0.32 * Math.sin(t * (5.5 + i * 0.9) + i * 1.3) +
          0.24 * Math.cos(t * (9.2 - i * 0.6) + i * 0.7);
        return Math.max(0.16, Math.min(1, wave * (0.2 + 0.8 * v)));
      });
      setLevels(next);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, volume]);

  return (
    <div className="flex h-6 items-center gap-[3px]" aria-hidden="true">
      {levels.map((lv, idx) => (
        <span
          key={idx}
          className={cn(
            "w-[3px] rounded-full transition-colors",
            active
              ? "bg-[#34c759]"
              : isWhite
                ? "bg-neutral-300"
                : "bg-neutral-600",
          )}
          style={{ height: `${Math.round(4 + lv * 18)}px` }}
        />
      ))}
    </div>
  );
}

export default function BenchoCallIslandDemo() {
  const [theme, setTheme] = useState<IslandTheme>("black");
  const [callState, setCallState] = useState<CallState>("compact");
  const [seconds, setSeconds] = useState(44);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [bounce, setBounce] = useState(40);
  const [volume, setVolume] = useState(100);

  // 实时通话计时器（对照原图 0:44 起跳）
  useEffect(() => {
    if (callState === "ended") return;
    const id = window.setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [callState]);

  // 映射 Bounce (10~80) 到真实物理弹簧参数
  const springTransition = {
    type: "spring" as const,
    stiffness: 340 + bounce * 2.2,
    damping: Math.max(15, 34 - bounce * 0.24),
    mass: 0.85,
  };

  const isWhite = theme === "white";

  const handleHangup = () => {
    setCallState("ended");
  };

  const handleRestart = () => {
    setCallState("compact");
    setSeconds(44);
    setMuted(false);
    setSpeaker(true);
  };

  const toggleExpand = () => {
    if (callState === "ended") {
      handleRestart();
    } else {
      setCallState((prev) => (prev === "compact" ? "expanded" : "compact"));
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="灵动岛外观主题"
          items={THEME_TABS}
          value={theme}
          onChange={setTheme}
        />
        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <RotateCcwIcon className="size-3.5" />
          重放通话
        </button>
      </div>

      {/* 灵动岛预览舞台：高弹性居中悬浮 */}
      <div className="relative flex h-[270px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-[#f5f5f5] px-4 dark:bg-[#141416]">
        <motion.div
          layout
          transition={springTransition}
          style={{
            borderRadius: callState === "expanded" ? 32 : 9999,
          }}
          className={cn(
            "relative overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.22)] select-none",
            isWhite
              ? "border border-neutral-200/90 bg-white text-neutral-950 shadow-[0_14px_34px_rgba(0,0,0,0.09)]"
              : "bg-black text-white",
            callState === "expanded" ? "w-[332px]" : "w-[196px]",
          )}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {callState === "compact" && (
              <motion.button
                key="compact"
                type="button"
                layout="position"
                initial={{ opacity: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.16 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={toggleExpand}
                aria-label="展开灵动岛语音通话控件"
                className="flex h-[46px] w-full cursor-pointer items-center justify-between px-4 outline-none"
              >
                <span className="flex items-center gap-2">
                  <PhoneIcon
                    className={cn(
                      "size-[16px] fill-current",
                      muted ? "text-amber-400" : "text-[#34c759]",
                    )}
                  />
                  {muted && (
                    <span className="text-[11px] font-medium text-amber-400">
                      Muted
                    </span>
                  )}
                </span>

                <span
                  className={cn(
                    "font-mono text-[15px] font-medium tracking-tight tabular-nums",
                    muted ? "text-amber-400" : "text-[#34c759]",
                  )}
                >
                  {formatCallTime(seconds)}
                </span>
              </motion.button>
            )}

            {callState === "expanded" && (
              <motion.div
                key="expanded"
                layout="position"
                initial={{ opacity: 0, filter: "blur(6px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(6px)" }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-4 p-4"
              >
                {/* 顶部信息行：头像、名称、计时、实时声波 */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "flex size-10 items-center justify-center rounded-full",
                        isWhite ? "bg-neutral-100" : "bg-neutral-900",
                      )}
                    >
                      <span className="flex size-7 items-center justify-center rounded-full bg-[#34c759]/20 text-[#34c759]">
                        <PhoneIcon className="size-3.5 fill-current" />
                      </span>
                    </div>
                    <div className="flex flex-col leading-tight">
                      <span className="text-[13px] font-semibold">
                        Voice Assistant
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 font-mono text-[12px] tabular-nums",
                          muted ? "text-amber-500" : "text-[#34c759]",
                        )}
                      >
                        {muted ? "Muted · " : ""}
                        {formatCallTime(seconds)}
                      </span>
                    </div>
                  </div>

                  <LiveCallBars
                    active={!muted}
                    volume={volume}
                    isWhite={isWhite}
                  />
                </div>

                {/* 底部控制行：静音 / 扬声器 / 收起 / 红色挂断 */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMuted((v) => !v)}
                      aria-label={muted ? "取消静音" : "静音"}
                      className={cn(
                        "inline-flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors",
                        muted
                          ? isWhite
                            ? "bg-amber-500/15 text-amber-600 ring-1 ring-amber-500/35 hover:bg-amber-500/20"
                            : "bg-white text-black"
                          : isWhite
                            ? "bg-neutral-100 text-neutral-800 hover:bg-neutral-200"
                            : "bg-white/14 text-white hover:bg-white/22",
                      )}
                    >
                      {muted ? (
                        <MicOffIcon className="size-[18px]" />
                      ) : (
                        <MicIcon className="size-[18px]" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSpeaker((v) => !v)}
                      aria-label={speaker ? "关闭免提" : "开启免提"}
                      className={cn(
                        "inline-flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors",
                        speaker
                          ? isWhite
                            ? "bg-neutral-900 text-white"
                            : "bg-white text-black"
                          : isWhite
                            ? "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                            : "bg-white/14 text-white hover:bg-white/22",
                      )}
                    >
                      {speaker ? (
                        <Volume2Icon className="size-[18px]" />
                      ) : (
                        <VolumeXIcon className="size-[18px]" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setCallState("compact")}
                      aria-label="收起灵动岛"
                      className={cn(
                        "inline-flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors",
                        isWhite
                          ? "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                          : "bg-white/14 text-white hover:bg-white/22",
                      )}
                    >
                      <ChevronUpIcon className="size-[18px]" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleHangup}
                    aria-label="挂断通话"
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#ff3b30] px-4 text-xs font-semibold text-white transition-transform hover:bg-[#e5342a] active:scale-95"
                  >
                    <PhoneOffIcon className="size-4" />
                    <span>End</span>
                  </button>
                </div>
              </motion.div>
            )}

            {callState === "ended" && (
              <motion.button
                key="ended"
                type="button"
                layout="position"
                initial={{ opacity: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.16 }}
                onClick={handleRestart}
                aria-label="通话已结束，点击重新呼入"
                className="flex h-[46px] w-full cursor-pointer items-center justify-between px-4 outline-none"
              >
                <span className="flex items-center gap-2 text-[#ff453a]">
                  <PhoneOffIcon className="size-4" />
                  <span className="text-[13px] font-medium">Call ended</span>
                </span>
                <span className="font-mono text-[13px] tabular-nums text-neutral-400">
                  {formatCallTime(seconds)}
                </span>
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>

        <span className="pointer-events-none absolute bottom-3 text-[11px] text-neutral-400 dark:text-neutral-500">
          {callState === "compact"
            ? "点击黑色胶囊弹性展开通话控制"
            : callState === "expanded"
              ? "可静音、切扬声器、收起或红色挂断"
              : "点击胶囊重新发起通话"}
        </span>
      </div>

      {/* 对应原站右侧参数栏：Bounce 弹性 + Volume 音量 + 快捷展开切换 */}
      <div className="flex w-full flex-col gap-2.5 rounded-xl border border-border/70 bg-muted/35 p-3 text-xs">
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-medium text-muted-foreground">Bounce</span>
              <span className="font-mono tabular-nums text-foreground">
                {bounce}
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={80}
              step={1}
              value={bounce}
              onChange={(e) => setBounce(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-neutral-100"
            />
          </label>

          <label className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-medium text-muted-foreground">Volume</span>
              <span className="font-mono tabular-nums text-foreground">
                {volume}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-neutral-900 dark:accent-neutral-100"
            />
          </label>
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <span className="text-[11px] text-muted-foreground">
            快捷演示展开 / 收起物理弹簧
          </span>
          <button
            type="button"
            onClick={toggleExpand}
            className="cursor-pointer rounded-full border border-border bg-background px-3 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            {callState === "expanded"
              ? "收起为紧凑胶囊"
              : callState === "ended"
                ? "重新发起通话"
                : "展开通话控件"}
          </button>
        </div>
      </div>
    </div>
  );
}
