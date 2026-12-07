"use client";

import { useMessages, type Translator } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useComponentDefaults } from "../../runtime/appearance";
import type { KbdDefaults } from "./defaults";
export type { KbdDefaults } from "./defaults";

import { Fragment, useEffect, useReducer } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/utils";
import { useApplePlatform } from "../../hooks/use-apple-platform";
import styles from "./kbd.module.css";

const MAP_MAC = (i18n: Translator<typeof englishMessages>): Record<string, string> => ({
  mod: "⌘",
  cmd: "⌘",
  ctrl: "⌃",
  alt: "⌥",
  option: "⌥",
  shift: "⇧",
  enter: "↵",
  backspace: "⌫",
  esc: i18n("escapeShort"),
  tab: "⇥",
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
  space: i18n("space"),
});
const MAP_PC = (i18n: Translator<typeof englishMessages>): Record<string, string> => ({
  mod: i18n("controlShort"),
  cmd: i18n("controlShort"),
  ctrl: i18n("controlShort"),
  alt: i18n("alt"),
  option: i18n("alt"),
  shift: i18n("shift"),
  enter: i18n("enter"),
  backspace: i18n("backspace"),
  esc: i18n("escapeShort"),
  tab: i18n("tab"),
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
  space: i18n("space"),
});
const SPOKEN = (i18n: Translator<typeof englishMessages>): Record<string, string> => ({
  "⌘": i18n("command"),
  "⌃": i18n("control"),
  "⌥": i18n("option"),
  "⇧": i18n("shift"),
  "↵": i18n("enter"),
  "⌫": i18n("backspace"),
  "⇥": i18n("tab"),
  "↑": i18n("up"),
  "↓": i18n("down"),
  "←": i18n("left"),
  "→": i18n("right"),
});

/** The KeyboardEvent.key a cap stands for, compared in lower case. */
const EVENT_KEY: Record<string, string> = {
  ctrl: "control",
  alt: "alt",
  option: "alt",
  shift: "shift",
  enter: "enter",
  backspace: "backspace",
  esc: "escape",
  tab: "tab",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
  space: " ",
};
const eventKey = (k: string, mac: boolean) => {
  const name = k.toLowerCase();
  if (name === "mod" || name === "cmd") return mac ? "meta" : "control";
  return EVENT_KEY[name] ?? name;
};
const NONE: ReadonlySet<string> = new Set();
/** The key between the steps of a sequence: ["g", "then", "a"] is G, then A. */
const THEN = "then";
/** How long a sequence waits for its next step, as apps that bind them do. */
const SEQUENCE_MS = 1500;

/** live: the keys of the shortcut held now, the step being waited for, whether the whole shortcut is done, and how
 *  many steps have been done (a step done again, G pressed twice, gives the next one its full time again). */
interface Live {
  held: ReadonlySet<string>;
  step: number;
  complete: boolean;
  done: number;
}
type LiveAction =
  { type: "down"; key: string; steps: string[][] } | { type: "up"; key: string; steps: string[][] } | { type: "reset" };
const REST: Live = { held: NONE, step: 0, complete: false, done: 0 };

/** A step is done by the press that completes it: every key of the step held, the last one just pressed. */
const advance = (live: Live, key: string, steps: string[][]): Live => {
  const want = steps[live.step];
  if (!want.includes(key) || !want.every((k) => live.held.has(k))) return live;
  return live.step === steps.length - 1
    ? { ...live, complete: true }
    : { ...live, step: live.step + 1, done: live.done + 1 };
};
function track(live: Live, action: LiveAction): Live {
  if (action.type === "reset") return live === REST ? live : REST;
  const { key, steps } = action;
  if (action.type === "down") {
    // a key outside the shortcut breaks a sequence half-way; a combination simply waits for its own keys
    if (!steps.some((s) => s.includes(key))) return live.step || live.complete ? { ...REST, held: live.held } : live;
    const held = live.held.has(key) ? live.held : new Set(live.held).add(key);
    const next = advance({ ...live, held }, key, steps);
    if (next.step === live.step && !next.complete && live.step > 0 && !steps[live.step].includes(key))
      // a wrong key mid-sequence starts it over, and may itself begin it
      return advance({ ...live, held, step: 0, complete: false }, key, steps);
    return next;
  }
  // with ⌘ held a Mac sends no keyup for the other keys: letting go of ⌘ lets go of all of them
  let held = live.held;
  if (key === "meta") held = NONE;
  else if (held.has(key)) {
    const next = new Set(held);
    next.delete(key);
    held = next;
  }
  // letting go of the last step ends the shortcut; an earlier step stays done while the next is awaited
  if (live.complete && steps[live.step].some((k) => !held.has(k))) return { ...REST, held };
  return held === live.held ? live : { ...live, held };
}

/** Typing a letter into a field is typing, not a shortcut. */
const typing = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement | null;
  return (
    e.key.length === 1 &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.altKey &&
    !!t &&
    (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
  );
};

