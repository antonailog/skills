import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import useMeasure from "react-use-measure";
import "./watermelon-scroll-island.css";

export interface Topic {
  id: string;
  title: string;
  content: string;
}

export interface ScrollIslandProps {
  topics: Topic[];
  position?: "top" | "bottom";
  showActiveTitle?: boolean;
}

export function ScrollIsland({
  topics,
  position = "top",
  showActiveTitle = false,
}: ScrollIslandProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [currentTopicId, setCurrentTopicId] = useState<string>(
    topics[0]?.id ?? ""
  );
  const [ref, bounds] = useMeasure({ offsetSize: true });

  const contentRef = useRef<HTMLDivElement>(null);
  const topicRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const handleScroll = () => {
      const scrollTop = el.scrollTop;
      const scrollHeight = el.scrollHeight - el.clientHeight;

      if (scrollHeight > 0) {
        const progress = (scrollTop / scrollHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, progress)));
      }

      // 实时检测当前处于视口上中部的章节
      const probe = scrollTop + el.clientHeight * 0.35;
      let matched = topics[0]?.id ?? "";
      for (const topic of topics) {
        const node = topicRefs.current[topic.id];
        if (node && node.offsetTop <= probe) {
          matched = topic.id;
        }
      }
      setCurrentTopicId(matched);
    };

    el.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      el.removeEventListener("scroll", handleScroll);
    };
  }, [topics]);

  const handleTopicClick = (id: string) => {
    const container = contentRef.current;
    const target = topicRefs.current[id];
    if (container && target) {
      const targetTop = Math.max(
        0,
        target.offsetTop - (position === "top" ? 96 : 32)
      );
      container.scrollTo({ top: targetTop, behavior: "smooth" });
    }
    setActiveTopicId(id);
    setTimeout(() => setActiveTopicId(null), 1800);
    setIsOpen(false);
  };

  const currentTopicTitle =
    topics.find((t) => t.id === currentTopicId)?.title ?? "Index";

  const pillLabel = showActiveTitle ? currentTopicTitle : "Index";

  return (
    <div className="relative h-full w-full overflow-hidden">
      <main
        ref={contentRef}
        className={cn(
          "mx-auto h-full max-w-4xl overflow-y-auto px-8",
          position === "top" ? "pt-28 pb-20" : "pt-10 pb-28"
        )}
      >
        {topics.map((topic) => (
          <div
            key={topic.id}
            ref={(node) => {
              topicRefs.current[topic.id] = node;
            }}
            className={cn(
              "mb-16 rounded-2xl p-4 transition-all duration-500",
              activeTopicId === topic.id
                ? "watermelon-scroll-island-flash bg-zinc-100 dark:bg-zinc-900"
                : ""
            )}
          >
            <h4 className="mb-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {topic.title}
            </h4>
            <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {topic.content}
            </p>
          </div>
        ))}
      </main>

      <MotionConfig
        transition={{
          type: "spring",
          bounce: 0.2,
          duration: 0.7,
        }}
      >
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 z-30 flex justify-center",
            position === "top" ? "top-0 pt-5" : "bottom-0 pb-5"
          )}
        >
          <motion.div
            className={cn(
              "pointer-events-auto flex flex-col items-center overflow-hidden border border-white/10 bg-neutral-900 shadow-2xl"
            )}
            initial={{
              borderRadius: 32,
            }}
            animate={{
              height: bounds.height > 0 ? bounds.height : "auto",
              width: isOpen ? 400 : showActiveTitle ? 290 : 240,
              borderRadius: isOpen ? 24 : 32,
            }}
          >
            <div
              ref={ref}
              className="flex w-full flex-col items-center px-4"
            >
              {position === "bottom" && (
                <AnimatePresence mode="popLayout">
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="watermelon-scroll-island-scrollbar max-h-[300px] w-full overflow-y-auto pt-4 pb-2"
                    >
                      {topics.map((topic) => (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => handleTopicClick(topic.id)}
                          className={cn(
                            "w-full cursor-pointer truncate rounded-xl px-2 py-2 text-left text-sm transition-colors hover:bg-white/5 hover:text-white",
                            currentTopicId === topic.id
                              ? "font-medium text-white"
                              : "text-zinc-400"
                          )}
                        >
                          {topic.title}
                        </button>
                      ))}
                      <div className="mx-2 mt-2 h-px bg-white/10" />
                    </motion.div>
                  )}
                </AnimatePresence>
              )}

              <button
                type="button"
                aria-expanded={isOpen}
                className="group flex h-13 w-full cursor-pointer items-center justify-between gap-4 select-none"
                onClick={() => setIsOpen(!isOpen)}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <motion.div
                    layout
                    className="relative h-7 w-7 shrink-0 rounded-full"
                    style={{
                      background: `conic-gradient(white ${scrollProgress}%, #333 0)`,
                    }}
                  >
                    <div className="absolute inset-[2.5px] rounded-full bg-black" />
                  </motion.div>

                  <motion.span
                    layout
                    className="truncate text-base font-medium text-white"
                  >
                    {pillLabel}
                  </motion.span>

                  <motion.div
                    layout
                    className="shrink-0"
                    animate={{ rotate: isOpen ? 180 : 0 }}
                  >
                    <ChevronDown
                      size={18}
                      className="text-neutral-400 group-hover:text-white"
                    />
                  </motion.div>
                </div>

                <motion.div
                  layout
                  className="flex shrink-0 items-center justify-center rounded-full bg-zinc-800 px-2.5 py-0.5 text-base font-bold text-zinc-200 tabular-nums"
                >
                  {Math.round(scrollProgress)}%
                </motion.div>
              </button>

              {position === "top" && (
                <AnimatePresence mode="popLayout">
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="watermelon-scroll-island-scrollbar max-h-[300px] w-full overflow-y-auto pt-1 pb-4"
                    >
                      <div className="mx-2 mb-2 h-px bg-white/10" />
                      {topics.map((topic) => (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => handleTopicClick(topic.id)}
                          className={cn(
                            "w-full cursor-pointer truncate rounded-xl px-2 py-2 text-left text-sm transition-colors hover:bg-white/5 hover:text-white",
                            currentTopicId === topic.id
                              ? "font-medium text-white"
                              : "text-zinc-400"
                          )}
                        >
                          {topic.title}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 bg-black/40 backdrop-blur-sm"
              onClick={() => setIsOpen(false)}
            />
          )}
        </AnimatePresence>
      </MotionConfig>
    </div>
  );
}
