// 来源：https://caliperui.site/docs/components/command-palette （registry https://caliperui.site/r/command-palette.json），MIT（Caliper UI free tier）
// 移植改动：Radix Dialog 换成框内 absolute 的遮罩 + 弹窗（不 portal、不锁滚动、Esc 只在框内生效），开合动画照 dialog.css 的 data-state 关键帧；
// Caliper 的 tokens 只挂在本 Demo 根节点上（深色跟 html.dark），data-slot / keyframes 加前缀；Button 只保留用到的变体；
// 列表最大高度从 min(28rem,60dvh) 改成 20rem，好放进 520px 的框；条目、前缀限定、空结果动作照官网演示数据。
import { FileText, FolderOpen, Home, Inbox, Search, Settings, X } from "lucide-react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import "./caliper.css";

export type CommandItem = {
  id: string;
  label: string;
  description?: string;
  group?: string;
  icon?: ReactNode;
  keywords?: readonly string[];
  disabled?: boolean;
  /** One disambiguating fact on the right, in mono: an amount, a role, a shortcut. */
  meta?: string;
  /** Shown in the side pane while the item is highlighted. */
  preview?: CommandPreview;
  onSelect: () => void;
};

export type CommandPreview = {
  kind: string;
  title: string;
  rows?: readonly (readonly [string, string])[];
  hint?: string;
};

export type CommandScope = { prefix: string; label: string; group: string };

/* ---------- Button（button.tsx 精简） ---------- */
const sizes = {
  sm: "h-8 gap-1.5 rounded-full px-3 text-[13px] max-md:min-h-11 [@media(pointer:coarse)]:min-h-11",
  md: "h-[var(--control-height)] gap-2 rounded-full px-3.5 text-sm",
  icon: "size-[var(--control-height)] rounded-full p-0",
};

function Button({
  className,
  variant = "default",
  size = "md",
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: "default" | "secondary" | "ghost"; size?: keyof typeof sizes }) {
  return (
    <button
      data-slot="ccp-button"
      data-variant={variant}
      data-size={size}
      type={type}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap border border-transparent font-medium tracking-[-0.006em] outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}

/* ---------- CommandPalette ---------- */
type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: readonly CommandItem[];
  title?: string;
  description?: string;
  scopes?: readonly CommandScope[];
  emptyAction?: { label: (query: string) => string; onSelect: (query: string) => void };
  placeholder?: string;
  noun?: readonly [string, string];
  /** 用户主动打开时才把焦点放进输入框 */
  focusOnOpen: boolean;
  onCloseAutoFocus?: () => void;
};

function CommandPalette({
  open,
  onOpenChange,
  items,
  title = "Command palette",
  description = "Search destinations, projects, and actions.",
  scopes = [],
  emptyAction,
  placeholder = "Find a project or action…",
  noun = ["command", "commands"],
  focusOnOpen,
  onCloseAutoFocus,
}: CommandPaletteProps) {
  const hasPreview = items.some((item) => item.preview);
  const clearOnEscape = useRef<(() => boolean) | null>(null);
  // 代替 Radix Presence：关闭时保留到退出动画放完
  const [present, setPresent] = useState(open);
  useEffect(() => {
    if (open) setPresent(true);
  }, [open]);
  const state = open ? "open" : "closed";
  if (!present) return null;
  return (
    <>
      <div
        data-slot="ccp-dialog-overlay"
        data-state={state}
        className="absolute inset-0 z-50 bg-[var(--overlay)]"
        onClick={() => onOpenChange(false)}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-slot="ccp-dialog-content"
        data-state={state}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget && !open) {
            setPresent(false);
            onCloseAutoFocus?.();
          }
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          if (clearOnEscape.current?.()) return;
          onOpenChange(false);
        }}
        className={cn(
          "absolute top-1/2 left-1/2 z-50 grid max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto border border-border bg-(--elevated) text-foreground shadow-(--shadow-overlay) outline-none",
          "flex flex-col gap-0 overflow-hidden rounded-(--radius-overlay) p-0",
          hasPreview ? "max-w-2xl" : "max-w-xl",
        )}
      >
        <PaletteContent
          key={String(present)}
          items={items}
          title={title}
          description={description}
          interactive={open}
          scopes={scopes}
          emptyAction={emptyAction}
          placeholder={placeholder}
          noun={noun}
          hasPreview={hasPreview}
          clearOnEscape={clearOnEscape}
          focusOnMount={focusOnOpen}
          onSelect={(item) => {
            onOpenChange(false);
            item.onSelect();
          }}
        />
        <button
          type="button"
          data-slot="ccp-button"
          data-variant="ghost"
          onClick={() => onOpenChange(false)}
          className="absolute top-3.5 right-3.5 inline-flex size-8 cursor-pointer items-center justify-center rounded-(--radius-control) border border-transparent outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-4"
          aria-label="Close dialog"
        >
          <X aria-hidden="true" />
        </button>
      </div>
    </>
  );
}

