// 原作 Like.tsx（bencho.dev/r/like.json），逻辑和全部数值照搬；
// framer-motion 改 motion/react，类名加 bencho- 前缀（.lk → .bencho-lk），--lk-on 改 --bencho-lk-on
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";

const H = 44;
const RED = "#e5484d";
/* the confetti: a pair of dots per spoke, never the same colour twice in a pair */
const CONFETTI = ["#f48ea7", "#cc8ef5", "#8ce8c3", "#91d2fa", "#f5a524", "#e5484d", "#9fc7fa"];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const fmt = (n: number) => n.toLocaleString("en-US");

/* an odometer: only the digits that change roll, up for more, down for less */
function Roll({ value, up }: { value: number; up: boolean }) {
  const chars = fmt(value).split("");
  return (
    <span className="bencho-lk-count" aria-hidden="true">
      {chars.map((c, i) => {
        const place = chars.length - 1 - i;
        if (c === ",")
          return (
            <span key={`c${place}`} className="bencho-lk-comma">
              ,
            </span>
          );
        return (
          <span key={`p${place}`} className="bencho-lk-wheel">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={c}
                className="bencho-lk-digit"
                initial={{ y: up ? "100%" : "-100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: up ? "-100%" : "100%", opacity: 0 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1], delay: place * 0.04 }}
              >
                {c}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
    </span>
  );
}

export const EFFECTS = ["Bloom", "Firework"] as const;

/* a spread of fixed "random" numbers, one per particle */
const jit = (k: number, seed: number) => {
  const x = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function Burst({ fx, fly, ink }: { fx: string; fly: number; ink: boolean }) {
  const c = (k: number) => (ink ? "var(--bencho-lk-on)" : CONFETTI[k % CONFETTI.length]);
  const style = (o: Record<string, string | number>) => o as React.CSSProperties;

  if (fx === "Firework") {
    /* thrown up and out, then they fall */
    return (
      <>
        {Array.from({ length: 12 }, (_, k) => {
          const a = -Math.PI / 2 + (k / 11 - 0.5) * Math.PI * 1.25;
          const v = 22 + fly * 22 + jit(k, 7) * 10;
          return (
            <span key={k} className="bencho-lk-fw" style={style({ "--x": `${Math.cos(a) * v}px`, "--d": `${jit(k, 8) * 60}ms` })}>
              <i style={style({ "--y": `${Math.sin(a) * v}px`, background: c(k) })} />
            </span>
          );
        })}
      </>
    );
  }
  /* Bloom: a disc that hollows into a ring, and pairs of confetti */
  return (
    <>
      <span className="bencho-lk-bloom" />
      {Array.from({ length: 7 }, (_, k) => (
        <span key={k} className="bencho-lk-spoke" style={style({ "--a": `${k * (360 / 7) - 90}deg` })}>
          <i style={style({ "--c": c(k) })} />
          <i style={style({ "--c": c(k + 3) })} />
        </span>
      ))}
    </>
  );
}

export function Like({
  start = 1300,
  effect = "Bloom",
  /* how far the particles fly, 0..100 */
  burst = 50,
  color = "Red",
  corner = H / 2,
}: {
  start?: number;
  effect?: string;
  burst?: number;
  color?: string;
  corner?: number;
} = {}) {
  const base = Math.max(0, Math.round(start));
  const [liked, setLiked] = useState(false);
  const [beat, setBeat] = useState(0);
  const count = base + (liked ? 1 : 0);
  const fly = clamp(burst, 0, 100) / 100;
  const r = clamp(corner, 0, H / 2);
  const ink = color === "Ink";
  const fx = (EFFECTS as readonly string[]).includes(effect) ? effect : "Bloom";

  const press = () => {
    const next = !liked;
    setLiked(next);
    if (next) {
      setBeat((b) => b + 1);
    }
  };

  return (
    <div className="bencho-lk-frame">
      <button
        type="button"
        className="bencho-lk"
        data-liked={liked || undefined}
        data-color={color}
        data-fx={fx}
        aria-pressed={liked}
        aria-label={`Like. ${fmt(count)} likes`}
        style={
          {
            height: H,
            "--r": `${r}px`,
            "--bencho-lk-on": ink ? "var(--bencho-fill-on, var(--bencho-ink))" : RED,
          } as React.CSSProperties
        }
        onClick={press}
      >
        <span className="bencho-lk-heart">
          {/* keyed by the press, so every like plays once */}
          <span key={liked ? `on${beat}` : "off"} className="bencho-lk-glyph" data-on={liked || undefined}>
            <Heart size={20} strokeWidth={2} fill={liked ? "currentColor" : "none"} />
          </span>
          {liked && fly > 0 && (
            <span key={beat} className="bencho-lk-burst" style={{ "--fly": fly } as React.CSSProperties} aria-hidden="true">
              <Burst fx={fx} fly={fly} ink={ink} />
            </span>
          )}
        </span>
        <Roll value={count} up={liked} />
      </button>
    </div>
  );
}
