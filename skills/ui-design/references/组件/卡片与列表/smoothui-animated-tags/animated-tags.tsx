"use client";

import { cn } from "@/lib/utils";
import { CircleX, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

export interface AnimatedTagsProps {
  className?: string;
  initialTags?: string[];
  onChange?: (selected: string[]) => void;
  selectedTags?: string[];
}

export default function AnimatedTags({
  initialTags = ["react", "tailwindcss", "javascript"],
  selectedTags: controlledSelectedTags,
  onChange,
  className = "",
}: AnimatedTagsProps) {
  const [internalSelected, setInternalSelected] = useState<string[]>([]);
  const shouldReduceMotion = useReducedMotion();

  const selectedTag = controlledSelectedTags ?? internalSelected;
  const tags = initialTags.filter((tag) => !selectedTag.includes(tag));

  const handleTagClick = (tag: string) => {
    const newSelected = [...selectedTag, tag];
    setInternalSelected(newSelected);
    onChange?.(newSelected);
  };
  const handleDeleteTag = (tag: string) => {
    const newSelectedTag = selectedTag.filter((selected) => selected !== tag);
    setInternalSelected(newSelectedTag);
    onChange?.(newSelectedTag);
  };

  return (
    <div className={cn("flex w-[300px] flex-col gap-4 p-4", className)}>
      <div className="flex flex-col items-start justify-center gap-1.5">
        <p className="text-sm font-medium text-foreground">Selected Tags</p>
        <div className="relative flex min-h-12 w-full flex-wrap items-center gap-1.5 rounded-xl border border-border bg-background p-2">
          <AnimatePresence mode="popLayout">
            {selectedTag.length === 0 ? (
              <motion.span
                key="empty-hint"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.15 }}
                className="px-1 text-xs text-muted-foreground"
              >
                Click tags below to add…
              </motion.span>
            ) : (
              selectedTag.map((tag) => (
                <motion.button
                  animate={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : {
                          filter: "blur(0px)",
                          opacity: 1,
                          y: 0,
                        }
                  }
                  aria-label={`Remove ${tag}`}
                  className="flex cursor-pointer flex-row items-center justify-center gap-1.5 rounded-md border border-transparent bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground outline-none transition-colors hover:bg-primary/85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0, transition: { duration: 0 } }
                      : { filter: "blur(4px)", opacity: 0, y: 20 }
                  }
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { filter: "blur(4px)", opacity: 0, y: 20 }
                  }
                  key={tag}
                  layout
                  onClick={() => handleDeleteTag(tag)}
                  type="button"
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { bounce: 0, duration: 0.25, type: "spring" as const }
                  }
                >
                  {tag}{" "}
                  <CircleX aria-hidden="true" className="shrink-0" size={14} />
                </motion.button>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="relative flex min-h-9 flex-wrap items-center gap-1.5">
        <AnimatePresence mode="popLayout">
          {tags.map((tag) => (
            <motion.button
              animate={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : {
                      filter: "blur(0px)",
                      opacity: 1,
                      y: 0,
                    }
              }
              aria-label={`Add ${tag}`}
              className="flex cursor-pointer flex-row items-center justify-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              exit={
                shouldReduceMotion
                  ? { opacity: 0, transition: { duration: 0 } }
                  : { filter: "blur(4px)", opacity: 0, y: -20 }
              }
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { filter: "blur(4px)", opacity: 0, y: -20 }
              }
              key={tag}
              layout
              onClick={() => handleTagClick(tag)}
              type="button"
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { bounce: 0, duration: 0.25, type: "spring" as const }
              }
            >
              {tag} <Plus aria-hidden="true" className="shrink-0" size={14} />
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
