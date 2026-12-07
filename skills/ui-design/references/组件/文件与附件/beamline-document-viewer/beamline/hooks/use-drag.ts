"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { VelocityTracker } from "../lib/gesture";

/** Where the pointer is during a drag, relative to where it was pressed, with its velocity (px/s) over the last 100 ms. */
export interface DragPoint {
  /** Pointer position in client coordinates. */
  x: number;
  y: number;
  /** Distance from the press. */
  dx: number;
  dy: number;
  /** Velocity in px/s (read from the last 100 ms, so a release carries the flick, not the whole drag). */
  vx: number;
  vy: number;
  pointerType: string;
  /** Shift was held (a part may offer a second mode on it: move one task alone, a finer step). */
  shift: boolean;
}

export interface DragHandlers {
  /** A press landed on the element. Return false to leave it alone (a press on a nested button or link). */
  onPress?: (point: DragPoint, event: PointerEvent) => boolean | void;
  /** The pointer moved past the threshold: the drag begins (the press point is in `point.x - point.dx`). */
  onStart?: (point: DragPoint) => void;
  /** The pointer moved during a drag. `event` is the browser's own, for what a point does not carry: a pen's pressure,
   *  the coalesced samples a fast stroke packs into one event (a drawing surface). */
  onMove?: (point: DragPoint, event: PointerEvent) => void;
  /** Released after a drag, with the release velocity. */
  onEnd?: (point: DragPoint) => void;
  /** Released without moving past the threshold: a tap or click (the part's tap route, WCAG 2.5.7). */
  onTap?: (point: DragPoint) => void;
  /** Escape, a lost pointer or the browser taking the gesture (a page scroll): put things back as they were. */
  onCancel?: () => void;
  /** A press that ended as neither a drag nor a tap: a finger that went on to scroll the page, or a pointer the browser
   *  took before the threshold. Undo whatever `onPress` prepared. */
  onAbandon?: () => void;
}

export interface DragOptions {
  /** The axis the part moves on. On touch, a drag that starts mostly across it is left to the page (a scroll). */
  axis?: "x" | "y" | "both";
  /** Pixels before a press becomes a drag: 3 for a mouse, 8 for a finger or pen unless given. */
  threshold?: number;
  disabled?: boolean;
}

/**
 * The pointer side of a hand on a part, shared by everything dragged, thrown or pulled (a thumb, a puck, a stub, a
 * task, a cable). It listens natively on the element, so moves never render React: the part writes positions in its
 * handlers (a spring, a transform, a custom property) and only `dragging`, which changes at the start and end, is
 * state (for `data-state`).
 *
 * A press becomes a drag past a small threshold, then the pointer is captured so the drag continues outside the
 * element; a release without moving is a tap (`onTap`), the route every drag needs for people who cannot drag. Escape,
 * `pointercancel` and a lost capture call `onCancel`, and the part restores what it showed before the press. On touch the
 * element needs a `touch-action` that leaves the other axis to the page (`pan-y` for a part dragged sideways; never
 * `none` on more than the dragged surface, which would block zoom), and a drag that starts across its axis is dropped
 * so the page can scroll.
 */
