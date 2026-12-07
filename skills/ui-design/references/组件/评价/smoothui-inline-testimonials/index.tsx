// 来源: https://smoothui.dev/docs/components/inline-testimonials | 许可证: MIT (educlopez/smoothui LICENSE)
// 移植调整: 将 SmoothUI 的 brand / smooth-100 令牌映射为带 smoothui-it- 前缀的本地 CSS 变量；提供「自由交互（悬停/点击）」与「受控展开预览」变体切换，便于查看浮卡定位与动效。

import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Star } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { FocusEvent } from "react";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import "./smoothui-inline-testimonials.css";

const TOKEN_PATTERN = /\{\{([\w-]+)\}\}/g;
const DEFAULT_AVATAR_SIZE = 22;
const CARD_AVATAR_MULTIPLIER = 2;
const CARD_WIDTH_PX = 288;
const EDGE_PADDING_PX = 8;
const CARD_GAP_PX = 8;
const ENTER_OFFSET_PX = 4;
const CLOSE_DELAY_MS = 140;
const STAR_COUNT = 5;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const SPRING = { bounce: 0.1, duration: 0.25, type: "spring" } as const;
const EXIT_TRANSITION = { duration: 0.15, ease: EASE_OUT } as const;
const INSTANT = { duration: 0 } as const;

type TextSegment =
  | { type: "text"; value: string }
  | { type: "token"; id: string };

type CardPosition = {
  left: number;
  originX: number;
  spaceAbove: number;
  spaceBelow: number;
  triggerBottom: number;
  triggerTop: number;
  width: number;
};

const parseSegments = (text: string): TextSegment[] => {
  const segments: TextSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(TOKEN_PATTERN)) {
    const [full, id] = match;
    const index = match.index ?? 0;
    if (index > lastIndex) {
      segments.push({ type: "text", value: text.slice(lastIndex, index) });
    }
    segments.push({ id, type: "token" });
    lastIndex = index + full.length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", value: text.slice(lastIndex) });
  }

  return segments;
};

export type Testimonial = {
  avatar: string;
  id: string;
  name: string;
  quote: string;
  rating?: number;
  role: string;
};

export type InlineTestimonialsProps = {
  avatarSize?: number;
  className?: string;
  onOpenChange?: (id: string | null) => void;
  openId?: string | null;
  testimonials: Testimonial[];
  text: string;
};

