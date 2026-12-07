// Source: https://uselayouts.com/docs/components/rolling-card-stack | License: MIT
// Porting notes: replaced framer-motion with motion/react, adapted min-h-screen & fixed 800px stage width to fit candidate card cleanly.
import React, { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface CardItem {
  id: string | number;
  caption: string;
  title: string;
  description: string;
  image: string;
  accentColor?: string;
  icon?: React.ReactNode;
}

export interface RollingCardStackProps
  extends React.HTMLAttributes<HTMLDivElement> {
  cards?: CardItem[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
  showDeviceToggle?: boolean;
  defaultDevice?: "desktop" | "mobile";
  showPagination?: boolean;
  onCardChange?: (index: number, card: CardItem) => void;
}

const BuildingIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path
      d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M9 22V12h6v10" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CpuIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <rect
      x="4"
      y="4"
      width="16"
      height="16"
      rx="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x="9"
      y="9"
      width="6"
      height="6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"
      strokeLinecap="round"
    />
  </svg>
);

const ZapIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <polygon
      points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const WavesIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path
      d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"
      strokeLinecap="round"
    />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
  >
    <polyline
      points="15 18 9 12 15 6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ChevronRightIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
  >
    <polyline
      points="9 18 15 12 9 6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ArrowUpRightIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-3.5 w-3.5"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
  >
    <line
      x1="7"
      y1="17"
      x2="17"
      y2="7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <polyline
      points="7 7 17 7 17 17"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DEFAULT_CARDS: CardItem[] = [
  {
    id: "spatial-design",
    caption: "Spatial Architecture",
    title: "Sculpting digital calm",
    description:
      "Craft intentional spaces through minimalist geometry, tactile typography, and harmonious micro-interactions.",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    accentColor: "text-orange-500",
    icon: <BuildingIcon />,
  },
  {
    id: "neural-intelligence",
    caption: "Neural Synthesis",
    title: "Autonomous creative engine",
    description:
      "Synthesize complex datasets into high-fidelity generative interfaces with ultra-low latency inference models.",
    image:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    accentColor: "text-indigo-500",
    icon: <CpuIcon />,
  },
  {
    id: "quantum-computing",
    caption: "Quantum Pipeline",
    title: "Pure algorithmic speed",
    description:
      "Accelerate mission-critical workflows with quantum-inspired parallel execution and effortless state caching.",
    image:
      "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80",
    accentColor: "text-sky-500",
    icon: <ZapIcon />,
  },
  {
    id: "organic-materials",
    caption: "Fluid Dynamics",
    title: "Tactile motion & balance",
    description:
      "Experience natural kinetic inertia designed to mimic liquid viscosity and frictionless physics across every viewport.",
    image:
      "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80",
    accentColor: "text-purple-500",
    icon: <WavesIcon />,
  },
];

export const RollingCardStack: React.FC<RollingCardStackProps> = ({
  cards = DEFAULT_CARDS,
  autoPlay = false,
  autoPlayInterval = 4000,
  showDeviceToggle = true,
  showPagination = true,
  defaultDevice = "desktop",
  onCardChange,
  className,
  ...props
}) => {
  const [device, setDevice] = useState<"desktop" | "mobile">(defaultDevice);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [dragOffset, setDragOffset] = useState<number>(0);

  const totalCards = cards.length;

  const goTo = useCallback(
    (index: number) => {
      if (totalCards === 0) return;
      const next = ((index % totalCards) + totalCards) % totalCards;
      setActiveIndex(next);
      onCardChange?.(next, cards[next]);
    },
    [cards, onCardChange, totalCards],
  );

  const handleNext = useCallback(
    () => goTo(activeIndex + 1),
    [activeIndex, goTo],
  );
  const handlePrev = useCallback(
    () => goTo(activeIndex - 1),
    [activeIndex, goTo],
  );
  const handleCardClick = useCallback((index: number) => goTo(index), [goTo]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        handleNext();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        handlePrev();
      }
    },
    [handleNext, handlePrev],
  );

  useEffect(() => {
    if (!autoPlay || isHovered || totalCards <= 1) return;
    const timer = setInterval(handleNext, autoPlayInterval);
    return () => clearInterval(timer);
  }, [autoPlay, autoPlayInterval, handleNext, isHovered, totalCards]);

  const isMobile = device === "mobile";

  const desktopWidths = ["100%", "90%", "80%", "70%"];
  const desktopOffsets = [0, 44, 88, 132];

  const mobileWidths = ["100%", "92%", "84%", "76%"];
  const mobileOffsets = [0, 38, 76, 114];

  const springConfig = {
    type: "spring" as const,
    stiffness: 380,
    damping: 30,
    mass: 0.75,
  };

  return (
    <div
      className={cn(
        "relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#E5E5E0] p-4 font-sans text-neutral-900 select-none sm:p-6",
        "outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/40",
        className,
      )}
      role="region"
      aria-roledescription="carousel"
      aria-label="Card stack"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      {...props}
    >
      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center justify-center">
        {showDeviceToggle && (
          <div className="mb-5 flex shrink-0 items-center">
            <div className="relative flex h-10 w-44 items-center overflow-hidden rounded-full bg-[#111111] p-1 shadow-md">
              <motion.div
                layout
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 28,
                  mass: 0.7,
                }}
                className="absolute top-1 bottom-1 z-10 rounded-full bg-white shadow-sm"
                style={{
                  left: device === "desktop" ? "4px" : "calc(50% + 2px)",
                  width: "calc(50% - 6px)",
                }}
              />

              <button
                type="button"
                onClick={() => setDevice("desktop")}
                className={cn(
                  "relative z-20 flex h-full w-1/2 cursor-pointer items-center justify-center text-xs font-semibold tracking-tight transition-colors duration-200",
                  device === "desktop"
                    ? "text-neutral-950"
                    : "text-neutral-300 hover:text-white",
                )}
              >
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setDevice("mobile")}
                className={cn(
                  "relative z-20 flex h-full w-1/2 cursor-pointer items-center justify-center text-xs font-semibold tracking-tight transition-colors duration-200",
                  device === "mobile"
                    ? "text-neutral-950"
                    : "text-neutral-300 hover:text-white",
                )}
              >
                Mobile
              </button>
            </div>
          </div>
        )}

        <div className="relative flex h-[475px] w-full items-center justify-center">
          <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="relative flex w-full items-center justify-center transition-all duration-300"
            style={{
              width: isMobile ? "300px" : "100%",
              maxWidth: isMobile ? "100%" : "720px",
              height: "475px",
            }}
          >
            {cards.map((card, index) => {
              const relativePosition =
                (index - activeIndex + totalCards) % totalCards;
              const zIndex = totalCards - relativePosition;

              const widthPercent = isMobile
                ? mobileWidths[relativePosition] ?? "70%"
                : desktopWidths[relativePosition] ?? "65%";

              const yOffset = isMobile
                ? mobileOffsets[relativePosition] ?? 114
                : desktopOffsets[relativePosition] ?? 132;

              const isTop = relativePosition === 0;

              return (
                <motion.div
                  key={card.id}
                  onClick={() => handleCardClick(index)}
                  drag={isTop ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.4}
                  onDrag={(_, info) => {
                    if (isTop) setDragOffset(info.offset.x);
                  }}
                  onDragEnd={(_, info) => {
                    setDragOffset(0);
                    if (info.offset.x < -80 || info.velocity.x < -400) {
                      handleNext();
                    } else if (info.offset.x > 80 || info.velocity.x > 400) {
                      handlePrev();
                    }
                  }}
                  layout="position"
                  initial={false}
                  animate={{
                    y: -yOffset,
                    width: widthPercent,
                    rotate: isTop ? dragOffset * 0.04 : 0,
                    zIndex,
                    opacity: 1,
                  }}
                  whileHover={
                    !isTop
                      ? {
                          y: -yOffset - 8,
                          transition: {
                            type: "spring",
                            stiffness: 450,
                            damping: 25,
                          },
                        }
                      : {}
                  }
                  whileTap={isTop ? { scale: 0.99 } : { scale: 0.98 }}
                  transition={springConfig}
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    margin: "0 auto",
                    transformOrigin: "bottom center",
                    willChange: "transform, width",
                  }}
                  className={cn(
                    "group overflow-hidden rounded-2xl border border-[#E5E5E0] bg-[#FFFFFF] shadow-[0_12px_40px_rgba(0,0,0,0.08),0_2px_6px_rgba(0,0,0,0.04)]",
                    isTop
                      ? "cursor-grab active:cursor-grabbing"
                      : "cursor-pointer",
                    isMobile ? "h-[350px]" : "h-auto",
                  )}
                >
                  <div
                    className={cn(
                      "flex items-center justify-between border-b border-[#EDEDE8] bg-[#FAFAF8] transition-colors duration-200 select-none",
                      !isTop && "group-hover:bg-[#F2F2EC]",
                      isMobile ? "h-10 px-4 py-2" : "h-12 px-5 py-3",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div
                        className={cn(
                          "flex shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-105",
                          card.accentColor || "text-neutral-900",
                        )}
                      >
                        {card.icon}
                      </div>
                      <span className="truncate text-sm font-semibold tracking-tight text-neutral-900">
                        {card.caption}
                      </span>
                    </div>

                    <span className="font-mono text-xs font-medium text-neutral-400">
                      0{index + 1}
                    </span>
                  </div>

                  <div
                    className={cn(
                      "flex bg-[#FFFFFF]",
                      isMobile
                        ? "flex-col p-0 pb-3"
                        : "flex-row items-center gap-2 p-0 pb-4",
                    )}
                  >
                    <div
                      className={cn(
                        "flex flex-col gap-2",
                        isMobile
                          ? "w-full p-4 pb-2"
                          : "min-w-0 flex-1 p-5 sm:p-6",
                      )}
                    >
                      <h3
                        className={cn(
                          "leading-tight font-semibold tracking-tight text-neutral-950",
                          isMobile ? "text-base" : "text-xl",
                        )}
                      >
                        {card.title}
                      </h3>
                      <p className="line-clamp-3 text-xs leading-relaxed font-normal text-neutral-600 sm:text-sm">
                        {card.description}
                      </p>

                      {!isMobile && (
                        <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-neutral-900 transition-colors group-hover:text-black">
                          <span>Explore concept</span>
                          <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                            <ArrowUpRightIcon />
                          </span>
                        </div>
                      )}
                    </div>

                    <div
                      className={cn(
                        "flex items-center justify-center",
                        isMobile
                          ? "w-full px-4 pb-2"
                          : "min-w-0 flex-1 p-4 pt-3",
                      )}
                    >
                      <div
                        className={cn(
                          "relative w-full overflow-hidden rounded-xl border border-black/5 bg-neutral-100",
                          isMobile ? "h-36" : "h-52",
                        )}
                        style={{
                          mask: "radial-gradient(83% 69% at 19.8% 32.7%, rgb(0, 0, 0) 77.65%, rgba(0, 0, 0, 0) 100%)",
                          WebkitMask:
                            "radial-gradient(83% 69% at 19.8% 32.7%, rgb(0, 0, 0) 77.65%, rgba(0, 0, 0, 0) 100%)",
                        }}
                      >
                        <motion.img
                          animate={{ scale: isTop ? 1 : 1.04 }}
                          transition={springConfig}
                          src={card.image}
                          alt={card.title}
                          className="block h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          loading="eager"
                          draggable={false}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {showPagination && (
          <div
            className={cn(
              "mt-5 flex w-full items-center justify-between px-2 text-neutral-500 transition-[max-width] duration-300",
              isMobile ? "max-w-[300px]" : "max-w-3xl",
            )}
          >
            <div
              className={cn(
                "flex items-center",
                isMobile ? "gap-1" : "gap-1.5",
              )}
            >
              {cards.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleCardClick(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={cn(
                    "group cursor-pointer rounded-full focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:outline-none",
                    isMobile ? "p-0.5" : "p-1",
                  )}
                >
                  <div
                    className={cn(
                      "rounded-full transition-all duration-300",
                      isMobile ? "h-1" : "h-1.5",
                      i === activeIndex
                        ? isMobile
                          ? "w-5 bg-neutral-900"
                          : "w-7 bg-neutral-900"
                        : isMobile
                          ? "w-1.5 bg-neutral-400/60 hover:bg-neutral-600"
                          : "w-2 bg-neutral-400/60 hover:bg-neutral-600",
                    )}
                  />
                </button>
              ))}
            </div>

            <div
              className={cn(
                "flex items-center",
                isMobile ? "gap-1.5" : "gap-2",
              )}
            >
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous Card"
                className={cn(
                  "inline-flex cursor-pointer items-center justify-center rounded-full border border-[#DCDCD6] bg-[#FFFFFF] text-neutral-800 shadow-xs transition-all hover:bg-[#F2F2EC] active:scale-95 focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:outline-none",
                  isMobile
                    ? "h-6 w-6 [&_svg]:h-3.5 [&_svg]:w-3.5"
                    : "h-8 w-8",
                )}
              >
                <ChevronLeftIcon />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next Card"
                className={cn(
                  "inline-flex cursor-pointer items-center justify-center rounded-full border border-[#DCDCD6] bg-[#FFFFFF] text-neutral-800 shadow-xs transition-all hover:bg-[#F2F2EC] active:scale-95 focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:outline-none",
                  isMobile
                    ? "h-6 w-6 [&_svg]:h-3.5 [&_svg]:w-3.5"
                    : "h-8 w-8",
                )}
              >
                <ChevronRightIcon />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RollingCardStack;
