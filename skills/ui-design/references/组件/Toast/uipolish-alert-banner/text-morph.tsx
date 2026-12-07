import { useEffect, useLayoutEffect, useRef, useState } from "react";
import styles from "./text-morph.module.css";

type Glyph = { key: string; char: string };
type Layout = {
  text: string;
  glyphs: Glyph[];
  lefts: Map<string, number>;
  width: number;
};

const segmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

function split(text: string) {
  return segmenter
    ? Array.from(segmenter.segment(text), (s) => s.segment)
    : Array.from(text);
}

type Word = { start: number; end: number; text: string };

function words(chars: string[]): Word[] {
  const out: Word[] = [];
  let start = -1;
  chars.forEach((c, i) => {
    const space = /\s/.test(c);
    if (!space && start === -1) start = i;
    if (space && start !== -1) {
      out.push({
        start,
        end: i,
        text: chars.slice(start, i).join("").toLowerCase(),
      });
      start = -1;
    }
  });
  if (start !== -1)
    out.push({
      start,
      end: chars.length,
      text: chars.slice(start).join("").toLowerCase(),
    });
  return out;
}

function edges(a: string[], b: string[]): [number, number][] {
  const pairs: [number, number][] = [];
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start])
    pairs.push([start, start++]);
  for (
    let k = 1;
    k <= Math.min(a.length, b.length) - start &&
    a[a.length - k] === b[b.length - k];
    k++
  ) {
    pairs.push([a.length - k, b.length - k]);
  }
  return pairs;
}

function numberRuns(chars: string[]) {
  const runs: number[][] = [];
  let run: number[] = [];
  chars.forEach((c, i) => {
    const digit = /\d/.test(c);
    const joiner =
      (c === "," || c === ".") &&
      run.length > 0 &&
      /\d/.test(chars[i + 1] ?? "");
    if (digit || joiner) run.push(i);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  });
  if (run.length) runs.push(run);
  return runs;
}

function skeleton(chars: string[], runs: number[][]) {
  const inRun = new Set(runs.flat());
  return chars
    .map((c, i) =>
      inRun.has(i) ? (runs.some((r) => r[0] === i) ? "#" : "") : c
    )
    .join("");
}

function halves(chars: string[], run: number[]) {
  let dot = -1;
  for (let idx = run.length - 1; idx >= 0; idx--) {
    if (chars[run[idx]] === ".") {
      dot = idx;
      break;
    }
  }
  return dot === -1 ? [run, []] : [run.slice(0, dot), run.slice(dot)];
}

function alignNumbers(prev: Glyph[], chars: string[]): (string | null)[] | null {
  const old = prev.map((g) => g.char);
  const a = numberRuns(old);
  const b = numberRuns(chars);
  if (
    !b.length ||
    a.length !== b.length ||
    skeleton(old, a) !== skeleton(chars, b)
  )
    return null;
  const keys: (string | null)[] = chars.map(() => null);
  a.forEach((runA, r) => {
    const [wholeA, fracA] = halves(old, runA);
    const [wholeB, fracB] = halves(chars, b[r]);
    for (let k = 1; k <= Math.min(wholeA.length, wholeB.length); k++)
      keys[wholeB[wholeB.length - k]] = prev[wholeA[wholeA.length - k]].key;
    for (let k = 0; k < Math.min(fracA.length, fracB.length); k++)
      keys[fracB[k]] = prev[fracA[k]].key;
  });
  const inA = new Set(a.flat());
  const inB = new Set(b.flat());
  const restA = old.flatMap((_, i) => (inA.has(i) ? [] : [i]));
  const restB = chars.flatMap((_, i) => (inB.has(i) ? [] : [i]));
  restB.forEach((j, n) => (keys[j] = prev[restA[n]].key));
  return keys;
}