function PaletteContent({
  items,
  title,
  description,
  interactive,
  onSelect,
  scopes,
  emptyAction,
  placeholder,
  noun,
  hasPreview,
  clearOnEscape,
  focusOnMount,
}: {
  items: readonly CommandItem[];
  title: string;
  description: string;
  interactive: boolean;
  onSelect: (item: CommandItem) => void;
  scopes: readonly CommandScope[];
  emptyAction?: CommandPaletteProps["emptyAction"];
  placeholder: string;
  noun: readonly [string, string];
  hasPreview: boolean;
  clearOnEscape: { current: (() => boolean) | null };
  focusOnMount: boolean;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const activeOption = useRef<HTMLDivElement>(null);
  const options = useRef<HTMLDivElement>(null);
  const [highlight, setHighlight] = useState<{ top: number; height: number } | null>(null);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [scopeId, setScopeId] = useState<string | null>(null);
  const scope = scopes.find((candidate) => candidate.prefix === scopeId);
  const search = query.trim().toLowerCase();
  const showIcons = items.some((item) => Boolean(item.icon));
  const groups = new Map<string, CommandItem[]>();
  for (const item of items) {
    const group = item.group ?? "";
    if (scope && group !== scope.group) continue;
    const grouped = groups.get(group) ?? [];
    groups.set(group, grouped);
    const text = [item.label, item.description, ...(item.keywords ?? [])].join(" ").toLowerCase();
    if (text.includes(search)) grouped.push(item);
  }
  const visibleGroups = [...groups.entries()].filter(([, commands]) => commands.length);
  const matched = visibleGroups.flatMap(([, commands]) => commands);
  const enabled = matched.filter((item) => !item.disabled);
  const active = enabled.find((item) => item.id === activeId) ?? enabled[0];
  const optionIds = new Map(matched.map((item, index) => [item.id, `${id}-option-${index}`]));
  const listId = `${id}-commands`;

  useEffect(() => {
    if (focusOnMount) input.current?.focus({ preventScroll: true });
  }, [focusOnMount]);

  useEffect(() => {
    // 原作 scrollIntoView 会把整页滚走，这里只滚列表容器
    const option = activeOption.current;
    const scroller = option?.closest("[data-ccp-scroller]") as HTMLElement | null;
    if (!option || !scroller) return;
    const o = option.getBoundingClientRect();
    const s = scroller.getBoundingClientRect();
    if (o.top < s.top + 8) scroller.scrollTop -= s.top + 8 - o.top;
    else if (o.bottom > s.bottom - 8) scroller.scrollTop += o.bottom - (s.bottom - 8);
  }, [active?.id, search]);

  useLayoutEffect(() => {
    const list = options.current;
    const option = activeOption.current;
    if (!list || !option) {
      setHighlight(null);
      return;
    }
    const measure = () => {
      setHighlight({ top: option.offsetTop, height: option.offsetHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    observer.observe(option);
    return () => observer.disconnect();
  }, [active?.id, search]);

  function select(item: CommandItem) {
    if (interactive && !item.disabled) onSelect(item);
  }

  useEffect(() => {
    clearOnEscape.current = () => {
      if (!scope) return false;
      setScopeId(null);
      setActiveId(null);
      return true;
    };
  });

  function mark(text: string) {
    const at = search ? text.toLowerCase().indexOf(search) : -1;
    if (at < 0) return text;
    return (
      <>
        {text.slice(0, at)}
        <mark data-slot="ccp-command-match">{text.slice(at, at + search.length)}</mark>
        {text.slice(at + search.length)}
      </>
    );
  }

  function clearSearch() {
    setQuery("");
    setScopeId(null);
    setActiveId(null);
    input.current?.focus();
  }

  return (
    <>
      <div className="shrink-0 border-b border-border p-4">
        <h2 className="pr-12 text-sm leading-5 font-semibold tracking-tight break-words">{title}</h2>
        <p className="sr-only">{description}</p>
        <label htmlFor={`${id}-search`} className="sr-only">
          Search {noun[1]}
        </label>
        <div className="relative mt-3 flex items-center gap-2 rounded-(--radius-surface) bg-(--surface) pl-3 focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
          <Search className="pointer-events-none size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          {scope && <span data-slot="ccp-command-scope">{scope.label}</span>}
          <input
            ref={input}
            data-slot="ccp-input"
            id={`${id}-search`}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={interactive}
            aria-controls={listId}
            aria-activedescendant={active ? optionIds.get(active.id) : undefined}
            autoComplete="off"
            spellCheck={false}
            placeholder={placeholder}
            value={query}
            readOnly={!interactive}
            className="flex h-[var(--control-height)] w-full min-w-0 flex-1 rounded-(--radius-button) border-0 bg-transparent pr-11 pl-0 text-base text-foreground shadow-none outline-none placeholder:text-muted-foreground md:text-sm"
            onChange={(event) => {
              if (!interactive) return;
              const value = event.target.value;
              // Typing a scope prefix first turns it into a chip.
              const typed = !scope && scopes.find((candidate) => value.startsWith(candidate.prefix));
              if (typed) {
                setScopeId(typed.prefix);
                setQuery(value.slice(typed.prefix.length));
              } else {
                setQuery(value);
              }
              setActiveId(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Backspace" && !query && scope) {
                event.preventDefault();
                setScopeId(null);
                return;
              }
              if (
                !interactive ||
                event.nativeEvent.isComposing ||
                event.altKey ||
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey
              )
                return;
              if (event.key === "Enter" && active) {
                event.preventDefault();
                select(active);
              } else if (
                enabled.length &&
                (["ArrowDown", "ArrowUp"].includes(event.key) || (!query && ["Home", "End"].includes(event.key)))
              ) {
                event.preventDefault();
                const current = enabled.findIndex((item) => item.id === active?.id);
                const next =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? enabled.length - 1
                      : (current + (event.key === "ArrowDown" ? 1 : -1) + enabled.length) % enabled.length;
                setActiveId(enabled[next].id);
              }
            }}
          />
          {query && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-0 right-0"
              aria-label="Clear command search"
              onClick={clearSearch}
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>

      <div className={cn("grid min-h-0", hasPreview && "md:grid-cols-[minmax(0,1fr)_240px]")}>
        <div data-ccp-scroller className="max-h-[20rem] min-h-0 overflow-y-auto overscroll-contain p-2">
          <div ref={options} id={listId} role="listbox" aria-label="Commands" className="relative isolate">
            {highlight && (
              <div
                key={search}
                data-slot="ccp-command-highlight"
                aria-hidden="true"
                style={{ height: highlight.height, transform: `translateY(${highlight.top}px)` }}
              />
            )}
            {visibleGroups.map(([group, commands], groupIndex) => (
              <div key={group} role="group" aria-label={group || undefined}>
                {group && (
                  <p className={cn("px-3 pb-1 text-xs font-medium text-muted-foreground", groupIndex ? "pt-3" : "pt-1")}>
                    {group}
                  </p>
                )}
                {commands.map((item) => {
                  const selected = active?.id === item.id;
                  return (
                    <div
                      data-slot="ccp-command-option"
                      key={item.id}
                      id={optionIds.get(item.id)}
                      ref={selected ? activeOption : undefined}
                      role="option"
                      aria-selected={selected}
                      aria-disabled={item.disabled || undefined}
                      className={cn(
                        "flex min-h-[var(--control-height)] cursor-pointer items-center gap-3 rounded-(--radius-surface) px-3 text-sm font-medium",
                        item.description && "py-2",
                        "text-foreground",
                        item.disabled && "cursor-not-allowed text-muted-foreground hover:bg-transparent",
                      )}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => {
                        if (!item.disabled && interactive) setActiveId(item.id);
                      }}
                      onClick={() => select(item)}
                    >
                      {showIcons && (
                        <span
                          className="flex size-5 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4"
                          aria-hidden="true"
                        >
                          {item.icon}
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm leading-5 font-medium break-words [overflow-wrap:anywhere]">
                          {mark(item.label)}
                        </span>
                        {item.description && (
                          <span className="block text-xs leading-4 text-muted-foreground break-words [overflow-wrap:anywhere]">
                            {item.description}
                          </span>
                        )}
                      </span>
                      {item.meta && !item.disabled && (
                        <span className="shrink-0 tabular-nums text-xs text-muted-foreground">{item.meta}</span>
                      )}
                      {item.disabled && <span className="shrink-0 text-xs text-muted-foreground">Unavailable</span>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          {!matched.length && (
            <div className="px-3 py-6 text-center">
              <p className="text-sm font-medium">No {noun[1]} found</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground break-words [overflow-wrap:anywhere]">
                {search
                  ? `Nothing matches “${query.trim()}”. Try another word or a shorter one.`
                  : `There are no ${noun[1]} in this context.`}
              </p>
              {search && (
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {emptyAction && (
                    <Button variant="default" size="sm" onClick={() => emptyAction.onSelect(search)}>
                      {emptyAction.label(search)}
                    </Button>
                  )}
                  <Button variant="secondary" size="sm" onClick={clearSearch}>
                    Clear search
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
        {hasPreview && (
          <div data-slot="ccp-command-preview" aria-live="polite" className="hidden md:flex">
            {active?.preview ? (
              <>
                <span className="tabular-nums text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
                  {active.preview.kind}
                </span>
                <span className="text-base leading-6 font-semibold">{active.preview.title}</span>
                {active.preview.rows && (
                  <dl className="grid grid-cols-[72px_minmax(0,1fr)] gap-x-2.5 gap-y-1.5 text-[13px] leading-[18px]">
                    {active.preview.rows.map(([key, value]) => (
                      <div key={key} className="contents">
                        <dt className="text-muted-foreground">{key}</dt>
                        <dd className="m-0 tabular-nums">{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {active.preview.hint && <span className="mt-auto text-xs text-muted-foreground">{active.preview.hint}</span>}
              </>
            ) : (
              <span className="text-xs text-muted-foreground">Highlight a result to preview it.</span>
            )}
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border px-4 py-3 text-xs leading-5 text-muted-foreground">
        <p role="status" aria-atomic="true">
          {matched.length} {matched.length === 1 ? noun[0] : noun[1]}
        </p>
        <p className="hidden sm:block">
          <span aria-hidden="true">↑↓</span> Navigate · Enter Select · Esc Close
        </p>
      </div>
    </>
  );
}

/* ---------- Demo（官网演示数据） ---------- */
export default function Demo() {
  const [open, setOpen] = useState(true);
  const [userOpened, setUserOpened] = useState(false);
  const [ran, setRan] = useState<string | null>(null);
  const [last, setLast] = useState("Last opened: INV-0417 · Halden Analytics.");
  const trigger = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  const openPanel = () => {
    setUserOpened(true);
    setOpen(true);
  };
  const close = (next: boolean) => {
    if (!next) returnFocus.current = true;
    setOpen(next);
  };
  const run = (label: string, status: string) => {
    setRan(label);
    setLast(status);
  };

  const items: CommandItem[] = [
    {
      id: "billing",
      label: "Billing",
      group: "Go to",
      meta: "G B",
      icon: <Home />,
      preview: {
        kind: "Page",
        title: "Billing",
        rows: [
          ["Plan", "Team · 14 seats"],
          ["Next bill", "$1,284.00 · 1 Nov"],
        ],
        hint: "Opens Settings → Billing.",
      },
      onSelect: () => run("Billing", "Opened Billing."),
    },
    {
      id: "inv-0417",
      label: "INV-0417 · Halden Analytics",
      group: "Invoices",
      meta: "$4,280.00",
      icon: <FileText />,
      preview: {
        kind: "Invoice",
        title: "INV-0417",
        rows: [
          ["Customer", "Halden Analytics"],
          ["Amount", "$4,280.00"],
          ["Status", "Paid 2 Oct"],
        ],
        hint: "Opens the invoice.",
      },
      onSelect: () => run("INV-0417 · Halden Analytics", "Opened INV-0417."),
    },
    {
      id: "inv-0416",
      label: "INV-0416 · Ostra Freight",
      group: "Invoices",
      meta: "$12,960.50",
      icon: <FileText />,
      preview: {
        kind: "Invoice",
        title: "INV-0416",
        rows: [
          ["Customer", "Ostra Freight"],
          ["Amount", "$12,960.50"],
          ["Status", "Due 14 Oct"],
        ],
        hint: "Reminder set for 11 Oct.",
      },
      onSelect: () => run("INV-0416 · Ostra Freight", "Opened INV-0416."),
    },
    {
      id: "priya",
      label: "Priya Raman",
      group: "People",
      meta: "Admin",
      icon: <Inbox />,
      preview: {
        kind: "Person",
        title: "Priya Raman",
        rows: [
          ["Role", "Admin"],
          ["Local time", "14:32 Lisbon"],
        ],
        hint: "Opens the profile.",
      },
      onSelect: () => run("Priya Raman", "Opened Priya Raman."),
    },
    {
      id: "rafael",
      label: "Rafael Abreu",
      group: "People",
      meta: "Finance",
      icon: <Inbox />,
      preview: {
        kind: "Person",
        title: "Rafael Abreu",
        rows: [
          ["Role", "Finance"],
          ["Local time", "10:32 São Paulo"],
        ],
      },
      onSelect: () => run("Rafael Abreu", "Opened Rafael Abreu."),
    },
    {
      id: "create-invoice",
      label: "Create invoice",
      group: "Actions",
      meta: "⌘I",
      icon: <FolderOpen />,
      preview: {
        kind: "Action",
        title: "Create invoice",
        rows: [
          ["Opens", "New invoice draft"],
          ["Numbering", "INV-0418 next"],
        ],
        hint: "Nothing is sent until you choose Send.",
      },
      onSelect: () => run("Create invoice", "Started INV-0418."),
    },
    {
      id: "dark-mode",
      label: "Switch to dark mode",
      group: "Actions",
      meta: "⌘⇧L",
      icon: <Settings />,
      keywords: ["theme"],
      preview: {
        kind: "Action",
        title: "Switch to dark mode",
        rows: [
          ["Now", "Light"],
          ["After", "Dark, saved on this device"],
        ],
      },
      onSelect: () => run("Switch to dark mode", "Switched to dark mode."),
    },
  ];

  return (
    <div
      tabIndex={-1}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          if (open) close(false);
          else openPanel();
        }
      }}
      className="caliper-command-preview-root relative h-[520px] w-full overflow-hidden rounded-xl border bg-(--background) text-foreground outline-none"
    >
      {/* 演示页的「Halden billing」面板 */}
      <div className="p-6">
        <div className="rounded-(--radius-overlay) border border-border bg-(--surface) p-5">
          <p className="text-sm font-semibold">Halden billing</p>
          <p className="mt-1 text-xs text-muted-foreground">Invoices, people and settings in one place.</p>
          <Button
            ref={trigger}
            variant="secondary"
            className="mt-4 w-full justify-start text-muted-foreground"
            onClick={openPanel}
          >
            <Search aria-hidden="true" />
            Search or run a command
            <kbd className="ml-auto font-sans text-xs text-muted-foreground">⌘K</kbd>
          </Button>
          <p role="status" className="mt-3 text-xs text-muted-foreground">
            {last}
          </p>
        </div>
      </div>

      <CommandPalette
        open={open}
        onOpenChange={close}
        items={items}
        focusOnOpen={userOpened}
        onCloseAutoFocus={() => {
          if (returnFocus.current) trigger.current?.focus({ preventScroll: true });
          returnFocus.current = false;
        }}
        scopes={[
          { prefix: ">", label: "Actions", group: "Actions" },
          { prefix: "@", label: "People", group: "People" },
          { prefix: "#", label: "Invoices", group: "Invoices" },
        ]}
        emptyAction={{
          label: (query) => `Create invoice for “${query}”`,
          onSelect: (query) => {
            close(false);
            run(`Create invoice for “${query}”`, `Started a draft invoice for “${query}”.`);
          },
        }}
      />

      {ran && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-[60] flex justify-center">
          <span className="rounded-md bg-neutral-900/85 px-3 py-1.5 text-xs text-white dark:bg-white/90 dark:text-neutral-900">
            执行了 {ran}
          </span>
        </div>
      )}
    </div>
  );
}