const useHoverDevice = () => {
  const [isHoverDevice, setIsHoverDevice] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    setIsHoverDevice(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) => {
      setIsHoverDevice(event.matches);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  return isHoverDevice;
};

const QuoteCard = ({
  avatarSize,
  cardId,
  testimonial,
}: {
  avatarSize: number;
  cardId: string;
  testimonial: Testimonial;
}) => (
  <div
    className={cn(
      "rounded-xl border border-foreground/10 bg-background p-4 text-left",
      "shadow-[0_1px_2px_rgb(0_0_0/0.05),0_14px_32px_-14px_rgb(0_0_0/0.28)]",
      "dark:border-foreground/15 dark:bg-(--smoothui-it-card-dark) dark:shadow-[0_1px_2px_rgb(0_0_0/0.4),0_14px_32px_-14px_rgb(0_0_0/0.7)]",
    )}
    id={cardId}
  >
    <div className="flex items-center gap-3">
      <img
        alt=""
        className="shrink-0 rounded-full bg-muted object-cover"
        height={avatarSize * CARD_AVATAR_MULTIPLIER}
        src={testimonial.avatar}
        style={{
          height: avatarSize * CARD_AVATAR_MULTIPLIER,
          width: avatarSize * CARD_AVATAR_MULTIPLIER,
        }}
        width={avatarSize * CARD_AVATAR_MULTIPLIER}
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">
          {testimonial.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {testimonial.role}
        </p>
      </div>
    </div>
    <blockquote className="mt-3 text-sm leading-relaxed text-foreground/80">
      {testimonial.quote}
    </blockquote>
    {testimonial.rating ? (
      <div
        aria-label={`Rated ${testimonial.rating} out of 5`}
        className="mt-3 flex items-center gap-0.5"
      >
        {Array.from({ length: STAR_COUNT }, (_, position) => {
          const filled = position < Math.round(testimonial.rating ?? 0);
          return (
            <Star
              aria-hidden="true"
              className={cn(
                "size-3.5",
                filled
                  ? "fill-foreground/75 text-foreground/75"
                  : "fill-transparent text-foreground/20",
              )}
              key={`${cardId}-star-${position}`}
            />
          );
        })}
      </div>
    ) : null}
  </div>
);

export const InlineTestimonials = ({
  text,
  testimonials,
  avatarSize = DEFAULT_AVATAR_SIZE,
  openId,
  onOpenChange,
  className,
}: InlineTestimonialsProps) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const isHoverDevice = useHoverDevice();
  const [internalOpenId, setInternalOpenId] = useState<string | null>(null);
  const [position, setPosition] = useState<CardPosition | null>(null);
  const [cardHeight, setCardHeight] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());
  const closeTimerRef = useRef<number | null>(null);

  const isControlled = openId !== undefined;
  const activeOpenId = isControlled ? openId : internalOpenId;

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  const commitOpenId = useCallback(
    (id: string | null) => {
      if (!isControlled) {
        setInternalOpenId(id);
      }
      onOpenChange?.(id);
    },
    [isControlled, onOpenChange],
  );

  const open = useCallback(
    (id: string) => {
      clearCloseTimer();
      commitOpenId(id);
    },
    [clearCloseTimer, commitOpenId],
  );

  const close = useCallback(() => {
    clearCloseTimer();
    commitOpenId(null);
  }, [clearCloseTimer, commitOpenId]);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      commitOpenId(null);
    }, CLOSE_DELAY_MS);
  }, [clearCloseTimer, commitOpenId]);

  const measure = useCallback((id: string) => {
    const container = containerRef.current;
    const trigger = triggerRefs.current.get(id);
    if (!(container && trigger)) {
      return;
    }
    const containerRect = container.getBoundingClientRect();
    const triggerRect = trigger.getBoundingClientRect();
    const width = Math.min(
      CARD_WIDTH_PX,
      Math.max(containerRect.width - EDGE_PADDING_PX * 2, 0),
    );
    const center =
      triggerRect.left - containerRect.left + triggerRect.width / 2;
    const maxLeft = Math.max(
      containerRect.width - width - EDGE_PADDING_PX,
      EDGE_PADDING_PX,
    );
    const left = Math.min(
      Math.max(center - width / 2, EDGE_PADDING_PX),
      maxLeft,
    );
    setPosition({
      left,
      originX: center - left,
      spaceAbove: triggerRect.top,
      spaceBelow: window.innerHeight - triggerRect.bottom,
      triggerBottom: triggerRect.bottom - containerRect.top,
      triggerTop: triggerRect.top - containerRect.top,
      width,
    });
  }, []);

  useEffect(() => {
    if (!activeOpenId) {
      return;
    }
    measure(activeOpenId);
    const remeasure = () => measure(activeOpenId);
    window.addEventListener("resize", remeasure);
    window.addEventListener("scroll", remeasure, true);
    return () => {
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("scroll", remeasure, true);
    };
  }, [activeOpenId, measure]);

  useEffect(() => {
    const node = cardRef.current;
    if (node) {
      setCardHeight(node.offsetHeight);
    }
  }, [activeOpenId, position]);

  useEffect(() => {
    if (!activeOpenId) {
      return;
    }
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }
      const trigger = triggerRefs.current.get(activeOpenId);
      close();
      trigger?.focus();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeOpenId, close]);

  const handleContainerBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && containerRef.current?.contains(next)) {
      return;
    }
    close();
  };

  const handleTriggerFocus = (
    event: FocusEvent<HTMLButtonElement>,
    id: string,
  ) => {
    if (event.currentTarget.matches(":focus-visible")) {
      open(id);
    }
  };

  const testimonialsById = new Map(
    testimonials.map((entry) => [entry.id, entry]),
  );
  const segments = parseSegments(text);
  const activeTestimonial = activeOpenId
    ? testimonialsById.get(activeOpenId)
    : undefined;

  const requiredSpace = cardHeight + EDGE_PADDING_PX;
  const flipUp = Boolean(
    position &&
      cardHeight > 0 &&
      position.spaceBelow < requiredSpace &&
      position.spaceAbove >= requiredSpace,
  );
  const enterOffset = flipUp ? ENTER_OFFSET_PX : -ENTER_OFFSET_PX;

  return (
    <div
      className={cn("relative leading-relaxed text-foreground/90", className)}
      onBlur={handleContainerBlur}
      ref={containerRef}
    >
      <p>
        {segments.map((segment, index) => {
          if (segment.type === "text") {
            return (
              <Fragment key={`text-${index}-${segment.value.slice(0, 8)}`}>
                {segment.value}
              </Fragment>
            );
          }

          const testimonial = testimonialsById.get(segment.id);
          if (!testimonial) {
            return null;
          }

          const isOpen = activeOpenId === testimonial.id;
          const cardId = `inline-testimonial-${testimonial.id}`;

          return (
            <button
              aria-controls={cardId}
              aria-expanded={isOpen}
              className={cn(
                "group mx-[0.12em] inline-flex cursor-pointer items-center gap-[0.32em] rounded-[0.3em] align-middle font-medium text-foreground outline-none",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              )}
              key={segment.id}
              onClick={() => (isOpen ? close() : open(testimonial.id))}
              onFocus={(event) => handleTriggerFocus(event, testimonial.id)}
              onMouseEnter={() => {
                if (isHoverDevice) {
                  open(testimonial.id);
                }
              }}
              onMouseLeave={() => {
                if (isHoverDevice) {
                  scheduleClose();
                }
              }}
              ref={(node) => {
                if (node) {
                  triggerRefs.current.set(testimonial.id, node);
                } else {
                  triggerRefs.current.delete(testimonial.id);
                }
              }}
              type="button"
            >
              <img
                alt=""
                className={cn(
                  "shrink-0 rounded-full bg-muted object-cover ring-1 transition-[box-shadow] duration-150 ease-out",
                  isOpen
                    ? "ring-(--smoothui-it-brand)/60"
                    : "ring-foreground/15",
                )}
                height={avatarSize}
                src={testimonial.avatar}
                style={{ height: avatarSize, width: avatarSize }}
                width={avatarSize}
              />
              <span
                className={cn(
                  "border-b-[1.5px] pb-[0.08em] leading-none transition-colors duration-150 ease-out",
                  isOpen
                    ? "border-(--smoothui-it-brand)"
                    : "border-foreground/25 group-hover:border-foreground/50",
                )}
              >
                {testimonial.name}
              </span>
            </button>
          );
        })}
      </p>
      <AnimatePresence>
        {activeTestimonial && position ? (
          <motion.div
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={cn("absolute z-20", flipUp ? "pb-2" : "pt-2")}
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: INSTANT }
                : {
                    opacity: 0,
                    scale: 0.97,
                    transition: EXIT_TRANSITION,
                    y: enterOffset,
                  }
            }
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.97, y: enterOffset }
            }
            key="inline-testimonial-popover"
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleClose}
            ref={cardRef}
            style={{
              left: position.left,
              top: flipUp
                ? position.triggerTop - cardHeight
                : position.triggerBottom,
              transformOrigin: `${position.originX}px ${
                flipUp ? `${cardHeight - CARD_GAP_PX}px` : `${CARD_GAP_PX}px`
              }`,
              width: position.width,
            }}
            transition={shouldReduceMotion ? INSTANT : SPRING}
          >
            <QuoteCard
              avatarSize={avatarSize}
              cardId={`inline-testimonial-${activeTestimonial.id}`}
              testimonial={activeTestimonial}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};

