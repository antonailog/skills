import * as React from "react";
import { motion, AnimatePresence, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import {
  useReducedMotion,
  useCopy,
  useDisclosure,
  scrollIntoViewWithin,
  streamItemVariants,
} from "./primitives";

export type CitationLayout = "rail" | "list" | "cards";
export type CitationMobileBehavior = "stacked" | "bottom";

export interface CitationSource {
  id: string;
  index: number;
  title: string;
  domain?: string;
  url?: string;
  type?: string;
  excerpt?: string;
  author?: string;
  publishedAt?: Date | number | string;
  retrievedAt?: Date | number | string;
  relevance?: number;
  location?: string;
  verified?: boolean;
  favicon?: React.ReactNode;
}

export interface CitationSourceState {
  active: boolean;
}

export interface SourceCitationRailProps {
  sources: CitationSource[];
  children: React.ReactNode;
  activeSourceId?: string | null;
  defaultActiveSourceId?: string | null;
  onActiveSourceChange?: (id: string | null) => void;
  onOpenSource?: (source: CitationSource) => void;
  layout?: CitationLayout;
  showExcerpts?: boolean;
  title?: string;
  mobileBehavior?: CitationMobileBehavior;
  formatDate?: (d: Date) => string;
  renderSource?: (
    source: CitationSource,
    state: CitationSourceState,
  ) => React.ReactNode;
  className?: string;
}

export interface CitationMarkerProps {
  source: string;
  children?: React.ReactNode;
  className?: string;
}

interface RailContextValue {
  activeId: string | null;
  setActive: (id: string | null, origin?: "marker" | "rail" | "external") => void;
  sourcesById: Map<string, CitationSource>;
  registerMarker: (id: string, el: HTMLElement | null) => void;
  reduce: boolean;
}

const RailContext = React.createContext<RailContextValue | null>(null);

const EASE: Transition["ease"] = [0.2, 0, 0, 1];

function toDate(v?: Date | number | string): Date | null {
  if (v == null) return null;
  const d = v instanceof Date ? v : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

function defaultFormatDate(d: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d);
}

function scrollIntoViewSafe(
  el: HTMLElement | null | undefined,
  reduce: boolean,
) {
  scrollIntoViewWithin(el, { smooth: !reduce });
}

function TypeGlyph({ type }: { type?: string }) {
  const key = (type ?? "").toLowerCase();
  const common = {
    width: 14,
    height: 14,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true,
  } as const;
  const s = {
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  if (/doc|guide|manual|reference|kb/.test(key))
    return (
      <svg {...common}>
        <path
          d="M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9z"
          {...s}
        />
        <path d="M13 3v6h6M9 13h6M9 17h4" {...s} />
      </svg>
    );
  if (/paper|study|journal|research|arxiv|pdf/.test(key))
    return (
      <svg {...common}>
        <path
          d="M6 2h9l5 5v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z"
          {...s}
        />
        <path d="M15 2v5h5M9 13l2 2 4-4" {...s} />
      </svg>
    );
  if (/data|dataset|table|csv|db/.test(key))
    return (
      <svg {...common}>
        <ellipse cx="12" cy="6" rx="7" ry="3" {...s} />
        <path
          d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"
          {...s}
        />
      </svg>
    );
  if (/article|blog|post|news/.test(key))
    return (
      <svg {...common}>
        <path d="M4 5h16v14H4zM4 9h16M8 13h8M8 16h5" {...s} />
      </svg>
    );
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="8" {...s} />
      <path
        d="M4 12h16M12 4c2.4 2.1 2.4 13.9 0 16M12 4c-2.4 2.1-2.4 13.9 0 16"
        {...s}
      />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M14 5h5v5M19 5l-8 8M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="m5 13 4 4L19 7"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CopyIcon({ copied }: { copied: boolean }) {
  return copied ? (
    <CheckIcon />
  ) : (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="9"
        y="9"
        width="11"
        height="11"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M5 15V6a2 2 0 0 1 2-2h9"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CitationMarker({
  source,
  children,
  className,
}: CitationMarkerProps) {
  const ctx = React.useContext(RailContext);
  if (!ctx) {
    throw new Error(
      "CitationMarker must be rendered inside <SourceCitationRail>.",
    );
  }
  const src = ctx.sourcesById.get(source);
  const ref = React.useCallback(
    (el: HTMLButtonElement | null) => ctx.registerMarker(source, el),
    [ctx, source],
  );
  if (!src) return null;
  const active = ctx.activeId === source;

  return (
    <button
      ref={ref}
      type="button"
      data-active={active || undefined}
      aria-pressed={active}
      aria-label={`Citation ${src.index}: ${src.title}${active ? " (selected)" : ""}`}
      onClick={() => ctx.setActive(active ? null : source, "marker")}
      className={cn(
        "mx-0.5 inline-flex h-[1.35em] min-w-[1.35em] translate-y-[-0.28em] cursor-pointer items-center justify-center gap-0.5 rounded-[5px] border px-1 align-baseline text-[0.72em] leading-none font-semibold no-underline outline-none transition-colors",
        "border-(--mcr-border) bg-(--mcr-bg-secondary) text-(--mcr-accent)",
        "hover:border-(--mcr-accent) focus-visible:ring-2 focus-visible:ring-(--mcr-focus)",
        "data-[active]:border-transparent data-[active]:bg-(--mcr-accent) data-[active]:text-(--mcr-accent-fg) data-[active]:shadow-[0_0_0_2px_color-mix(in_oklab,var(--mcr-accent)_40%,transparent)]",
        className,
      )}
    >
      {children ?? src.index}
    </button>
  );
}

const chip =
  "inline-flex items-center gap-1 rounded-md border border-(--mcr-border) bg-(--mcr-bg-secondary) px-1.5 py-px text-[10.5px] font-medium text-(--mcr-muted)";

const footBtn =
  "inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-[11.5px] font-medium text-(--mcr-muted) outline-none transition-colors hover:text-(--mcr-fg) focus-visible:ring-2 focus-visible:ring-(--mcr-focus)";

interface SourceRowProps {
  source: CitationSource;
  active: boolean;
  tabbable: boolean;
  variant: CitationLayout;
  showExcerpts: boolean;
  reduce: boolean;
  formatDate: (d: Date) => string;
  onSelect: (id: string) => void;
  onOpen?: (source: CitationSource) => void;
  registerSelect: (id: string, el: HTMLButtonElement | null) => void;
  registerItem: (id: string, el: HTMLElement | null) => void;
  onSelectKeyDown: (e: React.KeyboardEvent) => void;
}

function SourceRow({
  source,
  active,
  tabbable,
  variant,
  showExcerpts,
  reduce,
  formatDate,
  onSelect,
  onOpen,
  registerSelect,
  registerItem,
  onSelectKeyDown,
}: SourceRowProps) {
  const excerpt = useDisclosure({ idPrefix: "mcr-excerpt" });
  const { "aria-labelledby": _excerptLabelledBy, ...excerptPanelProps } =
    excerpt.panelProps;
  const { copied, copy } = useCopy();
  const dense = variant === "list";

  const published = toDate(source.publishedAt);
  const retrieved = toDate(source.retrievedAt);
  const relPct =
    typeof source.relevance === "number"
      ? Math.max(0, Math.min(100, Math.round(source.relevance * 100)))
      : null;
  const hasExcerpt = showExcerpts && Boolean(source.excerpt);

  const itemRef = React.useCallback(
    (el: HTMLLIElement | null) => registerItem(source.id, el),
    [registerItem, source.id],
  );
  const selectRef = React.useCallback(
    (el: HTMLButtonElement | null) => registerSelect(source.id, el),
    [registerSelect, source.id],
  );

  return (
    <motion.li
      ref={itemRef}
      layout={reduce ? false : "position"}
      variants={reduce ? undefined : streamItemVariants}
      initial={reduce ? false : "initial"}
      animate="animate"
      exit={reduce ? undefined : "exit"}
      transition={{ duration: 0.26, ease: EASE }}
      data-active={active || undefined}
      className={cn(
        "relative overflow-hidden rounded-xl border bg-(--mcr-surface) transition-colors",
        active
          ? "border-[color-mix(in_oklab,var(--mcr-accent)_45%,var(--mcr-border))] bg-[color-mix(in_oklab,var(--mcr-accent)_6%,var(--mcr-surface))]"
          : "border-(--mcr-border)",
      )}
    >
      {active ? (
        <motion.span
          layoutId={reduce ? undefined : "motiq-citation-rail-active-bar"}
          aria-hidden
          className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-(--mcr-accent)"
          transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE }}
        />
      ) : null}

      <button
        ref={selectRef}
        type="button"
        tabIndex={tabbable ? 0 : -1}
        aria-current={active ? "true" : undefined}
        aria-label={`Citation ${source.index}, ${source.title}${active ? ", selected" : ""}`}
        onClick={() => onSelect(source.id)}
        onKeyDown={onSelectKeyDown}
        className={cn(
          "flex w-full cursor-pointer items-start gap-2.5 pr-3 pl-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-(--mcr-focus) focus-visible:ring-inset",
          dense ? "py-2" : "py-2.5",
        )}
      >
        <span
          className={cn(
            "mt-0.5 grid shrink-0 place-items-center rounded-lg border text-[12px] font-semibold tabular-nums",
            active
              ? "border-transparent bg-(--mcr-accent) text-(--mcr-accent-fg)"
              : "border-(--mcr-border) bg-(--mcr-bg-secondary) text-(--mcr-fg)",
            dense ? "h-6 w-6" : "h-6.5 w-6.5",
          )}
          aria-hidden
        >
          {source.favicon ?? source.index}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-start gap-1.5">
            <span
              data-source-title
              className={cn(
                "min-w-0 flex-1 leading-snug font-medium text-(--mcr-fg) [overflow-wrap:anywhere]",
                dense ? "line-clamp-2 text-[12.5px]" : "text-[13px]",
              )}
            >
              {source.title}
            </span>
            {active ? (
              <span className="mt-px shrink-0 rounded-full bg-[color-mix(in_oklab,var(--mcr-accent)_16%,transparent)] px-1.5 py-px text-[9.5px] font-semibold tracking-wide text-(--mcr-accent) uppercase">
                Active
              </span>
            ) : null}
          </span>

          <span className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] text-(--mcr-muted)">
              <span className="text-(--mcr-muted)">
                <TypeGlyph type={source.type} />
              </span>
              {source.domain ?? source.type ?? "source"}
            </span>
            {source.location ? (
              <span className={chip}>{source.location}</span>
            ) : null}
            {source.verified !== undefined ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-md border px-1.5 py-px text-[10px] font-medium",
                  source.verified
                    ? "border-[color-mix(in_oklab,var(--mcr-success)_40%,var(--mcr-border))] bg-[color-mix(in_oklab,var(--mcr-success)_12%,transparent)] text-(--mcr-success)"
                    : "border-(--mcr-border) bg-(--mcr-bg-secondary) text-(--mcr-muted)",
                )}
                title="Verification state provided by the application - not determined by this component."
              >
                {source.verified ? <CheckIcon /> : null}
                {source.verified ? "Verified" : "Unverified"}
                <span className="sr-only"> (app-provided)</span>
              </span>
            ) : null}
          </span>

          {(source.author || published) && !dense ? (
            <span className="mt-1 block text-[11px] text-(--mcr-muted)">
              {source.author ? source.author : null}
              {source.author && published ? " · " : null}
              {published ? formatDate(published) : null}
            </span>
          ) : null}

          {relPct != null && !dense ? (
            <span className="mt-1.5 flex items-center gap-2">
              <span
                role="meter"
                aria-label={`Relevance provided by the application: ${relPct}%`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={relPct}
                className="relative h-1 w-full max-w-[100px] overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--mcr-accent)_12%,transparent)]"
              >
                <motion.span
                  className="absolute inset-y-0 left-0 rounded-full bg-(--mcr-accent)"
                  initial={false}
                  animate={{ width: `${relPct}%` }}
                  transition={
                    reduce ? { duration: 0 } : { duration: 0.45, ease: EASE }
                  }
                />
              </span>
              <span className="font-mono text-[10px] text-(--mcr-muted) tabular-nums">
                {relPct}%
              </span>
            </span>
          ) : null}
        </span>
      </button>

      {(hasExcerpt || source.url) && !dense ? (
        <div className="flex flex-wrap items-center gap-1 border-t border-(--mcr-border) px-2 py-1">
          {hasExcerpt ? (
            <button type="button" {...excerpt.triggerProps} className={footBtn}>
              <span
                className={cn(
                  "grid h-3.5 w-3.5 place-items-center transition-transform",
                  excerpt.open ? "rotate-90" : "",
                )}
                aria-hidden
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                  <path
                    d="m9 6 6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              {excerpt.open ? "Hide excerpt" : "Show excerpt"}
            </button>
          ) : null}

          <div className="ml-auto flex items-center gap-0.5">
            {source.url ? (
              <button
                type="button"
                onClick={() => copy(source.url!)}
                className={footBtn}
                aria-label={
                  copied
                    ? "Source link copied"
                    : `Copy link to ${source.title}`
                }
              >
                <CopyIcon copied={copied} />
                {copied ? "Copied" : "Copy"}
                <span aria-live="polite" className="sr-only">
                  {copied ? "Source link copied to clipboard" : ""}
                </span>
              </button>
            ) : null}
            {source.url ? (
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.preventDefault();
                  onOpen?.(source);
                }}
                aria-label={`Open ${source.title} in a new tab`}
                className={cn(
                  footBtn,
                  "text-(--mcr-accent) hover:text-(--mcr-accent) hover:underline",
                )}
              >
                Open
                <ExternalIcon />
              </a>
            ) : null}
          </div>
        </div>
      ) : null}

      {dense && source.url ? (
        <div className="flex justify-end px-3 pb-1.5">
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              onOpen?.(source);
            }}
            aria-label={`Open ${source.title} in a new tab`}
            className={cn(footBtn, "text-(--mcr-accent) hover:underline")}
          >
            Open
            <ExternalIcon />
          </a>
        </div>
      ) : null}

      <AnimatePresence initial={false}>
        {hasExcerpt && excerpt.open ? (
          <motion.div
            key="excerpt"
            {...excerptPanelProps}
            aria-label={`Excerpt from ${source.title}`}
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={
              reduce ? { duration: 0 } : { duration: 0.24, ease: EASE }
            }
            className="overflow-hidden"
          >
            <figure className="mx-2.5 mb-2.5 rounded-lg border-l-2 border-(--mcr-accent) bg-(--mcr-bg-secondary) px-2.5 py-2">
              <blockquote className="text-[12px] leading-relaxed text-(--mcr-fg)">
                {source.excerpt}
              </blockquote>
              {retrieved ? (
                <figcaption className="mt-1 text-[10.5px] text-(--mcr-muted)">
                  Provided by the app · {formatDate(retrieved)}
                </figcaption>
              ) : null}
            </figure>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.li>
  );
}

