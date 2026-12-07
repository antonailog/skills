// 自建仿制：参考 https://beamline.io/components/prompt-suggestions，不是原作代码
// 依据原站四个演示舞台（Into the composer / Starter cards / Follow-ups / Quick replies）及截图自建外观与交互

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUp,
  ArrowUpRight,
  BarChart3,
  CalendarClock,
  Check,
  FileSearch,
  Mail,
  MessagesSquare,
  RefreshCw,
  RotateCcw,
  TrendingDown,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import "./beamline-prompt-suggestions.css";

type StageKey = "chips" | "cards" | "list" | "quick";

const VARIANTS = [
  { key: "chips", label: "Into the composer" },
  { key: "cards", label: "Starter cards" },
  { key: "list", label: "Follow-ups" },
  { key: "quick", label: "Quick replies" },
] as const;

const CHIP_SETS: readonly (readonly string[])[] = [
  [
    "Summarise this week's pipeline",
    "Deals stalled over 30 days",
    "Biggest wins in Q3",
    "Forecast vs. target",
  ],
  [
    "What do detractors complain about?",
    "Teams adding seats fastest",
    "Who asked for SSO this month?",
  ],
  [
    "Compare Q3 vs Q2 win rates",
    "Accounts nearing seat limit",
    "Top renewal risks by ARR",
    "Open enterprise security reviews",
  ],
];

interface StarterCardItem {
  id: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
}

const STARTER_CARDS: StarterCardItem[] = [
  {
    id: "renewals",
    title: "Which renewals are at risk this quarter?",
    subtitle: "Ranks accounts by usage drop and open tickets",
    icon: <CalendarClock className="size-4 text-white/75" />,
  },
  {
    id: "churn",
    title: "Why did churn rise in August?",
    subtitle: "Reads cancellations, tickets and call notes",
    icon: <TrendingDown className="size-4 text-white/75" />,
  },
  {
    id: "brief",
    title: "Brief me on Halden Logistics before Thursday's call",
    subtitle: "CRM, last three calls and the open quote",
    icon: <FileSearch className="size-4 text-white/75" />,
  },
  {
    id: "email",
    title: "Draft a renewal email for accounts on the old price",
    subtitle: "41 owners, grandfathered pricing",
    icon: <Mail className="size-4 text-white/75" />,
  },
];

const FOLLOW_UP_ITEMS = [
  {
    id: "usage-drop",
    text: "Show the 12 accounts with the steepest usage drop",
    skeletonWidth: "68%",
  },
  {
    id: "renewal-call",
    text: "Which of them have a renewal call booked?",
    skeletonWidth: "54%",
  },
  {
    id: "check-in",
    text: "Draft a check-in for the three largest",
    skeletonWidth: "46%",
  },
] as const;

const QUICK_REPLY_ITEMS: { id: string; text: string; icon?: ReactNode }[] = [
  {
    id: "bill",
    text: "Why did my bill go up?",
    icon: <BarChart3 className="size-3.5 text-white/55" />,
  },
  {
    id: "old-price",
    text: "Can I keep the old price?",
    icon: <MessagesSquare className="size-3.5 text-white/55" />,
  },
  {
    id: "seats",
    text: "Add five seats",
    icon: <Users className="size-3.5 text-white/55" />,
  },
  {
    id: "sso",
    text: "Where did SSO go?",
  },
];

interface GhostChip {
  id: string;
  text: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

interface FlyingChip {
  id: string;
  text: string;
  fromLeft: number;
  fromTop: number;
  fromWidth: number;
  fromHeight: number;
  toLeft: number;
  toTop: number;
}

function useRovingFocus(length: number) {
  const [activeIndex, setActiveIndex] = useState(0);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    setActiveIndex((idx) => (length === 0 ? 0 : Math.min(idx, length - 1)));
  }, [length]);

  const onKeyDown = useCallback(
    (index: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
      if (length <= 1) return;
      let next = index;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        next = (index + 1) % length;
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        next = (index - 1 + length) % length;
      } else if (e.key === "Home") {
        next = 0;
      } else if (e.key === "End") {
        next = length - 1;
      } else {
        return;
      }
      e.preventDefault();
      setActiveIndex(next);
      itemRefs.current[next]?.focus();
    },
    [length],
  );

  return { activeIndex, setActiveIndex, itemRefs, onKeyDown };
}

