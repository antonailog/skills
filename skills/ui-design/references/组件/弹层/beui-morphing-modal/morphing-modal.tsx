"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { EASE_OUT, SPRING_PANEL } from "./ease";
import { useMessages } from "./i18n";
import { PresenceGate } from "./presence-gate";
import { focusablesIn, useFocusTrap } from "./use-focus-trap";

export const morphingModalMessages = {
  close: "Close modal",
};

export type MorphingModalMessages = typeof morphingModalMessages;

export interface MorphingModalProps {
  viewId: string | null;
  onClose: () => void;
  children: ReactNode;
  placement?: "bottom" | "center";
  ariaLabel?: string;
  className?: string;
  labels?: Partial<MorphingModalMessages>;
  contained?: boolean;
}

export function MorphingModal({
  viewId,
  onClose,
  children,
  placement = "bottom",
  ariaLabel,
  className,
  labels,
  contained = false,
}: MorphingModalProps) {
  const t = useMessages("morphingModal", morphingModalMessages, labels);
  const open = viewId !== null;
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const [headingId, setHeadingId] = useState<string>();

  useFocusTrap(open, panelRef, { onEscape: onClose });

  const currentView = () =>
    Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>("[data-view]") ?? [],
    ).find((element) => element.dataset.view === viewId);

  useLayoutEffect(() => {
    if (!viewId || ariaLabel) return;
    const heading = currentView()?.querySelector<HTMLElement>(
      "h1, h2, h3, h4, h5, h6",
    );
    if (heading && !heading.id) heading.id = `${uid}-${viewId}-title`;
    setHeadingId(heading?.id);
  });

  const shownView = useRef(viewId);
  useEffect(() => {
    const previous = shownView.current;
    shownView.current = viewId;
    if (!viewId || !previous || previous === viewId) return;
    const panel = panelRef.current;
    const active = document.activeElement;
    if (
      !panel ||
      (active && active !== document.body && !panel.contains(active))
    )
      return;
    const view = currentView();
    (focusablesIn(view ?? null)[0] ?? panel).focus({ preventScroll: true });
  });

  const enterY = reduce ? 0 : placement === "bottom" ? 40 : 20;
  const enterScale = reduce ? 1 : 0.97;

  useEffect(() => {
    if (!open || contained) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, contained]);

  const pos = contained ? "absolute" : "fixed";

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <PresenceGate key="backdrop">
          {({ gate }) => (
            <motion.button
              type="button"
              aria-label={t("close")}
              tabIndex={-1}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              {...gate}
              onClick={onClose}
              className={cn(
                pos,
                "pointer-events-auto inset-0 z-40 bg-black/25 [backdrop-filter:blur(10px)_saturate(140%)] [-webkit-backdrop-filter:blur(10px)_saturate(140%)] dark:bg-black/45",
              )}
            />
          )}
        </PresenceGate>
      ) : null}

      {open ? (
        <PresenceGate key="panel-layer">
          {({ isPresent, gate }) => (
            <div
              inert={!isPresent}
              className={cn(
                pos,
                "pointer-events-none inset-4 z-50 flex justify-center",
                placement === "bottom" ? "items-end pb-1" : "items-center",
              )}
            >
              <motion.div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label={ariaLabel}
                aria-labelledby={ariaLabel ? undefined : headingId}
                tabIndex={-1}
                layout
                initial={{ opacity: 0, y: enterY, scale: enterScale }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  y: enterY,
                  scale: reduce ? 1 : 0.98,
                  transition: { duration: 0.18, ease: EASE_OUT },
                }}
                transition={SPRING_PANEL}
                {...gate}
                className={cn(
                  "pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-background shadow-2xl outline-none will-change-transform",
                  className,
                )}
              >
                <motion.div layout="position" className="p-5">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div
                      key={viewId}
                      data-view={viewId}
                      initial={
                        reduce
                          ? { opacity: 0 }
                          : { opacity: 0, y: 8, filter: "blur(4px)" }
                      }
                      animate={
                        reduce
                          ? {
                              opacity: 1,
                              transition: {
                                duration: 0.18,
                                ease: EASE_OUT,
                              },
                            }
                          : {
                              opacity: 1,
                              y: 0,
                              filter: "blur(0px)",
                              transition: {
                                duration: 0.24,
                                ease: EASE_OUT,
                              },
                            }
                      }
                      exit={
                        reduce
                          ? {
                              opacity: 0,
                              transition: {
                                duration: 0.14,
                                ease: EASE_OUT,
                              },
                            }
                          : {
                              opacity: 0,
                              y: -8,
                              filter: "blur(4px)",
                              transition: {
                                duration: 0.16,
                                ease: EASE_OUT,
                              },
                            }
                      }
                    >
                      <PresenceGate>
                        {({ isPresent: viewPresent }) => (
                          <div inert={!viewPresent}>{children}</div>
                        )}
                      </PresenceGate>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            </div>
          )}
        </PresenceGate>
      ) : null}
    </AnimatePresence>
  );
}
