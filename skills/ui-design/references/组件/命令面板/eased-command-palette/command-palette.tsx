// 来源：Eased command-palette/command-palette.tsx（https://eased.dev/r/command-palette.json）+ overlay-core / scroll-fade 里用到的部分，MIT
// 移植改动：
// - 全局热键：原作在 window 上监听 ⌘K、全页只认第一个挂载的面板；这里改为监听传入的 container（Demo 框）上的 keydown，只在焦点在框内时生效，去掉「热键归属」那套全局登记
// - Dialog 改为非模态（不锁页面滚动、不把框外设为 inert），portal 进 Demo 框；Backdrop / Viewport 的 fixed 改 absolute，pt-[15vh] 改 pt-12（框只有 520px 高）
// - 非模态下 Base UI 会在框外点击、焦点离开、页面任意处按 Esc 时关闭，这里只放行框内的点击和焦点在框内时的 Esc
// - 新增 initialFocus 透传：Demo 默认打开时不抢焦点
// - Eased 的 Tailwind 主题名（bg-surface-raised、text-ui-sm、rounded-surface、radius-nested、reduced:、hover-fine: 等）改写成直接读 --eased-* 变量的任意值写法
"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
  type RefObject,
} from "react";
import { Kbd } from "./kbd";

/* ---------------------------------------------------------- 平台（lib/platform） ---------- */

const subscribeNoop = () => () => {};
const isMacPlatform = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export function useIsMac() {
  return useSyncExternalStore(subscribeNoop, isMacPlatform, () => true);
}

export function modKey(mac: boolean) {
  return mac ? "⌘" : "Ctrl";
}

/** True when a key event lands in a text field（lib/dom） */
function isEditable(t: EventTarget | null) {
  return t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
}

/* ------------------------------------------- 滚动渐隐（_primitives/scroll-fade） ---------- */

const EDGE_VARS = ["--scroll-area-overflow-y-start", "--scroll-area-overflow-y-end"] as const;

function scrollFadeMask(size = 20): CSSProperties {
  const [start, end] = EDGE_VARS;
  const image = `linear-gradient(to bottom, transparent, #000 min(${size}px, var(${start}, 0px)), #000 calc(100% - min(${size}px, var(${end}, 0px))), transparent)`;
  return { maskImage: image, WebkitMaskImage: image, maskRepeat: "no-repeat" } as CSSProperties;
}

function observeScrollContent(el: HTMLElement, update: () => void) {
  const ro = new ResizeObserver(update);
  ro.observe(el);
  for (const child of el.children) ro.observe(child);
  const mo = new MutationObserver((records) => {
    for (const r of records) for (const node of r.addedNodes) if (node instanceof Element) ro.observe(node);
    update();
  });
  mo.observe(el, { childList: true });
  return () => {
    ro.disconnect();
    mo.disconnect();
  };
}

function useScrollEdges(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const top = el.scrollTop;
      el.style.setProperty(EDGE_VARS[0], `${Math.max(0, top)}px`);
      el.style.setProperty(EDGE_VARS[1], `${Math.max(0, el.scrollHeight - el.clientHeight - top)}px`);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const unobserve = observeScrollContent(el, update);
    return () => {
      el.removeEventListener("scroll", update);
      unobserve();
    };
  }, [ref]);
}

/* -------------------------------------------- 浮层公共样式（_primitives/overlay-core） ---------- */

const MODAL_MOTION = [
  "[--em-y:8px] [--em-s:0.96] [--em-in:var(--eased-duration-spring-smooth)] [--em-fade:200ms] [--em-out:160ms]",
  "[transition-property:opacity,translate,scale] [transition-duration:var(--em-fade),var(--em-in),var(--em-in)] [transition-timing-function:var(--eased-ease-enter),var(--eased-spring-smooth),var(--eased-spring-smooth)]",
  "data-starting-style:opacity-0 data-starting-style:[translate:0_var(--em-y)] data-starting-style:[scale:var(--em-s)]",
  "data-ending-style:opacity-0 data-ending-style:[translate:0_calc(var(--em-y)*0.5)] data-ending-style:[scale:calc(0.5_+_var(--em-s)*0.5)] data-ending-style:[transition-duration:var(--em-out)] data-ending-style:[transition-timing-function:var(--eased-ease-standard)]",
  "data-nested-dialog-open:[translate:0_calc(var(--nested-dialogs)*-16px)] data-nested-dialog-open:[scale:calc(1_-_var(--nested-dialogs)*0.05)]",
  "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-(--eased-scrim) after:opacity-0 after:[transition:opacity_var(--eased-duration-standard)_var(--eased-ease-standard)] data-nested-dialog-open:after:opacity-50",
  "data-instant:[--em-in:0ms] data-instant:[--em-fade:0ms]",
  "motion-reduce:[--em-y:0px] motion-reduce:[--em-s:1] motion-reduce:[--em-in:0ms] motion-reduce:[--em-fade:var(--eased-duration-instant)] motion-reduce:[--em-out:var(--eased-duration-instant)] motion-reduce:data-nested-dialog-open:[translate:0] motion-reduce:data-nested-dialog-open:[scale:1]",
].join(" ");

