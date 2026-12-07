// 自建仿制：参考 https://bencho.dev/blocks/selection-actions，不是原作代码
import { useState, useRef, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  MessageCircle,
  Lightbulb,
  ChevronRight,
  ChevronLeft,
  Minimize2,
  Sparkles,
  Check,
  RotateCcw,
  Undo2,
  Copy,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const INITIAL_PREFIX = "Pistachio holds the top slot all weekend. ";
const INITIAL_SELECTED =
  "Churn it first thing Saturday so the batch has time to firm up before the afternoon rush.";

const IMPROVE_VARIANTS = [
  "Spin a fresh batch early Saturday morning so it sets cleanly before the afternoon rush.",
  "Churn the base first thing Saturday to give it a firm, scoop-ready texture by afternoon.",
];

const SHORTEN_VARIANTS = [
  "Churn early Saturday so it firms up before the afternoon rush.",
  "Churn Saturday morning so it sets before the rush.",
];

const FRIENDLY_VARIANTS = [
  "Give it an early Saturday churn so every scoop is nicely set when the afternoon crowd arrives.",
  "Start churning Saturday morning so the batch is perfectly firm for the afternoon rush.",
];

type ActionType = "explain" | "improve" | "shorten" | "tone";

type PanelPhase =
  | { kind: "bar"; page: 0 | 1 }
  | { kind: "thinking"; action: ActionType }
  | { kind: "explain"; text: string }
  | { kind: "rewritten"; action: Exclude<ActionType, "explain">; previousText: string };

const THINK_MS = 900;

function generateDynamicExplanation(segment: string): string {
  if (segment === INITIAL_SELECTED) {
    return "Gelato and ice cream need several hours of blast-chilling after churning to stabilize fat crystals and tighten texture—starting early Saturday ensures clean scoops when peak afternoon traffic hits.";
  }
  const trimmed = segment.trim();
  if (trimmed.toLowerCase().includes("pistachio")) {
    return "Highlights pistachio as the weekend's top-performing flavor, signaling priority prep volume and prime display placement.";
  }
  return `Explains the operational reasoning behind "${trimmed.length > 64 ? trimmed.slice(0, 64) + "…" : trimmed}" so staff know the timing constraint and expected outcome.`;
}

function generateDynamicRewrite(
  segment: string,
  action: Exclude<ActionType, "explain">,
  attempt: number,
): string {
  const isDefault =
    segment === INITIAL_SELECTED ||
    IMPROVE_VARIANTS.includes(segment) ||
    SHORTEN_VARIANTS.includes(segment) ||
    FRIENDLY_VARIANTS.includes(segment);

  if (isDefault) {
    if (action === "improve") {
      return IMPROVE_VARIANTS[attempt % IMPROVE_VARIANTS.length];
    }
    if (action === "shorten") {
      return SHORTEN_VARIANTS[attempt % SHORTEN_VARIANTS.length];
    }
    return FRIENDLY_VARIANTS[attempt % FRIENDLY_VARIANTS.length];
  }

  const trimmed = segment.trim();
  if (action === "shorten") {
    const words = trimmed.split(/\s+/);
    if (words.length > 5) {
      return words.slice(0, Math.max(4, Math.ceil(words.length * 0.68))).join(" ") + ".";
    }
    return trimmed;
  }
  if (action === "tone") {
    return trimmed.replace(/\.$/, "") + " — ready right on time.";
  }
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).replace(/\.$/, "") + " seamlessly.";
}