function toGlyphs(
  prev: Glyph[] | null,
  text: string,
  generation: number
): { glyphs: Glyph[]; roll: boolean } {
  const fresh = (i: number) => `${generation}:${i}`;
  const chars = split(text);
  if (!prev)
    return {
      glyphs: chars.map((char, i) => ({ key: fresh(i), char })),
      roll: false,
    };
  const old = prev.map((g) => g.char);

  const numbers = alignNumbers(prev, chars);
  if (numbers)
    return {
      glyphs: chars.map((char, i) => ({ key: numbers[i] ?? fresh(i), char })),
      roll: true,
    };

  const keys: (string | null)[] = chars.map(() => null);
  const oldWords = words(old);
  const used = new Set<number>();
  const anchors: { from: Word; to: Word }[] = [];
  for (const w of words(chars)) {
    const i = oldWords.findIndex((o, k) => !used.has(k) && o.text === w.text);
    if (i === -1) continue;
    used.add(i);
    anchors.push({ from: oldWords[i], to: w });
    for (let k = 0; k < w.end - w.start; k++) {
      if (old[oldWords[i].start + k] === chars[w.start + k])
        keys[w.start + k] = prev[oldWords[i].start + k].key;
    }
  }

  const ordered = anchors.every(
    (a, i) => i === 0 || a.from.start > anchors[i - 1].from.end
  );
  if (ordered) {
    const bounds = [
      { from: 0, to: 0 },
      ...anchors.map((a) => ({ from: a.from.end, to: a.to.end })),
    ];
    const ends = [
      ...anchors.map((a) => ({ from: a.from.start, to: a.to.start })),
      { from: old.length, to: chars.length },
    ];
    bounds.forEach((b, g) => {
      const pairs = edges(
        old.slice(b.from, ends[g].from),
        chars.slice(b.to, ends[g].to)
      );
      for (const [i, j] of pairs) keys[b.to + j] = prev[b.from + i].key;
    });
  }

  return {
    glyphs: chars.map((char, i) => ({ key: keys[i] ?? fresh(i), char })),
    roll: false,
  };
}

const NUMBER = /[-\u2212]?\d[\d,.]*/;

function value(text: string) {
  const match = text.match(NUMBER);
  return match
    ? parseFloat(match[0].replace("\u2212", "-").replace(/,/g, ""))
    : NaN;
}

function direction(from: string, to: string) {
  const delta = value(to) - value(from);
  return Number.isNaN(delta) ? 0 : Math.sign(delta);
}

function token(el: Element, name: string, fallback: string) {
  return getComputedStyle(el).getPropertyValue(name).trim() || fallback;
}

function ms(raw: string) {
  const trimmed = raw.trim();
  if (trimmed.endsWith("ms")) return parseFloat(trimmed);
  if (trimmed.endsWith("s")) return parseFloat(trimmed) * 1000;
  return parseFloat(trimmed);
}

function measureText(row: HTMLElement, text: string, glyphs: Glyph[]): Layout {
  const origin = row.getBoundingClientRect().left;
  const lefts = new Map<string, number>();
  let width = 0;
  const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node = walker.nextNode() as Text | null;
  let offset = 0;
  for (const g of glyphs) {
    while (node && offset >= node.data.length) {
      node = walker.nextNode() as Text | null;
      offset = 0;
    }
    if (!node) break;
    range.setStart(node, offset);
    range.setEnd(
      node,
      (offset = Math.min(node.data.length, offset + g.char.length))
    );
    const box = range.getBoundingClientRect();
    lefts.set(g.key, box.left - origin);
    width = Math.max(width, box.right - origin);
  }
  return { text, glyphs, lefts, width };
}

const DIGIT = /\d/;

function runs(glyphs: Glyph[]) {
  const out: { digit: boolean; text: string }[] = [];
  for (const g of glyphs) {
    const digit = DIGIT.test(g.char);
    const last = out.at(-1);
    if (last && last.digit === digit) last.text += g.char;
    else out.push({ digit, text: g.char });
  }
  return out;
}

const PACE = 200;
const ROLL = 0.6;
const LIFT = 0.08;