function IntoComposerStage() {
  const reducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [setIndex, setSetIndex] = useState(0);
  const [refreshTick, setRefreshTick] = useState(0);
  const [spinCount, setSpinCount] = useState(0);
  const [ghosts, setGhosts] = useState<GhostChip[]>([]);
  const [flying, setFlying] = useState<FlyingChip | null>(null);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [composerValue, setComposerValue] = useState("");
  const [rimFlashKey, setRimFlashKey] = useState(0);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const chips = CHIP_SETS[setIndex];
  const roving = useRovingFocus(chips.length);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const handleMoreIdeas = () => {
    const stageEl = stageRef.current;
    if (stageEl && !reducedMotion) {
      const stageRect = stageEl.getBoundingClientRect();
      const snapshots: GhostChip[] = [];
      roving.itemRefs.current.forEach((btn, i) => {
        if (!btn || !chips[i]) return;
        const r = btn.getBoundingClientRect();
        snapshots.push({
          id: `${setIndex}-${i}-${refreshTick}`,
          text: chips[i],
          left: r.left - stageRect.left,
          top: r.top - stageRect.top,
          width: r.width,
          height: r.height,
        });
      });
      setGhosts(snapshots);
      const t = window.setTimeout(() => setGhosts([]), 320);
      timersRef.current.push(t);
    }

    setPickedIndex(null);
    setFlying(null);
    setSpinCount((c) => c + 1);
    setSetIndex((prev) => (prev + 1) % CHIP_SETS.length);
    setRefreshTick((t) => t + 1);
  };

  const handlePickChip = (index: number, text: string) => {
    const stageEl = stageRef.current;
    const btnEl = roving.itemRefs.current[index];
    const composerEl = composerRef.current;

    setSentMessage(null);

    if (reducedMotion || !stageEl || !btnEl || !composerEl) {
      setComposerValue(text);
      setRimFlashKey((k) => k + 1);
      return;
    }

    clearTimers();
    const stageRect = stageEl.getBoundingClientRect();
    const btnRect = btnEl.getBoundingClientRect();
    const compRect = composerEl.getBoundingClientRect();

    setPickedIndex(index);
    setFlying({
      id: `${Date.now()}-${index}`,
      text,
      fromLeft: btnRect.left - stageRect.left,
      fromTop: btnRect.top - stageRect.top,
      fromWidth: btnRect.width,
      fromHeight: btnRect.height,
      toLeft: compRect.left - stageRect.left + 16,
      toTop: compRect.top - stageRect.top + (compRect.height - btnRect.height) / 2,
    });

    const tLand = window.setTimeout(() => {
      setComposerValue(text);
      setRimFlashKey((k) => k + 1);
    }, 260);

    const tDone = window.setTimeout(() => {
      setFlying(null);
      setPickedIndex(null);
    }, 520);

    timersRef.current.push(tLand, tDone);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = composerValue.trim();
    if (!trimmed) return;
    setSentMessage(trimmed);
    setComposerValue("");
  };

  return (
    <div ref={stageRef} className="relative space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium tracking-wide text-white/50">
          Try asking
        </span>
        <button
          type="button"
          onClick={handleMoreIdeas}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-white/80 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30"
        >
          <RefreshCw
            className="size-3.5 text-white/65 transition-transform duration-300"
            style={{ transform: `rotate(${spinCount * 180}deg)` }}
          />
          More ideas
        </button>
      </div>

      {/* Ghost chips fading in-place on refresh */}
      {ghosts.map((g) => (
        <div
          key={g.id}
          aria-hidden
          className="beamline-prompt-suggestions-surface beamline-prompt-suggestions-ghost-out pointer-events-none absolute z-10 flex items-center rounded-full px-3.5 text-[13px] text-white/80"
          style={{
            left: g.left,
            top: g.top,
            width: g.width,
            height: g.height,
          }}
        >
          <span className="truncate">{g.text}</span>
        </div>
      ))}

      {/* Flying chip arcing into the composer */}
      {flying && (
        <motion.div
          key={flying.id}
          aria-hidden
          className="beamline-prompt-suggestions-surface pointer-events-none absolute z-20 flex items-center rounded-full px-3.5 text-[13px] text-white/95"
          style={{
            width: flying.fromWidth,
            height: flying.fromHeight,
            left: 0,
            top: 0,
          }}
          initial={{
            x: flying.fromLeft,
            y: flying.fromTop,
            scale: 1,
            opacity: 1,
          }}
          animate={{
            x: [
              flying.fromLeft,
              (flying.fromLeft + flying.toLeft) * 0.5,
              flying.toLeft,
            ],
            y: [
              flying.fromTop,
              Math.min(flying.fromTop, flying.toTop) - 10,
              flying.toTop,
            ],
            scale: [1, 0.96, 0.86],
            opacity: [1, 0.9, 0],
          }}
          transition={{
            duration: 0.42,
            times: [0, 0.45, 1],
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <span className="truncate">{flying.text}</span>
        </motion.div>
      )}

      {/* Active suggestion chips */}
      <div
        role="group"
        aria-label="Prompt suggestions"
        className="flex min-h-[82px] flex-wrap content-start gap-2"
      >
        {chips.map((text, i) => {
          const isPicked = pickedIndex === i;
          const isReceding = pickedIndex !== null && !isPicked;
          return (
            <button
              key={`${setIndex}-${refreshTick}-${text}`}
              ref={(el) => {
                roving.itemRefs.current[i] = el;
              }}
              type="button"
              tabIndex={roving.activeIndex === i ? 0 : -1}
              onFocus={() => roving.setActiveIndex(i)}
              onKeyDown={roving.onKeyDown(i)}
              onClick={() => handlePickChip(i, text)}
              style={{
                animationDelay: `${i * 45}ms`,
              }}
              className={cn(
                "beamline-prompt-suggestions-surface cursor-pointer rounded-full px-3.5 py-2 text-[13px] leading-snug text-white/90 focus-visible:outline-none",
                refreshTick > 0 && "beamline-prompt-suggestions-arrive",
                isPicked && "pointer-events-none opacity-0",
                isReceding && "scale-[0.985] opacity-40",
              )}
            >
              {text}
            </button>
          );
        })}
      </div>

      {/* Composer pill */}
      <form onSubmit={handleSubmit}>
        <div
          ref={composerRef}
          className="relative flex items-center gap-2 overflow-hidden rounded-full border border-white/[0.16] bg-[#0c0c0f] py-1.5 pr-1.5 pl-4 transition-colors focus-within:border-white/30"
        >
          {rimFlashKey > 0 && (
            <span
              key={rimFlashKey}
              aria-hidden
              className="beamline-prompt-suggestions-rim-flash pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-200/80 to-transparent"
            />
          )}
          <input
            ref={inputRef}
            type="text"
            value={composerValue}
            onChange={(e) => setComposerValue(e.target.value)}
            placeholder="Ask about your pipeline"
            className="min-w-0 flex-1 bg-transparent text-[13.5px] text-white placeholder:text-white/38 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!composerValue.trim()}
            aria-label="Send prompt"
            className={cn(
              "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors",
              composerValue.trim()
                ? "bg-white text-neutral-950 hover:bg-neutral-200"
                : "bg-white/45 text-neutral-950/80 disabled:cursor-default",
            )}
          >
            <ArrowUp className="size-4 stroke-[2.2]" />
          </button>
        </div>
      </form>

      {sentMessage && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs text-white/65">
          <span className="truncate">
            Sent: <span className="text-white/90">{sentMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => setSentMessage(null)}
            className="shrink-0 cursor-pointer text-white/45 hover:text-white/80"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}

function StarterCardsStage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const roving = useRovingFocus(STARTER_CARDS.length);
  const selectedCard = STARTER_CARDS.find((c) => c.id === selectedId);

  return (
    <div className="@container space-y-3.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-white/50">
          Start with
        </span>
        {selectedCard && (
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="cursor-pointer text-[11px] text-white/45 transition-colors hover:text-white/80"
          >
            Reset
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label="Starter cards"
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 @[720px]:grid-cols-4"
      >
        {STARTER_CARDS.map((card, i) => {
          const isSelected = selectedId === card.id;
          return (
            <button
              key={card.id}
              ref={(el) => {
                roving.itemRefs.current[i] = el;
              }}
              type="button"
              tabIndex={roving.activeIndex === i ? 0 : -1}
              onFocus={() => roving.setActiveIndex(i)}
              onKeyDown={roving.onKeyDown(i)}
              onClick={() => setSelectedId(card.id)}
              className={cn(
                "beamline-prompt-suggestions-surface group flex min-h-[148px] cursor-pointer flex-col justify-between rounded-2xl p-3.5 text-left focus-visible:outline-none",
                isSelected && "ring-1 ring-white/35",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex size-8 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.04]">
                  {card.icon}
                </span>
                <span className="text-white/35 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white/85">
                  {isSelected ? (
                    <Check className="size-3.5 text-emerald-400" />
                  ) : (
                    <ArrowUpRight className="size-3.5" />
                  )}
                </span>
              </div>

              <div className="mt-4 space-y-1.5">
                <p className="text-[13.5px] leading-[1.35] font-medium text-white/95">
                  {card.title}
                </p>
                <p className="text-[12px] leading-[1.4] text-white/45">
                  {card.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {selectedCard && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-xs text-white/70">
          <span className="truncate">
            Picked: <span className="text-white">{selectedCard.title}</span>
          </span>
        </div>
      )}
    </div>
  );
}

function FollowUpsStage() {
  const reducedMotion = useReducedMotion();
  const [revealedCount, setRevealedCount] = useState<number>(
    FOLLOW_UP_ITEMS.length,
  );
  const [runId, setRunId] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const roving = useRovingFocus(FOLLOW_UP_ITEMS.length);

  const playSequence = useCallback(() => {
    setPickedId(null);
    setRunId((n) => n + 1);
    if (reducedMotion) {
      setRevealedCount(FOLLOW_UP_ITEMS.length);
      return;
    }
    setRevealedCount(0);
  }, [reducedMotion]);

  useEffect(() => {
    if (runId === 0 || reducedMotion) return;
    const timers: number[] = [];
    FOLLOW_UP_ITEMS.forEach((_, idx) => {
      const t = window.setTimeout(
        () => setRevealedCount(idx + 1),
        680 + idx * 280,
      );
      timers.push(t);
    });
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [runId, reducedMotion]);

  const isStreaming = revealedCount < FOLLOW_UP_ITEMS.length;

  return (
    <div className="mx-auto max-w-[520px] space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-white/50">
          Follow up
        </span>
        <button
          type="button"
          onClick={playSequence}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-white/65 transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <RotateCcw className="size-3" />
          Replay
        </button>
      </div>

      <div
        role="group"
        aria-label="Follow-up questions"
        className="divide-y divide-white/[0.09]"
      >
        {FOLLOW_UP_ITEMS.map((item, i) => {
          const arrived = i < revealedCount;
          const isPicked = pickedId === item.id;
          const isDimmed = pickedId !== null && !isPicked;

          if (!arrived) {
            return (
              <div
                key={`${runId}-skel-${item.id}`}
                aria-hidden
                className="flex h-[46px] items-center justify-between gap-4 px-1"
              >
                <span
                  className="beamline-prompt-suggestions-skeleton h-3.5 rounded-full"
                  style={{ width: item.skeletonWidth }}
                />
                <span className="beamline-prompt-suggestions-skeleton size-3.5 rounded-sm opacity-45" />
              </div>
            );
          }

          return (
            <button
              key={`${runId}-row-${item.id}`}
              ref={(el) => {
                roving.itemRefs.current[i] = el;
              }}
              type="button"
              tabIndex={roving.activeIndex === i ? 0 : -1}
              onFocus={() => roving.setActiveIndex(i)}
              onKeyDown={roving.onKeyDown(i)}
              onClick={() => setPickedId(isPicked ? null : item.id)}
              className={cn(
                "group flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-4 px-1 py-3 text-left transition-opacity focus-visible:outline-none",
                runId > 0 && "beamline-prompt-suggestions-arrive",
                isDimmed && "opacity-40",
              )}
            >
              <span
                className={cn(
                  "text-[14px] leading-snug transition-colors",
                  isPicked
                    ? "text-white"
                    : "text-white/80 group-hover:text-white",
                )}
              >
                {item.text}
              </span>
              <span className="shrink-0 text-white/35 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white/85">
                {isPicked ? (
                  <Check className="size-3.5 text-emerald-400" />
                ) : (
                  <ArrowUpRight className="size-3.5" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <p className="pt-1 text-xs text-white/40">
        {isStreaming ? (
          "Writing follow-ups…"
        ) : (
          <>
            <button
              type="button"
              onClick={playSequence}
              className="cursor-pointer underline decoration-white/25 underline-offset-4 transition-colors hover:text-white/75"
            >
              Replay the example
            </button>{" "}
            to see them written again.
          </>
        )}
      </p>
    </div>
  );
}

function QuickRepliesStage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const roving = useRovingFocus(QUICK_REPLY_ITEMS.length);
  const selectedItem = QUICK_REPLY_ITEMS.find((x) => x.id === selectedId);

  return (
    <div className="flex min-h-[150px] flex-col items-center justify-center gap-4">
      <div
        role="group"
        aria-label="Quick replies"
        className="flex max-w-[440px] flex-wrap justify-center gap-2"
      >
        {QUICK_REPLY_ITEMS.map((item, i) => {
          const isSelected = selectedId === item.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                roving.itemRefs.current[i] = el;
              }}
              type="button"
              tabIndex={roving.activeIndex === i ? 0 : -1}
              onFocus={() => roving.setActiveIndex(i)}
              onKeyDown={roving.onKeyDown(i)}
              onClick={() => setSelectedId(isSelected ? null : item.id)}
              className={cn(
                "beamline-prompt-suggestions-surface inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-[13px] text-white/90 focus-visible:outline-none",
                isSelected && "ring-1 ring-white/40",
                selectedId !== null && !isSelected && "opacity-45",
              )}
            >
              {item.icon}
              <span>{item.text}</span>
            </button>
          );
        })}
      </div>

      {selectedItem && (
        <p className="text-xs text-white/55">
          Replied: <span className="text-white/90">{selectedItem.text}</span>
        </p>
      )}
    </div>
  );
}

export default function BeamlinePromptSuggestionsDemo() {
  const [variant, setVariant] = useState<StageKey>("chips");

  return (
    <div className="w-full space-y-3">
      <div className="flex justify-center">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      </div>

      <div className="w-full rounded-2xl border border-white/[0.08] bg-[#070709] p-5 text-[#f3f3f5] shadow-lg sm:p-6">
        {variant === "chips" && <IntoComposerStage />}
        {variant === "cards" && <StarterCardsStage />}
        {variant === "list" && <FollowUpsStage />}
        {variant === "quick" && <QuickRepliesStage />}
      </div>
    </div>
  );
}
