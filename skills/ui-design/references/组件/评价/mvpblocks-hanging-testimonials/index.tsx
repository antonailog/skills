// 来源: https://blocks.mvp-subha.me/docs/mainsections/testimonials | 许可证: BSD-3-Clause (subhadeeproy3902/mvpblocks LICENSE)
// 移植调整: 将 w-screen 与 window.innerWidth 改为基于容器 ResizeObserver 测量宽度与自适应抛物线垂度，适配候选页卡片宽度；顶部补充速度/暂停切换条。

import React, { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

export interface TestimonialItem {
  quote: string;
  highlightedText?: string;
  name: string;
  role: string;
  image: string;
}

export interface TestimonialsHangingCardsProps {
  title?: string;
  subtitle?: string;
  highlightSubtitle?: string;
  badgeSymbol?: string;
  testimonials?: TestimonialItem[];
  speed?: number; // pixels per second
  paused?: boolean;
  className?: string;
}

const defaultTestimonials: TestimonialItem[] = [
  {
    quote:
      "The sheer volume of deep-tech literature available physically is unparalleled. It's my absolute go-to sanctuary for researching",
    highlightedText: "systems architecture away from distracting screens.",
    name: "Alex Mercer",
    role: "Computer Science Senior",
    image:
      "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?auto=format&fit=crop&w=150&q=80",
  },
  {
    quote:
      "Having access to classic hardware manuals and modern robotics journals in one physical space has completely",
    highlightedText: "transformed my thesis research.",
    name: "Sarah Chen",
    role: "Robotics Engineering",
    image:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80",
  },
  {
    quote:
      "Libraria isn't just a library; it's a focus environment. Reserving highly sought-after O'Reilly physical books online and picking them up",
    highlightedText: "effortlessly saves me hours.",
    name: "David Kim",
    role: "Software Developer",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
  },
  {
    quote:
      "The curation here is phenomenal. It's incredibly refreshing to read complex ML mathematics on actual paper instead of",
    highlightedText: "straining my eyes on a monitor all night.",
    name: "Elena Rodriguez",
    role: "AI Researcher",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
  },
];

export function TestimonialsHangingCards({
  title = "Student Voices",
  subtitle = "Hear from the engineers and researchers who use our physical library as their",
  highlightSubtitle = "deep-work sanctuary.",
  badgeSymbol = "*",
  testimonials = defaultTestimonials,
  speed = 80,
  paused = false,
  className,
}: TestimonialsHangingCardsProps) {
  const scrollX = useRef(0);
  const canvasRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const hoveredIdxRef = useRef<number | null>(null);
  const [dimensions, setDimensions] = useState({ w: 600, cx: 300 });

  // Triple duplicated list ensures continuous seamless wrap on any container width
  const duplicatedTestimonials = useMemo(() => {
    return [...testimonials, ...testimonials, ...testimonials];
  }, [testimonials]);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth || 600;
      setDimensions({ w, cx: w / 2 });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isCompact = dimensions.w < 760;
  const cardSlotWidth = isCompact ? 340 : 450;
  const dipDepth = Math.min(120, Math.max(46, Math.round(dimensions.w * 0.085)));

  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();
    const TOTAL_WIDTH = cardSlotWidth * duplicatedTestimonials.length;

    const layoutCards = () => {
      cardsRef.current.forEach((card, idx) => {
        if (!card) return;

        let x = (idx * cardSlotWidth + scrollX.current) % TOTAL_WIDTH;
        if (x < -cardSlotWidth) x += TOTAL_WIDTH;

        // Parabolic hanging wire physics (Quadratic curve)
        const cardCenter = x + cardSlotWidth / 2;
        const normalizedX = (cardCenter - dimensions.cx) / dimensions.cx;
        const y = dipDepth * (1 - Math.pow(normalizedX, 2));

        // Derivative tangent slope for realistic clip angle alignment
        const slope =
          ((-2 * dipDepth) / Math.pow(dimensions.cx, 2)) *
          (cardCenter - dimensions.cx);
        const physicsAngle = Math.atan(slope) * (180 / Math.PI);

        // Organic offset angle for natural imperfect hung note feel
        const organicRotations = [-2, 3, -1, 2];
        const isHovered = hoveredIdxRef.current === idx;
        const finalAngle = isHovered
          ? physicsAngle * 0.25
          : physicsAngle + organicRotations[idx % organicRotations.length];

        card.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${finalAngle}deg)`;
      });
    };

    const animate = (time: number) => {
      const delta = Math.min(time - lastTime, 64);
      lastTime = time;

      if (!paused && hoveredIdxRef.current === null) {
        scrollX.current -= (speed * delta) / 1000;
      }

      layoutCards();
      animationFrameId = requestAnimationFrame(animate);
    };

    layoutCards();
    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [dimensions.cx, dipDepth, cardSlotWidth, duplicatedTestimonials.length, speed, paused]);

  return (
    <section
      className={cn(
        "relative flex w-full flex-col items-center overflow-hidden rounded-xl px-4 pt-6 pb-4 text-zinc-900 transition-colors dark:text-zinc-100 sm:px-6",
        className,
      )}
    >
      {/* Background ambient accents */}
      <div className="pointer-events-none absolute -top-12 -left-12 h-72 w-72 rounded-full bg-red-600/10 blur-[80px] dark:bg-red-600/15" />
      <div className="pointer-events-none absolute -right-12 -bottom-12 h-72 w-72 rounded-full bg-zinc-400/10 blur-[80px] dark:bg-zinc-800/20" />

      <div className="relative z-10 flex w-full max-w-6xl flex-col">
        {/* Header */}
        <div className="mb-3">
          <h2 className="mb-2 flex items-center gap-2 text-2xl font-extrabold tracking-tight uppercase sm:text-4xl">
            {badgeSymbol && (
              <span className="font-black text-red-600 dark:text-red-500">
                {badgeSymbol}
              </span>
            )}
            {title}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
            {subtitle}{" "}
            {highlightSubtitle && (
              <span className="font-bold tracking-wider text-red-600 uppercase dark:text-red-500">
                {highlightSubtitle}
              </span>
            )}
          </p>
        </div>

        {/* Dynamic Physics Canvas */}
        <div
          ref={canvasRef}
          className="group relative -mx-4 h-[440px] w-[calc(100%+2rem)] overflow-hidden sm:-mx-6 sm:w-[calc(100%+3rem)]"
        >
          {/* Parabolic SVG Hanging String */}
          <svg
            className="pointer-events-none absolute top-0 left-0 z-10 h-[360px] w-full"
            preserveAspectRatio="none"
          >
            <path
              d={`M 0 10 Q ${dimensions.cx} ${10 + dipDepth * 2} ${dimensions.w} 10`}
              fill="none"
              className="stroke-zinc-800/30 dark:stroke-zinc-300/30"
              strokeWidth="2.5"
            />
          </svg>

          {/* Cards Container */}
          <div className="absolute top-0 left-0 h-full w-full">
            {duplicatedTestimonials.map((testimonial, idx) => {
              const isRed = idx % 2 === 1;
              const cardBg = isRed
                ? "bg-red-600 text-white shadow-red-950/20 border-red-700/40"
                : "bg-white text-zinc-900 shadow-zinc-950/5 dark:bg-zinc-900 dark:text-zinc-100 border-zinc-200/80 dark:border-zinc-800";
              const quoteColor = isRed
                ? "text-white/95"
                : "text-zinc-700 dark:text-zinc-300";
              const hlColor = isRed
                ? "text-white font-bold underline decoration-white/40 underline-offset-4"
                : "text-red-600 dark:text-red-400 font-bold uppercase tracking-wider";
              const roleColor = isRed
                ? "text-white/80"
                : "text-red-600 dark:text-red-400";
              const clipBg = isRed ? "bg-zinc-900" : "bg-red-600";

              return (
                <div
                  key={`${testimonial.name}-${idx}`}
                  ref={(el) => {
                    cardsRef.current[idx] = el;
                  }}
                  onMouseEnter={() => {
                    hoveredIdxRef.current = idx;
                  }}
                  onMouseLeave={() => {
                    if (hoveredIdxRef.current === idx) {
                      hoveredIdxRef.current = null;
                    }
                  }}
                  style={{ width: cardSlotWidth }}
                  className="pointer-events-auto absolute top-0 left-0 flex origin-[50%_15px] flex-col items-center will-change-transform"
                >
                  {/* The Hanging Clip / Peg */}
                  <div
                    className={cn(
                      "relative z-20 -mb-3 flex h-9 w-5 flex-col items-center rounded-md pt-2 shadow-md transition-transform hover:scale-105",
                      clipBg,
                    )}
                  >
                    <div className="h-2 w-2 rounded-full bg-zinc-100 shadow-inner dark:bg-zinc-200" />
                    <div className="absolute bottom-1.5 h-[2px] w-3.5 rounded-full bg-white/30" />
                  </div>

                  {/* Testimonial Card */}
                  <div
                    className={cn(
                      "relative z-10 flex min-h-[250px] flex-col justify-between rounded-3xl border p-5 shadow-xl transition-all duration-300 hover:shadow-2xl",
                      isCompact ? "w-[295px]" : "w-[360px] p-6",
                      cardBg,
                    )}
                  >
                    <p
                      className={cn(
                        "relative z-10 mb-5 text-sm leading-relaxed font-medium sm:text-base",
                        quoteColor,
                      )}
                    >
                      &ldquo;{testimonial.quote}{" "}
                      {testimonial.highlightedText && (
                        <span className={hlColor}>
                          {testimonial.highlightedText}
                        </span>
                      )}
                      &rdquo;
                    </p>

                    <div
                      className={cn(
                        "relative z-10 mt-auto flex items-center gap-3.5 border-t pt-4",
                        isRed
                          ? "border-white/20"
                          : "border-zinc-200/80 dark:border-zinc-800",
                      )}
                    >
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-white/20 bg-zinc-200 shadow-sm dark:bg-zinc-800">
                        <img
                          src={testimonial.image}
                          alt={testimonial.name}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div>
                        <h4 className="text-sm leading-snug font-bold tracking-tight uppercase">
                          {testimonial.name}
                        </h4>
                        <p
                          className={cn(
                            "text-[11px] font-semibold tracking-wider uppercase",
                            roleColor,
                          )}
                        >
                          {testimonial.role}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

const MODES = [
  { key: "normal", label: "默认速度" },
  { key: "slow", label: "慢速漂移" },
  { key: "paused", label: "暂停细看" },
] as const;

type ModeKey = (typeof MODES)[number]["key"];

export default function MvpblocksHangingTestimonialsDemo() {
  const [mode, setMode] = useState<ModeKey>("normal");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <VariantTabs
          items={MODES}
          value={mode}
          onChange={setMode}
          ariaLabel="滚动速度模式"
        />
        <span className="text-xs text-muted-foreground">悬停卡片可扶正停住</span>
      </div>
      <TestimonialsHangingCards
        speed={mode === "slow" ? 36 : 80}
        paused={mode === "paused"}
      />
    </div>
  );
}
