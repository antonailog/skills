"use client";

import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type Ref, type ReactNode } from "react";
import { X } from "lucide-react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { Dialog as RadixDialog } from "radix-ui";
import { Button } from "../button/button";
import { useReturnFocus } from "../_shared/use-return-focus";
import { usePortalContainer } from "../../runtime/appearance";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useDrag } from "../../hooks/use-drag";
import { useResolvedAppearance } from "../../hooks/use-resolved-appearance";
import { motionEase } from "../../lib/motion-tokens";
import { semanticMotion } from "../../lib/motion-source";
import { cn } from "../../lib/utils";
import { useControllable } from "../../hooks/use-controllable";
import overlay from "../_shared/overlay.module.css";

export interface BottomSheetProps {
  /** An element that opens it (uncontrolled use). */
  trigger?: ReactNode;
  /** Controlled open state; omit to use defaultOpen. */
  open?: boolean;
  /** Initial open state when uncontrolled. Defaults to false. */
  defaultOpen?: boolean;
  /** Reports open state after a change; no callback by default. */
  onOpenChange?: (open: boolean) => void;
  /** Heading shown above the content. Required. */
  title: string;
  /** Supporting text beneath the label or heading. Defaults to no supporting text. */
  description?: string;
  /** Resting heights as fractions of the screen, lowest first. Default [0.45, 0.92]. */
  detents?: number[];
  /** Which resting height it opens at. Default 0. */
  initialDetent?: number;
  /** Reports sheet resting height after a change; no callback by default. */
  onDetentChange?: (index: number) => void;
  /** Accessible text for the close control. Defaults to "Close". */
  closeLabel?: string;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: Partial<
    Record<"root" | "backdrop" | "header" | "handle" | "title" | "description" | "close" | "body", string>
  >;
  /** Content rendered inside the component. Defaults to no children. */
  children?: ReactNode;
}

/**
 * A phone panel that rests at a peek and follows the finger to full height. Drag the handle (or the header) between
 * resting heights; a flick down from the lowest closes it. The handle is a button: Enter cycles heights, ↑ ↓ move.
 * Escape, the scrim and Close also close it: focus goes back at once and the sheet slides away after.
 */
export function BottomSheet({
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  detents = [0.45, 0.92],
  initialDetent = 0,
  onDetentChange,
  closeLabel: closeLabelProp,
  className,
  classNames,
  style,
  ref,
  children,
}: BottomSheetProps) {
  const i18n = useMessages("bottom-sheet", englishMessages);
  const closeLabel = closeLabelProp === undefined ? i18n("close") : closeLabelProp;

  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const container = usePortalContainer();
  // the panel outlives `open`: focus returns and the trap lets go as `open` turns false, the panel leaves after;
  // opening again starts a fresh panel
  const [shown, setShown] = useState(open);
  const [round, setRound] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setShown(true);
      setRound((r) => r + 1);
    }
  }
  return (
    <RadixDialog.Root open={open} onOpenChange={setOpen}>
      {trigger && <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>}
      {container !== null && shown && (
        <RadixDialog.Portal container={container} forceMount>
          <Panel
            key={round}
            open={open}
            title={title}
            description={description}
            detents={detents}
            initialDetent={initialDetent}
            onDetentChange={onDetentChange}
            closeLabel={closeLabel}
            className={className}
            classNames={classNames}
            style={style}
            ref={ref}
            onClose={() => setOpen(false)}
            onGone={() => setShown(false)}
          >
            {children}
          </Panel>
        </RadixDialog.Portal>
      )}
    </RadixDialog.Root>
  );
}