export default function BenchoSelectionActionsDemo() {
  const [fullText, setFullText] = useState(INITIAL_PREFIX + INITIAL_SELECTED);
  const [selectionRange, setSelectionRange] = useState<{ start: number; end: number } | null>({
    start: INITIAL_PREFIX.length,
    end: (INITIAL_PREFIX + INITIAL_SELECTED).length,
  });
  const [phase, setPhase] = useState<PanelPhase>({ kind: "bar", page: 0 });
  const [rewriteKey, setRewriteKey] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [copied, setCopied] = useState(false);

  const paragraphRef = useRef<HTMLParagraphElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const selectedText = selectionRange
    ? fullText.slice(selectionRange.start, selectionRange.end)
    : "";

  const handleMouseUpOnText = useCallback(() => {
    const container = paragraphRef.current;
    if (!container) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;

    const range = sel.getRangeAt(0);
    if (!container.contains(range.commonAncestorContainer)) return;

    // Compute plain-text offsets inside paragraphRef
    const preRange = document.createRange();
    preRange.selectNodeContents(container);
    preRange.setEnd(range.startContainer, range.startOffset);
    const start = preRange.toString().length;
    const selectedStr = range.toString();
    const end = start + selectedStr.length;

    if (selectedStr.trim().length >= 3 && end <= fullText.length) {
      clearTimer();
      sel.removeAllRanges();
      setSelectionRange({ start, end });
      setPhase({ kind: "bar", page: 0 });
    }
  }, [clearTimer, fullText.length]);

  const runAction = useCallback(
    (action: ActionType, isRetry = false) => {
      if (!selectionRange) return;
      clearTimer();
      const targetText = fullText.slice(selectionRange.start, selectionRange.end);
      setPhase({ kind: "thinking", action });

      const nextAttempt = isRetry ? attemptCount + 1 : attemptCount;
      if (isRetry) setAttemptCount(nextAttempt);

      timerRef.current = window.setTimeout(() => {
        if (action === "explain") {
          setPhase({
            kind: "explain",
            text: generateDynamicExplanation(targetText),
          });
          return;
        }

        const rewritten = generateDynamicRewrite(targetText, action, nextAttempt);
        const before = fullText.slice(0, selectionRange.start);
        const after = fullText.slice(selectionRange.end);
        const nextFull = before + rewritten + after;

        setFullText(nextFull);
        setSelectionRange({
          start: selectionRange.start,
          end: selectionRange.start + rewritten.length,
        });
        setRewriteKey((k) => k + 1);
        setPhase({
          kind: "rewritten",
          action,
          previousText: targetText,
        });
      }, THINK_MS);
    },
    [attemptCount, clearTimer, fullText, selectionRange],
  );

  const handleRevert = useCallback(() => {
    if (phase.kind !== "rewritten" || !selectionRange) return;
    const before = fullText.slice(0, selectionRange.start);
    const after = fullText.slice(selectionRange.end);
    const restored = phase.previousText;
    setFullText(before + restored + after);
    setSelectionRange({
      start: selectionRange.start,
      end: selectionRange.start + restored.length,
    });
    setRewriteKey((k) => k + 1);
    setPhase({ kind: "bar", page: 0 });
  }, [fullText, phase, selectionRange]);

  const handleAccept = useCallback(() => {
    setSelectionRange(null);
    setPhase({ kind: "bar", page: 0 });
  }, []);

  const handleReset = useCallback(() => {
    clearTimer();
    setFullText(INITIAL_PREFIX + INITIAL_SELECTED);
    setSelectionRange({
      start: INITIAL_PREFIX.length,
      end: (INITIAL_PREFIX + INITIAL_SELECTED).length,
    });
    setAttemptCount(0);
    setRewriteKey((k) => k + 1);
    setPhase({ kind: "bar", page: 0 });
  }, [clearTimer]);

  const handleCopyExplanation = useCallback((text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }, []);

  const beforeText = selectionRange ? fullText.slice(0, selectionRange.start) : fullText;
  const afterText = selectionRange ? fullText.slice(selectionRange.end) : "";
  const isThinking = phase.kind === "thinking";

  const thinkingLabel =
    phase.kind === "thinking"
      ? phase.action === "explain"
        ? "Explaining"
        : phase.action === "improve"
          ? "Improving"
          : phase.action === "shorten"
            ? "Shortening"
            : "Adjusting tone"
      : "";

  return (
    <div
      className={cn(
        "relative flex min-h-[340px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border",
        "border-zinc-200/80 bg-[#f5f5f7] px-6 py-10 text-zinc-900",
        "dark:border-zinc-800 dark:bg-[#141416] dark:text-zinc-100",
      )}
    >
      {/* Document paragraph area */}
      <div className="relative flex w-full max-w-[430px] flex-col items-center">
        <p
          ref={paragraphRef}
          onMouseUp={handleMouseUpOnText}
          className={cn(
            "w-full text-[17px] leading-[1.7] font-normal tracking-[-0.01em] selection:bg-[#d8ddfb] selection:text-zinc-950 dark:selection:bg-indigo-500/35 dark:selection:text-zinc-50",
            selectionRange
              ? "text-[#63636a] dark:text-zinc-400"
              : "text-zinc-800 dark:text-zinc-200",
          )}
        >
          {beforeText}
          {selectionRange && (
            <motion.span
              key={`sel-${rewriteKey}-${selectionRange.start}`}
              initial={{ opacity: 0.45, filter: "blur(5px)" }}
              animate={{
                opacity: isThinking ? [0.7, 1, 0.7] : 1,
                filter: "blur(0px)",
              }}
              transition={
                isThinking
                  ? {
                      opacity: { duration: 1.1, repeat: Infinity, ease: "easeInOut" },
                      filter: { duration: 0.35 },
                    }
                  : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
              }
              className={cn(
                "rounded-[5px] px-[3px] py-[1px] text-[#111114] transition-colors duration-200",
                "bg-[#dce0fa] dark:bg-indigo-500/30 dark:text-zinc-50",
                "[box-decoration-break:clone] [-webkit-box-decoration-break:clone]",
              )}
            >
              {selectedText}
            </motion.span>
          )}
          {afterText}
        </p>

        {/* Floating contextual action pill / card */}
        <div className="mt-5 flex min-h-[56px] w-full items-start justify-center">
          <AnimatePresence mode="wait">
            {selectionRange ? (
              <motion.div
                key="floating-surface"
                layout
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
                }}
                exit={{
                  opacity: 0,
                  y: 4,
                  scale: 0.97,
                  transition: { duration: 0.12, ease: "easeOut" },
                }}
                transition={{
                  layout: { type: "spring", stiffness: 420, damping: 34 },
                }}
                className={cn(
                  "border bg-white text-zinc-900",
                  "border-black/[0.06] shadow-[0_6px_24px_-6px_rgba(0,0,0,0.09),0_1px_3px_rgba(0,0,0,0.04)]",
                  "dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-[0_10px_28px_rgba(0,0,0,0.5)]",
                  phase.kind === "explain"
                    ? "w-full rounded-2xl p-4 text-left"
                    : "inline-flex items-center rounded-full p-1.5",
                )}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {phase.kind === "bar" && phase.page === 0 && (
                    <motion.div
                      key="bar-page-0"
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0, transition: { duration: 0.14 } }}
                      exit={{ opacity: 0, x: -6, transition: { duration: 0.09 } }}
                      className="inline-flex items-center gap-0.5"
                      role="toolbar"
                      aria-label="Selection AI actions"
                    >
                      <button
                        type="button"
                        onClick={() => runAction("explain")}
                        className="flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-[14.5px] font-medium text-zinc-900 transition-colors hover:bg-zinc-100/90 active:scale-[0.98] dark:text-zinc-100 dark:hover:bg-zinc-800"
                      >
                        <MessageCircle
                          className="h-[16px] w-[16px] text-zinc-500 dark:text-zinc-400"
                          strokeWidth={1.75}
                        />
                        <span>Explain</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => runAction("improve")}
                        className="flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-[14.5px] font-medium text-zinc-900 transition-colors hover:bg-zinc-100/90 active:scale-[0.98] dark:text-zinc-100 dark:hover:bg-zinc-800"
                      >
                        <Lightbulb
                          className="h-[16px] w-[16px] text-zinc-500 dark:text-zinc-400"
                          strokeWidth={1.75}
                        />
                        <span>Improve</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPhase({ kind: "bar", page: 1 })}
                        aria-label="More actions"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100/90 hover:text-zinc-800 active:scale-95 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        <ChevronRight className="h-[16px] w-[16px]" strokeWidth={1.9} />
                      </button>
                    </motion.div>
                  )}

                  {phase.kind === "bar" && phase.page === 1 && (
                    <motion.div
                      key="bar-page-1"
                      initial={{ opacity: 0, x: 6 }}
                      animate={{ opacity: 1, x: 0, transition: { duration: 0.14 } }}
                      exit={{ opacity: 0, x: 6, transition: { duration: 0.09 } }}
                      className="inline-flex items-center gap-0.5"
                      role="toolbar"
                      aria-label="More selection AI actions"
                    >
                      <button
                        type="button"
                        onClick={() => setPhase({ kind: "bar", page: 0 })}
                        aria-label="Previous actions"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100/90 hover:text-zinc-800 active:scale-95 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        <ChevronLeft className="h-[16px] w-[16px]" strokeWidth={1.9} />
                      </button>

                      <button
                        type="button"
                        onClick={() => runAction("shorten")}
                        className="flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-[14.5px] font-medium text-zinc-900 transition-colors hover:bg-zinc-100/90 active:scale-[0.98] dark:text-zinc-100 dark:hover:bg-zinc-800"
                      >
                        <Minimize2
                          className="h-[15px] w-[15px] text-zinc-500 dark:text-zinc-400"
                          strokeWidth={1.75}
                        />
                        <span>Shorten</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => runAction("tone")}
                        className="flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-[14.5px] font-medium text-zinc-900 transition-colors hover:bg-zinc-100/90 active:scale-[0.98] dark:text-zinc-100 dark:hover:bg-zinc-800"
                      >
                        <Sparkles
                          className="h-[15px] w-[15px] text-zinc-500 dark:text-zinc-400"
                          strokeWidth={1.75}
                        />
                        <span>Friendly</span>
                      </button>
                    </motion.div>
                  )}

                  {phase.kind === "thinking" && (
                    <motion.div
                      key="thinking"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: 0.14 } }}
                      exit={{ opacity: 0, transition: { duration: 0.09 } }}
                      className="inline-flex items-center gap-2.5 px-3 py-1.5 text-zinc-700 dark:text-zinc-200"
                    >
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-500" />
                      </span>
                      <span className="text-[14px] font-medium">{thinkingLabel}…</span>
                    </motion.div>
                  )}

                  {phase.kind === "explain" && (
                    <motion.div
                      key="explain-card"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: 0.16 } }}
                      exit={{ opacity: 0, transition: { duration: 0.09 } }}
                      className="w-full"
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                          <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.8} />
                          <span>Explanation</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopyExplanation(phase.text)}
                            className="flex h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[11px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                          >
                            {copied ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-500" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPhase({ kind: "bar", page: 0 })}
                            aria-label="Close explanation"
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <motion.p
                        initial={{ opacity: 0, filter: "blur(4px)" }}
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                        className="text-[13.5px] leading-[1.6] text-zinc-600 dark:text-zinc-300"
                      >
                        {phase.text}
                      </motion.p>
                    </motion.div>
                  )}

                  {phase.kind === "rewritten" && (
                    <motion.div
                      key="rewritten-bar"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: 0.14 } }}
                      exit={{ opacity: 0, transition: { duration: 0.09 } }}
                      className="inline-flex items-center gap-0.5"
                    >
                      <button
                        type="button"
                        onClick={handleAccept}
                        className="flex cursor-pointer items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 py-1.5 text-[13.5px] font-medium text-white transition-colors hover:bg-zinc-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                        <span>Keep</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => runAction(phase.action, true)}
                        className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13.5px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.8} />
                        <span>Try again</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleRevert}
                        className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13.5px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        <Undo2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                        <span>Revert</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                key="idle-hint"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.16 } }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                className="flex items-center gap-2 pt-2 text-xs text-zinc-500 dark:text-zinc-400"
              >
                <span>划选上方任意文字唤出操作条，或</span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="cursor-pointer font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-400"
                >
                  恢复默认选区
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom-right subtle replay/reset control */}
      <button
        type="button"
        onClick={handleReset}
        title="重置文本与选区"
        className={cn(
          "absolute right-3.5 bottom-3.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-all",
          "border-black/[0.06] bg-white/90 text-zinc-500 shadow-xs hover:text-zinc-900",
          "dark:border-white/10 dark:bg-zinc-900/90 dark:text-zinc-400 dark:hover:text-zinc-100",
        )}
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