export interface KbdClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the cap part; no override by default. */
  cap?: string;
  /** Classes for the symbol part; no override by default. */
  symbol?: string;
  /** Classes for the spoken part; no override by default. */
  spoken?: string;
  /** The word between the steps of a sequence. */
  then?: string;
}

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  /** Keys in order; held together they make a combination: `["mod", "K"]` renders ⌘K on Mac and Ctrl K elsewhere.
   *  `"then"` between keys makes a sequence: `["g", "then", "a"]` is G, then A. */
  keys?: string[];
  /** The caps answer the keyboard: each presses down while the viewer holds its key, and the combination lights when
   *  all are held; in a sequence each finished step stays lit while the next is awaited (1.5 s). For teaching a
   *  shortcut where it is shown; it listens only while mounted with `live`. */
  live?: boolean;
  /** Platform used to name modifier keys; defaults to the viewer's detected platform. */
  platform?: "mac" | "other";
  /** Control size within the supported size steps. Defaults to "md". */
  size?: "sm" | "md" | "lg";
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLElement>;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: KbdClassNames;
}

/**
 * Keyboard keys as keycaps, for combinations (⌘K) and sequences (G then A). `mod` resolves to ⌘ or Ctrl for the
 * viewer's platform; symbols are spoken as words for screen readers. Pass `children` for a single literal key.
 */
export function Kbd({
  keys,
  live = false,
  platform,
  size: sizeProp,
  className,
  classNames,
  children,
  ref,
  ...props
}: KbdProps) {
  const i18n = useMessages("kbd", englishMessages);

  const scopeDefaults = useComponentDefaults<KbdDefaults>("kbd", ["size"]);
  const size = sizeProp ?? scopeDefaults.size ?? "md";

  const detectedMac = useApplePlatform();
  const mac = platform === undefined ? detectedMac : platform === "mac";
  const map = mac ? MAP_MAC(i18n) : MAP_PC(i18n);
  const spoken = SPOKEN(i18n);
  // the steps: one for a combination, one per "then" for a sequence (a stray "then" at either end is no step)
  const parts: string[][] = [[]];
  for (const k of keys ?? []) {
    if (k.toLowerCase() === THEN) parts.push([]);
    else parts[parts.length - 1].push(k);
  }
  const steps = parts.filter((s) => s.length > 0);
  // live: which of the caps' keys the viewer holds now, and how far through the sequence they are
  const [state, dispatch] = useReducer(track, REST);
  const wanted = live && keys ? steps.map((s) => s.map((k) => eventKey(k, mac)).join("\u0000")).join("\u0001") : "";
  useEffect(() => {
    if (!wanted) return;
    const events = wanted.split("\u0001").map((s) => s.split("\u0000"));
    const press = (e: KeyboardEvent) => {
      if (e.repeat || typing(e)) return;
      dispatch({ type: "down", key: e.key.toLowerCase(), steps: events });
    };
    const release = (e: KeyboardEvent) => dispatch({ type: "up", key: e.key.toLowerCase(), steps: events });
    const clear = () => dispatch({ type: "reset" });
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", clear);
      dispatch({ type: "reset" });
    };
  }, [wanted]);
  // a sequence waits for its next step a moment, then starts over
  const waiting = state.step > 0 && !state.complete;
  useEffect(() => {
    if (!waiting) return;
    const t = window.setTimeout(() => dispatch({ type: "reset" }), SEQUENCE_MS);
    return () => window.clearTimeout(t);
  }, [waiting, state.done]);
  const label = (k: string) => map[k.toLowerCase()] ?? (k.length === 1 ? k.toUpperCase() : k);
  const cap = cn(styles.cap, "m-control font-sans", size !== "md" && styles[size], classNames?.cap);
  const face = (k: ReactNode) =>
    // a label on a plain span is not read; the symbol is hidden and its word is spoken instead
    typeof k === "string" && spoken[k] ? (
      <>
        <span data-slot="kbd-symbol" className={classNames?.symbol} aria-hidden>
          {k}
        </span>
        <span data-slot="kbd-spoken" className={cn("sr-only", classNames?.spoken)}>
          {spoken[k]}
        </span>
      </>
    ) : (
      k
    );
  return (
    <kbd
      ref={ref}
      data-slot="kbd"
      data-complete={state.complete || undefined}
      className={cn(styles.keys, classNames?.root, className)}
      {...props}
    >
      {keys ? (
        steps.map((step, s) => (
          <Fragment key={s}>
            {s > 0 && (
              <span
                // a new wait restarts the line under it
                key={waiting && s === state.step ? `then-${state.done}` : "then"}
                data-slot="kbd-then"
                data-waiting={(waiting && s === state.step) || undefined}
                className={cn(styles.then, classNames?.then)}
                style={{ "--_wait": `${SEQUENCE_MS}ms` } as CSSProperties}
              >
                {i18n("then")}
              </span>
            )}
            {step.map((k, i) => {
              const event = eventKey(k, mac);
              return (
                <span
                  data-slot="kbd-cap"
                  key={i}
                  data-pressed={(live && s === state.step && state.held.has(event)) || undefined}
                  data-done={(live && s < state.step) || undefined}
                  className={cap}
                >
                  {face(label(k))}
                </span>
              );
            })}
          </Fragment>
        ))
      ) : (
        <span data-slot="kbd-cap" className={cap}>
          {face(children)}
        </span>
      )}
    </kbd>
  );
}

export default Kbd;
