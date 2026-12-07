// provenance: original
"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;
/** the lift: transform only, 200ms ease-out */
const LIFT =
  "transform 200ms cubic-bezier(0.16, 1, 0.3, 1), opacity 160ms cubic-bezier(0.16, 1, 0.3, 1)";
/** a coin's size and how far each one tucks under the one before it */
const SIZE = 28;
const OVERLAP = 8;

export interface AvatarStackProps {
  /** the people, in order; a trading desk by default */
  names?: string[];
  /** each person's role, same order as names, read after the name under the row */
  roles?: (string | undefined)[];
  /** Avatar image per name (same order); a missing entry falls back to initials. */
  images?: (string | undefined)[];
  /** Coins shown before folding the rest into a "+N" count. */
  max?: number;
  className?: string;
}

/** Initial coins: people are told apart, so each takes the next chart colour in the house
 * order, mixed over the page so a lifted coin stays solid. */
const COIN_INK = [
  "--chart-1",
  "--chart-5",
  "--chart-3",
  "--chart-amber",
  "--chart-2",
  "--chart-4",
].map((v) => `color-mix(in srgb, var(${v}) 26%, var(--background))`);

function orbSvg(c1: string, c2: string, c3: string, cx: number, cy: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="g" cx="${cx}%" cy="${cy}%" r="80%"><stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></radialGradient></defs><rect width="64" height="64" fill="url(#g)"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/** Bundled gradient profile orbs, replacing ssych's local /lab-icons/avatars/abs-*.svg assets. */
const DEFAULT_IMAGES = [
  orbSvg("#fed7aa", "#e26f04", "#7c2d12", 30, 28),
  orbSvg("#e9d5ff", "#9c5ba6", "#3b0764", 72, 26),
  orbSvg("#fde68a", "#a85f3b", "#451a03", 32, 70),
  orbSvg("#fef08a", "#b8862f", "#422006", 68, 65),
  orbSvg("#a7f3d0", "#2f9e70", "#064e3b", 28, 35),
  orbSvg("#ecfccb", "#9a9d00", "#365314", 65, 30),
];

const DESK = [
  "Priya Raman",
  "Marcus Hale",
  "Lena Vogt",
  "Tomás Ruiz",
  "Aiko Sato",
  "Dev Malhotra",
];
const DESK_ROLES = [
  "head of rates",
  "crypto derivatives",
  "quant research",
  "execution",
  "risk",
  "model ops",
];

/** the ring in the page's colour that parts a coin from the one it covers; keyboard focus
 *  brightens that same ring (the coin's own edge), never an outline with a gap */
const RING =
  "shadow-[0_0_0_2px_var(--background)] focus-visible:shadow-[0_0_0_2px_color-mix(in_srgb,var(--foreground)_45%,var(--background))]";

const initials = (n: string) =>
  n
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/**
 * Overlapping portrait coins. Pointing at one lifts it out of the stack and writes its name
 * under the row; pointing at the "+N" count writes the names it folds away.
 */
export function AvatarStack({
  names = DESK,
  roles,
  images = DEFAULT_IMAGES,
  max = 4,
  className,
}: AvatarStackProps) {
  const reduced = useReducedMotion();
  const [hot, setHot] = useState<string | null>(null);
  const [peek, setPeek] = useState(false);
  /** the last thing said stays in place while it fades */
  const [said, setSaid] = useState("");

  const roleList = roles ?? (names === DESK ? DESK_ROLES : []);
  const shown = names.slice(0, max);
  const hidden = names.slice(max);
  const on = hot !== null || peek;
  const line = (n: string) => {
    const role = roleList[names.indexOf(n)];
    return role ? `${n}, ${role}` : n;
  };

  /* one coin's look: its size, its ring, its place in the overlap and its lift */
  const coinStyle = (i: number, lifted: boolean, dim: boolean, z: number) => ({
    width: SIZE,
    height: SIZE,
    marginLeft: i === 0 ? 0 : -OVERLAP,
    zIndex: lifted ? 50 : z,
    transform: lifted && !reduced ? "translateY(-3px)" : "translateY(0)",
    opacity: dim ? 0.5 : 1,
    transition: reduced ? "none" : LIFT,
  });

  return (
    <span
      className={cn("relative inline-flex items-center tabular-nums", className)}
      role="group"
      aria-label={`${names.length} people: ${names.map(line).join("; ")}`}
      onPointerLeave={() => {
        setPeek(false);
        setHot(null);
      }}
    >
      <motion.span
        className="flex items-center"
        initial={reduced ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.3, ease: EASE }}
      >
        {shown.map((n, i) => {
          const img = images[names.indexOf(n)];
          const lifted = hot === n;
          return (
            <button
              key={n}
              type="button"
              aria-label={line(n)}
              className={cn("relative block shrink-0 cursor-pointer rounded-full outline-none", RING)}
              style={coinStyle(
                i,
                lifted,
                (hot !== null && !lifted) || peek,
                shown.length + 1 - i,
              )}
              onPointerEnter={(e) => {
                if (e.pointerType === "touch") return;
                setHot(n);
                setSaid(line(n));
              }}
              onPointerLeave={(e) => e.pointerType !== "touch" && setHot(null)}
              onFocus={() => {
                setHot(n);
                setSaid(line(n));
              }}
              onBlur={() => setHot(null)}
              onClick={() => {
                setPeek(false);
                setHot((h) => (h === n ? null : n));
                setSaid(line(n));
              }}
            >
              <span
                className="grid h-full w-full place-items-center overflow-hidden rounded-full text-[10px] font-medium text-foreground/90"
                style={{ background: img ? undefined : COIN_INK[i % COIN_INK.length] }}
              >
                {img ? (
                  <img
                    src={img}
                    alt=""
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                ) : (
                  initials(n)
                )}
              </span>
            </button>
          );
        })}
        {hidden.length > 0 && (
          <button
            type="button"
            className={cn(
              "relative grid shrink-0 cursor-pointer place-items-center rounded-full bg-[color-mix(in_srgb,var(--foreground)_12%,var(--background))] text-[10.5px] font-medium outline-none",
              RING,
              peek ? "text-foreground/90" : "text-foreground/70",
            )}
            style={{
              ...coinStyle(shown.length, peek, hot !== null, 0),
              transition: reduced ? "none" : `${LIFT}, color 150ms`,
            }}
            aria-label={`and ${hidden.length} more: ${hidden.map(line).join("; ")}`}
            onPointerEnter={(e) => {
              if (e.pointerType === "touch") return;
              setPeek(true);
              setSaid(hidden.join(", "));
            }}
            onPointerLeave={(e) => e.pointerType !== "touch" && setPeek(false)}
            onFocus={() => {
              setPeek(true);
              setSaid(hidden.join(", "));
            }}
            onBlur={() => setPeek(false)}
            onClick={() => {
              setHot(null);
              setPeek((p) => !p);
              setSaid(hidden.join(", "));
            }}
          >
            +{hidden.length}
          </button>
        )}
      </motion.span>
      <span
        role="status"
        className="pointer-events-none absolute left-0 top-full mt-2 whitespace-nowrap text-[11px] text-foreground/90 transition-opacity duration-150 motion-reduce:transition-none"
        style={{ opacity: on ? 1 : 0 }}
      >
        <motion.span
          key={said}
          className="inline-block"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.15, ease: EASE }}
        >
          {on ? said : ""}
        </motion.span>
      </span>
    </span>
  );
}
