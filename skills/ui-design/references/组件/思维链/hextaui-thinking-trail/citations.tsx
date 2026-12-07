import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CitationSource {
  id: string;
  domain: string;
  label: string;
  title: string;
  excerpt: string;
  brand: "nng" | "mdn" | "webdev";
}

export const SOURCES: Record<string, CitationSource> = {
  nng: {
    id: "nng",
    domain: "nngroup.com",
    label: "Nielsen Norman Group",
    title: "Response Times: The 3 Important Limits",
    excerpt:
      "The classic 0.1, 1 and 10 second limits for keeping attention and a sense of control while waiting for a response.",
    brand: "nng",
  },
  mdnRaf: {
    id: "mdnRaf",
    domain: "developer.mozilla.org",
    label: "MDN",
    title: "Window: requestAnimationFrame() method",
    excerpt:
      "Tells the browser you wish to perform an animation and schedules a repaint right before the next frame without blocking input.",
    brand: "mdn",
  },
  webdev: {
    id: "webdev",
    domain: "web.dev",
    label: "web.dev",
    title: "Rendering performance and smooth frame budgets",
    excerpt:
      "Keep visual updates aligned to the 16.6ms display refresh budget so streaming text and ambient indicators stay fluid.",
    brand: "webdev",
  },
  mdnAria: {
    id: "mdnAria",
    domain: "developer.mozilla.org",
    label: "MDN",
    title: "ARIA: aria-busy attribute",
    excerpt:
      "Indicates an element is being modified and that assistive technologies may want to wait until the changes settle to announce them.",
    brand: "mdn",
  },
};

export function SourceFavicon({
  brand,
  size = "sm",
}: {
  brand: CitationSource["brand"];
  size?: "sm" | "md";
}) {
  const dim = size === "md" ? "size-5" : "size-4";

  if (brand === "nng") {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white font-bold tracking-tighter dark:border-neutral-700 dark:bg-neutral-900",
          dim,
          size === "md" ? "text-[6.5px]" : "text-[5.5px]",
        )}
      >
        <span className="text-neutral-900 dark:text-neutral-100">NN</span>
        <span className="text-red-500">/</span>
        <span className="text-neutral-900 dark:text-neutral-100">G</span>
      </span>
    );
  }

  if (brand === "mdn") {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white dark:bg-neutral-100 dark:text-neutral-950",
          dim,
        )}
      >
        <svg viewBox="0 0 16 16" className="size-2.5" fill="none">
          <path
            d="M3 12V4.5L6.2 9.5L9.4 4.5V12M11.6 4.5L13 12"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-neutral-200 dark:bg-neutral-900 dark:ring-neutral-700",
        dim,
      )}
    >
      <svg viewBox="0 0 16 16" className="size-3" fill="none">
        <path d="M3.2 4.2L9.4 8L3.2 11.8L5.4 8L3.2 4.2Z" fill="#2563eb" />
        <path d="M7.6 5.2L12.8 8L7.6 10.8L9.6 8L7.6 5.2Z" fill="#38bdf8" />
      </svg>
    </span>
  );
}

/** 步骤下方的来源胶囊（可悬停看摘要卡） */
export function SourceChip({
  source,
  compact = false,
}: {
  source: CitationSource;
  compact?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200/80 hover:text-neutral-900 dark:bg-neutral-800/90 dark:text-neutral-300 dark:hover:bg-neutral-700/80 dark:hover:text-neutral-100",
        compact ? "px-2 py-0.5 text-[12px]" : "px-2.5 py-1 text-[12.5px]",
      )}
    >
      <SourceFavicon brand={source.brand} size="sm" />
      <span className="leading-none">{source.domain}</span>
    </span>
  );
}

/**
 * 行内引用胶囊 + 非模态悬停/点击卡片
 * 不使用 Radix Portal 到 body，直接相对自身定位并避让左右边界，避免与候选页其他 Demo 冲突
 */
export function InlineCitation({
  sources,
  align = "left",
  placement = "bottom",
}: {
  sources: readonly CitationSource[];
  align?: "left" | "center" | "right";
  placement?: "bottom" | "top";
}) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const closeTimer = useRef<number | null>(null);
  const rootRef = useRef<HTMLSpanElement>(null);

  const primary = sources[0];
  const current = sources[index] ?? primary;
  const extraCount = sources.length - 1;

  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 160);
  };

  const cancelClose = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  return (
    <span
      ref={rootRef}
      className="relative mx-1 inline-block align-baseline"
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-neutral-100 px-2 py-[3px] align-middle text-[12px] font-medium leading-none text-neutral-600 transition-colors hover:bg-neutral-200/80 hover:text-neutral-900 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 dark:hover:text-neutral-100"
      >
        <SourceFavicon brand={primary.brand} size="sm" />
        <span>
          {primary.label}
          {extraCount > 0 ? ` +${extraCount}` : ""}
        </span>
      </button>

      {open && (
        <span
          role="dialog"
          aria-label={current.title}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
          className={cn(
            "absolute z-30 block w-[300px] max-w-[calc(100vw-3rem)] rounded-2xl border border-neutral-200/90 bg-white p-4 text-left shadow-[0_10px_30px_-8px_rgba(0,0,0,0.12)] dark:border-neutral-700/80 dark:bg-neutral-900 dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.5)]",
            placement === "top" ? "bottom-full mb-2" : "top-full mt-2",
            align === "left" && "left-0",
            align === "center" && "left-1/2 -translate-x-1/2",
            align === "right" && "right-0",
          )}
        >
          <span className="mb-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[12.5px] text-neutral-500 dark:text-neutral-400">
              <SourceFavicon brand={current.brand} size="md" />
              <span>{current.domain}</span>
            </span>
            {sources.length > 1 && (
              <span className="inline-flex items-center gap-1 text-[11px] text-neutral-400">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIndex((i) => (i - 1 + sources.length) % sources.length);
                  }}
                  aria-label="上一条来源"
                  className="inline-flex size-5 cursor-pointer items-center justify-center rounded-md hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                >
                  <ChevronLeft className="size-3" />
                </button>
                <span className="tabular-nums">
                  {index + 1}/{sources.length}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIndex((i) => (i + 1) % sources.length);
                  }}
                  aria-label="下一条来源"
                  className="inline-flex size-5 cursor-pointer items-center justify-center rounded-md hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                >
                  <ChevronRight className="size-3" />
                </button>
              </span>
            )}
          </span>
          <span className="mb-1.5 block text-[14px] font-semibold leading-snug text-neutral-900 dark:text-neutral-50">
            {current.title}
          </span>
          <span className="line-clamp-2 block text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400">
            {current.excerpt}
          </span>
        </span>
      )}
    </span>
  );
}
