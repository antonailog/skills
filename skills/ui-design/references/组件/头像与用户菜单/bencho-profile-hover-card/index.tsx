// 自建仿制：参考 https://bencho.dev/blocks/profile-card，不是原作代码
// 依据原站预览截图与交互说明独立实现：4 枚叠放头像点赞触发胶囊、可调 Delay 延迟展开/横扫瞬切、可调 Corner 圆角、共同好友叠放与弹性 Follow 按钮微交互

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Play, Square, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProfileUser {
  id: string;
  name: string;
  handle: string;
  verified?: boolean;
  bio: string;
  following: number;
  followers: number;
  gradient: string;
  shadowColor: string;
  mutuals: {
    names: string;
    othersCount: number;
    gradients: string[];
  };
}

const USERS: ProfileUser[] = [
  {
    id: "mara",
    name: "Mara Chen",
    handle: "@marachen",
    verified: true,
    bio: "Interface designer building tactile micro-interactions and design tools in Kyoto.",
    following: 312,
    followers: 4280,
    gradient:
      "radial-gradient(circle at 60% 26%, #45c7ff 0%, #5865f2 55%, #6d4aff 100%)",
    shadowColor: "rgba(88, 101, 242, 0.35)",
    mutuals: {
      names: "Kai, Sora",
      othersCount: 4,
      gradients: [
        "radial-gradient(circle at 60% 30%, #ff73c8 0%, #c84bf5 100%)",
        "radial-gradient(circle at 60% 30%, #ff6b6b 0%, #ee3f5e 100%)",
        "radial-gradient(circle at 60% 30%, #4df08d 0%, #1ac97a 100%)",
      ],
    },
  },
  {
    id: "kai",
    name: "Kai Rivera",
    handle: "@kairivera",
    verified: true,
    bio: "Creative technologist exploring spring physics, audio feedback, and fluid UI craft.",
    following: 198,
    followers: 2915,
    gradient:
      "radial-gradient(circle at 64% 34%, #ff73c8 0%, #ea4ab8 52%, #b84ff1 100%)",
    shadowColor: "rgba(234, 74, 184, 0.35)",
    mutuals: {
      names: "Mara, Theo",
      othersCount: 2,
      gradients: [
        "radial-gradient(circle at 60% 30%, #45c7ff 0%, #6d4aff 100%)",
        "radial-gradient(circle at 60% 30%, #4df08d 0%, #1ac97a 100%)",
        "radial-gradient(circle at 60% 30%, #ffc857 0%, #f06d42 100%)",
      ],
    },
  },
  {
    id: "sora",
    name: "Sora Lin",
    handle: "@soralin",
    bio: "Founding engineer at Northline. Obsessed with low-latency collaboration & clean typography.",
    following: 426,
    followers: 1640,
    gradient:
      "radial-gradient(circle at 62% 30%, #ff7b61 0%, #f4475a 52%, #dc2f55 100%)",
    shadowColor: "rgba(244, 71, 90, 0.35)",
    mutuals: {
      names: "Mara, Elena",
      othersCount: 6,
      gradients: [
        "radial-gradient(circle at 60% 30%, #45c7ff 0%, #6d4aff 100%)",
        "radial-gradient(circle at 60% 30%, #ffc857 0%, #f06d42 100%)",
        "radial-gradient(circle at 60% 30%, #ff73c8 0%, #c84bf5 100%)",
      ],
    },
  },
  {
    id: "theo",
    name: "Theo Park",
    handle: "@theopark",
    verified: true,
    bio: "Writing about shaders, layout motion, and why small details make software feel alive.",
    following: 154,
    followers: 6120,
    gradient:
      "radial-gradient(circle at 60% 26%, #59f58f 0%, #2ed968 55%, #1cb996 100%)",
    shadowColor: "rgba(46, 217, 104, 0.34)",
    mutuals: {
      names: "Kai, Sora",
      othersCount: 3,
      gradients: [
        "radial-gradient(circle at 60% 30%, #ff73c8 0%, #c84bf5 100%)",
        "radial-gradient(circle at 60% 30%, #ff7b61 0%, #dc2f55 100%)",
        "radial-gradient(circle at 60% 30%, #45c7ff 0%, #6d4aff 100%)",
      ],
    },
  },
];

function formatCount(n: number) {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(n);
}