export function TextMorph({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  const [shown, setShown] = useState(children);
  const [state, setState] = useState(() => ({
    generation: 0,
    roll: false,
    glyphs: toGlyphs(null, children, 0).glyphs,
  }));
  const [resting, setResting] = useState(false);
  if (shown !== children && !resting) {
    setShown(children);
    setResting(true);
    setState((prev) => ({
      generation: prev.generation + 1,
      ...toGlyphs(prev.glyphs, children, prev.generation + 1),
    }));
  }
  const { glyphs, roll, generation } = state;

  useEffect(() => {
    if (!resting) return;
    const timer = window.setTimeout(() => setResting(false), PACE);
    return () => window.clearTimeout(timer);
  }, [resting, generation]);

  const splitText = generation > 0;
  const rowRef = useRef<HTMLSpanElement>(null);
  const ghostsRef = useRef<HTMLSpanElement>(null);
  const layout = useRef<Layout | null>(null);

  useLayoutEffect(() => {
    const row = rowRef.current;
    const ghosts = ghostsRef.current;
    if (!row || !ghosts) return;

    if (!splitText) {
      layout.current = measureText(row, shown, glyphs);
      return;
    }

    const nodes = new Map<string, HTMLElement>();
    for (const el of row.querySelectorAll<HTMLElement>("[data-glyph]"))
      nodes.set(el.dataset.glyph!, el);

    const last = layout.current;
    const lefts = new Map(
      glyphs.map((g) => [g.key, nodes.get(g.key)!.offsetLeft])
    );
    const tail = nodes.get(glyphs.at(-1)?.key ?? "");
    const width = tail
      ? tail.getBoundingClientRect().right - row.getBoundingClientRect().left
      : 0;
    layout.current = { text: shown, glyphs, lefts, width };

    if (!last || last.text === shown) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ghosts.replaceChildren();
      return;
    }

    const spring = token(
      row,
      "--ui-ease-glide",
      "cubic-bezier(0.22, 1, 0.36, 1)"
    );
    const easeExit = token(
      row,
      "--ui-ease-exit",
      "cubic-bezier(0.4, 0, 1, 1)"
    );
    const easeColor = token(
      row,
      "--ui-ease-color",
      "cubic-bezier(0.2, 0, 0, 1)"
    );
    const duration = ms(token(row, "--ui-dur-glide", "320ms"));
    const bounce = token(row, "--ui-ease-bounce", spring);
    const bounceMs = ms(token(row, "--ui-dur-bounce", "340ms"));
    const exit = ms(token(row, "--ui-dur-instant", "120ms"));
    const fast = ms(token(row, "--ui-dur-fast", "160ms"));
    const enter = token(row, "--ui-ease-enter", "cubic-bezier(0.2, 1, 0.3, 1)");

    const running = row.getAnimations();
    const fromWidth = running.length
      ? parseFloat(getComputedStyle(row).width) || last.width
      : last.width;
    running.forEach((a) => a.cancel());
    const fade = Math.min(16, Math.abs(width - fromWidth));
    row.dataset.morphing = "";
    if (roll) row.dataset.rolling = "";
    else delete row.dataset.rolling;
    const grow = row.animate(
      {
        width: [`${fromWidth}px`, `${width}px`],
        ["--uipolish-alert-banner-morph-fade" as string]: [`${fade}px`, "0px"],
      },
      { duration, easing: spring }
    );
    grow.finished.then(
      () => {
        delete row.dataset.morphing;
        delete row.dataset.rolling;
      },
      () => {}
    );

    const dir = direction(last.text, shown) || 1;
    const lift = roll ? ROLL : LIFT;
    const enterFrom = `translateY(${lift * dir}em)`;
    const leaveTo = `translateY(${-lift * dir}em)`;

    function ghost(
      char: string,
      left: number,
      from: { y: number; opacity: number }
    ) {
      const el = document.createElement("span");
      el.className = styles.ghost;
      if (DIGIT.test(char)) el.dataset.digit = "";
      el.textContent = char;
      el.style.left = `${left}px`;
      ghosts!.append(el);
      const start = `translateY(${from.y}px)`;
      if (roll) {
        el.animate(
          { transform: [start, leaveTo] },
          { duration, easing: spring, fill: "forwards" }
        );
        el.animate(
          { opacity: [from.opacity, 0] },
          { duration: exit, easing: easeColor, fill: "forwards" }
        ).finished.then(
          () =>
            window.setTimeout(
              () => el.remove(),
              Math.max(0, duration - exit)
            ),
          () => el.remove()
        );
        return;
      }
      el.animate(
        {
          opacity: [from.opacity, 0],
          transform: [start, leaveTo],
          filter: ["none", "blur(2px)"],
        },
        { duration: exit, easing: easeExit, fill: "forwards" }
      ).finished.then(
        () => el.remove(),
        () => el.remove()
      );
    }

    const was = new Map(last.glyphs.map((g) => [g.key, g.char]));
    const current = new Set(glyphs.map((g) => g.key));
    const leaving = last.glyphs.some((g) => !current.has(g.key));
    const lead = exit * (leaving ? 0.5 : 0.25);
    const arriving = glyphs.filter((g) => !last.lefts.has(g.key)).length;
    const step = Math.min(12, 60 / Math.max(1, arriving - 1));
    const base = ms(token(row, "--ui-dur-base", "200ms"));
    let entering = 0;
    for (const g of glyphs) {
      const el = nodes.get(g.key)!;
      const before = last.lefts.get(g.key);
      if (before === undefined) {
        if (roll) {
          el.animate(
            { transform: [enterFrom, "none"] },
            { duration: bounceMs, easing: bounce }
          );
          el.animate(
            { opacity: [0, 1] },
            { duration: fast, easing: enter, delay: exit * 0.5, fill: "backwards" }
          );
          continue;
        }
        el.animate(
          {
            opacity: [0, 1],
            transform: [enterFrom, "none"],
            filter: ["blur(2px)", "none"],
          },
          {
            duration: base,
            easing: enter,
            delay: lead + entering++ * step,
            fill: "backwards",
          }
        );
        continue;
      }
      const style = getComputedStyle(el);
      const matrix =
        style.transform && style.transform !== "none"
          ? new DOMMatrixReadOnly(style.transform)
          : null;
      const across =
        style.translate && style.translate !== "none"
          ? parseFloat(style.translate) || 0
          : 0;
      const offset = before + across + (matrix?.m41 ?? 0) - lefts.get(g.key)!;
      const changed = was.get(g.key) !== g.char;
      const y = matrix?.m42 ?? 0;
      const opacity = Number(style.opacity || 1);
      if (changed) {
        ghost(was.get(g.key)!, before, { y, opacity });
        el.getAnimations().forEach((a) => a.cancel());
        if (Math.abs(offset) > 0.5)
          el.animate(
            { translate: [`${offset}px 0`, "0 0"] },
            { duration, easing: spring }
          );
        el.animate(
          { transform: [`translateY(${lift * dir}em)`, "none"] },
          {
            duration: roll ? bounceMs : duration,
            easing: roll ? bounce : spring,
          }
        );
        el.animate(
          { opacity: [0, 1] },
          { duration: fast, easing: enter, delay: exit * 0.5, fill: "backwards" }
        );
      } else if (Math.abs(offset) > 0.5) {
        el.getAnimations().forEach((a) => a.cancel());
        el.animate(
          { translate: [`${offset}px 0`, "0 0"] },
          { duration, easing: spring }
        );
        if (Math.abs(y) > 0.1)
          el.animate(
            { transform: [`translateY(${y}px)`, "none"] },
            {
              duration: roll ? bounceMs : duration,
              easing: roll ? bounce : spring,
            }
          );
        if (opacity < 1)
          el.animate(
            { opacity: [opacity, 1] },
            { duration: fast, easing: enter }
          );
      }
    }

    for (const g of last.glyphs) {
      if (!current.has(g.key))
        ghost(g.char, last.lefts.get(g.key)!, { y: 0, opacity: 1 });
    }
  }, [shown, glyphs, roll, splitText]);

  return (
    <span
      className={className ? `${styles.root} ${className}` : styles.root}
      dir="auto"
    >
      <span className={styles.label}>{children}</span>
      <span ref={rowRef} className={styles.row} aria-hidden="true">
        {splitText
          ? glyphs.map((g) => (
              <span
                key={g.key}
                data-glyph={g.key}
                data-digit={DIGIT.test(g.char) || undefined}
                className={styles.glyph}
              >
                {g.char}
              </span>
            ))
          : runs(glyphs).map((run, i) =>
              run.digit ? (
                <span key={i} className={styles.digits}>
                  {run.text}
                </span>
              ) : (
                run.text
              )
            )}
        <span ref={ghostsRef} className={styles.ghosts} />
      </span>
    </span>
  );
}
