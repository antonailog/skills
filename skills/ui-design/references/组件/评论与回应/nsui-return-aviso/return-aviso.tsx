"use client";

import { useEffect, useRef, useState } from "react";
import "./return-aviso.css";

export type AvisoDeliveryState = 0 | 1 | 2;

export interface ReturnAvisoProps {
  /** The mentioned person's display name, rendered as "@name". Also forms the chip's accessible name. */
  name: string;
  /** Link target for the mentioned person — this is a real link, not a decorated span. */
  href: string;
  /** 0 = sent, 1 = delivered, 2 = seen — from the sync layer only. */
  deliveryState: AvisoDeliveryState;
  /** Pre-formatted "HH:MM" shown once deliveryState reaches 2. */
  seenAt?: string;
  /** True only for mentions the current viewer authored. Gates the polite live-region announcement. */
  authoredByViewer?: boolean;
  /** Optional click handler (e.g. preventDefault in demo preview). */
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  /** Extra classes merged onto the rendered <a> */
  className?: string;
}

export function ReturnAviso({
  name,
  href,
  deliveryState,
  seenAt,
  authoredByViewer = false,
  onClick,
  className = "",
}: ReturnAvisoProps) {
  const seen = deliveryState >= 2;

  const description = seen
    ? `mentioned, seen ${seenAt ?? ""}`.trim()
    : "mentioned, not yet seen";

  const [announcement, setAnnouncement] = useState("");
  const prevSeenRef = useRef(seen);
  const firstRenderRef = useRef(true);
  const clearTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      prevSeenRef.current = seen;
      return;
    }
    const justSeen = !prevSeenRef.current && seen;
    prevSeenRef.current = seen;
    if (!justSeen || !authoredByViewer) return;

    setAnnouncement(
      `@${name} saw your mention${seenAt ? ` at ${seenAt}` : ""}`,
    );
    window.clearTimeout(clearTimerRef.current);
    clearTimerRef.current = window.setTimeout(() => setAnnouncement(""), 4000);
  }, [seen, authoredByViewer, name, seenAt]);

  useEffect(() => () => window.clearTimeout(clearTimerRef.current), []);

  return (
    <>
      <a
        href={href}
        onClick={onClick}
        aria-description={description}
        data-ns-aviso-seen={seen ? "" : undefined}
        className={`nsui-return-aviso relative inline-flex items-stretch rounded-sm border border-border bg-transparent py-1 pl-2.5 pr-4 font-sans text-sm leading-none text-foreground no-underline transition-colors duration-150 hover:border-foreground/40 ${className}`}
      >
        <span className="self-center">@{name}</span>

        <span
          className="nsui-return-aviso-time self-center overflow-hidden font-mono text-[10px] tracking-tight"
          data-seen={seen ? "" : undefined}
          aria-hidden="true"
        >
          <span className="nsui-return-aviso-time-inner block whitespace-nowrap">
            {seenAt ?? ""}
          </span>
        </span>

        <span
          aria-hidden="true"
          className="nsui-return-aviso-perf pointer-events-none absolute inset-y-[3px] right-3 w-px"
        />
        <span
          aria-hidden="true"
          data-seen={seen ? "" : undefined}
          className="nsui-return-aviso-stub pointer-events-none absolute inset-y-0 right-0"
        />
      </a>

      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </>
  );
}
