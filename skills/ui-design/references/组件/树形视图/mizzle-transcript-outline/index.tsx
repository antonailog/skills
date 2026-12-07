// 自建仿制：参考 https://mizzle.saddy.me/docs/components/ai/outline，不是原作代码
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

interface TranscriptTurn {
  id: string;
  question: string;
  answers: string[];
}

const TRANSCRIPT: TranscriptTurn[] = [
  {
    id: "turn-1",
    question: "Why is my sourdough so dense?",
    answers: [
      "Almost always under-fermentation. The dough needs to grow by about three quarters before it is shaped, and a cool kitchen can stretch that to eight hours or more.",
      "A weak starter is the other usual cause. If it does not double within six hours of a feed, give it a few days of regular feeds before you bake again.",
    ],
  },
  {
    id: "turn-2",
    question: "How do I know when bulk fermentation is done?",
    answers: [
      "Watch the dough, not the clock. It should be domed, jiggly, and show bubbles along the side of the container. A finger poke should spring back slowly and leave a slight dent.",
    ],
  },
  {
    id: "turn-3",
    question: "Can I bake it without a Dutch oven?",
    answers: [
      "Yes. Put a tray on the bottom shelf while the oven heats, slide the loaf onto a hot stone or upturned baking sheet, then pour a cup of boiling water into the tray and shut the door. Vent the steam after twenty minutes.",
    ],
  },
  {
    id: "turn-4",
    question: "What is the best way to store the loaf?",
    answers: [
      "Cut side down on a board for the first two days, then a paper bag. Plastic softens the crust, and the fridge stales bread faster than the counter does. Slice and freeze anything you will not eat by day three.",
    ],
  },
  {
    id: "turn-5",
    question: "Could I make a rye version with the same starter?",
    answers: [
      "You can. Swap a third of the flour for rye, add a little more water, and expect a stickier dough that ferments faster. Shape it gently and give it a shorter proof, since rye has less gluten to hold the gas.",
    ],
  },
];

const LOOKS = [
  { key: "raised", label: "Raised" },
  { key: "inset", label: "Inset" },
  { key: "flat", label: "Flat" },
] as const;

type LookVariant = (typeof LOOKS)[number]["key"];

