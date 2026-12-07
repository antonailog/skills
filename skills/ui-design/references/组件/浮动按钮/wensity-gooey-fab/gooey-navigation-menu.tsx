import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { IconPlus } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export interface GooeyMenuItem {
  /** Stable id for the item. */
  id: string;
  /** Tabler-icon-shaped React element. */
  icon: React.ReactNode;
  /** Tooltip / aria-label. */
  label: string;
  /** Optional click handler. */
  onSelect?: () => void;
}

export interface GooeyNavigationMenuProps {
  /** Child items that pop out of the FAB. 3–6 looks best. */
  items: GooeyMenuItem[];
  /** Distance (px) the children travel from the trigger center. */
  radius?: number;
  /** Arc, in degrees, the children fan across. 90 = quarter, 180 = half. */
  arc?: number;
  /** Direction the arc opens toward. */
  direction?: "up" | "down" | "left" | "right";
  /** Diameter of the trigger button (px). */
  size?: number;
  /** Diameter of each child button (px). */
  childSize?: number;
  /** Render with the menu already fanned open. Uncontrolled. */
  defaultOpen?: boolean;
  /** Classes for the blobs — the trigger and every petal. */
  blobClassName?: string;
  /** Classes for the glyphs riding on top of the blobs. */
  iconClassName?: string;
  /** Classes for the wrapper that reserves the menu's square stage. */
  className?: string;
}

/** Theme-inverted default: white blobs on dark, near-black on light. */
const DEFAULT_BLOB_CLASS = "bg-[var(--foreground)]";
const DEFAULT_ICON_CLASS = "text-[var(--background)]";

export function GooeyNavigationMenu({
  items,
  radius = 96,
  arc = 180,
  direction = "up",
  size = 60,
  childSize = 44,
  defaultOpen = false,
  blobClassName = DEFAULT_BLOB_CLASS,
  iconClassName = DEFAULT_ICON_CLASS,
  className,
}: GooeyNavigationMenuProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const reduce = useReducedMotion();

  const firstRender = React.useRef(true);
  React.useEffect(() => {
    firstRender.current = false;
  }, []);
  const enterFrom = firstRender.current
    ? (false as const)
    : { x: 0, y: 0, opacity: 0, scale: 0.4 };

  const offsets = React.useMemo(() => {
    const n = items.length;
    if (n === 0) return [];
    const baseAngle =
      direction === "up"
        ? -90
        : direction === "down"
          ? 90
          : direction === "left"
            ? 180
            : 0;
    const half = arc / 2;
    return items.map((_, i) => {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const deg = baseAngle - half + t * arc;
      const rad = (deg * Math.PI) / 180;
      return {
        x: Math.cos(rad) * radius,
        y: Math.sin(rad) * radius,
      };
    });
  }, [items, arc, direction, radius]);

  const pad = childSize / 2 + 8;
  const stageSize = (radius + pad) * 2;
  const filterId = React.useId().replace(/[:]/g, "");

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center",
        className,
      )}
      style={{
        width: stageSize,
        height: stageSize,
      }}
    >
      <svg
        aria-hidden
        width={0}
        height={0}
        className="pointer-events-none absolute inset-0"
        focusable={false}
      >
        <defs>
          <filter id={`wensity-gooey-fab-goo-${filterId}`}>
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="9"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              type="matrix"
              values="
                1 0 0 0 0
                0 1 0 0 0
                0 0 1 0 0
                0 0 0 22 -11"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div
        className="absolute inset-0 grid place-items-center"
        style={{ filter: `url(#wensity-gooey-fab-goo-${filterId})` }}
        aria-hidden
      >
        <AnimatePresence>
          {open &&
            items.map((it, i) => {
              const o = offsets[i];
              return (
                <motion.span
                  key={`blob-${it.id}`}
                  initial={enterFrom}
                  animate={{
                    x: o.x,
                    y: o.y,
                    opacity: 1,
                    scale: 1,
                    transition: reduce
                      ? { duration: 0 }
                      : {
                          type: "spring",
                          stiffness: 300,
                          damping: 15,
                          delay: 0.02 * i,
                        },
                  }}
                  exit={{
                    x: 0,
                    y: 0,
                    opacity: 0,
                    scale: 0.4,
                    transition: { duration: 0.18, ease: [0.7, 0, 0.84, 0] },
                  }}
                  className={cn("absolute block rounded-full", blobClassName)}
                  style={{
                    width: childSize,
                    height: childSize,
                    willChange: "transform, opacity",
                  }}
                />
              );
            })}
        </AnimatePresence>

        <span
          className={cn("relative z-10 block rounded-full", blobClassName)}
          style={{ width: size, height: size }}
        />
      </div>

      <div className="absolute inset-0 grid place-items-center">
        <AnimatePresence>
          {open &&
            items.map((it, i) => {
              const o = offsets[i];
              const len = Math.hypot(o.x, o.y) || 1;
              const labelOffset = childSize / 2 + 18;
              const labelDx = (o.x / len) * labelOffset;
              const labelDy = (o.y / len) * labelOffset;
              return (
                <ChildButton
                  key={`btn-${it.id}`}
                  item={it}
                  index={i}
                  offset={o}
                  childSize={childSize}
                  labelDx={labelDx}
                  labelDy={labelDy}
                  iconClassName={iconClassName}
                  enterFrom={enterFrom}
                  reduce={reduce ?? false}
                  onSelect={() => {
                    it.onSelect?.();
                    setOpen(false);
                  }}
                />
              );
            })}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className={cn(
            "relative z-10 inline-flex cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
            iconClassName,
          )}
          style={{
            width: size,
            height: size,
            willChange: "transform",
          }}
          whileTap={{ scale: 0.92 }}
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 18 }}
        >
          <IconPlus size={Math.round(size * 0.42)} stroke={2.4} />
        </motion.button>
      </div>
    </div>
  );
}

