// 自建仿制：参考 https://bencho.dev/blocks/live-vote，不是原作代码
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { Check, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

type FillStyle = "light" | "tinted" | "solid";
type StrokeStyle = "off" | "on";

interface VoterFace {
  id: string;
  initials: string;
  bg: string;
  color: string;
}

interface PollOption {
  id: string;
  label: string;
  baseVotes: number;
  voters: VoterFace[];
}

const INITIAL_OPTIONS: PollOption[] = [
  {
    id: "dark-mode",
    label: "Dark mode",
    baseVotes: 52,
    voters: [
      { id: "v1", initials: "AL", bg: "#dbeafe", color: "#1e3a8a" },
      { id: "v2", initials: "MK", bg: "#fce7f3", color: "#831843" },
      { id: "v3", initials: "SR", bg: "#fef3c7", color: "#78350f" },
    ],
  },
  {
    id: "offline-sync",
    label: "Offline sync",
    baseVotes: 38,
    voters: [
      { id: "v4", initials: "JT", bg: "#dcfce7", color: "#14532d" },
      { id: "v5", initials: "NP", bg: "#ede9fe", color: "#4c1d95" },
    ],
  },
  {
    id: "calendar-view",
    label: "Calendar view",
    baseVotes: 24,
    voters: [
      { id: "v6", initials: "CH", bg: "#ffedd5", color: "#7c2d12" },
      { id: "v7", initials: "RB", bg: "#e0f2fe", color: "#0c4a6e" },
    ],
  },
  {
    id: "public-api",
    label: "Public API",
    baseVotes: 14,
    voters: [{ id: "v8", initials: "DW", bg: "#f3e8ff", color: "#581c87" }],
  },
];

const YOU_FACE: VoterFace = {
  id: "you",
  initials: "YO",
  bg: "#18181b",
  color: "#ffffff",
};

const INCOMING_VOTERS: { optionId: string; delayMs: number; face: VoterFace }[] = [
  {
    optionId: "offline-sync",
    delayMs: 900,
    face: { id: "inc-1", initials: "EL", bg: "#cffafe", color: "#155e75" },
  },
  {
    optionId: "dark-mode",
    delayMs: 2050,
    face: { id: "inc-2", initials: "TN", bg: "#fae8ff", color: "#701a75" },
  },
  {
    optionId: "calendar-view",
    delayMs: 3250,
    face: { id: "inc-3", initials: "KP", bg: "#fef9c3", color: "#713f12" },
  },
];

function playTactileClick(volumePercent: number, pitch = 520) {
  if (volumePercent <= 0 || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    const peak = Math.min(0.14, (volumePercent / 100) * 0.12);
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, now + 0.045);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 120);
  } catch {
    // Ignore audio errors in headless/restricted contexts
  }
}