export function useDrag<T extends HTMLElement | SVGElement>(
  ref: RefObject<T | null>,
  handlers: DragHandlers,
  { axis = "both", threshold, disabled = false }: DragOptions = {},
): { dragging: boolean } {
  const [dragging, setDragging] = useState(false);
  const latest = useRef(handlers);
  latest.current = handlers;

  useEffect(() => {
    // an SVG part (a chart's brush) is dragged the same way; its pointer events are typed as an HTML element's
    const el = ref.current as HTMLElement | null;
    if (!el || disabled) return;
    const doc = el.ownerDocument;
    // Escape during a drag belongs to the drag: listened on the window's capture phase, it runs before any dialog or
    // popover listening on the document, which would otherwise also close around the cancelled drag
    const win = doc.defaultView ?? window;
    let active: {
      id: number;
      x0: number;
      y0: number;
      type: string;
      started: boolean;
      tracker: VelocityTracker;
    } | null = null;

    const point = (e: PointerEvent): DragPoint => {
      const a = active!;
      const [vx, vy] = a.tracker.velocity(e.timeStamp);
      return {
        x: e.clientX,
        y: e.clientY,
        dx: e.clientX - a.x0,
        dy: e.clientY - a.y0,
        vx,
        vy,
        pointerType: e.pointerType,
        shift: e.shiftKey,
      };
    };

    const finish = () => {
      if (active?.started && el.hasPointerCapture?.(active.id)) el.releasePointerCapture(active.id);
      active = null;
      doc.removeEventListener("pointermove", move);
      doc.removeEventListener("pointerup", up);
      doc.removeEventListener("pointercancel", cancel);
      win.removeEventListener("keydown", key, true);
      doc.removeEventListener("selectstart", hold, true);
      doc.removeEventListener("dragstart", hold, true);
      el.removeEventListener("lostpointercapture", lost);
      setDragging(false);
    };

    const cancel = () => {
      if (!active) return;
      const started = active.started;
      finish();
      if (started) latest.current.onCancel?.();
      else latest.current.onAbandon?.();
    };

    // only the part's own capture ending cancels: a finger's press is captured by the child it landed on, and moving
    // the capture to the part fires lostpointercapture on that child, which bubbles here
    const lost = (e: PointerEvent) => {
      if (e.target === el && active?.started && e.pointerId === active.id) cancel();
    };

    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !active?.started) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      cancel();
    };

    // while the hand holds the part, the page neither selects text nor starts its own drag and drop (a selection left
    // by an earlier drag would otherwise be dragged, and the browser cancels the pointer)
    const hold = (e: Event) => e.preventDefault();

    const move = (e: PointerEvent) => {
      if (!active || e.pointerId !== active.id) return;
      active.tracker.add(e.timeStamp, e.clientX, e.clientY);
      const p = point(e);
      if (!active.started) {
        const limit = threshold ?? (active.type === "mouse" ? 3 : 8);
        if (Math.hypot(p.dx, p.dy) < limit) return;
        // a finger that starts across the part's axis is scrolling the page
        const across = axis === "x" ? Math.abs(p.dy) > Math.abs(p.dx) : axis === "y" && Math.abs(p.dx) > Math.abs(p.dy);
        if (active.type !== "mouse" && across) {
          finish();
          latest.current.onAbandon?.();
          return;
        }
        active.started = true;
        doc.getSelection()?.removeAllRanges();
        el.setPointerCapture?.(active.id);
        el.addEventListener("lostpointercapture", lost);
        setDragging(true);
        latest.current.onStart?.(p);
      }
      latest.current.onMove?.(p, e);
    };

    const up = (e: PointerEvent) => {
      if (!active || e.pointerId !== active.id) return;
      active.tracker.add(e.timeStamp, e.clientX, e.clientY);
      const p = point(e);
      const started = active.started;
      finish();
      if (started) latest.current.onEnd?.(p);
      else latest.current.onTap?.(p);
    };

    const down = (e: PointerEvent) => {
      if (active || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
      const tracker = new VelocityTracker();
      tracker.add(e.timeStamp, e.clientX, e.clientY);
      active = { id: e.pointerId, x0: e.clientX, y0: e.clientY, type: e.pointerType, started: false, tracker };
      if (latest.current.onPress?.(point(e), e) === false) {
        active = null;
        return;
      }
      doc.addEventListener("pointermove", move);
      doc.addEventListener("pointerup", up);
      doc.addEventListener("pointercancel", cancel);
      win.addEventListener("keydown", key, true);
      doc.addEventListener("selectstart", hold, true);
      doc.addEventListener("dragstart", hold, true);
    };

    el.addEventListener("pointerdown", down);
    return () => {
      el.removeEventListener("pointerdown", down);
      if (active) finish();
    };
  }, [ref, axis, threshold, disabled]);

  return { dragging };
}
