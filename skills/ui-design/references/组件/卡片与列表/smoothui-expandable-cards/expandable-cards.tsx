import { cn } from "@/lib/utils";
import { Pause, Play } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import "./expandable-cards.css";

const EASE_OUT_QUINT = [0.23, 1, 0.32, 1] as const;

export interface Card {
  author?: {
    name: string;
    role: string;
    image: string;
  };
  content: string;
  id: number;
  image: string;
  title: string;
}

export interface ExpandableCardsProps {
  cardClassName?: string;
  cards: Card[];
  className?: string;
  onSelect?: (id: number | null) => void;
  selectedCard?: number | null;
}

export default function ExpandableCards({
  cards,
  selectedCard: controlledSelected,
  onSelect,
  className = "",
  cardClassName = "",
}: ExpandableCardsProps) {
  const [internalSelected, setInternalSelected] = useState<number | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const selectedCard =
    controlledSelected === undefined ? internalSelected : controlledSelected;

  useEffect(() => {
    if (selectedCard === null) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target || !rootRef.current) return;
      const clickedCard = (target as HTMLElement).closest?.(
        "[data-smoothui-card-id]",
      );
      if (!clickedCard || !rootRef.current.contains(clickedCard)) {
        setInternalSelected(null);
        onSelect?.(null);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [selectedCard, onSelect]);

  const handleCardClick = (id: number) => {
    if (selectedCard === id) {
      setInternalSelected(null);
      onSelect?.(null);
    } else {
      setInternalSelected(id);
      onSelect?.(id);
      const container = scrollRef.current;
      const idx = cards.findIndex((c) => c.id === id);
      if (container && idx >= 0) {
        // Each card before idx is 200px + 16px margin = 216px; expanded card is 500px
        const cardLeft = 8 + idx * 216;
        const expandedWidth = 500;
        const targetLeft =
          cardLeft - (container.clientWidth - expandedWidth) / 2;
        container.scrollTo({
          left: Math.max(0, targetLeft),
          behavior: "smooth",
        });
      }
    }
  };

  return (
    <div
      ref={rootRef}
      className={cn("flex w-full flex-col gap-4 overflow-hidden p-2", className)}
    >
      <div
        className="smoothui-expandable-cards-scroll relative mx-auto flex w-full overflow-x-auto px-2 pt-3 pb-6"
        ref={scrollRef}
      >
        {cards.map((card) => {
          const isPlaying = playingId === card.id;
          return (
            <motion.div
              animate={{
                width: selectedCard === card.id ? "500px" : "200px",
              }}
              className={cn(
                "relative mr-4 h-[300px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border bg-background shadow-lg last:mr-0",
                cardClassName,
              )}
              data-smoothui-card-id={card.id}
              key={card.id}
              layout
              style={{
                scrollSnapAlign: "start",
              }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.25,
                      ease: EASE_OUT_QUINT,
                    }
              }
            >
              <div className="relative h-full w-[200px]">
                <img
                  alt={card.title}
                  className="h-full w-full object-cover"
                  draggable={false}
                  height={300}
                  src={card.image}
                  width={200}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-b from-35% from-black/65 via-50% via-black/20 to-75% to-black/65"
                />
                <div className="absolute inset-0 flex flex-col justify-between p-6 text-white">
                  <h2 className="font-bold text-2xl leading-tight">
                    <button
                      aria-expanded={selectedCard === card.id}
                      className="cursor-pointer rounded-sm text-left after:absolute after:inset-0 after:content-[''] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      onClick={() => handleCardClick(card.id)}
                      type="button"
                    >
                      {card.title}
                    </button>
                  </h2>
                  <div className="relative flex items-center gap-2">
                    <button
                      aria-label={
                        isPlaying
                          ? `Pause video: ${card.title}`
                          : `Play video: ${card.title}`
                      }
                      className="ease flex h-12 min-h-[44px] w-12 min-w-[44px] cursor-pointer items-center justify-center rounded-full bg-background/30 backdrop-blur-sm transition-transform duration-200 hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPlayingId((curr) =>
                          curr === card.id ? null : card.id,
                        );
                      }}
                      type="button"
                    >
                      {isPlaying ? (
                        <Pause className="h-5 w-5 text-white" />
                      ) : (
                        <Play className="h-5 w-5 translate-x-[1px] text-white" />
                      )}
                    </button>
                    <span className="font-medium text-sm">
                      {isPlaying ? "Playing..." : "Play video"}
                    </span>
                  </div>
                </div>
              </div>
              <AnimatePresence mode="popLayout">
                {selectedCard === card.id && (
                  <motion.div
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1, width: "300px" }
                        : { filter: "blur(0px)", opacity: 1, width: "300px" }
                    }
                    className="absolute top-0 right-0 h-full bg-background"
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0, width: 0 }
                        : { filter: "blur(5px)", opacity: 0, width: 0 }
                    }
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0, width: 0 }
                        : { filter: "blur(5px)", opacity: 0, width: 0 }
                    }
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : {
                            duration: 0.25,
                            ease: EASE_OUT_QUINT,
                            opacity: { delay: 0.1, duration: 0.2 },
                          }
                    }
                  >
                    <motion.div
                      animate={
                        shouldReduceMotion
                          ? { opacity: 1, x: 0 }
                          : { filter: "blur(0px)", opacity: 1, x: 0 }
                      }
                      className="flex h-full flex-col justify-between p-7"
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0, x: 20 }
                          : { filter: "blur(5px)", opacity: 0, x: 20 }
                      }
                      initial={
                        shouldReduceMotion
                          ? { opacity: 0, x: 20 }
                          : { filter: "blur(5px)", opacity: 0, x: 20 }
                      }
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { delay: 0.2, duration: 0.2, ease: EASE_OUT_QUINT }
                      }
                    >
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        {card.content}
                      </p>
                      {card.author ? (
                        <div className="mt-4 flex items-center gap-3">
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border bg-muted">
                            <img
                              alt={card.author.name}
                              className="h-full w-full object-cover"
                              draggable={false}
                              height={44}
                              src={card.author.image}
                              width={44}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground text-sm">
                              {card.author.name}
                            </p>
                            <p className="truncate text-muted-foreground text-xs">
                              {card.author.role}
                            </p>
                          </div>
                        </div>
                      ) : null}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
