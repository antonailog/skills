import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState, type ButtonHTMLAttributes, type KeyboardEvent } from "react";

import { cn } from "@/lib/utils";
import "./style.css";

const FRAME_OFFSET = -30;
const FRAMES_VISIBLE_LENGTH = 3;

function clamp(val: number, [min, max]: [number, number]): number {
  return Math.min(Math.max(val, min), max);
}

export interface Review {
  author: string;
  body: string;
  id: string | number;
  title: string;
}

interface SmoothButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  shape?: "pill" | "default";
  size?: "icon-sm" | "default";
  variant?: "ghost" | "default";
}

function SmoothButton({
  className,
  shape = "default",
  size = "default",
  variant = "default",
  ...props
}: SmoothButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex cursor-pointer items-center justify-center transition-all active:scale-95 disabled:pointer-events-none",
        shape === "pill" ? "rounded-full" : "rounded-md",
        size === "icon-sm" ? "size-7" : "h-9 px-4",
        variant === "ghost" && "hover:bg-foreground/10",
        className,
      )}
      {...props}
    />
  );
}

interface ReviewCardProps {
  activeIndex: number;
  index: number;
  onSelect: () => void;
  review: Review;
  totalCards: number;
}

function ReviewCard({
  review,
  index,
  activeIndex,
  totalCards,
  onSelect,
}: ReviewCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const offsetIndex = index - activeIndex;

  // Same logic as time-machine
  const blur = activeIndex > index ? 2 : 0;
  const opacity = activeIndex > index ? 0 : 1;
  const scale = shouldReduceMotion
    ? 1
    : clamp(1 - offsetIndex * 0.08, [0.08, 2]);
  const y = shouldReduceMotion
    ? 0
    : clamp(offsetIndex * FRAME_OFFSET, [
        FRAME_OFFSET * FRAMES_VISIBLE_LENGTH,
        Number.POSITIVE_INFINITY,
      ]);

  const isActive = index === activeIndex;
  const isBehind = offsetIndex > 0 && offsetIndex <= FRAMES_VISIBLE_LENGTH;

  return (
    <motion.figure
      animate={{
        scale,
        transition: {
          damping: 20,
          duration: 0.25,
          mass: 0.5,
          stiffness: 250,
          type: "spring" as const,
        },
        y,
      }}
      className={cn(
        "absolute left-1/2 w-[calc(100%-2rem)] max-w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-foreground/10 bg-background/85 p-4 shadow-lg backdrop-blur-md sm:p-6",
        isBehind && "cursor-pointer",
      )}
      initial={false}
      onClick={isBehind ? onSelect : undefined}
      style={{
        borderWidth: 1 / scale,
        filter: `blur(${blur}px)`,
        opacity,
        pointerEvents: isActive || isBehind ? "auto" : "none",
        top: "54%",
        transitionDuration: shouldReduceMotion ? "0ms" : "250ms",
        transitionProperty: "opacity, filter",
        transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
        willChange: "opacity, filter, transform",
        zIndex: totalCards - index,
      }}
    >
      <blockquote className="relative">
        <div className="pointer-events-none absolute -top-1 -left-2 text-4xl leading-none text-foreground/10 dark:text-foreground/5">
          &ldquo;
        </div>
        <p className="relative text-sm leading-relaxed text-foreground/80">
          {review.body}
        </p>
      </blockquote>
      <figcaption className="mt-4 flex items-center gap-2 border-t border-foreground/5 pt-4">
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-foreground">
            {review.author}
          </span>
          <span className="text-xs text-foreground/50">{review.title}</span>
        </div>
      </figcaption>
    </motion.figure>
  );
}

interface NavigationButtonProps {
  direction: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}

function NavigationButton({
  direction,
  onClick,
  disabled,
}: NavigationButtonProps) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;

  return (
    <SmoothButton
      aria-label={direction === "prev" ? "Previous review" : "Next review"}
      className="relative z-0 size-7 border-[0.5px] border-foreground/10 bg-background/50 backdrop-blur-sm disabled:opacity-30 dark:border-foreground/10 dark:bg-foreground/5"
      disabled={disabled}
      onClick={onClick}
      shape="pill"
      size="icon-sm"
      type="button"
      variant="ghost"
    >
      <Icon className="size-3.5 text-foreground/60" />
    </SmoothButton>
  );
}

