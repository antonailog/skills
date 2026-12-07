import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SmilePlus } from "lucide-react";

const stillness = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export type EmojiSetName = "Work" | "Classic" | "Hearts";

const SETS: Record<EmojiSetName, { e: string; label: string }[]> = {
  Work: [
    { e: "👍", label: "Nice" },
    { e: "🎉", label: "Celebrate" },
    { e: "👀", label: "Looking" },
    { e: "✅", label: "Done" },
    { e: "🚀", label: "Ship it" },
    { e: "🔥", label: "Fire" },
  ],
  Classic: [
    { e: "👍", label: "Like" },
    { e: "❤️", label: "Love" },
    { e: "😂", label: "Haha" },
    { e: "😮", label: "Wow" },
    { e: "😢", label: "Sad" },
    { e: "🙏", label: "Thanks" },
  ],
  Hearts: [
    { e: "❤️", label: "Red" },
    { e: "🧡", label: "Orange" },
    { e: "💛", label: "Yellow" },
    { e: "💚", label: "Green" },
    { e: "💙", label: "Blue" },
    { e: "💜", label: "Purple" },
  ],
};

type Chip = { e: string; n: number; mine: boolean; landing: boolean };

const KIND: Record<string, string> = {
  "🚀": "launch",
  "🔥": "flicker",
  "🎉": "confetti",
  "👀": "glance",
  "✅": "tick",
  "👍": "nod",
  "😂": "laugh",
  "😮": "wow",
  "😢": "droop",
  "🙏": "bow",
  "❤️": "beat",
  "🧡": "beat",
  "💛": "beat",
  "💚": "beat",
  "💙": "beat",
  "💜": "beat",
};

function Emo({ e, play }: { e: string; play: boolean }) {
  const k = KIND[e] ?? "nod";
  return (
    <i className="bencho-emoji-reactions-p" data-k={k} data-play={play || undefined}>
      {e}
      {play && k === "confetti" && (
        <span className="bencho-emoji-reactions-bits" aria-hidden="true">
          {[0, 60, 120, 180, 240, 300].map((a, i) => (
            <b
              key={a}
              style={
                {
                  "--bencho-emoji-reactions-a": `${a + 15}deg`,
                  "--bencho-emoji-reactions-c": [
                    "#f5a524",
                    "#e5484d",
                    "#2f6bff",
                    "#12a150",
                    "#a855f7",
                    "#f5a524",
                  ][i],
                } as React.CSSProperties
              }
            />
          ))}
        </span>
      )}
    </i>
  );
}

type Flight = { e: string; fx: number; fy: number; tx: number; ty: number };

const START: Chip[] = [
  { e: "🚀", n: 3, mine: false, landing: false },
  { e: "🔥", n: 2, mine: false, landing: false },
];

const EMO = 34;

