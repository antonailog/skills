"use client";

import "./GlassDock.css";
import { useLayoutEffect, useRef, useState } from "react";
import { Bookmark, Folder, House, Search, User } from "lucide-react";

type Item = { key: string; label: string; Icon: typeof House };

const DOCK: Item[] = [
  { key: "home", label: "Home", Icon: House },
  { key: "search", label: "Search", Icon: Search },
  { key: "files", label: "Files", Icon: Folder },
  { key: "saved", label: "Saved", Icon: Bookmark },
  { key: "you", label: "You", Icon: User },
];

export function GlassDock({
  magnify = 1.32,
  spread = 2,
  lift = 8,
  labels = true,
}: {
  magnify?: number;
  spread?: number;
  lift?: number;
  labels?: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [active, setActive] = useState(DOCK[0].key);

  const bar = useRef<HTMLElement | null>(null);
  const down = useRef(false);
  const chose = useRef(false);

  const at = (clientX: number) => {
    const items = bar.current?.querySelectorAll(".bencho-dock-item");
    if (!items?.length) return null;
    let best = 0;
    let gap = Infinity;
    items.forEach((el, i) => {
      const b = el.getBoundingClientRect();
      const d = Math.abs(clientX - (b.left + b.width / 2));
      if (d < gap) {
        gap = d;
        best = i;
      }
    });
    return best;
  };

  const to = (i: number | null) => {
    setHover(() => i);
  };

  const track = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" && !down.current) return;
    to(at(e.clientX));
  };

  return (
    <nav
      className="bencho-dock-bar"
      aria-label="Dock"
      ref={bar}
      onPointerDownCapture={(e) => {
        down.current = true;
        chose.current = false;
        to(at(e.clientX));
      }}
      onPointerMoveCapture={track}
      onPointerUpCapture={(e) => {
        if (down.current && e.pointerType !== "mouse") {
          const i = at(e.clientX);
          if (i !== null) {
            chose.current = true;
            if (DOCK[i].key !== active) {
              setActive(DOCK[i].key);
            }
          }
        }
        down.current = false;
        if (e.pointerType !== "mouse") to(null);
      }}
      onPointerCancelCapture={() => {
        down.current = false;
        to(null);
      }}
      onPointerLeave={() => {
        if (!down.current) to(null);
      }}
    >
      {DOCK.map(({ key, label, Icon }, i) => {
        const d = hover === null ? 99 : Math.abs(i - hover);
        const f =
          d > spread ? 0 : (1 + Math.cos((Math.PI * d) / (spread + 1))) / 2;
        const scale = 1 + (magnify - 1) * f;
        return (
          <button
            key={key}
            type="button"
            className="bencho-dock-item"
            aria-label={label}
            aria-current={active === key ? "page" : undefined}
            data-near={d <= 1 ? d : undefined}
            data-active={active === key}
            onClick={() => {
              if (chose.current) return;
              setActive(key);
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <span
              className="bencho-dock-glyph"
              style={{
                transform: `translateY(${-lift * f}px) scale(${scale})`,
              }}
            >
              <Icon size={20} strokeWidth={2} />
            </span>
            <span className="bencho-dock-dot" data-on={active === key} />
          </button>
        );
      })}
      {labels && <DockTip bar={bar} at={hover} />}
    </nav>
  );
}

function DockTip({
  bar,
  at,
}: {
  bar: React.RefObject<HTMLElement | null>;
  at: number | null;
}) {
  const [last, setLast] = useState(0);
  const [place, setPlace] = useState<{ x: number; w: number } | null>(null);
  const word = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  if (at !== null && at !== last) setLast(at);

  useLayoutEffect(() => {
    const nav = bar.current;
    const item = nav?.querySelectorAll<HTMLElement>(".bencho-dock-item")[last];
    const text = word.current;
    if (!nav || !item || !text) return;
    const w = Math.ceil(text.scrollWidth) + 24;
    setPlace({ x: item.offsetLeft + item.offsetWidth / 2 - w / 2, w });
  }, [last, bar]);

  useLayoutEffect(() => {
    if (!place || ready) return;
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [place, ready]);

  return (
    <span
      className="bencho-dock-tip"
      aria-hidden="true"
      data-on={at !== null && !!place}
      data-ready={ready || undefined}
      style={
        place
          ? { width: place.w, transform: `translateX(${place.x}px)` }
          : undefined
      }
    >
      <span ref={word}>{DOCK[last].label}</span>
    </span>
  );
}