export function SourceCitationRail({
  sources,
  children,
  activeSourceId,
  defaultActiveSourceId = null,
  onActiveSourceChange,
  onOpenSource,
  layout = "rail",
  showExcerpts = true,
  title = "Sources",
  formatDate = defaultFormatDate,
  renderSource,
  className,
}: SourceCitationRailProps) {
  const reduce = useReducedMotion();
  const isControlled = activeSourceId !== undefined;
  const [internalActive, setInternalActive] = React.useState<string | null>(
    defaultActiveSourceId,
  );
  const activeId = isControlled ? (activeSourceId ?? null) : internalActive;

  const sourcesById = React.useMemo(() => {
    const m = new Map<string, CitationSource>();
    for (const s of sources) m.set(s.id, s);
    return m;
  }, [sources]);

  const markerRefs = React.useRef<Map<string, HTMLElement>>(new Map());
  const railItemRefs = React.useRef<Map<string, HTMLElement>>(new Map());
  const selectRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const lastOrigin = React.useRef<"marker" | "rail" | "external">("external");

  const registerMarker = React.useCallback(
    (id: string, el: HTMLElement | null) => {
      if (el) markerRefs.current.set(id, el);
      else markerRefs.current.delete(id);
    },
    [],
  );
  const registerItem = React.useCallback(
    (id: string, el: HTMLElement | null) => {
      if (el) railItemRefs.current.set(id, el);
      else railItemRefs.current.delete(id);
    },
    [],
  );
  const registerSelect = React.useCallback(
    (id: string, el: HTMLButtonElement | null) => {
      if (el) selectRefs.current.set(id, el);
      else selectRefs.current.delete(id);
    },
    [],
  );

  const setActive = React.useCallback(
    (id: string | null, origin: "marker" | "rail" | "external" = "external") => {
      lastOrigin.current = origin;
      if (!isControlled) setInternalActive(id);
      onActiveSourceChange?.(id);
    },
    [isControlled, onActiveSourceChange],
  );

  const mounted = React.useRef(false);
  React.useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (activeId == null) return;
    const raf =
      typeof requestAnimationFrame === "function"
        ? requestAnimationFrame(() => {
            scrollIntoViewSafe(railItemRefs.current.get(activeId), reduce);
            if (lastOrigin.current === "rail") {
              scrollIntoViewSafe(markerRefs.current.get(activeId), reduce);
            }
          })
        : null;
    return () => {
      if (raf != null && typeof cancelAnimationFrame === "function")
        cancelAnimationFrame(raf);
    };
  }, [activeId, reduce]);

  const ctx = React.useMemo<RailContextValue>(
    () => ({ activeId, setActive, sourcesById, registerMarker, reduce }),
    [activeId, setActive, sourcesById, registerMarker, reduce],
  );

  const onSelectKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      const ids = sources.map((s) => s.id);
      if (ids.length === 0) return;
      const cur =
        activeId && ids.includes(activeId) ? ids.indexOf(activeId) : -1;
      let next: number;
      if (e.key === "Home") next = 0;
      else if (e.key === "End") next = ids.length - 1;
      else if (e.key === "ArrowDown")
        next = cur < 0 ? 0 : Math.min(ids.length - 1, cur + 1);
      else next = cur < 0 ? ids.length - 1 : Math.max(0, cur - 1);
      const nid = ids[next];
      setActive(nid, "rail");
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => selectRefs.current.get(nid)?.focus());
      } else {
        selectRefs.current.get(nid)?.focus();
      }
    },
    [sources, activeId, setActive],
  );

  const tabbableId =
    activeId && sourcesById.has(activeId) ? activeId : sources[0]?.id;

  const railBody =
    sources.length === 0 ? (
      <p className="px-3 py-6 text-center text-[12.5px] text-(--mcr-muted)">
        No sources provided.
      </p>
    ) : (
      <ol
        className={cn(
          "gap-2 p-2",
          layout === "cards"
            ? "grid @lg/citations:grid-cols-2"
            : "flex flex-col",
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {sources.map((source) => {
            const active = source.id === activeId;
            if (renderSource) {
              return (
                <li
                  key={source.id}
                  ref={(el) => registerItem(source.id, el)}
                  data-active={active || undefined}
                >
                  {renderSource(source, { active })}
                </li>
              );
            }
            return (
              <SourceRow
                key={source.id}
                source={source}
                active={active}
                tabbable={source.id === tabbableId}
                variant={layout}
                showExcerpts={showExcerpts}
                reduce={reduce}
                formatDate={formatDate}
                onSelect={(id) => setActive(active ? null : id, "rail")}
                onOpen={onOpenSource}
                registerSelect={registerSelect}
                registerItem={registerItem}
                onSelectKeyDown={onSelectKeyDown}
              />
            );
          })}
        </AnimatePresence>
      </ol>
    );

  const rail = (
    <nav
      aria-label={title}
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-2xl border border-(--mcr-border) bg-(--mcr-surface) shadow-(--mcr-shadow-sm)",
        layout === "rail" ? "@lg/citations:max-h-[410px]" : "",
      )}
    >
      <div className="flex items-center gap-2 border-b border-(--mcr-border) bg-(--mcr-bg-secondary) px-3 py-2">
        <span
          className="grid h-5.5 w-5.5 shrink-0 place-items-center rounded-md bg-[color-mix(in_oklab,var(--mcr-accent)_16%,transparent)] text-(--mcr-accent)"
          aria-hidden
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <path
              d="M9 7h9M9 12h9M9 17h6M4.5 7h.01M4.5 12h.01M4.5 17h.01"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span className="text-[12.5px] font-semibold text-(--mcr-fg)">
          {title}
        </span>
        <span className="ml-auto rounded-full border border-(--mcr-border) px-2 py-0.5 text-[11px] font-medium text-(--mcr-muted)">
          {sources.length}
        </span>
      </div>
      <div className={cn(layout === "rail" ? "overflow-y-auto" : "")}>
        {railBody}
      </div>
    </nav>
  );

  return (
    <RailContext.Provider value={ctx}>
      <div className={cn("@container/citations w-full", className)}>
        <div
          className={cn(
            "w-full",
            layout === "rail"
              ? "grid grid-cols-1 gap-3.5 @lg/citations:grid-cols-[minmax(0,1fr)_265px] @lg/citations:items-start"
              : "flex flex-col gap-4",
          )}
        >
          <div className="min-w-0 text-(--mcr-fg)">{children}</div>
          {rail}
        </div>
      </div>
    </RailContext.Provider>
  );
}
