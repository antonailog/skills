// 来源：https://brioui.com/docs/components/changelog | 许可证：MIT（brio-ui/brio-ui LICENSE）
// 移植说明：完整保留原作 Brio UI Changelog 的刻度尺/细线双轨道、本地阅读记忆、Before your last visit 分割线、IntersectionObserver 停留阅读淡出、滚动数字计数、标签筛选与自上而下 Mark all as read 扫除动效；将内联样式抽离到 brio-unread-changelog.css 并加 brio-unread-changelog- 前缀，补充深色模式变量；devWarn 改用 import.meta.env.DEV；外层提供轨道切换（tape/line）、推送新版本与模拟回访重置以便反复试用。

import { AnimatePresence, motion } from "motion/react";
import {
  createElement,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Plus, RotateCcw } from "lucide-react";

import { VariantTabs } from "@/lib/variant-tabs";
import "./brio-unread-changelog.css";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const getReduced = () => window.matchMedia(REDUCED_QUERY).matches;
const getServerReduced = () => false;

const UI_ICONS = {
  "view-grid": [
    [
      "path",
      {
        d: "M14 20.4V14.6C14 14.2686 14.2686 14 14.6 14H20.4C20.7314 14 21 14.2686 21 14.6V20.4C21 20.7314 20.7314 21 20.4 21H14.6C14.2686 21 14 20.7314 14 20.4Z",
      },
    ],
    [
      "path",
      {
        d: "M3 20.4V14.6C3 14.2686 3.26863 14 3.6 14H9.4C9.73137 14 10 14.2686 10 14.6V20.4C10 20.7314 9.73137 21 9.4 21H3.6C3.26863 21 3 20.7314 3 20.4Z",
      },
    ],
    [
      "path",
      {
        d: "M14 9.4V3.6C14 3.26863 14.2686 3 14.6 3H20.4C20.7314 3 21 3.26863 21 3.6V9.4C21 9.73137 20.7314 10 20.4 10H14.6C14.2686 10 14 9.73137 14 9.4Z",
      },
    ],
    [
      "path",
      {
        d: "M3 9.4V3.6C3 3.26863 3.26863 3 3.6 3H9.4C9.73137 3 10 3.26863 10 3.6V9.4C10 9.73137 9.73137 10 9.4 10H3.6C3.26863 10 3 9.73137 3 9.4Z",
      },
    ],
  ],
  sparks: [
    [
      "path",
      {
        d: "M8 15C12.8747 15 15 12.949 15 8C15 12.949 17.1104 15 22 15C17.1104 15 15 17.1104 15 22C15 17.1104 12.8747 15 8 15Z",
      },
    ],
    [
      "path",
      {
        d: "M2 6.5C5.13376 6.5 6.5 5.18153 6.5 2C6.5 5.18153 7.85669 6.5 11 6.5C7.85669 6.5 6.5 7.85669 6.5 11C6.5 7.85669 5.13376 6.5 2 6.5Z",
      },
    ],
  ],
  "graph-up": [
    ["path", { d: "M20 20H4V4" }],
    ["path", { d: "M4 16.5L12 9L15 12L19.5 7.5" }],
  ],
  tools: [
    [
      "path",
      {
        d: "M10.0503 10.6066L2.97923 17.6777C2.19818 18.4587 2.19818 19.7251 2.97923 20.5061V20.5061C3.76027 21.2872 5.0266 21.2872 5.80765 20.5061L12.8787 13.4351",
      },
    ],
    [
      "path",
      {
        d: "M17.1927 13.7994L21.071 17.6777C21.8521 18.4587 21.8521 19.7251 21.071 20.5061V20.5061C20.29 21.2872 19.0236 21.2872 18.2426 20.5061L12.0341 14.2977",
      },
    ],
    [
      "path",
      {
        d: "M6.73267 5.90381L4.61135 6.61092L2.49003 3.07539L3.90424 1.66117L7.43978 3.78249L6.73267 5.90381ZM6.73267 5.90381L9.5629 8.73404",
      },
    ],
    [
      "path",
      {
        d: "M10.0503 10.6066C9.2065 8.45359 9.37147 5.62861 11.111 3.8891C12.8505 2.14958 16.0607 1.76778 17.8285 2.82844L14.7878 5.86911L14.5052 8.98015L17.6162 8.69754L20.6569 5.65686C21.7176 7.42463 21.3358 10.6349 19.5963 12.3744C17.8567 14.1139 15.0318 14.2789 12.8788 13.435",
      },
    ],
  ],
  label: [
    [
      "path",
      {
        d: "M3 17.4V6.6C3 6.26863 3.26863 6 3.6 6H16.6789C16.8795 6 17.0668 6.10026 17.1781 6.26718L20.7781 11.6672C20.9125 11.8687 20.9125 12.1313 20.7781 12.3328L17.1781 17.7328C17.0668 17.8997 16.8795 18 16.6789 18H3.6C3.26863 18 3 17.7314 3 17.4Z",
      },
    ],
  ],
  "double-check": [
    [
      "path",
      {
        d: "M1.5 12.5L5.57574 16.5757C5.81005 16.8101 6.18995 16.8101 6.42426 16.5757L9 14",
      },
    ],
    ["path", { d: "M16 7L12 11" }],
    [
      "path",
      {
        d: "M7 12L11.5757 16.5757C11.8101 16.8101 12.1899 16.8101 12.4243 16.5757L22 7",
      },
    ],
  ],
  page: [
    [
      "path",
      {
        d: "M4 21.4V2.6C4 2.26863 4.26863 2 4.6 2H16.2515C16.4106 2 16.5632 2.06321 16.6757 2.17574L19.8243 5.32426C19.9368 5.43679 20 5.5894 20 5.74853V21.4C20 21.7314 19.7314 22 19.4 22H4.6C4.26863 22 4 21.7314 4 21.4Z",
      },
    ],
    ["path", { d: "M8 10L16 10" }],
    ["path", { d: "M8 18L16 18" }],
    ["path", { d: "M8 14L12 14" }],
    ["path", { d: "M16 2V5.4C16 5.73137 16.2686 6 16.6 6H20" }],
  ],
  "nav-arrow-down": [["path", { d: "M6 9L12 15L18 9" }]],
  "check-circle": [
    ["path", { d: "M7 12.5L10 15.5L17 8.5" }],
    [
      "path",
      {
        d: "M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z",
      },
    ],
  ],
} as const satisfies Record<string, readonly (readonly [string, Record<string, string>])[]>;