function playFeedbackTone(kind: "pip" | "check", enabled: boolean) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    if (kind === "pip") {
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.05);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.035, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } else {
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(783.99, now + 0.055);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    }
    window.setTimeout(() => {
      void ctx.close();
    }, 200);
  } catch {
    // ignore
  }
}

function RangePill({
  label,
  value,
  display,
  min,
  max,
  step = 1,
  dark,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step?: number;
  dark: boolean;
  onChange: (next: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label
      className={cn(
        "relative flex h-8 cursor-pointer items-center justify-between overflow-hidden rounded-lg px-2.5 text-xs select-none",
        dark
          ? "bg-white/[0.06] text-neutral-300"
          : "bg-neutral-200/70 text-neutral-700",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-75",
          dark ? "bg-white/[0.12]" : "bg-neutral-300/80",
        )}
        style={{ width: `${pct}%` }}
      />
      <span className="relative z-10 font-medium">{label}</span>
      <span
        className={cn(
          "relative z-10 font-mono text-[11px] tabular-nums",
          dark ? "text-neutral-200" : "text-neutral-900",
        )}
      >
        {display}
      </span>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute inset-0 z-20 cursor-ew-resize opacity-0"
      />
    </label>
  );
}

export default function BenchoProfileHoverCardDemo() {
  const reducedMotion = useReducedMotion();
  const [fill, setFill] = useState<"light" | "dark">("light");
  const [delay, setDelay] = useState(400);
  const [corner, setCorner] = useState(20);
  const [soundOn, setSoundOn] = useState(true);

  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [hoveredAvatar, setHoveredAvatar] = useState<number | null>(null);
  const [followedMap, setFollowedMap] = useState<Record<string, boolean>>({
    kai: true,
  });
  const [hoverFollowBtn, setHoverFollowBtn] = useState(false);
  const [playingDemo, setPlayingDemo] = useState(false);

  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const avatarRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [anchorOffsetX, setAnchorOffsetX] = useState<number>(28);

  const isDark = fill === "dark";

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const computeAnchor = useCallback((idx: number) => {
    const pill = pillRef.current;
    const btn = avatarRefs.current[idx];
    if (!pill || !btn) return;
    const pillRect = pill.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    setAnchorOffsetX(btnRect.left - pillRect.left + btnRect.width / 2);
  }, []);

  const handleAvatarEnter = useCallback(
    (idx: number) => {
      if (playingDemo) setPlayingDemo(false);
      clearTimers();
      setHoveredAvatar(idx);
      computeAnchor(idx);

      // 如果卡片已经打开，横扫切换人物无需等待 delay
      if (openIndex !== null) {
        if (openIndex !== idx) {
          setOpenIndex(idx);
          playFeedbackTone("pip", soundOn);
        }
        return;
      }

      if (delay === 0) {
        setOpenIndex(idx);
        playFeedbackTone("pip", soundOn);
      } else {
        openTimerRef.current = window.setTimeout(() => {
          setOpenIndex(idx);
          playFeedbackTone("pip", soundOn);
        }, delay);
      }
    },
    [clearTimers, computeAnchor, delay, openIndex, playingDemo, soundOn],
  );

  const scheduleClose = useCallback(() => {
    if (playingDemo) return;
    clearTimers();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenIndex(null);
      setHoveredAvatar(null);
      setHoverFollowBtn(false);
    }, 180);
  }, [clearTimers, playingDemo]);

  const cancelClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const handleAvatarClick = useCallback(
    (idx: number) => {
      if (playingDemo) setPlayingDemo(false);
      clearTimers();
      computeAnchor(idx);
      setHoveredAvatar(idx);
      if (openIndex === idx) {
        setOpenIndex(null);
      } else {
        setOpenIndex(idx);
        playFeedbackTone("pip", soundOn);
      }
    },
    [clearTimers, computeAnchor, openIndex, playingDemo, soundOn],
  );

  const toggleFollow = useCallback(
    (userId: string) => {
      setFollowedMap((prev) => ({ ...prev, [userId]: !prev[userId] }));
      playFeedbackTone("check", soundOn);
    },
    [soundOn],
  );

  // 自动演示序列：停留展开 -> 横扫切换到 Kai -> 点关注 -> 切到 Sora -> 收起
  useEffect(() => {
    if (!playingDemo) return;
    clearTimers();
    const timeouts: number[] = [];
    const run = (ms: number, fn: () => void) => {
      timeouts.push(window.setTimeout(fn, ms));
    };
    run(120, () => {
      setHoveredAvatar(0);
      computeAnchor(0);
      setOpenIndex(0);
    });
    run(1150, () => {
      setHoveredAvatar(1);
      computeAnchor(1);
      setOpenIndex(1);
    });
    run(2150, () => {
      setHoveredAvatar(2);
      computeAnchor(2);
      setOpenIndex(2);
    });
    run(3250, () => {
      setOpenIndex(null);
      setHoveredAvatar(null);
      setPlayingDemo(false);
    });
    return () => {
      timeouts.forEach((t) => window.clearTimeout(t));
    };
  }, [playingDemo, clearTimers, computeAnchor]);

  const activeUser = openIndex !== null ? USERS[openIndex] : null;
  const isFollowing = activeUser ? !!followedMap[activeUser.id] : false;
  const followerCount = activeUser
    ? activeUser.followers + (isFollowing ? 1 : 0)
    : 0;

  return (
    <div className="mx-auto w-full max-w-[580px]">
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border transition-colors duration-200",
          isDark
            ? "border-neutral-800 bg-[#141416] text-neutral-100"
            : "border-neutral-200/90 bg-[#f6f6f7] text-neutral-900",
        )}
      >
        {/* 主舞台：预留充足高度给下方展开的资料卡，避免卡片被裁切 */}
        <div className="relative flex min-h-[348px] flex-col items-center justify-start px-5 pt-10 pb-12">
          <div
            ref={pillRef}
            onMouseLeave={scheduleClose}
            className="relative inline-flex flex-col items-center"
          >
            {/* 触发胶囊（还原 Bencho 截图：4 枚渐变头像 + "Mara, Kai and 2 others / liked your post"） */}
            <div
              className={cn(
                "relative z-20 inline-flex items-center gap-3.5 rounded-full border px-3.5 py-2.5 transition-shadow",
                isDark
                  ? "border-white/10 bg-[#1e1e22] shadow-[0_6px_24px_-8px_rgba(0,0,0,0.65)]"
                  : "border-black/[0.05] bg-white shadow-[0_6px_24px_-10px_rgba(0,0,0,0.12)]",
              )}
            >
              <div className="flex items-center">
                {USERS.map((user, idx) => {
                  const isHovered = hoveredAvatar === idx || openIndex === idx;
                  return (
                    <motion.button
                      key={user.id}
                      ref={(el) => {
                        avatarRefs.current[idx] = el;
                      }}
                      type="button"
                      aria-label={`查看 ${user.name} 的资料卡`}
                      onMouseEnter={() => handleAvatarEnter(idx)}
                      onFocus={() => handleAvatarEnter(idx)}
                      onClick={() => handleAvatarClick(idx)}
                      animate={{
                        scale: isHovered ? 1.1 : 1,
                        y: isHovered ? -2 : 0,
                      }}
                      transition={
                        reducedMotion
                          ? { duration: 0.08 }
                          : { type: "spring", stiffness: 460, damping: 28 }
                      }
                      style={{
                        marginLeft: idx === 0 ? 0 : -8,
                        zIndex: isHovered ? 10 : idx + 1,
                      }}
                      className={cn(
                        "relative size-9 shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                        isDark
                          ? "ring-2 ring-[#1e1e22]"
                          : "ring-2 ring-white",
                      )}
                    >
                      <span
                        className="block size-full rounded-full"
                        style={{
                          background: user.gradient,
                          boxShadow: isHovered
                            ? `0 6px 14px -3px ${user.shadowColor}`
                            : "inset 0 1px 1.5px rgba(255,255,255,0.35)",
                        }}
                      />
                    </motion.button>
                  );
                })}
              </div>

              <div className="pr-2 text-left leading-tight select-none">
                <div
                  className={cn(
                    "text-[13.5px] font-medium tracking-[-0.01em]",
                    isDark ? "text-neutral-100" : "text-neutral-900",
                  )}
                >
                  Mara, Kai and 2 others
                </div>
                <div
                  className={cn(
                    "mt-0.5 text-[12.5px]",
                    isDark ? "text-neutral-400" : "text-neutral-500",
                  )}
                >
                  liked your post
                </div>
              </div>
            </div>

            {/* 悬停展开的个人资料浮卡 */}
            <AnimatePresence>
              {activeUser && (
                <motion.div
                  key="profile-hover-card-shell"
                  onMouseEnter={cancelClose}
                  onMouseLeave={scheduleClose}
                  initial={{ opacity: 0, y: -6, scale: 0.94 }}
                  animate={{ opacity: 1, y: 10, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.95 }}
                  transition={
                    reducedMotion
                      ? { duration: 0.1 }
                      : { type: "spring", stiffness: 430, damping: 30 }
                  }
                  style={{
                    borderRadius: `${corner}px`,
                    transformOrigin: `${Math.max(24, Math.min(260, anchorOffsetX))}px top`,
                  }}
                  className={cn(
                    "absolute top-full left-1/2 z-30 w-[308px] -translate-x-1/2 border p-4 text-left shadow-xl",
                    isDark
                      ? "border-white/10 bg-[#1c1c20] text-neutral-100 shadow-black/60"
                      : "border-black/[0.07] bg-white text-neutral-900 shadow-neutral-900/12",
                  )}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeUser.id}
                      initial={{ opacity: 0, y: reducedMotion ? 0 : 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reducedMotion ? 0 : -4 }}
                      transition={{ duration: 0.14 }}
                    >
                      {/* 顶部行：大头像 + Follow 微交互按钮 */}
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className="size-12 shrink-0 rounded-full shadow-sm"
                          style={{
                            background: activeUser.gradient,
                            boxShadow: `0 8px 18px -6px ${activeUser.shadowColor}, inset 0 1px 2px rgba(255,255,255,0.4)`,
                          }}
                        />

                        <motion.button
                          type="button"
                          whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                          onMouseEnter={() => setHoverFollowBtn(true)}
                          onMouseLeave={() => setHoverFollowBtn(false)}
                          onClick={() => toggleFollow(activeUser.id)}
                          className={cn(
                            "inline-flex h-8 min-w-[92px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors",
                            isFollowing
                              ? hoverFollowBtn
                                ? isDark
                                  ? "border border-red-500/40 bg-red-500/15 text-red-300"
                                  : "border border-red-200 bg-red-50 text-red-600"
                                : isDark
                                  ? "border border-white/15 bg-white/[0.06] text-neutral-100"
                                  : "border border-neutral-200 bg-neutral-100 text-neutral-800"
                              : isDark
                                ? "bg-white text-neutral-950 hover:bg-neutral-200"
                                : "bg-neutral-900 text-white hover:bg-neutral-800",
                          )}
                        >
                          <AnimatePresence mode="wait" initial={false}>
                            {isFollowing ? (
                              <motion.span
                                key={hoverFollowBtn ? "unfollow" : "following"}
                                initial={{ opacity: 0, y: 3 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -3 }}
                                transition={{ duration: 0.12 }}
                                className="inline-flex items-center gap-1"
                              >
                                {!hoverFollowBtn && (
                                  <Check className="size-3.5 stroke-[2.5]" />
                                )}
                                <span>
                                  {hoverFollowBtn ? "Unfollow" : "Following"}
                                </span>
                              </motion.span>
                            ) : (
                              <motion.span
                                key="follow"
                                initial={{ opacity: 0, y: 3 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -3 }}
                                transition={{ duration: 0.12 }}
                              >
                                Follow
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </motion.button>
                      </div>

                      {/* 姓名与 Handle */}
                      <div className="mt-2.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[14.5px] font-semibold tracking-[-0.01em]">
                            {activeUser.name}
                          </span>
                          {activeUser.verified && (
                            <span
                              aria-label="Verified"
                              className="inline-flex size-4 items-center justify-center rounded-full bg-blue-500 text-white"
                            >
                              <Check className="size-2.5 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <div
                          className={cn(
                            "text-xs",
                            isDark ? "text-neutral-400" : "text-neutral-500",
                          )}
                        >
                          {activeUser.handle}
                        </div>
                      </div>

                      {/* 简介 */}
                      <p
                        className={cn(
                          "mt-2 text-[12.5px] leading-relaxed",
                          isDark ? "text-neutral-300" : "text-neutral-600",
                        )}
                      >
                        {activeUser.bio}
                      </p>

                      {/* 统计数 */}
                      <div className="mt-3 flex items-center gap-4 text-xs">
                        <div>
                          <span className="font-semibold tabular-nums">
                            {activeUser.following}
                          </span>{" "}
                          <span
                            className={
                              isDark ? "text-neutral-400" : "text-neutral-500"
                            }
                          >
                            Following
                          </span>
                        </div>
                        <div>
                          <span className="font-semibold tabular-nums">
                            {formatCount(followerCount)}
                          </span>{" "}
                          <span
                            className={
                              isDark ? "text-neutral-400" : "text-neutral-500"
                            }
                          >
                            Followers
                          </span>
                        </div>
                      </div>

                      {/* 共同好友叠放行 */}
                      <div
                        className={cn(
                          "mt-3 flex items-center gap-2 border-t pt-2.5",
                          isDark ? "border-white/[0.08]" : "border-neutral-100",
                        )}
                      >
                        <div className="flex items-center">
                          {activeUser.mutuals.gradients.map((grad, i) => (
                            <span
                              key={i}
                              className={cn(
                                "inline-block size-4 rounded-full",
                                i > 0 && "-ml-1.5",
                                isDark
                                  ? "ring-[1.5px] ring-[#1c1c20]"
                                  : "ring-[1.5px] ring-white",
                              )}
                              style={{ background: grad }}
                            />
                          ))}
                        </div>
                        <span
                          className={cn(
                            "truncate text-[11.5px]",
                            isDark ? "text-neutral-400" : "text-neutral-500",
                          )}
                        >
                          Followed by {activeUser.mutuals.names} and{" "}
                          {activeUser.mutuals.othersCount} others
                        </span>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {!activeUser && (
            <p
              className={cn(
                "mt-20 text-[11px]",
                isDark ? "text-neutral-500" : "text-neutral-400",
              )}
            >
              悬停停留 {delay}ms（或点击）任意头像展开资料卡，展开后横扫头像即时切换
            </p>
          )}

          {/* 右下角播放演示与音效开关 */}
          <div className="absolute right-3.5 bottom-3.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPlayingDemo((p) => !p)}
              title={playingDemo ? "停止演示" : "播放演示"}
              aria-label={playingDemo ? "Stop demo" : "Play demo"}
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-full border transition-colors",
                isDark
                  ? "border-neutral-700 bg-neutral-800/90 text-neutral-200 hover:bg-neutral-700"
                  : "border-neutral-200 bg-white text-neutral-700 shadow-xs hover:bg-neutral-100",
              )}
            >
              {playingDemo ? (
                <Square className="size-3 fill-current" />
              ) : (
                <Play className="size-3.5 translate-x-[0.5px] fill-current" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              title={soundOn ? "关闭音效" : "开启音效"}
              aria-label={soundOn ? "Mute sound" : "Enable sound"}
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-full border transition-colors",
                isDark
                  ? "border-neutral-700 bg-neutral-800/90 text-neutral-200 hover:bg-neutral-700"
                  : "border-neutral-200 bg-white text-neutral-700 shadow-xs hover:bg-neutral-100",
              )}
            >
              {soundOn ? (
                <Volume2 className="size-3.5" />
              ) : (
                <VolumeX className="size-3.5 opacity-55" />
              )}
            </button>
          </div>
        </div>

        {/* 底部参数调节条（还原 Bencho 右侧 Fill / Delay / Corner） */}
        <div
          className={cn(
            "grid grid-cols-3 gap-2 border-t p-3",
            isDark
              ? "border-neutral-800 bg-[#1a1a1d]"
              : "border-neutral-200/80 bg-white",
          )}
        >
          <button
            type="button"
            onClick={() => setFill((f) => (f === "light" ? "dark" : "light"))}
            className={cn(
              "flex h-8 cursor-pointer items-center justify-between rounded-lg px-2.5 text-xs transition-colors",
              isDark
                ? "bg-white/[0.06] text-neutral-300 hover:bg-white/[0.1]"
                : "bg-neutral-200/70 text-neutral-700 hover:bg-neutral-200",
            )}
          >
            <span className="font-medium">Fill</span>
            <span
              className={cn(
                "font-mono text-[11px]",
                isDark ? "text-neutral-200" : "text-neutral-900",
              )}
            >
              {isDark ? "Dark" : "Light"}
            </span>
          </button>
          <RangePill
            label="Delay"
            value={delay}
            display={`${delay}ms`}
            min={0}
            max={1000}
            step={50}
            dark={isDark}
            onChange={setDelay}
          />
          <RangePill
            label="Corner"
            value={corner}
            display={`${corner}px`}
            min={0}
            max={28}
            step={1}
            dark={isDark}
            onChange={setCorner}
          />
        </div>
      </div>
    </div>
  );
}
