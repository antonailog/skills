import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Eye, EyeOff } from "lucide-react";
import "./LabelInput.css";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const W = 280;
const H = 52;
/* the lifted label's size, against its resting one */
const S = 0.78;
/* the stroke sits half a stroke inside the box so none of it
   is clipped by the svg's own edge */
const IN = 0.75;

export function LabelInput({
  field = "Email",
  /* the field's corner, px — at half the height it is a pill */
  corner = 20,
  /* a showcase, not a form: on a touch screen, keep the device's
     keyboard down. Off by default — a real field wants its
     keyboard — and the bench turns it on for its feed */
  showcase = false,
}: {
  field?: "Email" | "Password" | string;
  corner?: number;
  showcase?: boolean;
} = {}) {
  const r = clamp(corner, 0, H / 2);
  const secret = field === "Password";
  const label = secret ? "Password" : "Email";
  const id = `bli-${useId().replace(/:/g, "")}`;

  const [focus, setFocus] = useState(false);
  const [quiet] = useState(
    () =>
      showcase &&
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches,
  );
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const [flip, setFlip] = useState(0);
  const input = useRef<HTMLInputElement | null>(null);

  /* the notch is the label's own width, so it is measured */
  const lab = useRef<HTMLLabelElement | null>(null);
  const [lw, setLw] = useState(40);
  useLayoutEffect(() => {
    if (lab.current) setLw(lab.current.offsetWidth);
  }, [label]);

  /* a different kind of field starts empty — an email left in
     a password box would be shown in the clear */
  useEffect(() => {
    setValue("");
    setShow(false);
    setFlip(0);
  }, [field]);

  const up = focus || value.length > 0;

  /* ── where the label sits, and the gap it leaves ─────────
     Never inside the corner's curve: the notch has to open on
     the straight part of the top edge, so a rounder field
     starts its label further in. */
  const lx = Math.max(14, r + 4);
  const x0 = Math.max(r * 0.6, lx - 5);
  const x1 = lx + lw * S + 5;
  const a = r - IN;
  const R = W - IN;
  const B = H - IN;
  const mid = W / 2;
  /* the gap, as two halves from its middle to each side */
  const nm = (x0 + x1) / 2;
  const gapL = `M${nm},${IN} L${x0},${IN}`;
  const gapR = `M${nm},${IN} L${x1},${IN}`;
  /* right: from the notch, clockwise, to the bottom middle */
  const right =
    r > 0
      ? `M${x1},${IN} L${W - r},${IN} A${a},${a} 0 0 1 ${R},${r} L${R},${H - r} A${a},${a} 0 0 1 ${W - r},${B} L${mid},${B}`
      : `M${x1},${IN} L${R},${IN} L${R},${B} L${mid},${B}`;
  /* left: from the notch, the other way round, to the same point */
  const left =
    r > 0
      ? `M${x0},${IN} L${r},${IN} A${a},${a} 0 0 0 ${IN},${r} L${IN},${H - r} A${a},${a} 0 0 0 ${r},${B} L${mid},${B}`
      : `M${x0},${IN} L${IN},${IN} L${IN},${B} L${mid},${B}`;

  const reveal = () => {
    setShow((s) => !s);
    setFlip((f) => f + 1);
  };

  return (
    <div
      className="bli-root"
      data-up={up}
      data-focus={focus}
      data-filled={value.length > 0}
    >
      <div
        className="bli-box"
        style={
          {
            width: W,
            height: H,
            borderRadius: r,
            "--bli-x": `${lx}px`,
          } as CSSProperties
        }
      >
        <svg
          className="bli-ring"
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          aria-hidden="true"
        >
          <path d={right} />
          <path d={left} />
          <path className="bli-gap" d={gapL} pathLength={1} />
          <path className="bli-gap" d={gapR} pathLength={1} />
        </svg>

        <label className="bli-label" htmlFor={id} ref={lab}>
          {[...label].map((ch, i) => (
            <span key={i} style={{ "--bli-i": i } as CSSProperties}>
              {ch}
            </span>
          ))}
        </label>

        <input
          ref={input}
          id={id}
          className="bli-field"
          data-flip={flip === 0 ? undefined : flip % 2}
          type={
            showcase
              ? "text"
              : secret && !show
                ? "password"
                : secret
                  ? "text"
                  : "email"
          }
          name={showcase ? "search-preview" : undefined}
          data-1p-ignore={showcase || undefined}
          data-lpignore={showcase ? "true" : undefined}
          data-bwignore={showcase ? "true" : undefined}
          data-form-type={showcase ? "other" : undefined}
          autoCorrect="off"
          autoCapitalize="off"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          autoComplete="off"
          spellCheck={false}
          inputMode={quiet ? "none" : undefined}
          style={
            {
              paddingRight: secret ? 48 : lx,
              ...(showcase && secret && !show
                ? { WebkitTextSecurity: "disc" }
                : {}),
            } as CSSProperties
          }
        />

        {secret && (
          <button
            className="bli-eye"
            type="button"
            data-show={show}
            /* keep focus in the field: the eye is a toggle on
               what you are typing, not somewhere to go */
            onPointerDown={(e) => e.preventDefault()}
            onClick={reveal}
            aria-label={show ? "Hide password" : "Show password"}
          >
            <Eye size={16} strokeWidth={2} aria-hidden="true" />
            <EyeOff size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
