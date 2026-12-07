import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { SlidersHorizontal, X } from "lucide-react";

import { Button, buttonVariants } from "@/ui/button";
import { cn } from "@/lib/utils";
import { FilterPanel, type FilterPanelProps } from "./filter-panel";
import {
  countActiveFilters,
  isSameFilters,
  type FilterState,
} from "./filter-params";

const subscribeNothing = () => () => {};

function useFormatLocale(locale?: string) {
  const hydrated = React.useSyncExternalStore(subscribeNothing, () => true, () => false);
  return locale ?? (hydrated ? undefined : "en-US");
}

export interface FilterSheetProps
  extends Pick<FilterPanelProps, "facets" | "currency" | "locale" | "loading"> {
  value: FilterState;
  onValueChange: (next: FilterState) => void;
  getResultCount?: (staged: FilterState) => number | undefined;
  onStagedChange?: (staged: FilterState) => void;
  resultCount?: number;
  dismissBehavior?: "apply" | "discard";
  side?: "left" | "right" | "bottom";
  title?: string;
  label?: string;
  className?: string;
  contentClassName?: string;
  noun?: { one: string; other: string };
  defaultOpen?: boolean;
  children?: React.ReactNode;
}

export function FilterSheet({
  facets,
  value,
  onValueChange,
  getResultCount,
  onStagedChange,
  resultCount,
  dismissBehavior = "apply",
  side = "left",
  title = "Filters",
  label = "Filters",
  currency,
  locale: localeProp,
  loading,
  className,
  contentClassName,
  noun = { one: "result", other: "results" },
  defaultOpen = false,
  children,
}: FilterSheetProps) {
  const locale = useFormatLocale(localeProp);
  const [open, setOpen] = React.useState(defaultOpen);
  const [staged, setStaged] = React.useState<FilterState>(value);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const applied = countActiveFilters(value, facets);
  const stagedCount = countActiveFilters(staged, facets);
  const dirty = !isSameFilters(staged, value, facets);
  const count = resultCount ?? (open ? getResultCount?.(staged) : undefined);

  const stage = (next: FilterState) => {
    setStaged(next);
    onStagedChange?.(next);
  };

  const plural = new Intl.PluralRules(locale);
  const results =
    count === undefined
      ? null
      : `${new Intl.NumberFormat(locale).format(count)} ${
          plural.select(count) === "one" ? noun.one : noun.other
        }`;

  const commit = React.useCallback(() => {
    if (dirty) onValueChange(staged);
  }, [dirty, onValueChange, staged]);

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (next) {
        setStaged(value);
        onStagedChange?.(value);
      } else if (dismissBehavior === "apply") {
        commit();
      }
      setOpen(next);
    },
    [value, onStagedChange, dismissBehavior, commit]
  );

  // Local Escape handling scoped to when this sheet is open
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        handleOpenChange(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, handleOpenChange]);

  const panelMotion =
    side === "left"
      ? { initial: { x: "-100%" }, animate: { x: 0 }, exit: { x: "-100%" } }
      : side === "right"
        ? { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } }
        : { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => handleOpenChange(true)}
        className={cn(buttonVariants({ variant: "outline" }), "cursor-pointer gap-2", className)}
      >
        <SlidersHorizontal className="size-4" aria-hidden />
        {label}
        {applied > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-sm bg-foreground px-1 text-[11px] leading-none text-background tabular-nums">
            {applied}
            <span className="sr-only"> applied</span>
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <div
            data-slot="filter-sheet-portal"
            className="absolute inset-0 z-30 overflow-hidden"
          >
            {/* Contained backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => handleOpenChange(false)}
              className="absolute inset-0 bg-black/45"
            />

            {/* Contained slide-over drawer */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={title}
              initial={panelMotion.initial}
              animate={panelMotion.animate}
              exit={panelMotion.exit}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              className={cn(
                "absolute flex flex-col gap-0 bg-background shadow-xl",
                side === "left" && "inset-y-0 left-0 h-full w-[86%] max-w-[320px] border-r",
                side === "right" && "inset-y-0 right-0 h-full w-[86%] max-w-[320px] border-l",
                side === "bottom" && "inset-x-0 bottom-0 max-h-[85%] w-full rounded-t-xl border-t",
                contentClassName
              )}
            >
              <div className="relative flex flex-col gap-1 border-b px-5 py-4 text-left">
                <h2 className="font-semibold text-foreground">{title}</h2>
                <p className="pr-6 text-xs text-muted-foreground">
                  {dismissBehavior === "apply"
                    ? "Changes apply when you close this panel."
                    : "Changes apply when you press Show."}
                </p>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => handleOpenChange(false)}
                  className="absolute top-4 right-4 cursor-pointer rounded-xs opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-3">
                <FilterPanel
                  hideHeader
                  title={title}
                  facets={facets}
                  value={staged}
                  onValueChange={stage}
                  currency={currency}
                  locale={locale}
                  loading={loading}
                >
                  {children}
                </FilterPanel>
              </div>

              <div className="mt-0 flex flex-row gap-2 border-t px-5 py-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 cursor-pointer"
                  disabled={stagedCount === 0}
                  onClick={() => stage({})}
                >
                  Clear
                </Button>
                <Button
                  type="button"
                  className="flex-[2] cursor-pointer tabular-nums"
                  onClick={() => {
                    commit();
                    setOpen(false);
                  }}
                >
                  {results ? `Show ${results}` : "Show results"}
                </Button>
                <span className="sr-only" aria-live="polite">
                  {dirty && results ? results : ""}
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