const DEMO_TESTIMONIALS: Testimonial[] = [
  {
    id: "claire",
    name: "Claire Moreau",
    role: "Staff Designer, Linear",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
    quote:
      "We replaced an entire wall of cards with three inline mentions in our product story. Dwell time went up and the page finally reads like a real essay.",
    rating: 5,
  },
  {
    id: "david",
    name: "David Park",
    role: "CTO, Raycast Labs",
    avatar:
      "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?auto=format&fit=crop&w=120&q=80",
    quote:
      "The hover bridge and spring timing feel completely effortless. It never flickers when moving from the trigger onto the quote card.",
    rating: 5,
  },
  {
    id: "nina",
    name: "Nina Patel",
    role: "Founder, Craftnote",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80",
    quote:
      "Keyboard focus, Escape dismissal, and touch tap all worked out of the box. Our launch post had zero layout shift.",
    rating: 4,
  },
];

const DEMO_TEXT =
  "Design teams use our motion primitives to ship interfaces that feel calm and intentional. As {{claire}} shared after rebuilding their launch page, weaving customer voices directly into the narrative keeps readers in flow. Engineers like {{david}} appreciate the tactile hover bridge and zero-flicker popover physics, while founders such as {{nina}} rely on the accessible keyboard and touch support out of the box.";

const MODES = [
  { key: "interactive", label: "悬停 / 点击交互" },
  { key: "claire", label: "展开 Claire" },
  { key: "david", label: "展开 David" },
] as const;

type ModeKey = (typeof MODES)[number]["key"];

export default function SmoothuiInlineTestimonialsDemo() {
  const [mode, setMode] = useState<ModeKey>("interactive");

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <VariantTabs
          items={MODES}
          value={mode}
          onChange={setMode}
          ariaLabel="展示模式"
        />
        <span className="text-xs text-muted-foreground">悬停或点击高亮人名</span>
      </div>
      <div className="flex min-h-[270px] w-full items-start justify-center px-2 pt-4 pb-32 sm:px-4">
        <InlineTestimonials
          className="max-w-lg text-[17px] leading-[1.85]"
          text={DEMO_TEXT}
          testimonials={DEMO_TESTIMONIALS}
          openId={mode === "interactive" ? undefined : mode}
          onOpenChange={(id) => {
            if (mode !== "interactive" && id === null) {
              setMode("interactive");
            }
          }}
        />
      </div>
    </div>
  );
}