const modalSurface =
  "relative flex flex-col border border-(--eased-line) bg-(--eased-surface-raised) text-[0.875rem]/[1.45] tracking-[-0.006em] text-(--eased-text) shadow-(--eased-shadow-overlay) outline-none rounded-(--eased-radius-surface) [--radius-outer:var(--eased-radius-surface)] [--pad:24px] max-sm:[--pad:20px]";

const backdropClass =
  "absolute inset-0 z-50 bg-(--eased-scrim) backdrop-blur-[7px] [transition:opacity_var(--eased-duration-standard)_var(--eased-ease-enter)] data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:[transition-duration:var(--eased-duration-fast)] data-ending-style:[transition-timing-function:var(--eased-ease-standard)] motion-reduce:[transition-duration:var(--eased-duration-instant)]";

const separatorClass = "col-span-full -mx-(--pad) my-1 h-px bg-(--eased-line-subtle)";
const groupClass = "col-span-full grid grid-cols-subgrid";
const groupLabelClass =
  "col-span-full flex h-7 items-center px-2 text-[0.75rem]/[1.35] text-(--eased-text-muted) select-none";

const itemClass =
  "relative col-span-full grid grid-cols-subgrid items-center min-h-8 pointer-coarse:min-h-10 px-2 py-1.5 rounded-[max(0px,calc(var(--radius-outer,var(--eased-radius-panel))-var(--pad,0px)-var(--border-w,1px)))] text-[0.8125rem]/[1.4] tracking-[-0.003em] text-(--eased-text) outline-none select-none cursor-default scroll-my-1 [transition:color_var(--eased-duration-fast)_var(--eased-ease-standard)] data-disabled:text-(--eased-text-disabled) data-disabled:cursor-not-allowed data-popup-open:bg-(--eased-surface-hover) data-highlighted:bg-(--eased-surface-hover)";

function ItemParts({ icon, children, trailing }: { icon?: ReactNode; children: ReactNode; trailing?: ReactNode }) {
  return (
    <>
      {icon !== undefined && (
        <span
          aria-hidden
          className="col-start-1 me-2 flex h-[1lh] items-center self-center text-(--eased-text-muted) in-data-highlighted:text-current in-data-disabled:text-(--eased-text-disabled) in-data-[tone=danger]:text-current [&_svg]:size-4 [&_svg]:shrink-0"
        >
          {icon}
        </span>
      )}
      <span className="col-start-2 flex min-w-0 flex-col">
        <span className="truncate">{children}</span>
      </span>
      {trailing !== undefined && (
        <span className="col-start-3 ms-6 flex h-[1lh] items-center justify-end gap-2 self-center">{trailing}</span>
      )}
    </>
  );
}

/* ---------------------------------------------------------------- Types ---------- */

export type CommandItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  description?: ReactNode;
  shortcut?: string[];
  keywords?: string[];
  onSelect: () => void;
  disabled?: boolean;
};

export type CommandGroup = {
  label: string;
  items: CommandItem[];
};

export type CommandPaletteProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  groups?: CommandGroup[];
  items?: CommandItem[];
  placeholder?: string;
  inputLabel?: string;
  label?: string;
  hotkey?: string | false;
  emptyText?: ReactNode | ((query: string) => ReactNode);
  footer?: ReactNode | false;
  loop?: boolean;
  /** Portal 目标，也是热键的监听范围和「框内点击才关闭」的判断范围（移植时改的） */
  container?: HTMLElement | null;
  /** 打开时是否把焦点移进面板（移植时加的） */
  initialFocus?: () => boolean;
  className?: string;
  children?: ReactNode;
};

