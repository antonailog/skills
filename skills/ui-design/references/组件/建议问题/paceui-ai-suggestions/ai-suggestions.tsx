import type { ComponentProps } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { ScrollArea, ScrollBar } from "@/ui/scroll-area";

export type AISuggestionsProps = ComponentProps<typeof ScrollArea> & {
  show?: boolean;
  gradientClassName?: string;
  contentClassName?: string;
  showStartGradient?: boolean;
  showEndGradient?: boolean;
};

export const AISuggestions = ({
  className,
  children,
  show = true,
  gradientClassName,
  contentClassName,
  showStartGradient = true,
  showEndGradient = true,
  ...props
}: AISuggestionsProps) => {
  return (
    <motion.div
      initial={false}
      animate={
        show
          ? {
              height: "auto",
              opacity: 1,
              filter: "blur(0px)",
              pointerEvents: "auto",
            }
          : {
              height: 0,
              opacity: 0,
              filter: "blur(8px)",
              pointerEvents: "none",
            }
      }
      transition={{
        duration: 0.5,
        ease: show ? "easeOut" : "easeIn",
      }}
      className="w-full overflow-hidden"
    >
      <ScrollArea
        className={cn("relative w-full overflow-x-auto whitespace-nowrap", className)}
        {...props}
      >
        <div
          className={cn(
            "relative flex w-max flex-nowrap items-center gap-2 ps-6 pe-6",
            contentClassName,
          )}
        >
          {children}
        </div>
        {showStartGradient && (
          <div
            className={cn(
              "from-background pointer-events-none absolute inset-y-0 start-0 z-10 w-5 bg-linear-to-r to-transparent",
              gradientClassName,
            )}
          />
        )}
        {showEndGradient && (
          <div
            className={cn(
              "from-background pointer-events-none absolute inset-y-0 end-0 z-10 w-5 bg-linear-to-l to-transparent",
              gradientClassName,
            )}
          />
        )}
        <ScrollBar className="hidden" orientation="horizontal" />
      </ScrollArea>
    </motion.div>
  );
};

export type AISuggestionProps = ComponentProps<typeof Button> & {
  suggestion?: string;
};

export const AISuggestion = ({
  suggestion,
  variant = "outline",
  size = "sm",
  children,
  className,
  ...props
}: AISuggestionProps) => {
  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      className={cn("shrink-0 cursor-pointer", className)}
      {...props}
    >
      {children || suggestion}
    </Button>
  );
};
