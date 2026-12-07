"use client";

import {
  animate,
  type AnimationPlaybackControlsWithThen,
  type Transition,
} from "motion/react";
import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import {
  duration,
  ease,
  exitFast,
  reducedFade,
  smooth,
  useSafeReducedMotion,
} from "./motion";

export type AutoHeightProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  children: ReactNode;
  open?: boolean;
  fade?: boolean;
  transition?: Transition;
  innerClassName?: string;
  onOpenChangeComplete?: (open: boolean) => void;
};

const FADE_DELAY = 0.12;

export function AutoHeight({
  open = true,
  fade = true,
  transition = smooth,
  className = "",
  innerClassName = "",
  style,
  onOpenChangeComplete,
  children,
  ...props
}: AutoHeightProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const reduced = useSafeReducedMotion();
  const [initialOpen] = useState(open);
  const prevOpen = useRef(open);
  const openRef = useRef(open);
  const contentHeight = useRef<number | null>(null);
  const heightAnim = useRef<AnimationPlaybackControlsWithThen | null>(null);
  const run = useRef(0);
  const latest = useRef({ reduced, transition, fade, onOpenChangeComplete });

  useLayoutEffect(() => {
    latest.current = { reduced, transition, fade, onOpenChangeComplete };
  });

  const springHeight = (
    from: number,
    to: number,
    settledOpen: boolean | null,
  ) => {
    const el = outerRef.current;
    const content = innerRef.current;
    if (!el || !content) return;
    const { reduced, transition, onOpenChangeComplete } = latest.current;
    const token = ++run.current;
    heightAnim.current?.stop();
    el.style.overflowY = "clip";
    el.style.height = `${from}px`;
    const settle = () => {
      if (token !== run.current) return;
      heightAnim.current = null;
      if (openRef.current) {
        el.style.height = "";
        el.style.overflowY = "";
      } else {
        el.style.height = "0px";
        content.style.visibility = "hidden";
      }
      if (settledOpen !== null) onOpenChangeComplete?.(settledOpen);
    };
    if (reduced || Math.abs(from - to) < 0.5) {
      el.style.height = `${to}px`;
      settle();
      return;
    }
    heightAnim.current = animate(el, { height: [from, to] }, transition);
    heightAnim.current.then(settle);
  };

  const currentHeight = () => {
    const el = outerRef.current!;
    return el.style.height && el.style.height !== "auto"
      ? parseFloat(getComputedStyle(el).height)
      : el.offsetHeight;
  };

  useLayoutEffect(() => {
    if (prevOpen.current === open) return;
    prevOpen.current = open;
    openRef.current = open;
    const el = outerRef.current;
    const content = innerRef.current;
    if (!el || !content) return;
    const { reduced, fade } = latest.current;
    const from = heightAnim.current
      ? currentHeight()
      : open
        ? 0
        : el.offsetHeight;
    if (open) {
      content.style.visibility = "";
      const to = content.offsetHeight;
      contentHeight.current = to;
      if (fade) {
        animate(
          content,
          { opacity: [Number(getComputedStyle(content).opacity), 1] },
          reduced
            ? reducedFade
            : { duration: duration.standard, ease: ease.enter, delay: FADE_DELAY },
        );
      } else content.style.opacity = "";
      springHeight(from, to, true);
    } else {
      if (fade) animate(content, { opacity: 0 }, reduced ? reducedFade : exitFast);
      springHeight(from, 0, false);
    }
  }, [open]);

  useLayoutEffect(() => {
    const content = innerRef.current;
    if (!content) return;
    contentHeight.current = content.offsetHeight;
    const observer = new ResizeObserver(() => {
      const next = content.offsetHeight;
      const prev = contentHeight.current;
      contentHeight.current = next;
      if (!openRef.current || prev === null || prev === next) return;
      springHeight(heightAnim.current ? currentHeight() : prev, next, null);
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const rootStyle: CSSProperties = initialOpen
    ? { ...style }
    : { height: 0, overflowY: "clip", ...style };
  const innerStyle: CSSProperties | undefined = initialOpen
    ? undefined
    : { visibility: "hidden", opacity: fade ? 0 : undefined };

  return (
    <div ref={outerRef} className={className} style={rootStyle} {...props}>
      <div
        ref={innerRef}
        inert={!open}
        className={`flow-root ${innerClassName}`}
        style={innerStyle}
      >
        {children}
      </div>
    </div>
  );
}