function Count({ n }: { n: number }) {
  const s = String(Math.max(0, n));
  return (
    <span className="bencho-emoji-reactions-count" aria-label={s}>
      {s.split("").map((d, i) => (
        <span key={s.length - i} className="bencho-emoji-reactions-col">
          <span
            className="bencho-emoji-reactions-strip"
            style={{ transform: `translateY(${-Number(d) * 1.4}em)` }}
          >
            {"0123456789".split("").map((x) => (
              <span key={x}>{x}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

export function Reactions({
  magnify = 50,
  bounce = 45,
  set = "Work",
  corner = 20,
}: {
  magnify?: number;
  bounce?: number;
  set?: EmojiSetName;
  corner?: number;
} = {}) {
  const still = stillness();
  const emo = SETS[set] ?? SETS.Work;
  const [chips, setChips] = useState<Chip[]>(START);
  const [open, setOpen] = useState(false);
  const [hx, setHx] = useState<number | null>(null);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [landed, setLanded] = useState<string | null>(null);
  const pending = useRef<{ e: string; fx: number; fy: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const shut = useRef(0);
  useEffect(() => () => clearTimeout(shut.current), []);

  const spring = { type: "spring" as const, bounce: (bounce / 100) * 0.55, duration: 0.42 };
  const quick = { type: "spring" as const, bounce: (bounce / 100) * 0.45, duration: 0.22 };

  const show = () => {
    clearTimeout(shut.current);
    if (!open) setOpen(true);
  };
  const hide = (ms = 0) => {
    clearTimeout(shut.current);
    shut.current = window.setTimeout(() => {
      setOpen(false);
      setHx(null);
    }, ms);
  };
  const pill = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [textW, setTextW] = useState(0);
  useLayoutEffect(() => {
    if (textRef.current) setTextW(textRef.current.offsetWidth);
  }, [corner]);
  const hold = useRef<{ t: number; sliding: boolean; touch: boolean }>({
    t: 0,
    sliding: false,
    touch: false,
  });

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const wrap = root.current?.querySelector(".bencho-emoji-reactions-add-wrap");
      const msg = root.current?.querySelector(".bencho-emoji-reactions-morph");
      const n = e.target as Node;
      if (wrap && !wrap.contains(n) && !msg?.contains(n)) hide();
    };
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [open]);

  const along = (clientX: number) => {
    const p = pill.current;
    if (!p) return null;
    const b = p.getBoundingClientRect();
    const k = b.width / p.offsetWidth || 1;
    const x = (clientX - b.left) / k;
    return x < 0 || x > p.offsetWidth ? null : x;
  };

  const onAddDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const touch = e.pointerType === "touch" || e.pointerType === "pen";
    hold.current.touch = touch;
    if (!touch) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* scripted pointer */
    }
    clearTimeout(hold.current.t);
    hold.current.sliding = false;
    hold.current.t = window.setTimeout(() => {
      hold.current.sliding = true;
      show();
    }, 260);
  };
  const onAddMove = (e: React.PointerEvent) => {
    if (!hold.current.sliding) return;
    setHx(along(e.clientX));
  };
  const onAddUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!hold.current.touch) return;
    clearTimeout(hold.current.t);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* never captured */
    }
    if (hold.current.sliding) {
      hold.current.sliding = false;
      const x = along(e.clientX);
      const i = x === null ? -1 : Math.floor((x - 6) / EMO);
      const el =
        i >= 0
          ? pill.current?.querySelectorAll<HTMLElement>(".bencho-emoji-reactions-emo")[i]
          : undefined;
      if (el && emo[i]) pick(emo[i].e, el);
      else hide();
      return;
    }
    if (open) hide();
    else show();
  };

  const local = (r: DOMRect) => {
    const b = root.current!.getBoundingClientRect();
    const k = b.width / root.current!.offsetWidth || 1;
    return {
      x: (r.left + r.width / 2 - b.left) / k,
      y: (r.top + r.height / 2 - b.top) / k,
    };
  };

  const pick = (e: string, from: HTMLElement) => {
    const at = local(from.getBoundingClientRect());
    setOpen(false);
    setHx(null);
    const had = chips.find((c) => c.e === e);
    if (had?.mine) return;
    pending.current = { e, fx: at.x, fy: at.y };
    setChips((l) =>
      had
        ? l.map((c) => (c.e === e ? { ...c, n: c.n + 1, mine: true, landing: !still } : c))
        : [...l, { e, n: 1, mine: true, landing: !still }],
    );
  };

  useLayoutEffect(() => {
    const p = pending.current;
    if (!p || still) {
      pending.current = null;
      return;
    }
    const el = root.current?.querySelector<HTMLElement>(
      `[data-emoji="${p.e}"] .bencho-emoji-reactions-chip-e`,
    );
    if (!el) return;
    pending.current = null;
    const to = local(el.getBoundingClientRect());
    setFlight({ e: p.e, fx: p.fx, fy: p.fy, tx: to.x, ty: to.y });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chips]);

  const land = () => {
    const f = flight;
    setFlight(null);
    if (!f) return;
    setChips((l) => l.map((c) => (c.e === f.e ? { ...c, landing: false } : c)));
    setLanded(f.e);
    window.setTimeout(() => setLanded((x) => (x === f.e ? null : x)), 700);
  };

  const press = (e: string) => {
    setChips((l) =>
      l
        .map((c) =>
          c.e !== e
            ? c
            : c.mine
              ? { ...c, n: c.n - 1, mine: false }
              : { ...c, n: c.n + 1, mine: true },
        )
        .filter((c) => c.n > 0),
    );
    const c = chips.find((x) => x.e === e);
    if (c && !c.mine) {
      setLanded(e);
      window.setTimeout(() => setLanded((x) => (x === e ? null : x)), 700);
    }
  };

  const on =
    hx === null ? -1 : Math.max(0, Math.min(emo.length - 1, Math.floor((hx - 6) / EMO)));
  const swell = (i: number) => (i === on && !still ? 1 + (magnify / 100) * 0.34 : 1);

  const r = Math.max(0, corner);

  return (
    <div
      ref={root}
      className="bencho-emoji-reactions-rxn"
      style={{ "--bencho-emoji-reactions-r": `${r}px` } as React.CSSProperties}
    >
      <div className="bencho-emoji-reactions-msg">
        <motion.div
          className="bencho-emoji-reactions-morph"
          initial={false}
          animate={{
            width: open ? EMO * emo.length + 12 : textW || "auto",
            height: 48,
            borderRadius: open ? 24 : r,
          }}
          transition={quick}
        >
          <motion.span
            ref={textRef}
            className="bencho-emoji-reactions-text"
            initial={false}
            animate={
              open
                ? { opacity: 0, filter: "blur(4px)", scale: 0.96 }
                : { opacity: 1, filter: "blur(0px)", scale: 1 }
            }
            transition={{ duration: open ? 0.09 : 0.22, delay: open ? 0 : 0.08 }}
            aria-hidden={open || undefined}
          >
            Shipped the new onboarding flow
          </motion.span>
          <AnimatePresence>
            {open && (
              <motion.div
                ref={pill}
                className="bencho-emoji-reactions-pill"
                role="menu"
                exit={{ opacity: 0, transition: { duration: 0.16 } }}
                onPointerLeave={() => setHx(null)}
                onPointerMove={(e) => {
                  const b = e.currentTarget.getBoundingClientRect();
                  const k = b.width / e.currentTarget.offsetWidth || 1;
                  setHx((e.clientX - b.left) / k);
                }}
              >
                {emo.map((m, i) => (
                  <motion.button
                    key={m.e}
                    type="button"
                    role="menuitem"
                    className="bencho-emoji-reactions-emo"
                    aria-label={m.label}
                    initial={{ opacity: 0, y: 8, scale: 0.5, filter: "blur(3px)" }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      filter: "blur(0px)",
                      transition: { ...quick, delay: 0.02 + i * 0.018 },
                    }}
                    style={{ "--bencho-emoji-reactions-s": swell(i) } as React.CSSProperties}
                    onClick={(e) => pick(m.e, e.currentTarget)}
                  >
                    <span>
                      <Emo e={m.e} play={i === on} />
                    </span>
                  </motion.button>
                ))}
                <AnimatePresence>
                  {on >= 0 && (
                    <motion.span
                      key="tip"
                      className="bencho-emoji-reactions-tip"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      style={{ left: 6 + on * EMO + EMO / 2 }}
                    >
                      {emo[on].label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <motion.div className="bencho-emoji-reactions-row" layout transition={spring}>
        <AnimatePresence initial={false} mode="popLayout">
          {chips.map((c) => (
            <motion.button
              key={c.e}
              layout
              type="button"
              className="bencho-emoji-reactions-chip"
              data-emoji={c.e}
              data-mine={c.mine || undefined}
              aria-pressed={c.mine}
              aria-label={`${c.e} ${c.n}`}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1, transition: spring }}
              exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.16 } }}
              whileTap={{ scale: 0.92 }}
              onClick={() => press(c.e)}
            >
              <span
                className="bencho-emoji-reactions-chip-e"
                data-landing={c.landing || undefined}
              >
                <Emo e={c.e} play={landed === c.e} />
              </span>
              <Count n={c.landing ? c.n - 1 : c.n} />
            </motion.button>
          ))}
          <motion.span key="add" layout className="bencho-emoji-reactions-add-wrap">
            <button
              type="button"
              className="bencho-emoji-reactions-add"
              aria-label="Add a reaction"
              aria-expanded={open}
              onPointerDown={onAddDown}
              onPointerMove={onAddMove}
              onPointerUp={onAddUp}
              onPointerCancel={onAddUp}
              onContextMenu={(e) => e.preventDefault()}
              onClick={() => {
                if (hold.current.touch) {
                  hold.current.touch = false;
                  return;
                }
                if (open) hide();
                else show();
              }}
            >
              <SmilePlus size={18} strokeWidth={2} />
            </button>
          </motion.span>
        </AnimatePresence>
      </motion.div>

      {flight && (
        <motion.span
          className="bencho-emoji-reactions-fly"
          aria-hidden="true"
          initial={{ x: flight.fx, y: flight.fy, scale: 1.4 }}
          animate={{
            x: [flight.fx, (flight.fx + flight.tx) / 2, flight.tx],
            y: [flight.fy, Math.min(flight.fy, flight.ty) - 46, flight.ty],
            scale: [1.4, 1.25, 1],
            rotate: [0, -14, 0],
          }}
          transition={{ duration: 0.6, ease: [0.35, 0, 0.3, 1], times: [0, 0.45, 1] }}
          onAnimationComplete={land}
        >
          {flight.e}
        </motion.span>
      )}
    </div>
  );
}
