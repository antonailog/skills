import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqFrameItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqFramesProps {
  items: readonly FaqFrameItem[];
  openId: string | null;
  onOpenChange: (nextId: string | null) => void;
  /** How far the frame's height runs past the answer as it opens (0–16px). */
  bounce?: number;
  /** While one is open, the closed frames step back. */
  dim?: boolean;
  /** Surface appearance matching Bencho's Light / Dark fill switch. */
  fill?: "light" | "dark" | "auto";
  className?: string;
}

function FaqFrameRow({
  item,
  isOpen,
  isDimmed,
  bounce,
  fill,
  onToggle,
}: {
  item: FaqFrameItem;
  isOpen: boolean;
  isDimmed: boolean;
  bounce: number;
  fill: "light" | "dark" | "auto";
  onToggle: () => void;
}) {
  const sizerRef = React.useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = React.useState<number>(0);
  const [hovered, setHovered] = React.useState(false);

  React.useLayoutEffect(() => {
    const el = sizerRef.current;
    if (!el) return;
    const measure = () => {
      setMeasuredHeight(el.scrollHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [item.answer]);

  const cardSurface =
    fill === "light"
      ? "bg-white text-neutral-900 ring-1 ring-black/[0.04] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      : fill === "dark"
        ? "bg-[#1a1a1c] text-neutral-100 ring-1 ring-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
        : "bg-white text-neutral-900 ring-1 ring-black/[0.04] shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:bg-[#1a1a1c] dark:text-neutral-100 dark:ring-white/[0.08] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)]";

  const answerTextColor =
    fill === "light"
      ? "text-neutral-500"
      : fill === "dark"
        ? "text-neutral-400"
        : "text-neutral-500 dark:text-neutral-400";

  const chevronColor = isOpen
    ? fill === "light"
      ? "text-neutral-900"
      : fill === "dark"
        ? "text-neutral-100"
        : "text-neutral-900 dark:text-neutral-100"
    : fill === "light"
      ? "text-neutral-400"
      : fill === "dark"
        ? "text-neutral-500"
        : "text-neutral-400 dark:text-neutral-500";

  const targetOpacity = isDimmed ? (hovered ? 0.78 : 0.44) : 1;
  const targetScale = isDimmed ? (hovered ? 0.992 : 0.985) : 1;

  const clampedBounce = Math.max(0, Math.min(16, bounce));
  const openHeightTarget =
    measuredHeight > 0
      ? clampedBounce > 0
        ? [0, measuredHeight + clampedBounce, measuredHeight]
        : [0, measuredHeight]
      : "auto";

  return (
    <motion.div
      animate={{
        opacity: targetOpacity,
        scale: targetScale,
      }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "overflow-hidden rounded-[18px] transition-shadow duration-200",
        cardSurface,
        isOpen &&
          (fill === "dark"
            ? "shadow-[0_4px_16px_rgba(0,0,0,0.4)]"
            : "shadow-[0_2px_10px_rgba(0,0,0,0.045)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.4)]"),
      )}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={`bencho-faq-panel-${item.id}`}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-[16.5px] text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset"
      >
        <span className="text-[14.5px] leading-snug font-medium tracking-[-0.012em]">
          {item.question}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
          className={cn("shrink-0 transition-colors duration-200", chevronColor)}
        >
          <ChevronDown className="size-4" strokeWidth={1.85} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={`bencho-faq-panel-${item.id}`}
            role="region"
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: openHeightTarget,
              opacity: 1,
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: { duration: 0.22, ease: [0.4, 0, 0.2, 1] },
            }}
            transition={{
              height:
                clampedBounce > 0 && Array.isArray(openHeightTarget)
                  ? {
                      duration: 0.42,
                      times: [0, 0.62, 1],
                      ease: [
                        [0.22, 1, 0.36, 1],
                        [0.33, 1, 0.68, 1],
                      ],
                    }
                  : { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.2, ease: "easeOut" },
            }}
            className="overflow-hidden"
          >
            <motion.div
              initial={{ y: -4 }}
              animate={{ y: 0 }}
              exit={{ y: -3 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "px-5 pt-0.5 pb-[18px] text-[13.5px] leading-[1.55]",
                answerTextColor,
              )}
            >
              {item.answer}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offscreen same-width sizer so measuredHeight is always exact before first open */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-0 overflow-hidden opacity-0"
      >
        <div
          ref={sizerRef}
          className="px-5 pt-0.5 pb-[18px] text-[13.5px] leading-[1.55]"
        >
          {item.answer}
        </div>
      </div>
    </motion.div>
  );
}

export function FaqFrames({
  items,
  openId,
  onOpenChange,
  bounce = 3,
  dim = false,
  fill = "auto",
  className,
}: FaqFramesProps) {
  const hasOpen = openId !== null;

  return (
    <div className={cn("flex w-full max-w-[392px] flex-col gap-1.5", className)}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <FaqFrameRow
            key={item.id}
            item={item}
            isOpen={isOpen}
            isDimmed={dim && hasOpen && !isOpen}
            bounce={bounce}
            fill={fill}
            onToggle={() => onOpenChange(isOpen ? null : item.id)}
          />
        );
      })}
    </div>
  );
}
