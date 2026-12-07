"use client";

import "./Picker.css";
import "./bencho-tokens.css";
import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";

const AVATARS: Record<string, string> = {
  kai: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2096%2096%22%20width%3D%2296%22%20height%3D%2296%22%3E%3Crect%20width%3D%2296%22%20height%3D%2296%22%20fill%3D%22rgb%28187%2C187%2C189%29%22%2F%3E%3Ctext%20x%3D%2248%22%20y%3D%2261%22%20text-anchor%3D%22middle%22%20font-family%3D%22Inter%2C%20Helvetica%2C%20Arial%2C%20sans-serif%22%20font-size%3D%2240%22%20font-weight%3D%22500%22%20fill%3D%22%23fff%22%3EA%3C%2Ftext%3E%3C%2Fsvg%3E",
  mara: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2096%2096%22%20width%3D%2296%22%20height%3D%2296%22%3E%3Crect%20width%3D%2296%22%20height%3D%2296%22%20fill%3D%22rgb%28164%2C164%2C166%29%22%2F%3E%3Ctext%20x%3D%2248%22%20y%3D%2261%22%20text-anchor%3D%22middle%22%20font-family%3D%22Inter%2C%20Helvetica%2C%20Arial%2C%20sans-serif%22%20font-size%3D%2240%22%20font-weight%3D%22500%22%20fill%3D%22%23fff%22%3EP%3C%2Ftext%3E%3C%2Fsvg%3E",
  sofia: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2096%2096%22%20width%3D%2296%22%20height%3D%2296%22%3E%3Crect%20width%3D%2296%22%20height%3D%2296%22%20fill%3D%22rgb%28201%2C201%2C203%29%22%2F%3E%3Ctext%20x%3D%2248%22%20y%3D%2261%22%20text-anchor%3D%22middle%22%20font-family%3D%22Inter%2C%20Helvetica%2C%20Arial%2C%20sans-serif%22%20font-size%3D%2240%22%20font-weight%3D%22500%22%20fill%3D%22%23fff%22%3EN%3C%2Ftext%3E%3C%2Fsvg%3E",
  ines: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2096%2096%22%20width%3D%2296%22%20height%3D%2296%22%3E%3Crect%20width%3D%2296%22%20height%3D%2296%22%20fill%3D%22rgb%28178%2C178%2C180%29%22%2F%3E%3Ctext%20x%3D%2248%22%20y%3D%2261%22%20text-anchor%3D%22middle%22%20font-family%3D%22Inter%2C%20Helvetica%2C%20Arial%2C%20sans-serif%22%20font-size%3D%2240%22%20font-weight%3D%22500%22%20fill%3D%22%23fff%22%3EM%3C%2Ftext%3E%3C%2Fsvg%3E",
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const CAST = [
  { id: "kai", name: "Adam Marsh", role: "Design" },
  { id: "mara", name: "Priya Raman", role: "Research" },
  { id: "sofia", name: "Nora Wilder", role: "Engineering" },
  { id: "ines", name: "Marco Bellini", role: "Product" },
];

const W = 264;
const H = 268;
const FACE = 28;
const CORNER = 20;
const LAP = 10;

const quad = (n: number, gut: number) => {
  const cell = (FACE - gut) / 2;
  const s = cell / FACE;
  const a = cell / 2;
  const b = FACE - cell / 2;
  const m = FACE / 2;
  if (n <= 1) return [{ cx: m, cy: m, s: 1 }];
  if (n === 2) return [{ cx: a, cy: m, s }, { cx: b, cy: m, s }];
  if (n === 3) return [{ cx: a, cy: a, s }, { cx: b, cy: a, s }, { cx: a, cy: b, s }];
  return [
    { cx: a, cy: a, s },
    { cx: b, cy: a, s },
    { cx: a, cy: b, s },
    { cx: b, cy: b, s },
  ];
};

export function Picker({
  corner = CORNER,
  overlap = LAP,
  stack = "Row",
}: {
  corner?: number;
  overlap?: number;
  stack?: string;
} = {}) {
  const [open, setOpen] = useState(true);
  const [picked, setPicked] = useState<string[]>(["kai", "mara"]);

  const r = clamp(corner, 0, 26);
  const lap = clamp(overlap, 0, 22);
  const grid = stack === "Grid";

  const spots = quad(picked.length, 4 - (lap / 22) * 2);
  const rail = !picked.length
    ? 0
    : grid
      ? FACE
      : FACE + (picked.length - 1) * (FACE - lap);

  const toggle = (id: string) => {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };

  return (
    <div
      className="bencho-assignee-picker-pik"
      style={
        {
          width: W,
          height: H,
          "--bencho-assignee-picker-row-r": `${Math.max(0, r - 6)}px`,
        } as CSSProperties
      }
    >
      <button
        type="button"
        className="bencho-assignee-picker-pill"
        style={{ borderRadius: r }}
        onClick={() => {
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="bencho-assignee-picker-rail" style={{ width: rail }}>
          <AnimatePresence initial={false}>
            {picked.map((id, i) => {
              const spot = grid ? spots[Math.min(i, spots.length - 1)] : null;
              const tx = spot ? spot.cx - FACE / 2 : i * (FACE - lap);
              const ty = spot ? spot.cy - FACE / 2 : 0;
              const sc = spot ? spot.s : 1;
              return (
                <motion.span
                  key={id}
                  className="bencho-assignee-picker-face"
                  style={{ zIndex: CAST.length - i }}
                  initial={{ scale: 0.2 * sc, opacity: 0, x: tx, y: ty - 10, rotate: -22 }}
                  animate={{ scale: sc, opacity: 1, x: tx, y: ty, rotate: 0 }}
                  exit={{ scale: 0.2 * sc, opacity: 0, x: tx, y: ty - 6, rotate: 14 }}
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 18,
                    mass: 0.8,
                    x: { type: "spring", stiffness: 380, damping: 34, mass: 0.7 },
                    y: { type: "spring", stiffness: 380, damping: 34, mass: 0.7 },
                    scale: { type: "spring", stiffness: 380, damping: 34, mass: 0.7 },
                    opacity: { duration: 0.16 },
                  }}
                >
                  <img src={AVATARS[id]} alt="" draggable={false} />
                </motion.span>
              );
            })}
          </AnimatePresence>
        </span>

        {picked.length === 0 && (
          <span className="bencho-assignee-picker-say">Unassigned</span>
        )}

        <ChevronDown
          className="bencho-assignee-picker-chev"
          size={16}
          strokeWidth={2}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="bencho-assignee-picker-card"
            style={{ borderRadius: r }}
            role="listbox"
            aria-multiselectable="true"
            initial={{ opacity: 0, y: -10, scaleX: 0.86, scaleY: 0.72 }}
            animate={{ opacity: 1, y: 0, scaleX: 1, scaleY: 1 }}
            exit={{ opacity: 0, y: -8, scaleX: 0.92, scaleY: 0.86 }}
            transition={{
              type: "spring",
              stiffness: 500,
              damping: 18,
              mass: 0.9,
              opacity: { duration: 0.16 },
            }}
          >
            {CAST.map((p) => {
              const on = picked.includes(p.id);
              return (
                <motion.button
                  key={p.id}
                  type="button"
                  className="bencho-assignee-picker-row"
                  role="option"
                  aria-selected={on}
                  data-on={on || undefined}
                  onClick={() => toggle(p.id)}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 34,
                    mass: 0.7,
                    delay: 0.04 * CAST.indexOf(p) + 0.03,
                  }}
                >
                  <img
                    className="bencho-assignee-picker-av"
                    src={AVATARS[p.id]}
                    alt=""
                    draggable={false}
                  />
                  <span className="bencho-assignee-picker-who">
                    <span className="bencho-assignee-picker-name">{p.name}</span>
                    <span className="bencho-assignee-picker-role">{p.role}</span>
                  </span>
                  <span className="bencho-assignee-picker-mark">
                    <AnimatePresence initial={false}>
                      {on && (
                        <motion.span
                          className="bencho-assignee-picker-tick"
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.4, opacity: 0 }}
                          transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 18,
                            mass: 0.6,
                          }}
                        >
                          <Check size={14} strokeWidth={2} />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
