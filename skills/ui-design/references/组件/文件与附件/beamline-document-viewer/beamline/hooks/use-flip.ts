"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { useMotionTokens } from "./use-motion-tokens";
import { cssEase } from "../lib/motion-tokens";

type Seen = { el: HTMLElement; x: number; y: number; w: number; h: number };

/**
 * Items of a collection keep their path (the morph grammar's "changes keep their size and their path"): mark each item
 * with `data-flip="<stable key>"` inside `container`. After a change, an item that is new grows in, items that moved
 * slide from where they were, and an item that left fades out as a ghost where it stood (a still copy, inert and
 * hidden from assistive tech, removed when it has faded). The data and focus change at once; only the picture
 * settles. Nothing runs at rest; reduced motion places at once. Positions are kept in the container's own content
 * (relative to it, plus its scroll) and read at rest, so neither a scroll of the page, nor a scroll of the container
 * itself, nor an item still settling reads as movement.
 *
 * `resize`: an item whose box changed size also scales from its old box (for marks without text, a bar or a segment, so a
 * new value glides on transforms instead of laying out every frame). `origin(key)`: an element a new item grows out of
 * (a ribbon's segment becoming a column, a shared chip dividing into pieces); with `originFirst` it applies on the
 * container's first render too, so a panel that opens unfolds its items from what was already on screen. `inner`: items
 * inside another item that lies outside the container (a merge's rows inside a card that moves itself) are this
 * container's own; nesting is judged inside the container only.
 */
