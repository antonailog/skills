import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useMotionValue,
  type AnimationPlaybackControls,
} from "motion/react";
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import {
  exitFast,
  reducedFade,
  smooth,
  swap,
  swapIn,
  swapOut,
  swapShown,
  useSafeReducedMotion,
} from "./motion";

export type TextSwapProps = Omit<ComponentPropsWithoutRef<"span">, "children"> & {
  children: ReactNode;
  swapKey?: string | number;
  direction?: 1 | -1;
  animateWidth?: boolean;
  initial?: boolean;
};

export function TextSwap({
  children,
  swapKey,
  direction = 1,
  animateWidth = true,
  initial = false,
  className = "",
  style,
  ...props
}: TextSwapProps) {
  const reduced = useSafeReducedMotion();
  const key =
    swapKey ?? (typeof children === "string" || typeof children === "number" ? children : "static");
  const width = useMotionValue<number | "auto">("auto");
  const current = useRef<HTMLSpanElement | null>(null);
  const settings = useRef({ reduced });
  useLayoutEffect(() => {
    settings.current = { reduced };
  });

  useLayoutEffect(() => {
    const el = current.current;
    if (!el || !animateWidth) {
      width.jump("auto");
      return;
    }
    let spring: AnimationPlaybackControls | undefined;
    let target: number | undefined;
    const ro = new ResizeObserver(([entry]) => {
      const node = entry.target as HTMLElement;
      const to = node.offsetWidth;
      if (!node.isConnected) {
        target = undefined;
        width.jump("auto");
        return;
      }
      if (to === target) return;
      target = to;
      if (width.get() === "auto" || settings.current.reduced) width.jump(to);
      else spring = animate(width, to, smooth);
    });
    ro.observe(el);
    const frame = requestAnimationFrame(() => {
      ro.disconnect();
      ro.observe(current.current ?? el);
    });
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      spring?.stop();
    };
  }, [key, animateWidth, width]);

  return (
    <motion.span
      {...(props as ComponentPropsWithoutRef<typeof motion.span>)}
      style={{ ...style, width }}
      className={`relative inline-flex max-w-full items-center gap-[inherit] align-baseline ${className}`}
    >
      <AnimatePresence mode="popLayout" initial={initial}>
        <SwapItem key={key} itemRef={current} direction={direction} reduced={reduced}>
          {children}
        </SwapItem>
      </AnimatePresence>
    </motion.span>
  );
}

function SwapItem({
  children,
  itemRef,
  direction,
  reduced,
  ref,
}: {
  children: ReactNode;
  itemRef: React.RefObject<HTMLSpanElement | null>;
  direction: 1 | -1;
  reduced: boolean;
  ref?: React.Ref<HTMLSpanElement>;
}) {
  const present = useIsPresent();
  const node = useRef<HTMLSpanElement | null>(null);
  useLayoutEffect(() => {
    if (present) itemRef.current = node.current;
  }, [present, itemRef]);
  return (
    <motion.span
      ref={(el) => {
        node.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      aria-hidden={present ? undefined : true}
      initial={reduced ? { opacity: 0 } : { ...swapIn, y: swapIn.y * direction }}
      animate={reduced ? { opacity: 1 } : swapShown}
      exit={
        reduced
          ? { opacity: 0, transition: reducedFade }
          : {
              ...swapOut,
              y: swapOut.y * direction,
              transition: { ...swap, opacity: exitFast, filter: exitFast },
            }
      }
      transition={reduced ? reducedFade : swap}
      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap"
    >
      {children}
    </motion.span>
  );
}