interface ChildButtonProps {
  item: GooeyMenuItem;
  index: number;
  offset: { x: number; y: number };
  childSize: number;
  labelDx: number;
  labelDy: number;
  iconClassName: string;
  enterFrom: false | { x: number; y: number; opacity: number; scale: number };
  reduce: boolean;
  onSelect: () => void;
}

function ChildButton({
  item,
  index,
  offset,
  childSize,
  labelDx,
  labelDy,
  iconClassName,
  enterFrom,
  reduce,
  onSelect,
}: ChildButtonProps) {
  const [hovered, setHovered] = React.useState(false);

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      initial={enterFrom}
      animate={{
        x: offset.x,
        y: offset.y,
        opacity: 1,
        scale: 1,
        transition: reduce
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 300,
              damping: 15,
              delay: 0.02 * index,
            },
      }}
      exit={{
        x: 0,
        y: 0,
        opacity: 0,
        scale: 0.4,
        transition: { duration: 0.16, ease: [0.7, 0, 0.84, 0] },
      }}
      aria-label={item.label}
      className={cn(
        "absolute inline-flex cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
        iconClassName,
      )}
      style={{
        width: childSize,
        height: childSize,
        willChange: "transform, opacity",
      }}
    >
      <span className="grid h-full w-full place-items-center [&>svg]:h-[58%] [&>svg]:w-[58%]">
        {item.icon}
      </span>

      <motion.span
        aria-hidden
        initial={false}
        animate={{
          opacity: hovered ? 1 : 0,
          scale: hovered ? 1 : 0.92,
          x: labelDx,
          y: labelDy,
        }}
        transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2 rounded-md border border-[var(--border)] bg-[var(--surface,var(--popover))] px-2 py-1 text-[11px] font-medium tracking-tight whitespace-nowrap text-[var(--foreground)] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.35)] select-none"
        style={{ willChange: "transform, opacity" }}
      >
        {item.label}
      </motion.span>
    </motion.button>
  );
}