export default function MizzleTranscriptOutlineDemo() {
  const hoverPillId = React.useId();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const turnRefs = React.useRef<Map<string, HTMLDivElement>>(new Map());
  const closeTimerRef = React.useRef<number | null>(null);
  const programmaticScrollRef = React.useRef<number | null>(null);

  const [look, setLook] = React.useState<LookVariant>("raised");
  const [activeId, setActiveId] = React.useState<string>("turn-5");
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [pinned, setPinned] = React.useState<boolean>(false);
  const [hoveredItemId, setHoveredItemId] = React.useState<string | null>(null);

  // Start near the bottom (Turn 5) just like Mizzle's showcase screenshot
  React.useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight - el.clientHeight;
  }, []);

  React.useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (programmaticScrollRef.current)
        window.clearTimeout(programmaticScrollRef.current);
    };
  }, []);

  const handleScroll = React.useCallback(() => {
    if (programmaticScrollRef.current) return;
    const container = scrollRef.current;
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    if (scrollTop + clientHeight >= scrollHeight - 16) {
      setActiveId(TRANSCRIPT[TRANSCRIPT.length - 1].id);
      return;
    }
    if (scrollTop <= 16) {
      setActiveId(TRANSCRIPT[0].id);
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const anchorY = containerRect.top + clientHeight * 0.42;

    let closestId = TRANSCRIPT[0].id;
    let bestScore = Number.POSITIVE_INFINITY;

    for (const turn of TRANSCRIPT) {
      const node = turnRefs.current.get(turn.id);
      if (!node) continue;
      const rect = node.getBoundingClientRect();
      // Prefer turns whose top has already passed or is closest to reading anchor
      const dist = Math.abs(rect.top - anchorY);
      if (dist < bestScore) {
        bestScore = dist;
        closestId = turn.id;
      }
    }
    setActiveId(closestId);
  }, []);

  const jumpToTurn = (turnId: string) => {
    const container = scrollRef.current;
    const target = turnRefs.current.get(turnId);
    if (!container || !target) return;

    setActiveId(turnId);
    if (programmaticScrollRef.current) {
      window.clearTimeout(programmaticScrollRef.current);
    }

    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const nextTop =
      container.scrollTop + (targetRect.top - containerRect.top) - 24;

    container.scrollTo({
      top: Math.max(0, nextTop),
      behavior: "smooth",
    });

    programmaticScrollRef.current = window.setTimeout(() => {
      programmaticScrollRef.current = null;
    }, 450);

    if (!pinned) {
      setIsOpen(false);
    }
  };

  const openPanel = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsOpen(true);
  };

  const scheduleClosePanel = () => {
    if (pinned) return;
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setIsOpen(false);
      setHoveredItemId(null);
    }, 110);
  };

  const panelVisible = isOpen || pinned;

  const popoverSurfaceClass =
    look === "raised"
      ? "border border-neutral-200/80 bg-white shadow-[0_14px_36px_-8px_rgba(0,0,0,0.12),0_2px_6px_rgba(0,0,0,0.04)] dark:border-neutral-700/80 dark:bg-neutral-900 dark:shadow-[0_16px_40px_-8px_rgba(0,0,0,0.65)]"
      : look === "inset"
        ? "border border-neutral-300/75 bg-neutral-50/95 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] backdrop-blur-md dark:border-neutral-700 dark:bg-neutral-900/95"
        : "border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950";

  return (
    <div className="mx-auto flex w-full max-w-[490px] flex-col gap-3">
      {/* Top controls: Mizzle Look switcher + Pin outline toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={LOOKS}
          value={look}
          onChange={setLook}
          ariaLabel="Outline 风格"
        />
        <button
          type="button"
          onClick={() => setPinned((p) => !p)}
          className={cn(
            "cursor-pointer rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors",
            pinned
              ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
              : "border-neutral-200/90 bg-white text-neutral-600 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:text-white",
          )}
        >
          {pinned ? "取消固定大纲" : "固定展开大纲"}
        </button>
      </div>

      {/* Transcript Card */}
      <div className="relative h-[372px] w-full overflow-hidden rounded-[22px] border border-neutral-200/90 bg-[#efefef] dark:border-neutral-800 dark:bg-[#141416]">
        {/* Top soft fade mask echoing Mizzle's scrolling chat edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-8 bg-gradient-to-b from-[#efefef] via-[#efefef]/75 to-transparent dark:from-[#141416] dark:via-[#141416]/75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-6 bg-gradient-to-t from-[#efefef] to-transparent dark:from-[#141416]"
        />

        {/* Scrollable Transcript */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="no-scrollbar h-full overflow-y-auto px-6 py-6 pr-11"
        >
          <div className="flex flex-col gap-5">
            {TRANSCRIPT.map((turn) => (
              <div
                key={turn.id}
                ref={(el) => {
                  if (el) turnRefs.current.set(turn.id, el);
                  else turnRefs.current.delete(turn.id);
                }}
                className="flex flex-col gap-4"
              >
                {/* User question bubble */}
                <div className="flex justify-end">
                  <div className="max-w-[78%] rounded-[20px] rounded-br-[6px] bg-[#141414] px-4 py-2.5 text-[14px] leading-[1.48] text-white dark:bg-neutral-100 dark:text-neutral-950">
                    {turn.question}
                  </div>
                </div>

                {/* Assistant response paragraphs */}
                <div className="flex flex-col gap-3 text-[14px] leading-[1.6] text-neutral-800 dark:text-neutral-200">
                  {turn.answers.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Edge Tick Mark Rail + Hover Fan-Out Popover */}
        <div
          onMouseEnter={openPanel}
          onMouseLeave={scheduleClosePanel}
          className="absolute top-1/2 right-2.5 z-20 -translate-y-1/2"
        >
          {/* Resting edge rail */}
          <button
            type="button"
            aria-label="Open transcript outline"
            aria-expanded={panelVisible}
            onClick={() => setIsOpen((v) => !v)}
            className="flex cursor-pointer flex-col items-end gap-[11px] rounded-lg px-2 py-3 outline-none"
          >
            {TRANSCRIPT.map((turn) => {
              const active = turn.id === activeId;
              return (
                <motion.span
                  key={turn.id}
                  animate={{
                    width: active ? 13 : 6,
                    opacity: active ? 1 : 0.45,
                  }}
                  transition={{ type: "spring", stiffness: 460, damping: 32 }}
                  className={cn(
                    "block h-[2px] rounded-full transition-colors",
                    active
                      ? "bg-neutral-700 dark:bg-neutral-100"
                      : "bg-neutral-500 dark:bg-neutral-400",
                  )}
                />
              );
            })}
          </button>

          {/* Hover fan-out floating outline card */}
          <AnimatePresence>
            {panelVisible && (
              <motion.nav
                aria-label="Transcript outline"
                initial={{ opacity: 0, scale: 0.96, x: 8 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.96, x: 8 }}
                transition={{
                  type: "spring",
                  stiffness: 460,
                  damping: 34,
                  mass: 0.7,
                }}
                onMouseLeave={() => setHoveredItemId(null)}
                className={cn(
                  "absolute top-1/2 right-0 w-[378px] max-w-[calc(100vw-80px)] -translate-y-1/2 rounded-[16px] p-1.5",
                  popoverSurfaceClass,
                )}
              >
                <div className="flex flex-col">
                  {TRANSCRIPT.map((turn) => {
                    const active = turn.id === activeId;
                    const hovered = turn.id === hoveredItemId;
                    return (
                      <button
                        key={turn.id}
                        type="button"
                        aria-current={active ? "location" : undefined}
                        onMouseEnter={() => setHoveredItemId(turn.id)}
                        onFocus={() => setHoveredItemId(turn.id)}
                        onClick={() => jumpToTurn(turn.id)}
                        className="relative flex h-[34px] w-full cursor-pointer items-center justify-between gap-3 rounded-[9px] px-3 text-left text-[13px] outline-none select-none"
                      >
                        {hovered && (
                          <motion.span
                            layoutId={hoverPillId}
                            transition={{
                              type: "spring",
                              stiffness: 520,
                              damping: 38,
                            }}
                            className="pointer-events-none absolute inset-0 rounded-[9px] bg-neutral-100 dark:bg-neutral-800/90"
                          />
                        )}
                        <span
                          className={cn(
                            "relative z-10 truncate transition-colors",
                            active
                              ? "font-medium text-neutral-950 dark:text-white"
                              : hovered
                                ? "text-neutral-900 dark:text-neutral-100"
                                : "text-neutral-500 dark:text-neutral-400",
                          )}
                        >
                          {turn.question}
                        </span>
                        <motion.span
                          aria-hidden="true"
                          animate={{
                            width: active ? 13 : 6,
                          }}
                          transition={{
                            type: "spring",
                            stiffness: 460,
                            damping: 32,
                          }}
                          className={cn(
                            "relative z-10 block h-[2px] shrink-0 rounded-full transition-colors",
                            active
                              ? "bg-neutral-700 dark:bg-neutral-100"
                              : hovered
                                ? "bg-neutral-500 dark:bg-neutral-300"
                                : "bg-neutral-400/65 dark:bg-neutral-600",
                          )}
                        />
                      </button>
                    );
                  })}
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </div>

      <p className="text-center text-[11.5px] text-neutral-400 dark:text-neutral-500">
        滚动对话观察右缘刻度长度随阅读进度变化，悬停右缘刻度轨扇出完整问题大纲并点击跳转
      </p>
    </div>
  );
}