type UiIconName = keyof typeof UI_ICONS;

function UiIcon({
  name,
  size = 16,
  className,
}: {
  name: UiIconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={["brio-unread-changelog-icon", className].filter(Boolean).join(" ")}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {UI_ICONS[name].map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}

export type Release = {
  version: string;
  date: string;
  title: string;
  tags?: string[];
  body?: ReactNode;
  id?: string;
};

export type ChangelogLabels = {
  region: string;
  newSince: string;
  caughtUp: string;
  markAll: string;
  filters: string;
  all: string;
  unread: string;
  sinceLastVisit: string;
  newToYou: string;
  moreFilters: (hidden: number) => string;
  fewerFilters: string;
  empty: string;
  tag: (tag: string) => string;
};

export type ChangelogProps = {
  releases: Release[];
  storageKey?: string;
  initialSeen?: string;
  anchorPrefix?: string;
  labels?: Partial<ChangelogLabels>;
  dwell?: number;
  locale?: string;
  filters?: boolean;
  maxFilters?: number;
  rail?: "line" | "tape";
  className?: string;
  style?: CSSProperties;
  scrollRoot?: React.RefObject<HTMLElement | null>;
};

const DEFAULT_LABELS: ChangelogLabels = {
  region: "Changelog",
  newSince: "new since your last visit",
  caughtUp: "You’re all caught up",
  markAll: "Mark all as read",
  filters: "Filter releases",
  all: "All",
  unread: "Unread:",
  sinceLastVisit: "Before your last visit",
  newToYou: "New to you",
  moreFilters: (n) => `${n} more`,
  fewerFilters: "Fewer",
  empty: "No releases yet",
  tag: (t) => t,
};

type ReadState = { seen: string[] };
type Stored = ReadState & { at?: number; visit?: number };

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const stripV = (version: string) => version.replace(/^v(?=\d|$)/i, "");
const slug = (version: string) => version.replace(/[^a-zA-Z0-9]+/g, "-");
const idOf = (r: Release) => r.id ?? `v${slug(stripV(r.version))}`;
const versionLabel = (version: string) => (/^v/i.test(version) ? version : `v${version}`);
const aliasesOf = (r: Release) =>
  [r.version, stripV(r.version), `v${stripV(r.version)}`, r.id ? "" : `v${slug(r.version)}`]
    .filter(Boolean)
    .map((a) => a.toLowerCase());
const TAG_TONE: Record<string, string> = { new: "new", improved: "improved", fixed: "fixed" };
const TAG_ICON: Record<string, UiIconName> = {
  new: "sparks",
  improved: "graph-up",
  fixed: "tools",
};
const tagIcon = (t: string): UiIconName => TAG_ICON[t.toLowerCase()] ?? "label";
const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

const warned = new Set<string>();
function devWarn(message: string) {
  if (!import.meta.env.DEV || warned.has(message)) return;
  warned.add(message);
  console.warn(message);
}

function formatDate(
  s: string,
  day: Intl.DateTimeFormat,
  local: Intl.DateTimeFormat,
): string | null {
  const m = DAY.exec(s);
  if (m) {
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const date = new Date(0);
    date.setUTCFullYear(y, mo - 1, d);
    if (date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d)
      return day.format(date);
  } else {
    const date = new Date(s);
    if (!Number.isNaN(date.getTime())) return local.format(date);
  }
  devWarn(`Changelog: release date "${s}" is not a valid date; it is left out.`);
  return null;
}

const uniqueTags = (tags: string[] | undefined) => {
  const seen = new Set<string>();
  return (tags ?? []).filter((t) => {
    const k = t.toLowerCase();
    if (!t.trim() || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

function Roll({ value, reduced }: { value: number; reduced: boolean }) {
  const digits = String(Math.max(0, value)).split("");
  return (
    <span className="brio-unread-changelog-roll" aria-hidden>
      {digits.map((d, i) => (
        <span key={digits.length - i} className="brio-unread-changelog-roll-col">
          <motion.span
            className="brio-unread-changelog-roll-strip"
            initial={false}
            animate={{ y: `${-Number(d) * 1.2}em` }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 24 }}
          >
            {"0123456789".split("").map((n) => (
              <span key={n}>{n}</span>
            ))}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function Changelog({
  releases,
  storageKey = "changelog",
  initialSeen,
  anchorPrefix = "",
  labels: labelsProp,
  dwell = 2500,
  locale,
  filters = true,
  maxFilters = 8,
  rail = "tape",
  className,
  style,
  scrollRoot,
}: ChangelogProps) {
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, getServerReduced);
  const labels: ChangelogLabels = { ...DEFAULT_LABELS, ...labelsProp };
  const [state, setState] = useState<ReadState | null>(null);
  const [lastVisit, setLastVisit] = useState<number | null>(null);
  const [sessionNew, setSessionNew] = useState<string[] | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const [allFilters, setAllFilters] = useState(false);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [sweep, setSweep] = useState<string[] | null>(null);
  const nodes = useRef(new Map<string, HTMLElement>());
  const ids = useMemo(() => releases.map(idOf), [releases]);
  const aliases = useMemo(() => {
    const map = new Map<string, string>();
    releases.forEach((r) => aliasesOf(r).forEach((a) => map.has(a) || map.set(a, idOf(r))));
    return map;
  }, [releases]);
  const loadedKey = useRef<string | null>(null);
  const visitRef = useRef<number | null>(null);
  const sweepTimer = useRef(0);

  useEffect(() => {
    if (!ids.length || loadedKey.current === storageKey) return;
    loadedKey.current = storageKey;
    setSessionNew(null);
    const now = Date.now();
    let saved: Stored | null = null;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) saved = JSON.parse(raw);
    } catch {
      /* storage blocked */
    }
    const resolve = (key: string) => (ids.includes(key) ? key : aliases.get(key.toLowerCase()));
    let seen: string[];
    if (saved && Array.isArray(saved.seen)) {
      seen = saved.seen.map((k) => resolve(k) ?? k);
    } else {
      const seenFrom = initialSeen ? resolve(initialSeen) : undefined;
      const from = initialSeen ? (seenFrom ? ids.indexOf(seenFrom) : -1) : 1;
      seen = ids.slice(from < 0 ? ids.length : from);
    }
    let last: number | null = saved ? (saved.visit ?? saved.at ?? null) : null;
    let sameSession = false;
    try {
      const pinned = sessionStorage.getItem(`${storageKey}:last-visit`);
      if (pinned !== null) {
        sameSession = true;
        last = pinned ? Number(pinned) : null;
      } else sessionStorage.setItem(`${storageKey}:last-visit`, last ? String(last) : "");
    } catch {
      /* storage blocked */
    }
    visitRef.current = sameSession ? (saved?.visit ?? now) : now;
    setState({ seen });
    setLastVisit(last);
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ seen, at: saved?.at ?? now, visit: visitRef.current }),
      );
    } catch {
      /* storage blocked */
    }
  }, [storageKey, ids, aliases, initialSeen]);

  useEffect(() => () => clearTimeout(sweepTimer.current), []);

  const persist = (next: ReadState) => {
    setState(next);
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ ...next, at: Date.now(), visit: visitRef.current ?? Date.now() }),
      );
    } catch {
      /* storage blocked */
    }
  };

  const isUnread = (id: string) => !!state && !sweep && !state.seen.includes(id);
  const unreadIds = ids.filter(isUnread);

  const [snapFor, setSnapFor] = useState<{ state: ReadState | null; ids: string[] }>({
    state: null,
    ids,
  });
  if (state && (snapFor.state !== state || snapFor.ids !== ids)) {
    setSnapFor({ state, ids });
    const unread = ids.filter((id) => !state.seen.includes(id));
    const cur = sessionNew;
    const added = cur ? unread.filter((id) => !cur.includes(id)) : unread;
    if (!cur) setSessionNew(unread);
    else if (added.length) setSessionNew([...added, ...cur]);
  }

  const lastNewIdx = sessionNew?.length ? Math.max(...sessionNew.map((id) => ids.indexOf(id))) : -1;

  const unreadRef = useRef(isUnread);
  useLayoutEffect(() => {
    unreadRef.current = isUnread;
  });
  const io = useRef<IntersectionObserver | null>(null);
  const timers = useRef(new Map<string, number>());

  useEffect(() => {
    const running = timers.current;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = (e.target as HTMLElement).dataset.id!;
          if (e.isIntersecting && e.intersectionRatio >= 0.6) {
            if (!running.has(id) && unreadRef.current(id)) {
              running.set(
                id,
                window.setTimeout(() => {
                  running.delete(id);
                  if (!nodes.current.has(id)) return;
                  setState((cur) => {
                    if (!cur || cur.seen.includes(id)) return cur;
                    const next = { seen: [...cur.seen, id] };
                    try {
                      localStorage.setItem(
                        storageKey,
                        JSON.stringify({
                          ...next,
                          at: Date.now(),
                          visit: visitRef.current ?? Date.now(),
                        }),
                      );
                    } catch {
                      /* storage blocked */
                    }
                    return next;
                  });
                }, dwell),
              );
            }
          } else if (running.has(id)) {
            clearTimeout(running.get(id));
            running.delete(id);
          }
        }
      },
      { root: scrollRoot?.current ?? null, threshold: [0, 0.6, 1] },
    );
    io.current = observer;
    nodes.current.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      io.current = null;
      running.forEach((t) => clearTimeout(t));
      running.clear();
    };
  }, [dwell, storageKey, scrollRoot]);

  const loaded = state !== null;
  useEffect(() => {
    const observer = io.current;
    if (!loaded || !observer) return;
    nodes.current.forEach((el) => {
      observer.unobserve(el);
      observer.observe(el);
    });
  }, [loaded]);

  const markAll = () => {
    if (!unreadIds.length) return;
    if (reduced) {
      persist({ seen: [...new Set([...(state?.seen ?? []), ...ids])] });
      setSessionNew([]);
      return;
    }
    const order = unreadIds;
    setSweep(order);
    clearTimeout(sweepTimer.current);
    sweepTimer.current = window.setTimeout(() => {
      persist({ seen: [...new Set([...(state?.seen ?? []), ...ids])] });
      setSessionNew([]);
      setSweep(null);
    }, 120 + order.length * 70 + 250);
  };

  const allTags = useMemo(() => {
    const found = new Map<string, { label: string; n: number }>();
    releases.forEach((r) =>
      uniqueTags(r.tags).forEach((label) => {
        const k = label.toLowerCase();
        const hit = found.get(k);
        if (hit) hit.n++;
        else found.set(k, { label, n: 1 });
      }),
    );
    const rank = (k: string) => ["new", "improved", "fixed"].indexOf(k);
    return [...found.entries()]
      .map(([k, v]) => [k, v.label, v.n] as const)
      .sort(([a, , na], [b, , nb]) => {
        const ra = rank(a);
        const rb = rank(b);
        if (ra >= 0 || rb >= 0) return (ra < 0 ? 99 : ra) - (rb < 0 ? 99 : rb);
        return nb - na || a.localeCompare(b);
      });
  }, [releases]);

  const visible = tag
    ? releases.filter((r) => r.tags?.some((t) => t.toLowerCase() === tag))
    : releases;
  const fmt = useMemo(
    () => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }),
    [locale],
  );
  const fmtDay = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
    [locale],
  );
  const count = sweep ? 0 : unreadIds.length;
  const sweepOrder = (id: string) => sweep?.indexOf(id) ?? 0;
  const chipCap = Math.max(1, Math.floor(Number.isFinite(maxFilters) ? maxFilters : 8));
  const folded = !allFilters && allTags.length > chipCap + 1;
  const shownTags = folded ? allTags.filter((e, i) => i < chipCap || e[0] === tag) : allTags;
  const hiddenTags = allTags.length - shownTags.length;

  if (!releases.length) {
    return (
      <section
        className={["brio-unread-changelog-root", className].filter(Boolean).join(" ")}
        data-rail={rail}
        data-empty=""
        style={style}
        aria-label={labels.region}
      >
        <div className="brio-unread-changelog-empty">
          <UiIcon name="page" size={16} />
          <span>{labels.empty}</span>
        </div>
      </section>
    );
  }

  return (
    <section
      className={["brio-unread-changelog-root", className].filter(Boolean).join(" ")}
      data-rail={rail}
      style={style}
      aria-label={labels.region}
    >
      <header className="brio-unread-changelog-head">
        <div className="brio-unread-changelog-status" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            {!state ? null : count > 0 ? (
              <motion.span
                key="new"
                className="brio-unread-changelog-status-line"
                initial={reduced ? { opacity: 0 } : { y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={reduced ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
              >
                <i className="brio-unread-changelog-pulse" aria-hidden />
                <span className="brio-unread-changelog-status-text">
                  <Roll value={count} reduced={reduced} />
                  <span className="brio-unread-changelog-sr">{count}</span>
                  {` ${labels.newSince}`}
                </span>
              </motion.span>
            ) : (
              <motion.span
                key="caught"
                className="brio-unread-changelog-status-line"
                initial={reduced ? { opacity: 0 } : { y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={reduced ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
                transition={{ duration: 0.28, ease: EASE_OUT, delay: reduced ? 0 : 0.15 }}
              >
                <UiIcon name="check-circle" size={16} className="brio-unread-changelog-ok" />
                <span className="brio-unread-changelog-status-text">{labels.caughtUp}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <AnimatePresence initial={false}>
          {state && count > 0 && (
            <motion.button
              type="button"
              className="brio-unread-changelog-markall"
              onClick={markAll}
              title={labels.markAll}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              whileTap={reduced ? undefined : { scale: 0.96 }}
            >
              <UiIcon name="double-check" size={15} />
              <span className="brio-unread-changelog-markall-label">{labels.markAll}</span>
            </motion.button>
          )}
        </AnimatePresence>
      </header>

      {filters && allTags.length > 0 && (
        <div className="brio-unread-changelog-filters" role="group" aria-label={labels.filters}>
          {[null, ...shownTags].map((entry) => {
            const t = entry ? entry[0] : null;
            const on = tag === t;
            const n = entry ? entry[2] : releases.length;
            const text = entry ? labels.tag(entry[1]) : labels.all;
            return (
              <button
                key={t ?? "\u0000all"}
                type="button"
                aria-pressed={on}
                className="brio-unread-changelog-chip"
                title={text.length > 24 ? text : undefined}
                onClick={() => setTag(t)}
              >
                {on && (
                  <motion.span
                    layoutId={`brio-unread-changelog-${uid}-chip`}
                    className="brio-unread-changelog-chip-bg"
                    transition={
                      reduced ? { duration: 0 } : { type: "spring", visualDuration: 0.3, bounce: 0.2 }
                    }
                  />
                )}
                <UiIcon
                  name={t ? tagIcon(t) : "view-grid"}
                  size={14}
                  className="brio-unread-changelog-chip-icon"
                />
                <span className="brio-unread-changelog-chip-label">{text}</span>
                <span className="brio-unread-changelog-chip-n">{n}</span>
              </button>
            );
          })}
          {(folded || allFilters) && allTags.length > chipCap + 1 && (
            <button
              type="button"
              className="brio-unread-changelog-chip brio-unread-changelog-chip-more"
              aria-expanded={!folded}
              onClick={() => setAllFilters(!allFilters)}
            >
              <UiIcon
                name="nav-arrow-down"
                size={14}
                className="brio-unread-changelog-chip-icon"
              />
              <span className="brio-unread-changelog-chip-label">
                {folded ? labels.moreFilters(hiddenTags) : labels.fewerFilters}
              </span>
            </button>
          )}
        </div>
      )}

      <ol className="brio-unread-changelog-list">
        <AnimatePresence initial={false}>
          {visible.map((r) => {
            const id = idOf(r);
            const unread = isUnread(id);
            const idx = ids.indexOf(id);
            const dateText = formatDate(r.date, fmtDay, fmt);
            const tags = uniqueTags(r.tags);
            return [
              <motion.li
                key={id}
                ref={(el) => {
                  const prev = nodes.current.get(id);
                  if (el) {
                    if (prev !== el) {
                      if (prev) io.current?.unobserve(prev);
                      nodes.current.set(id, el);
                      io.current?.observe(el);
                    }
                  } else if (prev) {
                    io.current?.unobserve(prev);
                    nodes.current.delete(id);
                  }
                }}
                data-id={id}
                id={`${anchorPrefix}${id}`}
                className="brio-unread-changelog-rel"
                data-unread={unread || undefined}
                initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: 0.34, ease: [0.32, 0.72, 0, 1] }}
              >
                <div className="brio-unread-changelog-mark">
                  <a
                    className="brio-unread-changelog-version"
                    href={`#${anchorPrefix}${id}`}
                    onClick={(e) => e.preventDefault()}
                    title={versionLabel(r.version).length > 8 ? versionLabel(r.version) : undefined}
                  >
                    {versionLabel(r.version)}
                  </a>
                  {dateText !== null && <time dateTime={r.date}>{dateText}</time>}
                  {!tag && lastNewIdx < ids.length - 1 && sessionNew?.includes(id) && (
                    <span className="brio-unread-changelog-fresh">{labels.newToYou}</span>
                  )}
                </div>
                <article
                  className="brio-unread-changelog-entry"
                  aria-labelledby={`brio-cl-${uid}-${id}-title`}
                >
                  <h3 className="brio-unread-changelog-title" id={`brio-cl-${uid}-${id}-title`}>
                    <AnimatePresence initial={false}>
                      {(unread || sweep?.includes(id)) && (
                        <motion.span
                          key="dot"
                          className="brio-unread-changelog-dot"
                          initial={reduced ? { opacity: 0 } : { scale: 0 }}
                          animate={
                            sweep && !reduced ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }
                          }
                          exit={reduced ? { opacity: 0 } : { scale: 0, opacity: 0 }}
                          transition={
                            sweep && !reduced
                              ? {
                                  duration: 0.22,
                                  ease: EASE_OUT,
                                  delay: 0.08 + Math.min(sweepOrder(id), 10) * 0.07,
                                }
                              : { type: "spring", visualDuration: 0.3, bounce: 0.4 }
                          }
                        >
                          <span className="brio-unread-changelog-sr">{labels.unread} </span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <span className="brio-unread-changelog-title-text" dir="auto">
                      {r.title}
                    </span>
                  </h3>
                  {tags.length > 0 && (
                    <p className="brio-unread-changelog-tags">
                      {tags.map((t) => (
                        <span
                          key={t}
                          className="brio-unread-changelog-tag"
                          data-tone={TAG_TONE[t.toLowerCase()] ?? "other"}
                          title={labels.tag(t).length > 20 ? labels.tag(t) : undefined}
                        >
                          <UiIcon name={tagIcon(t)} size={11} />
                          <span className="brio-unread-changelog-tag-text" dir="auto">
                            {labels.tag(t)}
                          </span>
                        </span>
                      ))}
                    </p>
                  )}
                  {r.body && (
                    <div className="brio-unread-changelog-body" dir="auto">
                      {r.body}
                    </div>
                  )}
                </article>
              </motion.li>,
              !tag && idx === lastNewIdx && idx < ids.length - 1 && (
                <motion.li
                  key={`${id}-divider`}
                  className="brio-unread-changelog-divider"
                  aria-hidden
                  initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                >
                  <span>
                    <span className="brio-unread-changelog-divider-text">
                      {labels.sinceLastVisit}
                      {lastVisit ? ` · ${fmt.format(new Date(lastVisit))}` : ""}
                    </span>
                  </span>
                </motion.li>
              ),
            ];
          })}
        </AnimatePresence>
      </ol>
    </section>
  );
}

const INITIAL_RELEASES: Release[] = [
  {
    version: "2.4.0",
    date: "2026-10-18",
    title: "Webhook delivery replay & live trace inspector",
    tags: ["New", "API"],
    body: (
      <p>
        Inspect failed webhook deliveries with full request headers and replay individual events
        directly from the activity stream without re-triggering upstream jobs.
      </p>
    ),
  },
  {
    version: "2.3.4",
    date: "2026-10-14",
    title: "Faster workspace search across archived threads",
    tags: ["Improved"],
    body: (
      <p>
        Incremental trigram indexing cuts p95 query latency from 190ms to 28ms when filtering
        high-volume audit streams.
      </p>
    ),
  },
  {
    version: "2.3.1",
    date: "2026-10-11",
    title: "Prevent duplicate digest emails on DST transition",
    tags: ["Fixed"],
    body: (
      <p>
        Scheduled morning digests now anchor on IANA timezone boundaries instead of fixed 24-hour
        offsets.
      </p>
    ),
  },
  {
    version: "2.2.0",
    date: "2026-10-02",
    title: "Per-channel notification rules and quiet hours",
    tags: ["New", "Improved"],
    body: (
      <p>
        Mute non-urgent build updates overnight while still letting paging alerts and security
        mentions break through.
      </p>
    ),
  },
  {
    version: "2.1.2",
    date: "2026-09-24",
    title: "Stabilized keyboard navigation inside nested menus",
    tags: ["Fixed"],
    body: (
      <p>
        Fixed focus restoration when closing secondary filter popovers via Escape on Safari and
        Firefox.
      </p>
    ),
  },
];

const EXTRA_RELEASES: Release[] = [
  {
    version: "2.5.0",
    date: "2026-10-22",
    title: "Automatic digest grouping by project & owner",
    tags: ["New"],
    body: (
      <p>
        Related deployment and PR notifications now collapse into a single expandable summary card.
      </p>
    ),
  },
  {
    version: "2.5.1",
    date: "2026-10-24",
    title: "Lower memory overhead for long-running SSE tabs",
    tags: ["Improved", "Fixed"],
    body: (
      <p>
        Bounded client event buffers so tabs left open overnight stay under 12MB heap footprint.
      </p>
    ),
  },
];

const RAIL_VARIANTS = [
  { key: "tape", label: "Tape 刻度轨" },
  { key: "line", label: "Line 细线轨" },
] as const;

const SEED_VISIT_TS = Date.parse("2026-10-08T09:00:00Z");

function seedDemoStorage(key: string) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        seen: ["v2-3-1", "v2-2-0", "v2-1-2"],
        at: SEED_VISIT_TS,
        visit: SEED_VISIT_TS,
      }),
    );
    sessionStorage.removeItem(`${key}:last-visit`);
  } catch {
    /* storage blocked */
  }
}

export default function BrioUnreadChangelogDemo() {
  const [rail, setRail] = useState<"tape" | "line">("tape");
  const [runId, setRunId] = useState(0);
  const [releases, setReleases] = useState<Release[]>(INITIAL_RELEASES);
  const extraIdxRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const storageKey = useMemo(() => {
    const key = `brio-unread-changelog-demo-v1-${runId}`;
    seedDemoStorage(key);
    return key;
  }, [runId]);

  const pushRelease = () => {
    const idx = extraIdxRef.current++;
    const template = EXTRA_RELEASES[idx % EXTRA_RELEASES.length]!;
    const version = idx < EXTRA_RELEASES.length ? template.version : `2.6.${idx - EXTRA_RELEASES.length}`;
    setReleases((prev) => [
      {
        ...template,
        version,
        id: `v-${runId}-${idx}-${version.replace(/[^a-zA-Z0-9]+/g, "-")}`,
      },
      ...prev,
    ]);
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReset = () => {
    extraIdxRef.current = 0;
    setReleases(INITIAL_RELEASES);
    setRunId((k) => k + 1);
    scrollRef.current?.scrollTo({ top: 0, behavior: "auto" });
  };

  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={RAIL_VARIANTS}
          value={rail}
          onChange={setRail}
          ariaLabel="时间轴轨道样式"
        />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={pushRelease}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground/85 transition-colors hover:bg-muted"
          >
            <Plus className="size-3" />
            新版本
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            重置未读
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="max-h-[480px] overflow-y-auto rounded-2xl border border-border/70 bg-[#fbf8f1] p-5 shadow-xs dark:bg-[#161513]"
      >
        <Changelog
          key={storageKey}
          releases={releases}
          storageKey={storageKey}
          anchorPrefix="brio-cl-"
          rail={rail}
          dwell={3000}
          locale="en-US"
          scrollRoot={scrollRef}
        />
      </div>

      <p className="text-center text-xs text-muted-foreground">
        在单条未读更新停留 3 秒自动消退圆点；点击标签筛选或「Mark all as read」查看自上而下扫除动效
      </p>
    </div>
  );
}