export interface ReviewsCarouselProps {
  autoPlay?: boolean;
  autoPlayInterval?: number;
  className?: string;
  excludeIds?: (string | number)[];
  height?: string;
  reviews: Review[];
  showIndicators?: boolean;
  showNavigation?: boolean;
}

export default function ReviewsCarousel({
  reviews,
  className = "",
  height = "340px",
  excludeIds = [],
  showIndicators = true,
  showNavigation = true,
  autoPlay = false,
  autoPlayInterval = 5000,
}: ReviewsCarouselProps) {
  const filteredReviews = useMemo(() => {
    if (excludeIds.length === 0) {
      return reviews;
    }

    const excludeSet = new Set(excludeIds);
    const reviewsLength = reviews.length;
    const results: typeof reviews = [];

    for (let i = 0; i < reviewsLength; i++) {
      const review = reviews[i];
      if (!excludeSet.has(review.id)) {
        results.push(review);
      }
    }

    return results;
  }, [reviews, excludeIds]);

  const maxIndex = filteredReviews.length - 1;
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!autoPlay || maxIndex < 0) {
      return;
    }

    const interval = setInterval(() => {
      setActiveIndex((prevIndex) => {
        if (prevIndex >= maxIndex) {
          return 0;
        }
        return prevIndex + 1;
      });
    }, autoPlayInterval);

    return () => {
      clearInterval(interval);
    };
  }, [autoPlay, autoPlayInterval, maxIndex]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActiveIndex((i) => clamp(i - 1, [0, maxIndex]));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setActiveIndex((i) => clamp(i + 1, [0, maxIndex]));
    }
  };

  const goToPrevious = () => {
    setActiveIndex((prevIndex) => {
      if (prevIndex > 0) {
        return prevIndex - 1;
      }
      return prevIndex;
    });
  };

  const goToNext = () => {
    setActiveIndex((prevIndex) => {
      const newIndex = prevIndex + 1;
      return newIndex <= maxIndex ? newIndex : prevIndex;
    });
  };

  if (filteredReviews.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "smoothui-reviews-carousel-root relative mx-auto w-full max-w-4xl outline-none focus-visible:ring-2 focus-visible:ring-ring/40 rounded-xl",
        className,
      )}
      onKeyDown={handleKeyDown}
      role="region"
      aria-label="Reviews carousel"
      tabIndex={0}
      style={{ height }}
    >
      {/* Stack of cards - using grid-stack pattern */}
      <div className="relative h-full w-full py-8">
        <div className="grid h-full w-full place-items-center">
          {filteredReviews.map((review: Review, index: number) => (
            <ReviewCard
              activeIndex={activeIndex}
              index={index}
              key={review.id}
              onSelect={() => setActiveIndex(index)}
              review={review}
              totalCards={filteredReviews.length}
            />
          ))}
        </div>
      </div>

      {/* Navigation buttons */}
      {showNavigation || showIndicators ? (
        <div className="absolute bottom-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2">
          {showNavigation ? (
            <NavigationButton
              direction="prev"
              disabled={activeIndex <= 0}
              onClick={goToPrevious}
            />
          ) : null}
          {showIndicators ? (
            <div className="flex items-center gap-2">
              {filteredReviews.map((review: Review, index: number) => (
                <button
                  aria-label={`Go to review ${index + 1}`}
                  className={cn(
                    "h-2 cursor-pointer rounded-full transition-[width,background-color,opacity] duration-200",
                    index === activeIndex
                      ? "w-8 bg-(--smoothui-reviews-carousel-brand)"
                      : "w-2 bg-(--smoothui-reviews-carousel-brand)/30 hover:bg-(--smoothui-reviews-carousel-brand)/55",
                  )}
                  key={review.id}
                  onClick={() => {
                    setActiveIndex(index);
                  }}
                  type="button"
                />
              ))}
            </div>
          ) : null}
          {showNavigation ? (
            <NavigationButton
              direction="next"
              disabled={activeIndex === maxIndex}
              onClick={goToNext}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
