// 原文件：Beamline UI components/command-menu/command-menu.tsx（MIT），连同它用到的 _shared/match、_shared/glide、_shared/use-open-from、
// hooks/use-height-morph、kbd、skeleton 一起并进这一个文件。移植改动：
// - Beamline 运行时（UIRoot、i18n useMessages、usePortalContainer、useMotionTokens、useComponentDefaults）全删：文案用原 messages.ts 的英文，
//   时长取 look 的默认值（standard 200ms 等），平台判断直接读 navigator；
// - look 包（m-overlay / m-control / rounded-window / text-ink 等）换成同目录 beamline-command-menu.css 里手写的等效类；
// - CommandMenu 的 Radix Dialog 换成关在 Demo 框里的 absolute 遮罩 + 弹层（不 portal、不锁滚动），保留「点按钮打开时从按钮长出来、⌘K 打开时原地出现」；
//   ⌘K 不挂 window，由 Demo 框的 onKeyDown 调；
// - Kbd 只保留静态显示（原作的 live 按键高亮需要挂 window 键盘监听，命令面板里也没开）。
import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { ArrowLeft, ChevronRight, CornerDownLeft, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CommandItem {
  id: string;
  label: string;
  /** Items with the same group are listed under one heading, in first-seen order. */
  group?: string;
  icon?: ReactNode;
  /** Shown as keycaps: "⌘N" is a combination, "G A" a sequence (G, then A). The app binds the keys. */
  shortcut?: string;
  /** Other words that should find it: "invoice" finds Billing. */
  keywords?: string[];
  /** A second line, muted. */
  description?: string;
  disabled?: boolean;
  /** A page of further items; choosing this item opens it. */
  children?: CommandItem[];
  /** Runs when chosen; the palette's onSelect runs too. */
  onSelect?: () => void;
}

const MESSAGES = {
  placeholder: "Search commands",
  label: "Command menu",
  backFrom: (label: string) => `Back from ${label}`,
  search: (value: string) => `Search ${value}`,
  noCommandsMatch: (query: string) => `No commands match “${query}”.`,
  move: "Move",
  open: "Open",
  run: "Run",
  previous: "Back",
  close: "Close",
};

/* ── match (components/_shared/match.tsx) ── */

/** How well `label` (and its keywords) answers `query`: label start 100, word start 80, anywhere 60, keyword 45,
 *  every word of a several-word query found across label, keywords and description 40 (50 when one starts the label),
 *  description 30, letters in order 15, no match 0. An empty query matches everything with 1. */
function rank(query: string, label: string, keywords?: string[], description?: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const l = label.toLowerCase();
  const at = l.indexOf(q);
  if (at === 0) return 100 - l.length / 100;
  if (at > 0 && /[\s\-/(_.]/.test(l[at - 1])) return 80;
  if (at > 0) return 60;
  if (keywords?.some((k) => k.toLowerCase().includes(q))) return 45;
  const words = q.split(/\s+/);
  if (words.length > 1) {
    const hay = [l, ...(keywords ?? []).map((k) => k.toLowerCase()), description?.toLowerCase() ?? ""];
    if (words.every((w) => hay.some((h) => h.includes(w)))) return words.some((w) => l.startsWith(w)) ? 50 : 40;
  }
  if (description?.toLowerCase().includes(q)) return 30;
  let i = 0;
  for (const ch of l) if (ch === q[i]) i++;
  return i === q.length ? 15 : 0;
}

/** The label with the matched run emphasised. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}

/* ── Kbd (components/kbd/kbd.tsx, static) ── */

const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform);
const MAP_MAC: Record<string, string> = { mod: "⌘", cmd: "⌘", ctrl: "⌃", alt: "⌥", option: "⌥", shift: "⇧", enter: "↵", backspace: "⌫", esc: "Esc", tab: "⇥", up: "↑", down: "↓", left: "←", right: "→", space: "Space" };
const MAP_PC: Record<string, string> = { mod: "Ctrl", cmd: "Ctrl", ctrl: "Ctrl", alt: "Alt", option: "Alt", shift: "Shift", enter: "Enter", backspace: "Backspace", esc: "Esc", tab: "Tab", up: "↑", down: "↓", left: "←", right: "→", space: "Space" };
const SPOKEN: Record<string, string> = { "⌘": "Command", "⌃": "Control", "⌥": "Option", "⇧": "Shift", "↵": "Enter", "⌫": "Backspace", "⇥": "Tab", "↑": "Up", "↓": "Down", "←": "Left", "→": "Right" };

export function Kbd({ keys, children, className }: { keys?: string[]; children?: ReactNode; className?: string }) {
  const map = isMac() ? MAP_MAC : MAP_PC;
  const parts: string[][] = [[]];
  for (const k of keys ?? []) {
    if (k.toLowerCase() === "then") parts.push([]);
    else parts[parts.length - 1].push(k);
  }
  const steps = parts.filter((s) => s.length > 0);
  const label = (k: string) => map[k.toLowerCase()] ?? (k.length === 1 ? k.toUpperCase() : k);
  const face = (k: ReactNode) =>
    typeof k === "string" && SPOKEN[k] ? (
      <>
        <span aria-hidden>{k}</span>
        <span className="sr-only">{SPOKEN[k]}</span>
      </>
    ) : (
      k
    );
  const cap = "bl-cmd-cap bl-cmd-control";
  return (
    <kbd data-slot="kbd" className={cn("bl-cmd-keys", className)}>
      {keys ? (
        steps.map((step, s) => (
          <Fragment key={s}>
            {s > 0 && (
              <span data-slot="kbd-then" className="bl-cmd-then">
                then
              </span>
            )}
            {step.map((k, i) => (
              <span data-slot="kbd-cap" key={i} className={cap}>
                {face(label(k))}
              </span>
            ))}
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

/* ── GlidePlate (components/_shared/glide.tsx) ── */

function GlidePlate({ list, selector, reset }: { list: RefObject<HTMLElement | null>; selector: string | null; reset?: unknown }) {
  const [plate, setPlate] = useState<{ y: number; h: number; jump: boolean } | null>(null);
  const lastReset = useRef(reset);
  const self = useRef<HTMLSpanElement>(null);
  // every render on purpose; setPlate bails out when unchanged
  useLayoutEffect(() => {
    const host = list.current ?? self.current?.parentElement;
    const row = selector ? host?.querySelector<HTMLElement>(selector) : null;
    const fresh = lastReset.current !== reset;
    lastReset.current = reset;
    if (!row) {
      setPlate((p) => (p && p.h ? { ...p, h: 0 } : p));
      return;
    }
    const y = row.offsetTop,
      h = row.offsetHeight;
    setPlate((p) => (p && p.y === y && p.h === h && !fresh ? p : { y, h, jump: fresh || !p?.h }));
  });
  return (
    <span
      ref={self}
      aria-hidden
      data-slot="list-highlight"
      className="bl-cmd-glide"
      data-on={plate?.h ? "" : undefined}
      data-jump={plate?.jump ? "" : undefined}
      style={!plate ? undefined : { transform: `translateY(${plate.y}px)`, height: plate.h || undefined }}
    />
  );
}

/* ── useHeightMorph (hooks/use-height-morph.ts; duration "standard" = 200ms, ease default) ── */

function useHeightMorph(ref: RefObject<HTMLElement | null>, key: unknown, ms = 200) {
  const last = useRef<number | null>(null);
  const easing = useRef<Animation | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      if (!easing.current) last.current = el.getBoundingClientRect().height;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = easing.current ? el.getBoundingClientRect().height : last.current;
    easing.current?.cancel();
    easing.current = null;
    const to = el.getBoundingClientRect().height;
    last.current = to;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (from === null || Math.abs(from - to) < 0.5 || reduced) return;
    el.style.setProperty("overflow-clip-margin", "8px");
    const animation = el.animate(
      [
        { height: `${from}px`, overflow: "clip" },
        { height: `${to}px`, overflow: "clip" },
      ],
      { duration: ms, easing: "cubic-bezier(0.42, 0, 0.58, 1)" },
    );
    easing.current = animation;
    void animation.finished.then(
      () => {
        if (easing.current !== animation) return;
        easing.current = null;
        last.current = el.getBoundingClientRect().height;
      },
      () => {},
    );
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps -- eases on a change of the step it stands for
}

/* ── CommandPalette ── */

export interface CommandPaletteProps {
  items: CommandItem[];
  placeholder?: string;
  onSelect?: (item: CommandItem) => void;
  onClose?: () => void;
  label?: string;
  emptyText?: (query: string) => ReactNode;
  onQueryChange?: (query: string) => void;
  loading?: boolean;
  /** 移植：Demo 默认打开那次不抢焦点 */
  autoFocus?: boolean;
  style?: CSSProperties;
  className?: string;
}

// "⌘N" is a combination (one step); a space separates the steps of a sequence: "G A" is G, then A
const keysOf = (shortcut: string) =>
  shortcut
    .split(" ")
    .filter(Boolean)
    .flatMap((part, i) => [...(i > 0 ? ["then"] : []), ...(/^[⌘⇧⌥⌃]/.test(part) ? [...part] : [part])]);

/**
 * A search-first list of every action: type to filter, ↑ ↓ to move, Enter to run. An item with children opens a page;
 * Backspace on an empty field goes back. Inline here; CommandMenu puts it in a ⌘K dialog.
 */
export function CommandPalette({
  items,
  placeholder = MESSAGES.placeholder,
  onSelect,
  onClose,
  label = MESSAGES.label,
  emptyText,
  onQueryChange,
  loading = false,
  autoFocus = false,
  className,
  style,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [pages, setPages] = useState<CommandItem[]>([]);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const rows = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  // a page change slides the rows in from the side they come from and eases the palette to its new height
  const pageMove = useRef<{ dir: "forward" | "back" } | null>(null);
  const viaKeyboard = useRef(false);
  const id = useId();
  const page = pages.at(-1);
  const q = query.trim().toLowerCase();

  useEffect(() => {
    if (autoFocus) input.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  const groups = useMemo(() => {
    const ranked = (page?.children ?? items)
      .map((item, order) => ({ item, s: rank(q, item.label, item.keywords, item.description), order }))
      .filter((r) => r.s > 0);
    if (q) ranked.sort((a, b) => b.s - a.s || a.order - b.order);
    const map = new Map<string, CommandItem[]>();
    for (const { item } of ranked) {
      const g = item.group ?? "";
      map.set(g, [...(map.get(g) ?? []), item]);
    }
    return [...map.entries()];
  }, [items, page, q]);
  const flat = groups.flatMap(([, g]) => g);
  const exposesList = loading || flat.length > 0;
  const current = flat[Math.min(active, flat.length - 1)];

  useEffect(() => {
    setActive(
      Math.max(
        0,
        flat.findIndex((i) => !i.disabled),
      ),
    );
  }, [q, page]); // eslint-disable-line react-hooks/exhaustive-deps -- reset only when the list's question changes
  useEffect(() => {
    if (!viaKeyboard.current || !current) return;
    // 移植：原作 scrollIntoView({block:"nearest"})，这里只滚列表自己，不带动页面
    const el = list.current;
    const row = el?.querySelector<HTMLElement>(`[data-command-id="${CSS.escape(current.id)}"]`);
    if (!el || !row) return;
    const top = row.offsetTop + (rows.current?.offsetTop ?? 0);
    if (top < el.scrollTop) el.scrollTop = top - 6;
    else if (top + row.offsetHeight > el.scrollTop + el.clientHeight) el.scrollTop = top + row.offsetHeight - el.clientHeight + 6;
  }, [current]);

  // a page change eases the menu to the new page's height in place
  useHeightMorph(root, page, 200);
  const turnPage = (dir: "forward" | "back") => {
    pageMove.current = { dir };
  };

  const choose = (item: CommandItem | undefined) => {
    if (!item || item.disabled) return;
    if (item.children?.length) {
      turnPage("forward");
      setPages((p) => [...p, item]);
      setQuery("");
      onQueryChange?.("");
      input.current?.focus();
      return;
    }
    item.onSelect?.();
    onSelect?.(item);
  };
  const back = () => {
    turnPage("back");
    setPages((p) => p.slice(0, -1));
    setQuery("");
    onQueryChange?.("");
    input.current?.focus();
  };
  const move = (delta: number) => {
    if (!flat.length) return;
    viaKeyboard.current = true;
    let next = active;
    for (let n = 0; n < flat.length; n++) {
      next = (next + delta + flat.length) % flat.length;
      if (!flat[next].disabled) break;
    }
    setActive(next);
  };

  return (
    <div
      data-slot="command-palette"
      ref={root}
      style={style}
      className={cn("bl-cmd-palette bl-cmd-overlay", className)}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          move(1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          move(-1);
        } else if (e.key === "Home" && !query) {
          e.preventDefault();
          viaKeyboard.current = true;
          setActive(0);
        } else if (e.key === "End" && !query) {
          e.preventDefault();
          viaKeyboard.current = true;
          setActive(flat.length - 1);
        } else if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) {
          e.preventDefault();
          choose(current);
        } else if (e.key === "Backspace" && !query && page) {
          e.preventDefault();
          back();
        } else if (e.key === "Escape") {
          e.preventDefault();
          if (page) back();
          else onClose?.();
        }
      }}
      // 移植：Demo 默认打开时焦点不在面板里，第一次点面板时交给输入框（原作打开时焦点必在输入框）
      onPointerDown={(e) => {
        if (e.target !== input.current && !(e.target instanceof HTMLButtonElement)) {
          if (document.activeElement !== input.current) input.current?.focus({ preventScroll: true });
        }
      }}
    >
      <div data-slot="command-menu-field" data-busy={loading ? "" : undefined} className="bl-cmd-field">
        {page ? (
          <button
            data-slot="command-menu-back"
            type="button"
            onClick={back}
            aria-label={MESSAGES.backFrom(page.label)}
            className="bl-cmd-chip bl-cmd-control"
          >
            <ArrowLeft className="size-3.5 shrink-0" />
            <span className="truncate">{page.label}</span>
          </button>
        ) : (
          <Search className="bl-cmd-search-icon" />
        )}
        <input
          data-slot="command-menu-input"
          ref={input}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            onQueryChange?.(e.target.value);
          }}
          placeholder={page ? MESSAGES.search(page.label.replace(/…$/, "")) : placeholder}
          role="combobox"
          aria-expanded={exposesList}
          aria-controls={exposesList ? `${id}-list` : undefined}
          aria-activedescendant={current ? `${id}-${current.id}` : undefined}
          aria-label={label}
          autoComplete="off"
          spellCheck={false}
          className="bl-cmd-input"
        />
      </div>
      <div
        data-slot="command-menu-list"
        ref={list}
        id={`${id}-list`}
        role={exposesList ? "listbox" : undefined}
        aria-label={exposesList ? (page?.label ?? label) : undefined}
        aria-busy={loading || undefined}
        className="bl-cmd-list"
        onPointerMove={() => {
          viaKeyboard.current = false;
        }}
      >
        <div ref={rows} key={pages.length} data-slot="command-menu-page" data-dir={pageMove.current?.dir} className="bl-cmd-page">
          <GlidePlate
            list={rows}
            selector={current ? '[data-slot="command-menu-option"][data-active]' : null}
            reset={`${pages.length}|${q}`}
          />
          {flat.length === 0 && loading && (
            <div data-slot="command-menu-loading" aria-hidden className="grid gap-1 p-1">
              {[60, 44, 52].map((w) => (
                <span key={w} className="flex h-9 items-center gap-2 px-2">
                  <span className="bl-cmd-sheen size-4 shrink-0" />
                  <span className="bl-cmd-sheen h-2.5" style={{ width: `${w}%` }} />
                </span>
              ))}
            </div>
          )}
          {flat.length === 0 && !loading && (
            <div data-slot="command-menu-empty" role="status" className="bl-cmd-empty">
              {emptyText ? emptyText(query) : MESSAGES.noCommandsMatch(query)}
            </div>
          )}
          {groups.map(([group, groupItems]) => (
            <Fragment key={group}>
              {group && (
                <div data-slot="command-menu-heading" role="presentation" className="bl-cmd-heading">
                  {group}
                </div>
              )}
              {groupItems.map((item) => {
                const index = flat.indexOf(item);
                const on = index === active;
                return (
                  <div
                    data-slot="command-menu-option"
                    key={item.id}
                    id={`${id}-${item.id}`}
                    role="option"
                    aria-selected={on}
                    aria-disabled={item.disabled || undefined}
                    data-command-id={item.id}
                    data-active={on ? "" : undefined}
                    data-disabled={item.disabled ? "" : undefined}
                    className="bl-cmd-item"
                    onPointerMove={() => {
                      if (!on && !item.disabled) setActive(index);
                    }}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => choose(item)}
                  >
                    {item.icon}
                    <span data-slot="command-menu-text" className="bl-cmd-text">
                      <span data-slot="command-menu-label" className="bl-cmd-label">
                        <Highlight text={item.label} query={q} />
                      </span>
                      {item.description && (
                        <span data-slot="command-menu-description" className="bl-cmd-description">
                          {item.description}
                        </span>
                      )}
                    </span>
                    <span data-slot="command-menu-meta" className="bl-cmd-meta">
                      {item.shortcut && <Kbd keys={keysOf(item.shortcut)} />}
                      {item.children?.length ? <ChevronRight className="bl-cmd-chevron" /> : null}
                    </span>
                  </div>
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>
      <div data-slot="command-menu-hints" aria-hidden className="bl-cmd-hints">
        <span className="bl-cmd-hint-move">
          <Kbd keys={["↑"]} />
          <Kbd keys={["↓"]} />
          {MESSAGES.move}
        </span>
        <span>
          <Kbd>
            <CornerDownLeft className="size-2.5" />
          </Kbd>
          {current?.children?.length ? MESSAGES.open : MESSAGES.run}
        </span>
        <span>
          <Kbd keys={[page ? "⌫" : "esc"]} />
          {page ? MESSAGES.previous : MESSAGES.close}
        </span>
      </div>
    </div>
  );
}

/* ── CommandMenu: the palette in a dialog, kept inside the demo frame ── */

export interface CommandMenuProps extends Omit<CommandPaletteProps, "onClose" | "autoFocus"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 移植（use-open-from）：打开它的元素；有就从它长出来、关回它，没有（⌘K）就原地出现 */
  openFrom?: HTMLElement | null;
  autoFocus?: boolean;
}

/** The palette in a dialog. It closes after running an item. */
export function CommandMenu({ open, onOpenChange, openFrom, autoFocus = true, onSelect, ...palette }: CommandMenuProps) {
  // keep it mounted for the exit animation (Radix Presence in the original)
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  const dialog = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  // use-open-from: start as the opener's box, offset back onto it, and grow to its own place
  useLayoutEffect(() => {
    const el = dialog.current;
    if (!open || !el) return;
    const active = document.activeElement;
    returnTo.current = openFrom ?? (active instanceof HTMLElement && !el.contains(active) ? active : null);
    delete el.dataset.openFrom;
    if (!openFrom) return;
    const from = openFrom.getBoundingClientRect();
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (!w || !h || !from.width || !from.height) return;
    const r = el.getBoundingClientRect();
    const left = r.left + r.width / 2 - w / 2;
    const top = r.top + r.height / 2 - h / 2;
    el.style.setProperty("--from-x", `${from.left - left}px`);
    el.style.setProperty("--from-y", `${from.top - top}px`);
    el.style.setProperty("--from-t", "0px");
    el.style.setProperty("--from-l", "0px");
    el.style.setProperty("--from-r", `${Math.max(0, w - from.width)}px`);
    el.style.setProperty("--from-b", `${Math.max(0, h - from.height)}px`);
    el.dataset.openFrom = "";
  }, [open, present]); // eslint-disable-line react-hooks/exhaustive-deps

  // focus goes back to what opened it
  useEffect(() => {
    if (open) return;
    const el = dialog.current;
    if (el?.contains(document.activeElement) || document.activeElement === document.body) {
      returnTo.current?.focus({ preventScroll: true });
    }
  }, [open]);

  if (!present) return null;
  const state = open ? "open" : "closed";
  return (
    <>
      <div data-slot="command-menu-scrim" data-state={state} className="bl-cmd-scrim" onClick={() => onOpenChange(false)} />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label={palette.label ?? MESSAGES.label}
        data-slot="command-menu"
        data-state={state}
        className="bl-cmd-dialog"
        onAnimationEnd={(e) => {
          if (!open && e.target === e.currentTarget) setPresent(false);
        }}
      >
        <CommandPalette
          {...palette}
          autoFocus={open && autoFocus}
          onSelect={(item) => {
            onSelect?.(item);
            onOpenChange(false);
          }}
          onClose={() => onOpenChange(false)}
        />
      </div>
    </>
  );
}
