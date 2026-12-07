"use client";

import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import "./sheet.css";

/* ---------- Scroll Fade Primitive (from Eased _primitives/scroll-fade) ---------- */

const EDGE_VARS = {
  y: ["--scroll-area-overflow-y-start", "--scroll-area-overflow-y-end"],
} as const;

export function scrollFadeMask(size = 20): CSSProperties {
  const [start, end] = EDGE_VARS.y;
  const image = `linear-gradient(to bottom, transparent, #000 min(${size}px, var(${start}, 0px)), #000 calc(100% - min(${size}px, var(${end}, 0px))), transparent)`;
  return {
    maskImage: image,
    WebkitMaskImage: image,
    maskRepeat: "no-repeat",
  } as CSSProperties;
}

export function useScrollEdges(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const top = el.scrollTop;
      el.style.setProperty(EDGE_VARS.y[0], `${Math.max(0, top)}px`);
      el.style.setProperty(
        EDGE_VARS.y[1],
        `${Math.max(0, el.scrollHeight - el.clientHeight - top)}px`,
      );
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    for (const child of el.children) ro.observe(child);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [ref]);
}

/* ---------- Eased Sheet ---------- */

export type SheetSide = "right" | "left" | "top" | "bottom";

const SWIPE = { right: "right", left: "left", top: "up", bottom: "down" } as const;

type SheetContextValue = {
  setSide: (side: SheetSide) => void;
  snap: boolean;
  container?: HTMLElement | null;
  forceMobile?: boolean;
};

const SheetContext = createContext<SheetContextValue | null>(null);

export type SheetProps = Omit<ComponentProps<typeof BaseDrawer.Root>, "swipeDirection"> & {
  container?: HTMLElement | null;
  forceMobile?: boolean;
};

export function Sheet({ snapPoints, container, forceMobile, ...props }: SheetProps) {
  const parent = use(SheetContext);
  const [side, setSide] = useState<SheetSide>("right");
  const resolvedContainer = container ?? parent?.container ?? null;
  const resolvedMobile = forceMobile ?? parent?.forceMobile ?? false;

  return (
    <SheetContext
      value={{
        setSide,
        snap: (snapPoints?.length ?? 0) > 0,
        container: resolvedContainer,
        forceMobile: resolvedMobile,
      }}
    >
      <BaseDrawer.Root {...props} snapPoints={snapPoints} swipeDirection={SWIPE[side]} />
    </SheetContext>
  );
}

export const SheetClose = BaseDrawer.Close;
export const SheetProvider = BaseDrawer.Provider;

