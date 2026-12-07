import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  type Transition,
} from "motion/react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MorphingButtonAction {
  /** Display label for the action. */
  label: string;
  /** Icon to display alongside the label. */
  icon: ReactNode;
  /** Callback when action is clicked. */
  onClick: () => void;
}

export interface NativeMorphingButtonProps {
  /** Array of actions to display in the expanded menu. */
  actions: MorphingButtonAction[];
  /** Position of the FAB. Default: 'bottom-right' */
  position?: "bottom-right" | "bottom-left" | "top-right" | "top-left";
  /** Whether to use fixed positioning. Default: false (relative to container) */
  fixed?: boolean;
  /** Custom icon when collapsed. */
  icon?: ReactNode;
  /** Custom close icon when expanded. */
  closeIcon?: ReactNode;
  className?: string;
}

const positionClasses = {
  "bottom-right": "bottom-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "top-right": "top-4 right-4",
  "top-left": "top-4 left-4",
};

const fabAnchorClasses = {
  "bottom-right": "right-0 bottom-0",
  "bottom-left": "left-0 bottom-0",
  "top-right": "right-0 top-0",
  "top-left": "left-0 top-0",
};

const menuAnchorClasses = {
  "bottom-right": "bottom-0 right-0 rounded-br-[28px]",
  "bottom-left": "bottom-0 left-0 rounded-bl-[28px]",
  "top-right": "top-0 right-0 rounded-tr-[28px]",
  "top-left": "top-0 left-0 rounded-tl-[28px]",
};

const menuOriginMap = {
  "bottom-right": "bottom right",
  "bottom-left": "bottom left",
  "top-right": "top right",
  "top-left": "top left",
};

const springTransition: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 30,
};
const reducedTransition: Transition = { duration: 0.1 };

export function NativeMorphingButton({
  actions,
  position = "bottom-right",
  fixed = false,
  icon,
  closeIcon,
  className,
}: NativeMorphingButtonProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const wasExpanded = useRef(false);

  const transition = shouldReduceMotion ? reducedTransition : springTransition;

  // Focus the first action on open, return focus to the FAB on close.
  useEffect(() => {
    if (isExpanded) {
      wasExpanded.current = true;
      menuRef.current
        ?.querySelector<HTMLButtonElement>('[role="menuitem"]')
        ?.focus();
    } else if (wasExpanded.current) {
      fabRef.current?.focus();
    }
  }, [isExpanded]);

  // Close when clicking outside the morphing card (replaces full-viewport fixed backdrop).
  useEffect(() => {
    if (!isExpanded) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) {
        setIsExpanded(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isExpanded]);

  const handleMenuKeyDown = (e: KeyboardEvent) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]',
      ) ?? [],
    );
    if (!items.length) return;
    const currentIndex = items.indexOf(
      document.activeElement as HTMLButtonElement,
    );
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(currentIndex + 1) % items.length]?.focus();
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    }
  };

  const isTop = position === "top-left" || position === "top-right";

  return (
    <div
      ref={wrapperRef}
      className={cn(
        fixed ? "fixed" : "absolute",
        positionClasses[position],
        "z-30",
        className,
      )}
      onKeyDown={(e) => {
        if (e.key === "Escape" && isExpanded) {
          setIsExpanded(false);
        }
      }}
    >
      <LayoutGroup>
        <motion.div
          layout
          className="relative"
          initial={false}
          animate={{
            width: isExpanded ? 280 : 56,
            height: isExpanded ? "auto" : 56,
            borderRadius: isExpanded ? 16 : 28,
          }}
          transition={transition}
        >
          {/* Main FAB Button */}
          <motion.button
            ref={fabRef}
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className={cn(
              "absolute z-10 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-shadow hover:shadow-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none",
              fabAnchorClasses[position],
            )}
            whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
            aria-label={isExpanded ? "Close menu" : "Open menu"}
            aria-expanded={isExpanded}
            aria-haspopup="menu"
          >
            <AnimatePresence mode="wait">
              {isExpanded ? (
                <motion.div
                  key="close"
                  aria-hidden="true"
                  initial={
                    shouldReduceMotion ? false : { rotate: -90, opacity: 0 }
                  }
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { rotate: 90, opacity: 0 }
                  }
                  transition={{ duration: 0.2 }}
                >
                  {closeIcon ?? <X className="h-5 w-5" />}
                </motion.div>
              ) : (
                <motion.div
                  key="open"
                  aria-hidden="true"
                  initial={
                    shouldReduceMotion ? false : { rotate: 90, opacity: 0 }
                  }
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { rotate: -90, opacity: 0 }
                  }
                  transition={{ duration: 0.2 }}
                >
                  {icon ?? <Plus className="h-5 w-5" />}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Expanded Menu */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                ref={menuRef}
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.8 }
                }
                animate={{ opacity: 1, scale: 1 }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.8 }
                }
                transition={{ duration: 0.2, delay: 0.1 }}
                style={{ transformOrigin: menuOriginMap[position] }}
                className={cn(
                  "absolute w-64 rounded-2xl border border-border bg-card p-4 shadow-2xl",
                  menuAnchorClasses[position],
                  isTop ? "pt-16" : "pb-16",
                )}
                role="menu"
                onKeyDown={handleMenuKeyDown}
              >
                <div className="space-y-1.5">
                  {actions.map((action, index) => (
                    <motion.button
                      key={action.label}
                      type="button"
                      initial={
                        shouldReduceMotion ? false : { opacity: 0, x: -20 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 + 0.15 }}
                      onClick={() => {
                        action.onClick();
                        setIsExpanded(false);
                      }}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      role="menuitem"
                    >
                      <span
                        aria-hidden="true"
                        className="text-muted-foreground"
                      >
                        {action.icon}
                      </span>
                      <span className="font-medium text-foreground">
                        {action.label}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>
    </div>
  );
}