export default function BenchoLiveVoteDemo() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [incomingCounts, setIncomingCounts] = useState<Record<string, number>>({});
  const [incomingFaces, setIncomingFaces] = useState<Record<string, VoterFace[]>>({});
  const [fill, setFill] = useState<FillStyle>("light");
  const [stroke, setStroke] = useState<StrokeStyle>("off");
  const [showFaces, setShowFaces] = useState(true);
  const [volume, setVolume] = useState(100);
  const timersRef = useRef<number[]>([]);
  const hasTriggeredIncomingRef = useRef(false);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const scheduleIncomingVotes = useCallback(() => {
    if (hasTriggeredIncomingRef.current) return;
    hasTriggeredIncomingRef.current = true;
    INCOMING_VOTERS.forEach((entry) => {
      const id = window.setTimeout(() => {
        setIncomingCounts((prev) => ({
          ...prev,
          [entry.optionId]: (prev[entry.optionId] ?? 0) + 1,
        }));
        setIncomingFaces((prev) => ({
          ...prev,
          [entry.optionId]: [...(prev[entry.optionId] ?? []), entry.face],
        }));
      }, entry.delayMs);
      timersRef.current.push(id);
    });
  }, []);

  const handleSelect = (optionId: string) => {
    if (selectedId === optionId) {
      // Take vote back -> revert to unvoted poll
      clearTimers();
      hasTriggeredIncomingRef.current = false;
      setSelectedId(null);
      setIncomingCounts({});
      setIncomingFaces({});
      playTactileClick(volume, 390);
      return;
    }

    const firstVote = selectedId === null;
    setSelectedId(optionId);
    playTactileClick(volume, firstVote ? 580 : 490);
    if (firstVote) {
      scheduleIncomingVotes();
    }
  };

  const handleReset = () => {
    clearTimers();
    hasTriggeredIncomingRef.current = false;
    setSelectedId(null);
    setIncomingCounts({});
    setIncomingFaces({});
  };

  const computed = useMemo(() => {
    const counts = INITIAL_OPTIONS.map((opt) => {
      const extra = (incomingCounts[opt.id] ?? 0) + (selectedId === opt.id ? 1 : 0);
      return { ...opt, count: opt.baseVotes + extra };
    });
    const total = counts.reduce((sum, item) => sum + item.count, 0);
    const maxCount = Math.max(...counts.map((c) => c.count));
    return {
      total,
      options: counts.map((item) => ({
        ...item,
        pct: total > 0 ? Math.round((item.count / total) * 100) : 0,
        isLeader: item.count === maxCount,
      })),
    };
  }, [incomingCounts, selectedId]);

  const voted = selectedId !== null;

  const getBarClass = (isSelected: boolean) => {
    if (fill === "solid") {
      return isSelected
        ? "bg-neutral-900 dark:bg-neutral-100"
        : "bg-neutral-300/85 dark:bg-neutral-700/85";
    }
    if (fill === "tinted") {
      return isSelected
        ? "bg-blue-500/20 dark:bg-blue-400/25"
        : "bg-neutral-200/85 dark:bg-neutral-800/90";
    }
    // "light" (default Bencho look)
    return isSelected
      ? "bg-neutral-900/[0.11] dark:bg-white/[0.16]"
      : "bg-neutral-900/[0.05] dark:bg-white/[0.07]";
  };

  const getOptionBorderClass = (isSelected: boolean) => {
    if (stroke === "on") {
      if (voted && isSelected) {
        return fill === "tinted"
          ? "border-blue-500/60 dark:border-blue-400/60"
          : "border-neutral-900/55 dark:border-white/55";
      }
      return "border-neutral-300/90 dark:border-neutral-700";
    }
    return voted && isSelected && fill === "tinted"
      ? "border-blue-500/30 dark:border-blue-400/30"
      : "border-transparent";
  };

  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col gap-3">
      {/* Main preview stage */}
      <div className="relative flex min-h-[340px] w-full flex-col items-center justify-center rounded-2xl border border-border/60 bg-[#f4f4f5] px-4 py-8 dark:bg-neutral-900/70">
        {/* Live Vote Card */}
        <div className="w-full max-w-[336px] rounded-[22px] border border-black/[0.05] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:border-white/[0.08] dark:bg-neutral-950">
          <div className="mb-4">
            <h3 className="text-[16px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              What should we ship next?
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-[13px] text-neutral-500 dark:text-neutral-400">
              <span className="inline-flex items-baseline tabular-nums">
                <NumberFlow value={computed.total} />
              </span>
              <span>votes · Closes Friday</span>
            </p>
          </div>

          <div className="space-y-2" role="radiogroup" aria-label="What should we ship next?">
            {computed.options.map((opt) => {
              const isSelected = selectedId === opt.id;
              const solidInverted = voted && fill === "solid" && isSelected;
              const allFaces = [
                ...(isSelected ? [YOU_FACE] : []),
                ...(incomingFaces[opt.id] ?? []),
                ...opt.voters,
              ].slice(0, 3);

              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelect(opt.id)}
                  className={cn(
                    "group relative flex h-11 w-full cursor-pointer items-center justify-between overflow-hidden rounded-[12px] border px-3 text-left transition-colors select-none",
                    "bg-[#f2f2f3] hover:bg-[#ebebed] dark:bg-neutral-900 dark:hover:bg-neutral-800/90",
                    getOptionBorderClass(isSelected),
                  )}
                >
                  {/* Animated progress fill bar */}
                  <motion.span
                    aria-hidden="true"
                    initial={false}
                    animate={{
                      scaleX: voted ? Math.max(opt.pct / 100, 0.04) : 0,
                      opacity: voted ? 1 : 0,
                    }}
                    transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
                    style={{ transformOrigin: "left center" }}
                    className={cn(
                      "pointer-events-none absolute inset-0 rounded-[11px]",
                      getBarClass(isSelected),
                    )}
                  />

                  {/* Left: radio/check + label */}
                  <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        "inline-flex size-[18px] shrink-0 items-center justify-center rounded-full border transition-all duration-200",
                        isSelected
                          ? solidInverted
                            ? "border-white/90 bg-white text-neutral-950 dark:border-neutral-900 dark:bg-neutral-900 dark:text-white"
                            : "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                          : voted
                            ? "border-neutral-400/50 bg-transparent dark:border-neutral-600"
                            : "border-neutral-300 bg-transparent group-hover:border-neutral-400 dark:border-neutral-600",
                      )}
                    >
                      <AnimatePresence>
                        {isSelected && (
                          <motion.span
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.4, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 520, damping: 28 }}
                          >
                            <Check className="size-2.5 stroke-[3]" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>

                    <span
                      className={cn(
                        "truncate text-[13.5px] font-medium transition-colors",
                        solidInverted
                          ? "text-white dark:text-neutral-950"
                          : isSelected
                            ? "text-neutral-950 dark:text-white"
                            : "text-neutral-800 dark:text-neutral-200",
                      )}
                    >
                      {opt.label}
                    </span>
                  </span>

                  {/* Right: voter faces + live rolling percentage */}
                  <AnimatePresence>
                    {voted && (
                      <motion.span
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8 }}
                        transition={{ duration: 0.22 }}
                        className="relative z-10 ml-2 flex shrink-0 items-center gap-2"
                      >
                        {showFaces && (
                          <span className="flex items-center -space-x-1">
                            {allFaces.map((face) => (
                              <motion.span
                                key={face.id}
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 460, damping: 26 }}
                                className="inline-flex size-5 items-center justify-center rounded-full text-[9px] font-semibold ring-[1.5px] ring-white dark:ring-neutral-950"
                                style={{ backgroundColor: face.bg, color: face.color }}
                              >
                                {face.initials[0]}
                              </motion.span>
                            ))}
                          </span>
                        )}

                        <span
                          className={cn(
                            "w-9 text-right text-[12.5px] font-semibold tabular-nums",
                            solidInverted
                              ? "text-white dark:text-neutral-950"
                              : isSelected
                                ? "text-neutral-950 dark:text-white"
                                : "text-neutral-600 dark:text-neutral-400",
                          )}
                        >
                          <NumberFlow value={opt.pct} suffix="%" />
                        </span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>
        </div>

        {/* Reset quick action in bottom-right of stage */}
        {voted && (
          <button
            type="button"
            onClick={handleReset}
            title="Reset poll"
            className="absolute right-3 bottom-3 inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/[0.06] bg-white px-2.5 py-1 text-[11.5px] font-medium text-neutral-600 shadow-2xs transition-colors hover:text-neutral-950 dark:border-white/[0.1] dark:bg-neutral-950 dark:text-neutral-400 dark:hover:text-white"
          >
            <RotateCcw className="size-3" />
            Reset
          </button>
        )}
      </div>

      {/* Bencho-style parameter tuning bar */}
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-border/70 bg-background p-2.5 text-[12px] sm:grid-cols-4">
        {/* Fill */}
        <label className="flex items-center justify-between gap-2 rounded-lg bg-muted/65 px-2.5 py-1.5">
          <span className="text-muted-foreground">Fill</span>
          <select
            aria-label="Fill style"
            value={fill}
            onChange={(e) => setFill(e.target.value as FillStyle)}
            className="cursor-pointer bg-transparent font-medium text-foreground focus:outline-none"
          >
            <option value="light">Light</option>
            <option value="tinted">Tinted</option>
            <option value="solid">Solid</option>
          </select>
        </label>

        {/* Stroke */}
        <label className="flex items-center justify-between gap-2 rounded-lg bg-muted/65 px-2.5 py-1.5">
          <span className="text-muted-foreground">Stroke</span>
          <select
            aria-label="Stroke style"
            value={stroke}
            onChange={(e) => setStroke(e.target.value as StrokeStyle)}
            className="cursor-pointer bg-transparent font-medium text-foreground focus:outline-none"
          >
            <option value="off">Off</option>
            <option value="on">On</option>
          </select>
        </label>

        {/* Faces switch */}
        <button
          type="button"
          role="switch"
          aria-checked={showFaces}
          onClick={() => setShowFaces((v) => !v)}
          className="flex cursor-pointer items-center justify-between gap-2 rounded-lg bg-muted/65 px-2.5 py-1.5 text-left"
        >
          <span className="text-muted-foreground">Faces</span>
          <span
            className={cn(
              "inline-flex h-4.5 w-8 items-center rounded-full p-0.5 transition-colors",
              showFaces ? "bg-foreground" : "bg-muted-foreground/35",
            )}
          >
            <span
              className={cn(
                "size-3.5 rounded-full bg-background transition-transform",
                showFaces ? "translate-x-3.5" : "translate-x-0",
              )}
            />
          </span>
        </button>

        {/* Volume */}
        <button
          type="button"
          onClick={() => setVolume((v) => (v > 0 ? 0 : 100))}
          className="flex cursor-pointer items-center justify-between gap-2 rounded-lg bg-muted/65 px-2.5 py-1.5 text-left"
        >
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            {volume > 0 ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
            Vol
          </span>
          <span className="font-medium tabular-nums text-foreground">{volume}%</span>
        </button>
      </div>
    </div>
  );
}
