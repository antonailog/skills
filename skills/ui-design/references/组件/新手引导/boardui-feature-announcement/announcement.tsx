import type { ComponentType, HTMLAttributes, ReactNode, Ref } from "react";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RiCloseLine, RiShieldStarFill } from "@remixicon/react";
import { cn } from "@/lib/utils";

/**
 * Board UI — Announcement card (Figma node 3718:2317).
 * Compact 236px sidebar footer card with optional blur+rise entrance and
 * blur+scale-down exit animation.
 */

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

export interface AnnouncementProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    | "title"
    | "onDrag"
    | "onDragStart"
    | "onDragEnd"
    | "onAnimationStart"
    | "onAnimationEnd"
  > {
  title: ReactNode;
  description?: ReactNode;
  /** Leading icon. Defaults to the shield-star from the Figma frame. */
  icon?: IconComponent;
  /** CTA label. When set, a full-width secondary button is rendered. */
  actionLabel?: ReactNode;
  onAction?: () => void;
  /** Show a dismiss button in the top-right corner. */
  dismissible?: boolean;
  /** Called once the dismiss exit animation finishes. */
  onClose?: () => void;
  /** Accessible name for the dismiss button. */
  closeLabel?: string;
  /**
   * Seconds to wait before playing the blur/fade/scale-up entrance. Omit to
   * skip the entrance entirely (card just appears).
   */
  introDelay?: number;
  ref?: Ref<HTMLDivElement>;
}

export function Announcement({
  title,
  description,
  icon: Icon = RiShieldStarFill,
  actionLabel,
  onAction,
  dismissible = false,
  onClose,
  closeLabel = "Dismiss",
  introDelay,
  className,
  ref,
  ...props
}: AnnouncementProps) {
  const [dismissed, setDismissed] = useState(false);
  const hasIntro = introDelay !== undefined;

  return (
    <AnimatePresence onExitComplete={onClose}>
      {!dismissed && (
        <motion.div
          ref={ref}
          initial={
            hasIntro
              ? { opacity: 0, y: 15, scale: 0.85, filter: "blur(6px)" }
              : false
          }
          animate={
            hasIntro
              ? {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  filter: "blur(0px)",
                  transition: {
                    duration: 0.25,
                    ease: "easeOut",
                    delay: introDelay,
                  },
                }
              : undefined
          }
          exit={{
            opacity: 0,
            scale: 0.85,
            filter: "blur(6px)",
            transition: { duration: 0.25, ease: "easeInOut" },
          }}
          className={cn(
            "relative flex w-full flex-col items-start gap-3 rounded-xl border border-border bg-card p-3 text-left",
            className,
          )}
          {...props}
        >
          <div className="flex w-full flex-col items-start gap-1">
            <Icon
              className="size-5 shrink-0 text-muted-foreground"
              aria-hidden
            />

            {dismissible ? (
              <button
                type="button"
                aria-label={closeLabel}
                onClick={() => setDismissed(true)}
                className="absolute end-3 top-3 inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RiCloseLine className="size-4" aria-hidden />
              </button>
            ) : null}

            <div className="flex w-full flex-col items-start gap-0.5">
              <p className="w-full text-[14px] leading-[20px] font-medium text-foreground">
                {title}
              </p>
              {description ? (
                <p className="w-full text-[13px] leading-[18px] font-medium text-muted-foreground">
                  {description}
                </p>
              ) : null}
            </div>
          </div>

          {actionLabel ? (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex h-8 w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-background px-3 text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:bg-muted active:scale-[0.99]"
            >
              {actionLabel}
            </button>
          ) : null}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