/* --------------------------------------------------------------- Hotkey ---------- */

type Hotkey = { key: string; mod: boolean; ctrl: boolean; meta: boolean; shift: boolean; alt: boolean };

export function parseHotkey(hotkey: string): Hotkey {
  const parts = hotkey.toLowerCase().split("+").map((p) => p.trim());
  const key = parts.pop() ?? "";
  const has = (...names: string[]) => parts.some((p) => names.includes(p));
  return {
    key: key === "plus" ? "+" : key === "space" ? " " : key,
    mod: has("mod"),
    ctrl: has("ctrl", "control"),
    meta: has("meta", "cmd", "command"),
    shift: has("shift"),
    alt: has("alt", "option", "opt"),
  };
}

function matchesHotkey(e: KeyboardEvent, h: Hotkey, mac: boolean) {
  const meta = h.meta || (h.mod && mac);
  const ctrl = h.ctrl || (h.mod && !mac);
  if (e.metaKey !== meta || e.ctrlKey !== ctrl || e.altKey !== h.alt) return false;
  if (h.key.length > 1 || /[a-z]/.test(h.key)) {
    if (e.shiftKey !== h.shift) return false;
  }
  return e.key.toLowerCase() === h.key || (/^[a-z]$/.test(h.key) && e.code === `Key${h.key.toUpperCase()}`);
}

function ariaHotkey(h: Hotkey, mac: boolean) {
  const mods = [h.ctrl || (h.mod && !mac) ? "Control" : "", h.meta || (h.mod && mac) ? "Meta" : "", h.alt ? "Alt" : "", h.shift ? "Shift" : ""];
  return [...mods.filter(Boolean), h.key === " " ? "Space" : h.key.toUpperCase()].join("+");
}

export function hotkeyCaps(hotkey: string, mac: boolean) {
  const h = parseHotkey(hotkey);
  const caps: string[] = [];
  if (h.ctrl || (h.mod && !mac)) caps.push(mac ? "⌃" : "Ctrl");
  if (h.alt) caps.push(mac ? "⌥" : "Alt");
  if (h.shift) caps.push("⇧");
  if (h.meta || (h.mod && mac)) caps.push(modKey(true));
  caps.push(h.key === " " ? "Space" : h.key.toUpperCase());
  return caps;
}

/* ------------------------------------------------------------- Palette ---------- */