function Panel({
  open,
  title,
  description,
  detents,
  initialDetent,
  onDetentChange,
  closeLabel,
  className,
  classNames,
  style,
  ref,
  onClose,
  onGone,
  children,
}: Required<Pick<BottomSheetProps, "title" | "detents" | "initialDetent" | "closeLabel">> &
  Pick<
    BottomSheetProps,
    "description" | "onDetentChange" | "className" | "classNames" | "style" | "ref" | "children"
  > & { open: boolean; onClose: () => void; onGone: () => void }) {
  const i18n = useMessages("bottom-sheet", englishMessages);

  const host = useRef<HTMLDivElement>(null);
  const attach = useComposedRef(host, ref);
  const appearance = useResolvedAppearance(host, { times: ["duration-considered"], easings: ["ease-drawer"] });
  const entered = useRef(false);
  const [vh, setVh] = useState(() => (typeof window === "undefined" ? 800 : 560));
  const maxH = Math.round(vh * detents[detents.length - 1]);
  const yOf = (i: number) => maxH - Math.round(vh * detents[i]);
  const [detent, setDetent] = useState(Math.min(initialDetent, detents.length - 1));
  const y = useMotionValue(maxH);
  const scrim = useTransform(y, [yOf(0), maxH], [1, 0]);
  const drag = useRef<{ from: number } | null>(null);
  // held: the handle answers the finger at once (wider and brighter) for as long as the sheet is held
  const [held, setHeld] = useState(false);
  const header = useRef<HTMLDivElement>(null);
  // focus goes back as the sheet closes (below), so the unmount after it leaves must not move focus again
  const released = useRef(false);
  const focus = useReturnFocus({
    onCloseAutoFocus: (event) => {
      if (released.current) event.preventDefault();
    },
  });
  // closed from inside (Escape, Close, the scrim, a flick): it slides away; closed by its owner: it goes at once
  const [dismissed, setDismissed] = useState(false);
  const away = !open && !dismissed;
  const [headerH, setHeaderH] = useState(76);
  useLayoutEffect(() => {
    const element = header.current;
    if (!element) return;
    const measure = () => setHeaderH(element.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const on = () => setVh(window.innerHeight);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  // the glide in flight, so a hand that grabs the sheet mid-glide takes it where it is
  const gliding = useRef<ReturnType<typeof animate> | null>(null);
  const go = (target: number, after?: () => void) => {
    gliding.current?.stop();
    const run = animate(y, target, {
      duration: appearance.reducedMotion
        ? 0
        : (appearance.times["duration-considered"] ?? semanticMotion.duration.considered),
      // the drawer curve the scope resolves; before it has, the system's entrance curve
      ease: motionEase(appearance.easings["ease-drawer"], semanticMotion.ease.enter),
    });
    gliding.current = run;
    if (after) run.then(after);
  };
  const settle = (i: number) => {
    setDetent(i);
    onDetentChange?.(i);
    go(yOf(i));
  };
  const close = () => {
    setDismissed(true);
    onClose();
  };
  useLayoutEffect(() => {
    if (!appearance.ready || entered.current) return;
    entered.current = true;
    y.set(maxH);
    go(yOf(detent));
  }, [appearance.ready]); // eslint-disable-line react-hooks/exhaustive-deps -- slide in once
  useEffect(() => {
    if (!drag.current && open) y.set(yOf(detent));
  }, [vh]); // eslint-disable-line react-hooks/exhaustive-deps -- keep the resting height on rotation
  // `open` turned false and the trap has let go: focus returns now (not after the slide, never through <body>), then
  // the panel leaves; an effect, so the trap's own cleanup has already run
  useEffect(() => {
    if (open) return;
    const active = document.activeElement;
    if (!active || active === document.body || host.current?.contains(active))
      focus.onCloseAutoFocus(new Event("close", { cancelable: true }), host.current);
    released.current = true;
    // a leaving panel takes no focus back: not by Tab, not by a child's autofocus that lands a frame late
    if (host.current) host.current.inert = true;
    if (!dismissed) {
      onGone();
      return;
    }
    entered.current = true;
    let live = true;
    go(maxH, () => live && onGone());
    return () => {
      live = false;
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps -- on close only

  // the header drags the sheet through the shared drag (BUILDING §7): it follows the hand, resisting past the top; a
  // release projects 180 ms of the throw and closes past half the way down (or on a fast flick from the lowest detent),
  // else settles on the nearest detent; Escape mid-drag puts the sheet back on its detent and keeps it open
  useDrag(
    header,
    {
      onPress: (_, e) => {
        if ((e.target as HTMLElement).closest("button:not([data-handle]), a, input, textarea, select")) return false;
        // a sheet still settling stops under the hand and is dragged from where it is
        gliding.current?.stop();
        drag.current = { from: y.get() };
        setHeld(true);
      },
      onMove: (p) => {
        const d = drag.current;
        if (!d) return;
        const next = d.from + p.dy;
        y.set(next < 0 ? next * 0.2 : next); // resist past the top
      },
      onEnd: (p) => {
        drag.current = null;
        setHeld(false);
        const v = p.vy / 1000; // px per ms
        const projected = y.get() + v * 180;
        if (projected > yOf(0) + (maxH - yOf(0)) * 0.5 || (v > 0.9 && detentAt(y.get()) === 0)) {
          close();
          return;
        }
        settle(detentAt(projected));
      },
      onTap: () => {
        const d = drag.current;
        drag.current = null;
        setHeld(false);
        if (d && Math.abs(y.get() - yOf(detent)) > 0.5) settle(detent);
      },
      onCancel: () => {
        const d = drag.current;
        drag.current = null;
        setHeld(false);
        if (d) settle(detentAt(d.from));
      },
      // a press the page took before it became a drag (a sideways move scrolls instead): let the handle go, and put a
      // sheet stopped mid-glide on its detent
      onAbandon: () => {
        const d = drag.current;
        drag.current = null;
        setHeld(false);
        if (d && Math.abs(y.get() - yOf(detent)) > 0.5) settle(detent);
      },
    },
    { axis: "y" },
  );
  const detentAt = (pos: number) =>
    detents.reduce((best, _, i) => (Math.abs(yOf(i) - pos) < Math.abs(yOf(best) - pos) ? i : best), 0);

  return (
    <>
      <RadixDialog.Overlay asChild>
        <motion.div
          data-slot="bottom-sheet-backdrop"
          // a leaving sheet lets taps through to the page
          className={cn(
            overlay.scrim,
            "!animate-none data-[state=closed]:pointer-events-none",
            away && "!opacity-0",
            classNames?.backdrop,
          )}
          style={{ opacity: scrim }}
          onPointerDown={(e) => {
            e.preventDefault();
            close();
          }}
        />
      </RadixDialog.Overlay>
      <RadixDialog.Content
        asChild
        onEscapeKeyDown={(e) => {
          e.preventDefault();
          close();
        }}
        onPointerDownOutside={(e) => e.preventDefault()}
        {...focus}
      >
        <motion.div
          ref={attach}
          data-slot="bottom-sheet"
          style={{ y, height: maxH, ...style }}
          // at a lower detent part of the sheet is below the screen: a control focused down there raises the sheet
          onFocusCapture={(e) => {
            const last = detents.length - 1;
            if (
              detent < last &&
              !drag.current &&
              (e.target as HTMLElement).getBoundingClientRect().bottom - e.currentTarget.getBoundingClientRect().top >
                Math.round(vh * detents[detent])
            )
              settle(last);
          }}
          className={cn(
            "m-overlay absolute inset-x-0 bottom-0 z-[var(--pui-z-modal)] mx-auto flex max-w-[640px] flex-col rounded-t-[var(--pui-radius-window)] text-ink outline-none data-[state=closed]:pointer-events-none",
            // closed by its owner it is gone from the first frame, still focusable until focus has gone back
            away && "opacity-0",
            classNames?.root,
            className,
          )}
        >
          <div
            ref={header}
            data-slot="bottom-sheet-header"
            data-held={held ? "" : undefined}
            className={cn(
              "group/sheet shrink-0 cursor-grab touch-pan-x select-none active:cursor-grabbing",
              classNames?.header,
            )}
          >
            <button // organism-allow: raw-control -- the sheet's drag handle (a grip, not an action)
              type="button"
              data-slot="bottom-sheet-handle"
              data-handle
              aria-label={detent === detents.length - 1 ? i18n("collapseSheet") : i18n("expandSheet")}
              onClick={() => settle((detent + 1) % detents.length)}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  settle(Math.min(detents.length - 1, detent + 1));
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  if (detent === 0) close();
                  else settle(detent - 1);
                }
              }}
              className={cn("mx-auto mt-2 mb-1 grid h-5 w-16 place-items-center rounded-pill", classNames?.handle)}
            >
              <span className="h-1 w-9 rounded-pill bg-line-strong transition-[width,background-color] duration-[var(--pui-motion-out)] group-data-held/sheet:w-12 group-data-held/sheet:bg-ink-3 group-data-held/sheet:duration-0" />
            </button>
            <div className="flex items-start gap-3 px-[var(--pui-pad-panel)] pb-3">
              <div className="min-w-0 flex-1">
                <RadixDialog.Title
                  data-slot="bottom-sheet-title"
                  className={cn("text-subheading leading-snug text-ink", classNames?.title)}
                >
                  {title}
                </RadixDialog.Title>
                {description ? (
                  <RadixDialog.Description
                    data-slot="bottom-sheet-description"
                    className={cn("text-sm text-ink-2", classNames?.description)}
                  >
                    {description}
                  </RadixDialog.Description>
                ) : (
                  <RadixDialog.Description className="sr-only">{title}</RadixDialog.Description>
                )}
              </div>
              <Button
                data-slot="bottom-sheet-close"
                variant="ghost"
                size="sm"
                onClick={close}
                aria-label={closeLabel}
                className={cn("-me-1", classNames?.close)}
              >
                <X />
              </Button>
            </div>
          </div>
          <div
            data-slot="bottom-sheet-body"
            className={cn("min-h-0 overflow-y-auto overscroll-contain border-t border-line-soft", classNames?.body)}
            style={{ height: Math.round(vh * detents[detent]) - headerH }}
          >
            {children}
          </div>
        </motion.div>
      </RadixDialog.Content>
    </>
  );
}

export default BottomSheet;