export function SheetTrigger({
  className = "",
  render,
  ...props
}: Omit<ComponentProps<typeof BaseDrawer.Trigger>, "className"> & {
  className?: string;
}) {
  return (
    <BaseDrawer.Trigger
      {...props}
      render={
        render ?? (
          <button
            type="button"
            className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-(--esr-radius-control-sm) border border-(--esr-line) bg-(--esr-surface) px-2.5 text-[13px] font-medium text-(--esr-text) transition-colors duration-150 hover:bg-(--esr-surface-hover) ${className}`}
          />
        )
      }
    />
  );
}

const VIEWPORT_SIDES: Record<SheetSide, string> = {
  right: "justify-end items-stretch p-2",
  left: "justify-start items-stretch p-2",
  bottom: "items-end justify-center",
  top: "items-start justify-center",
};

const WIDTHS = {
  sm: "[--esr-w:18rem]",
  md: "[--esr-w:20.5rem]",
  lg: "[--esr-w:25rem]",
} as const;
export type SheetSize = keyof typeof WIDTHS;

export type SheetContentProps = {
  side?: SheetSide;
  size?: SheetSize;
  responsive?: boolean;
  container?: HTMLElement | null;
  closeButton?: boolean;
  closeLabel?: string;
  className?: string;
  children?: ReactNode;
};

export function SheetContent({
  side = "right",
  size = "md",
  responsive = true,
  container,
  closeButton = true,
  closeLabel = "Close",
  className = "",
  children,
}: SheetContentProps) {
  const ctx = use(SheetContext);
  if (!ctx) throw new Error("<SheetContent> must be rendered inside a <Sheet>.");
  const placed: SheetSide =
    responsive && ctx.forceMobile && (side === "left" || side === "right")
      ? "bottom"
      : side;
  const { setSide } = ctx;
  useEffect(() => setSide(placed), [setSide, placed]);

  const targetContainer = container ?? ctx.container ?? undefined;

  return (
    <BaseDrawer.Portal container={targetContainer}>
      <BaseDrawer.Backdrop className="esr-backdrop" />
      <BaseDrawer.Viewport
        className={`absolute inset-0 z-50 flex ${VIEWPORT_SIDES[placed]}`}
      >
        <BaseDrawer.Popup
          data-side={placed}
          data-snap={(ctx.snap && placed === "bottom") || undefined}
          className={`esr-popup ${WIDTHS[size]} ${className}`}
        >
          {placed === "bottom" && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 flex h-5 items-end justify-center"
            >
              <span className="pointer-events-auto h-1 w-9 rounded-full bg-(--esr-line-strong)" />
            </div>
          )}
          <BaseDrawer.Content className="flex min-h-0 flex-1 flex-col">
            {children}
          </BaseDrawer.Content>
          {closeButton && (
            <span className="absolute end-[calc(var(--esr-pad)-6px)] top-[calc(var(--esr-head)-4px)] flex">
              <BaseDrawer.Close
                aria-label={closeLabel}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-(--esr-radius-control-sm) text-(--esr-text-muted) transition-colors duration-150 hover:bg-(--esr-surface-hover) hover:text-(--esr-text)"
              >
                <CloseIcon />
              </BaseDrawer.Close>
            </span>
          )}
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
}

type TextProps = { className?: string; children: ReactNode };

export function SheetHeader({ className = "", children }: TextProps) {
  return (
    <div
      className={`flex shrink-0 flex-col px-(--esr-pad) pt-(--esr-head) pb-3.5 ${className}`}
    >
      {children}
    </div>
  );
}

export function SheetTitle({ className = "", children }: TextProps) {
  return (
    <BaseDrawer.Title
      className={`pe-8 text-[15px] leading-snug font-medium text-balance text-(--esr-text) ${className}`}
    >
      {children}
    </BaseDrawer.Title>
  );
}

export function SheetDescription({ className = "", children }: TextProps) {
  return (
    <BaseDrawer.Description
      className={`mt-1 text-[13px] leading-relaxed text-pretty text-(--esr-text-secondary) ${className}`}
    >
      {children}
    </BaseDrawer.Description>
  );
}

export function SheetBody({ className = "", children }: TextProps) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollEdges(ref);
  return (
    <div
      ref={ref}
      style={scrollFadeMask(20)}
      className={`flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-(--esr-pad) pt-1 pb-(--esr-pad) ${className}`}
    >
      {children}
    </div>
  );
}

export function SheetFooter({ className = "", children }: TextProps) {
  return (
    <div
      className={`flex shrink-0 items-center justify-end gap-2 border-t border-(--esr-line-subtle) px-(--esr-pad) py-3.5 ${className}`}
    >
      {children}
    </div>
  );
}

export function SheetIndent({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className="relative isolate h-full w-full">
      <BaseDrawer.IndentBackground className="absolute inset-0 -z-1 bg-(--esr-surface-sunken)" />
      <BaseDrawer.Indent
        className={`esr-indent flex h-full w-full flex-col bg-(--esr-bg) ${className}`}
      >
        {children}
      </BaseDrawer.Indent>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      aria-hidden
    >
      <path d="m4.5 4.5 7 7m0-7-7 7" />
    </svg>
  );
}