export function useFlip(
  container: RefObject<HTMLElement | null> | (() => HTMLElement | null),
  {
    ghost = true,
    enter = true,
    resize = false,
    origin,
    originFirst = false,
    inner = false,
  }: {
    ghost?: boolean;
    enter?: boolean;
    resize?: boolean;
    origin?: (key: string) => Element | null | undefined;
    originFirst?: boolean;
    inner?: boolean;
  } = {},
) {
  const get = typeof container === "function" ? container : () => container.current;
  // timing read at the container itself, found when the commit has attached it (a function container has no ref of its
  // own; without a host the timing stayed unresolved where no UIRoot is around, then rendered again to say so)
  const host =
    typeof container === "function"
      ? {
          get current() {
            return container();
          },
        }
      : container;
  const motion = useMotionTokens(host);
  const last = useRef<Map<string, Seen> | null>(null);
  const lastWidth = useRef(0);
  const flying = useRef(new Set<Animation>());
  // where every item stands, in the container's own content (relative to it, plus its scroll): a list scrolled since the
  // last render has moved nothing (a row that slid back by the scroll would leave the finger that is tapping it). The
  // items' own grow-ins and slides still in flight are lifted while they are read, so each box is where the layout puts
  // it: a render mid-flight (a live price ticking while a new row grows in) is not a move.
  const read = (root: HTMLElement) => {
    const lifted = [...flying.current].map((a) => a.effect as KeyframeEffect).map((e) => [e, e.target] as const);
    for (const [effect] of lifted) effect.target = null;
    const box = root.getBoundingClientRect();
    const now = new Map<string, Seen>();
    for (const el of root.querySelectorAll<HTMLElement>("[data-flip]")) {
      // only the outermost items move (with `inner`, outermost inside this container)
      const outer = el.parentElement?.closest("[data-flip]");
      if (outer && (!inner || (outer !== root && root.contains(outer)))) continue;
      const r = el.getBoundingClientRect();
      now.set(el.dataset.flip!, {
        el,
        x: r.left - box.left + root.scrollLeft,
        y: r.top - box.top + root.scrollTop,
        w: r.width,
        h: r.height,
      });
    }
    for (const [effect, target] of lifted) effect.target = target;
    return { box, now };
  };
  // a container that changes size at rest, with no render (fonts arriving, a scrollbar appearing, a window resized), has
  // its places read again then: else the first change after it would take the new width for a reflow and move nothing
  const watched = useRef<{ el: HTMLElement; observer: ResizeObserver } | null>(null);
  useLayoutEffect(() => () => watched.current?.observer.disconnect(), []);
  // every render on purpose: a collection changes through its parent's state, not through anything we can depend on
  useLayoutEffect(() => {
    const root = get();
    // a container that is gone (a panel folded) starts over when it comes back: its items are new, not moved
    if (!root) {
      last.current = null;
      return;
    }
    if (watched.current?.el !== root && typeof ResizeObserver !== "undefined") {
      watched.current?.observer.disconnect();
      const observer = new ResizeObserver(() => {
        if (flying.current.size || !last.current || !root.isConnected) return;
        const seen = read(root);
        last.current = seen.now;
        lastWidth.current = seen.box.width;
      });
      observer.observe(root);
      watched.current = { el: root, observer };
    }
    const { box, now } = read(root);
    // a container that changed width since the last render reflowed its items by itself (a panel resized, a room
    // step crossed): that is placement, not a change a person made, so this render records the new places and moves
    // nothing (a reflow places, only a choice travels)
    const reflowed = Math.abs(box.width - lastWidth.current) > 0.5;
    lastWidth.current = box.width;
    const before = reflowed ? null : last.current;
    last.current = now;
    const ms = motion.duration.standard * 1000;
    // the first render moves nothing, except items that grow out of an origin already on screen
    if ((!before && !(origin && originFirst)) || motion.reduced || ms < 2) return;
    const easing = cssEase(motion.ease.standard, "ease-out");
    // an item in flight says so (`data-flip-flight`: "far" when it crosses more than its own size, a slide between groups or
    // a share growing out of another item; "near" for a neighbour's step), so a part can lift what travels over other
    // text onto a surface of its own instead of drawing words over words
    const fly = (el: HTMLElement, keyframes: Keyframe[], far = false) => {
      const flight = el.animate(keyframes, { duration: ms, easing });
      flying.current.add(flight);
      if (far || el.dataset.flipFlight !== "far") el.dataset.flipFlight = far ? "far" : "near";
      const land = () => {
        flying.current.delete(flight);
        if (![...flying.current].some((a) => (a.effect as KeyframeEffect | null)?.target === el))
          delete el.dataset.flipFlight;
      };
      flight.finished.then(land, land);
    };
    const boxOf = (key: string) => {
      const from = origin?.(key);
      if (!from || !from.isConnected) return null;
      const r = from.getBoundingClientRect();
      return { x: r.left - box.left + root.scrollLeft, y: r.top - box.top + root.scrollTop, w: r.width, h: r.height };
    };
    // from a box to where the item stands: translate and scale about the top-left corner
    const morph = (was: { x: number; y: number; w: number; h: number }, at: Seen): Keyframe[] => [
      {
        transformOrigin: "0 0",
        transform: `translate(${was.x - at.x}px, ${was.y - at.y}px) scale(${was.w / Math.max(at.w, 0.5)}, ${was.h / Math.max(at.h, 0.5)})`,
      },
      { transformOrigin: "0 0", transform: "none" },
    ];
    for (const [key, at] of now) {
      const was = before?.get(key);
      if (!was) {
        const from = boxOf(key);
        if (from) fly(at.el, morph(from, at), true);
        else if (enter && before)
          fly(at.el, [
            { opacity: 0, transform: "scale(0.86)" },
            { opacity: 1, transform: "none" },
          ]);
        continue;
      }
      const dx = was.x - at.x,
        dy = was.y - at.y;
      const resized = resize && (Math.abs(was.w - at.w) > 0.5 || Math.abs(was.h - at.h) > 0.5);
      const far = Math.abs(dx) > at.w * 0.5 || Math.abs(dy) > at.h * 1.5;
      if (resized) fly(at.el, morph(was, at), far);
      else if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5)
        fly(at.el, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], far);
    }
    if (!ghost || !before) return;
    for (const [key, was] of before) {
      if (now.has(key) || was.el.isConnected) continue;
      const copy = was.el.cloneNode(true) as HTMLElement;
      copy.removeAttribute("data-flip");
      // the ghost is a picture of the item, not the item: nothing that finds parts by slot or id may find it
      for (const n of [copy, ...copy.querySelectorAll("[id], [data-slot]")]) {
        n.removeAttribute("id");
        n.removeAttribute("data-slot");
      }
      copy.setAttribute("data-ghost", "");
      copy.setAttribute("aria-hidden", "true");
      copy.inert = true;
      if (getComputedStyle(root).position === "static") root.style.position = "relative";
      Object.assign(copy.style, {
        position: "absolute",
        left: `${was.x}px`,
        top: `${was.y}px`,
        width: `${was.w}px`,
        height: `${was.h}px`,
        margin: "0",
        pointerEvents: "none",
      });
      root.appendChild(copy);
      // the ghost is gone by the time a neighbour slides into its place, so their texts never mix. The clock runs
      // straight and an even curve shapes only the fade: the front-loaded standard curve on the whole timeline passed
      // 0.45 inside the first frame, so what left read as a pop instead of a fade
      const fade = copy.animate(
        [
          { opacity: 1, transform: "none", easing: cssEase(motion.ease.default, "ease-in-out") },
          { opacity: 0, transform: "scale(0.9)", offset: 0.6 },
          { opacity: 0, transform: "scale(0.86)" },
        ],
        {
          duration: motion.duration.standard * 1000,
          easing: "linear",
        },
      );
      const drop = () => copy.remove();
      fade.finished.then(drop, drop);
      // and by the clock as well: a fade that never reports its end (the page hidden, an animation cancelled from
      // outside) must not leave a copy behind for a person or a test to find
      setTimeout(drop, motion.duration.standard * 1000 + 250);
    }
  });
}