export function CommandPalette({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  groups: groupsProp,
  items,
  placeholder = "Search or jump to…",
  inputLabel = "Search commands",
  label = "Command palette",
  hotkey = "mod+k",
  emptyText = "No results",
  footer,
  loop = true,
  container,
  initialFocus,
  className = "",
  children,
}: CommandPaletteProps) {
  const mac = useIsMac();
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  // Opened from the hotkey: no enter animation (rule 84). Any other opening animates.
  const [instant, setInstant] = useState(false);
  // Where focus was when the hotkey opened it, so it goes back there rather than to a trigger.
  const returnTo = useRef<HTMLElement | null>(null);

  const setOpen = useCallback(
    (next: boolean) => {
      if (!next) setInstant(false);
      if (openProp === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const parsed = useMemo(() => (hotkey ? parseHotkey(hotkey) : null), [hotkey]);

  // 原作挂在 window 上；这里只挂在 Demo 框上，焦点在框内才响应
  useEffect(() => {
    if (!parsed || !container) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.isComposing || !matchesHotkey(e, parsed, mac)) return;
      if (!parsed.mod && !parsed.ctrl && !parsed.meta && isEditable(e.target)) return;
      e.preventDefault();
      if (open) {
        setOpen(false);
        return;
      }
      returnTo.current = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
      setInstant(true);
      setOpen(true);
    };
    container.addEventListener("keydown", onKey, true);
    return () => container.removeEventListener("keydown", onKey, true);
  }, [parsed, container, mac, open, setOpen]);

  const groups = useMemo(() => groupsProp ?? [{ label: "", items: items ?? [] }], [groupsProp, items]);

  return (
    <Dialog.Root
      open={open}
      modal={false}
      onOpenChange={(next, details) => {
        if (!next && container) {
          // 非模态下 Base UI 会在框外点击 / 焦点离开 / 任意处按 Esc 时关闭，这里只放行框内的
          const target = details.event?.target;
          if (details.reason === "outside-press" && !(target instanceof Node && container.contains(target))) return details.cancel();
          if (details.reason === "focus-out") return details.cancel();
          if (details.reason === "escape-key" && !container.contains(document.activeElement)) return details.cancel();
        }
        if (next) {
          setInstant(false);
          returnTo.current = null;
        }
        setOpen(next);
      }}
    >
      {children}
      {container && (
        <Dialog.Portal container={container}>
          <Dialog.Backdrop className={backdropClass} />
          <Dialog.Viewport className="absolute inset-0 z-50 flex items-start justify-center px-4 pt-12 max-sm:px-2 max-sm:pt-2">
            <Dialog.Popup
              aria-label={label}
              data-instant={instant || undefined}
              initialFocus={initialFocus ? () => initialFocus() : undefined}
              finalFocus={() => (returnTo.current?.isConnected ? returnTo.current : true)}
              className={`${modalSurface} ${MODAL_MOTION} w-[36rem] max-w-full overflow-hidden ${className}`}
            >
              <PaletteBody
                groups={groups}
                placeholder={placeholder}
                inputLabel={inputLabel}
                ariaKeys={parsed ? ariaHotkey(parsed, mac) : undefined}
                emptyText={emptyText}
                footer={footer}
                loop={loop}
                onRun={(item) => {
                  item.onSelect();
                  setOpen(false);
                }}
              />
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      )}
    </Dialog.Root>
  );
}

type BodyProps = {
  groups: CommandGroup[];
  placeholder: string;
  inputLabel: string;
  ariaKeys?: string;
  emptyText: CommandPaletteProps["emptyText"];
  footer: CommandPaletteProps["footer"];
  loop: boolean;
  onRun: (item: CommandItem) => void;
};

/** Mounted with the popup, so the query resets on every open and the scroll edges track the live list. */
function PaletteBody({ groups, placeholder, inputLabel, ariaKeys, emptyText, footer, loop, onRun }: BodyProps) {
  const [query, setQuery] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const hintId = useId();
  useScrollEdges(scroller);

  const { contains } = Autocomplete.useFilter();
  const searchText = useMemo(() => {
    const map = new Map<CommandItem, string>();
    for (const g of groups) {
      for (const item of g.items) {
        const description = typeof item.description === "string" ? item.description : "";
        map.set(item, [item.label, ...(item.keywords ?? []), description, g.label].join(" "));
      }
    }
    return map;
  }, [groups]);
  const filter = useCallback(
    (item: CommandItem, q: string) => {
      const words = q.trim().split(/\s+/).filter(Boolean);
      const text = searchText.get(item) ?? item.label;
      return words.every((w) => contains(text, w));
    },
    [contains, searchText],
  );

  const empty = typeof emptyText === "function" ? emptyText(query.trim()) : emptyText;

  return (
    <Autocomplete.Root
      open
      inline
      items={groups}
      value={query}
      onValueChange={setQuery}
      filter={filter}
      itemToStringValue={(item: CommandItem) => item.label}
      autoHighlight="always"
      keepHighlight
      loopFocus={loop}
    >
      <Autocomplete.InputGroup className="flex h-12 shrink-0 cursor-text items-center gap-3 border-b border-(--eased-line-subtle) px-4">
        <SearchIcon />
        <Autocomplete.Input
          aria-label={inputLabel}
          aria-describedby={hintId}
          aria-keyshortcuts={ariaKeys}
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 bg-transparent text-[1rem]/[1.5] tracking-[-0.011em] text-(--eased-text) outline-none placeholder:text-(--eased-text-muted) [&::-webkit-search-cancel-button]:appearance-none"
        />
      </Autocomplete.InputGroup>
      <span id={hintId} className="sr-only">
        Use the up and down arrows to move, Enter to run the highlighted command, Escape to close.
      </span>
      <Dialog.Close className="sr-only">Close</Dialog.Close>

      <div
        ref={scroller}
        style={scrollFadeMask(16)}
        className="max-h-[min(60dvh,22rem)] min-h-0 overflow-y-auto overscroll-contain scroll-py-3 max-sm:max-h-[min(calc(55dvh-6rem),22rem)]"
      >
        <Autocomplete.Empty className="px-2 [--pad:8px]">
          <p className="flex h-24 items-center justify-center text-center text-[0.8125rem]/[1.4] tracking-[-0.003em] text-(--eased-text-muted)">{empty}</p>
        </Autocomplete.Empty>
        <Autocomplete.List className="grid grid-cols-[auto_minmax(0,1fr)_auto] content-start p-2 [--pad:8px] empty:hidden">
          {(group: CommandGroup, index: number) => (
            <Autocomplete.Group key={group.label || index} items={group.items} className={`${groupClass} not-first:mt-2`}>
              {group.label ? (
                <Autocomplete.GroupLabel className={groupLabelClass}>{group.label}</Autocomplete.GroupLabel>
              ) : (
                index > 0 && <div role="separator" className={separatorClass} />
              )}
              <Autocomplete.Collection>
                {(item: CommandItem) => (
                  <Autocomplete.Item
                    key={item.id}
                    value={item}
                    disabled={item.disabled}
                    onClick={() => onRun(item)}
                    className={`${itemClass} min-h-10! max-sm:min-h-11!`}
                  >
                    <ItemParts
                      icon={item.icon}
                      trailing={
                        item.description !== undefined || item.shortcut ? (
                          <>
                            {item.description !== undefined && <span className="truncate text-[0.75rem]/[1.35] text-(--eased-text-muted)">{item.description}</span>}
                            {item.shortcut && <Kbd keys={item.shortcut} listen={false} />}
                          </>
                        ) : undefined
                      }
                    >
                      <Highlighted text={item.label} query={query} />
                    </ItemParts>
                  </Autocomplete.Item>
                )}
              </Autocomplete.Collection>
            </Autocomplete.Group>
          )}
        </Autocomplete.List>
      </div>

      {footer !== false && (
        <div className="flex h-10 shrink-0 items-center gap-4 border-t border-(--eased-line-subtle) px-4 text-[0.75rem]/[1.35] text-(--eased-text-muted)">
          {footer ?? <DefaultFooter />}
        </div>
      )}
    </Autocomplete.Root>
  );
}

function Highlighted({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLocaleLowerCase();
  const at = q ? text.toLocaleLowerCase().indexOf(q) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <span className="text-(--eased-text-secondary)">
      {text.slice(0, at)}
      <span className="text-(--eased-text)">{text.slice(at, at + q.length)}</span>
      {text.slice(at + q.length)}
    </span>
  );
}

function DefaultFooter() {
  return (
    <div aria-hidden className="flex items-center gap-4">
      <span className="flex items-center gap-1.5">
        <Kbd keys={["↑", "↓"]} />
        Navigate
      </span>
      <span className="flex items-center gap-1.5">
        <Kbd>↵</Kbd>
        Open
      </span>
      <span className="flex items-center gap-1.5">
        <Kbd>Esc</Kbd>
        Close
      </span>
    </div>
  );
}

/* ------------------------------------------------------------- Trigger ---------- */

export type CommandPaletteTriggerProps = Omit<ComponentProps<typeof Dialog.Trigger>, "className" | "children"> & {
  children?: ReactNode;
  hotkey?: string | false;
  className?: string;
};

export function CommandPaletteTrigger({ children = "Search…", hotkey = "mod+k", className = "", ...props }: CommandPaletteTriggerProps) {
  const mac = useIsMac();
  return (
    <Dialog.Trigger
      {...props}
      className={`eased-cp-focus-ring flex h-(--eased-control-sm) min-w-0 cursor-pointer items-center gap-2 rounded-(--eased-radius-control-sm) border border-(--eased-line) bg-(--eased-surface) ps-2.5 pe-1.5 text-[0.8125rem]/[1.4] tracking-[-0.003em] text-(--eased-text-muted) select-none [transition:color_150ms_var(--eased-ease-standard),background-color_150ms_var(--eased-ease-standard),border-color_150ms_var(--eased-ease-standard),box-shadow_var(--eased-duration-focus)_var(--eased-ease-standard)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-(--eased-line-strong) [@media(hover:hover)_and_(pointer:fine)]:hover:text-(--eased-text-secondary) active:bg-(--eased-surface-hover) data-popup-open:bg-(--eased-surface-hover) ${className}`}
    >
      <SearchIcon />
      <span className="min-w-0 flex-1 truncate text-start">{children}</span>
      {hotkey && <Kbd keys={hotkeyCaps(hotkey, mac)} listen={false} className="ms-2" />}
    </Dialog.Trigger>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4 shrink-0 text-(--eased-text-muted)">
      <circle cx="7.25" cy="7.25" r="4.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="m10.75 10.75 2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
