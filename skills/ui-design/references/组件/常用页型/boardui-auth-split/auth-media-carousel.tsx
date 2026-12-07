// 来源：https://www.boardui.com/zh-hans/components/auth-card (MIT)
// 保留原作 4 阶段 3D 滚筒轮播（idle -> shrink -> slide -> enter）

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const CARD_SCALE = 0.82;
const ENTER_SCALE = 0.8;
const CARD_RADIUS = 24;

const PERSPECTIVE = 850;
const DEPTH = 220;
const TILT = 48;

const SHRINK_MS = 450;
const HOLD_MS = 200;
const SLIDE_MS = 700;
const GROW_MS = 500;

type Phase = "idle" | "shrink" | "slide" | "enter";

const NEXT_PHASE: Record<Phase, Phase> = {
  idle: "shrink",
  shrink: "slide",
  slide: "enter",
  enter: "idle",
};

export interface AuthMediaSlide {
  src: string;
  alt?: string;
}

export function AuthMediaCarousel({
  slides,
  interval = 3200,
  className,
}: {
  slides: AuthMediaSlide[];
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const count = slides.length;

  useEffect(() => {
    if (count < 2) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    const delay = {
      idle: interval,
      shrink: SHRINK_MS + HOLD_MS,
      slide: SLIDE_MS,
      enter: 20,
    }[phase];

    const timer = window.setTimeout(() => {
      if (phase === "slide") setIndex((current) => (current + 1) % count);
      setPhase(NEXT_PHASE[phase]);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [phase, count, interval]);

  return (
    <div
      style={{ perspective: `${PERSPECTIVE}px` }}
      className={cn("absolute inset-0 overflow-hidden bg-neutral-900", className)}
    >
      {slides.map((slide, slideIndex) => {
        const position = (slideIndex - index + count) % count;
        const current = position === 0;
        const upNext = position === 1;

        const transform = current
          ? phase === "slide"
            ? `translateX(-100%) translateZ(${-DEPTH}px) rotateY(${-TILT}deg) scale(${CARD_SCALE})`
            : phase === "shrink"
              ? `scale(${CARD_SCALE})`
              : phase === "enter"
                ? `scale(${ENTER_SCALE})`
                : "scale(1)"
          : upNext && phase === "slide"
            ? `scale(${ENTER_SCALE})`
            : `translateX(100%) translateZ(${-DEPTH}px) rotateY(${TILT}deg) scale(${ENTER_SCALE})`;

        const moving = current || (upNext && phase === "slide");

        return (
          <img
            key={slide.src}
            src={slide.src}
            alt={slide.alt ?? ""}
            aria-hidden={slide.alt ? undefined : true}
            loading={slideIndex === 0 ? "eager" : "lazy"}
            style={{
              transform,
              borderRadius: current && phase === "idle" ? 0 : CARD_RADIUS,
              transitionDuration:
                phase === "slide"
                  ? `${SLIDE_MS}ms`
                  : phase === "shrink"
                    ? `${SHRINK_MS}ms`
                    : `${GROW_MS}ms`,
            }}
            className={cn(
              "absolute inset-0 size-full object-cover",
              moving && phase !== "enter"
                ? "transition-[transform,border-radius] ease-in-out"
                : "transition-none",
            )}
          />
        );
      })}

      {slides.length > 1 ? (
        <div className="absolute inset-x-0 bottom-4 z-10 flex justify-center gap-1.5">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.src}
              type="button"
              aria-label={`Slide ${slideIndex + 1}`}
              onClick={() => {
                setIndex(slideIndex);
                setPhase("idle");
              }}
              className={cn(
                "h-1.5 cursor-pointer rounded-full bg-white transition-all duration-500 ease-out",
                slideIndex === index ? "w-5 opacity-95" : "w-1.5 opacity-45 hover:opacity-75",
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
