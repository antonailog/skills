// 来源: https://ui.minidev.pro/docs/keyboard-shortcuts | 许可证: MIT (amankaushik481/minidev-ui)
// 移植说明: 移除全局 document keydown 监听、搜索框 autoFocus 与整屏 Radix Dialog，改为框内 absolute 弹窗层与容器内 ? / Esc 监听；将原作 text-fg/bg-sunken token 映射至 shadcn 主题变量，保留完整分组实时检索、别名匹配与 Mac/Win 键符切换。

import * as React from "react";
import { KeyboardIcon, SearchIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Kbd, KbdGroup } from "@/ui/kbd";

export type KeyboardShortcut = {
  keys: string[];
  label: string;
};

export type KeyboardShortcutGroup = {
  title: string;
  shortcuts: KeyboardShortcut[];
};

export type KeyboardShortcutsProps = {
  groups?: KeyboardShortcutGroup[];
  title?: string;
  hotkey?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTrigger?: boolean;
  triggerLabel?: string;
  platformOverride?: "mac" | "other";
  className?: string;
};

const SAMPLE_GROUPS: KeyboardShortcutGroup[] = [
  {
    title: "Navigation",
    shortcuts: [
      { keys: ["mod", "K"], label: "Command palette" },
      { keys: ["G", "O"], label: "Go to overview" },
      { keys: ["G", "I"], label: "Go to invoices" },
      { keys: ["G", "C"], label: "Go to customers" },
      { keys: ["/"], label: "Search" },
    ],
  },
  {
    title: "Invoices",
    shortcuts: [
      { keys: ["N"], label: "New invoice" },
      { keys: ["mod", "enter"], label: "Send invoice" },
      { keys: ["mod", "shift", "P"], label: "Mark as paid" },
      { keys: ["mod", "D"], label: "Duplicate" },
      { keys: ["mod", "backspace"], label: "Archive" },
    ],
  },
  {
    title: "Editor",
    shortcuts: [
      { keys: ["mod", "B"], label: "Bold" },
      { keys: ["mod", "I"], label: "Italic" },
      { keys: ["mod", "Z"], label: "Undo" },
      { keys: ["mod", "shift", "Z"], label: "Redo" },
      { keys: ["mod", "S"], label: "Save draft" },
    ],
  },
];

const MAC: Record<string, string> = {
  mod: "⌘",
  shift: "⇧",
  alt: "⌥",
  ctrl: "⌃",
  enter: "↵",
  backspace: "⌫",
  esc: "Esc",
  tab: "⇥",
  space: "Space",
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
};

const OTHER: Record<string, string> = {
  mod: "Ctrl",
  shift: "Shift",
  alt: "Alt",
  ctrl: "Ctrl",
  enter: "Enter",
  backspace: "Backspace",
  esc: "Esc",
  tab: "Tab",
  space: "Space",
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
};

const SPOKEN_MAC: Record<string, string> = {
  mod: "Command",
  alt: "Option",
  ctrl: "Control",
  enter: "Return",
};

const SPOKEN: Record<string, string> = {
  mod: "Control",
  shift: "Shift",
  alt: "Alt",
  ctrl: "Control",
  enter: "Enter",
  backspace: "Backspace",
  esc: "Escape",
  tab: "Tab",
  space: "Space",
  up: "Up arrow",
  down: "Down arrow",
  left: "Left arrow",
  right: "Right arrow",
  "/": "Slash",
  "?": "Question mark",
};

function spoken(key: string, mac: boolean) {
  const k = key.toLowerCase();
  return (mac && SPOKEN_MAC[k]) || SPOKEN[k] || key;
}

const ALIASES: Record<string, string> = {
  mod: "command cmd control ctrl",
  shift: "shift",
  alt: "alt option",
  ctrl: "control ctrl",
  enter: "enter return",
  backspace: "backspace delete",
  esc: "escape",
  tab: "tab",
};

function keyLabel(key: string, mac: boolean) {
  const k = key.toLowerCase();
  return (mac ? MAC : OTHER)[k] ?? key;
}

const noSubscribe = () => () => {};
function isMacPlatform() {
  const nav = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const platform = nav.userAgentData?.platform ?? nav.platform ?? nav.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform);
}

function isTypingTarget(el: EventTarget | null) {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
}

export function KeyboardShortcuts({
  groups = SAMPLE_GROUPS,
  title = "Keyboard shortcuts",
  hotkey = "?",
  open,
  defaultOpen = true,
  onOpenChange,
  showTrigger = true,
  triggerLabel = "Keyboard shortcuts",
  platformOverride,
  className,
}: KeyboardShortcutsProps) {
  const id = React.useId();
  const [inner, setInner] = React.useState(defaultOpen);
  const [query, setQuery] = React.useState("");
  const detectedMac = React.useSyncExternalStore(
    noSubscribe,
    isMacPlatform,
    () => false,
  );
  const mac =
    platformOverride !== undefined ? platformOverride === "mac" : detectedMac;
  const isOpen = open ?? inner;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );

  const [wasOpen, setWasOpen] = React.useState(isOpen);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (!isOpen) setQuery("");
  }

  const handleContainerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (!hotkey) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const hit =
      e.key === hotkey || (hotkey === "?" && e.key === "/" && e.shiftKey);
    if (!hit || isTypingTarget(e.target)) return;
    e.preventDefault();
    setOpen(true);
  };

  const q = query.trim().toLowerCase();
  const visible = groups
    .map((g) => ({
      ...g,
      shortcuts: q
        ? g.shortcuts.filter((s) => {
            const hay = [
              s.label,
              g.title,
              ...s.keys.flatMap((k) => [
                k,
                keyLabel(k, mac),
                ALIASES[k.toLowerCase()] ?? "",
              ]),
            ]
              .join(" ")
              .toLowerCase();
            return hay.includes(q);
          })
        : g.shortcuts,
    }))
    .filter((g) => g.shortcuts.length);
  const count = visible.reduce((n, g) => n + g.shortcuts.length, 0);

  return (
    <div
      data-slot="keyboard-shortcuts"
      onKeyDown={handleContainerKeyDown}
      tabIndex={-1}
      className={cn(
        "relative flex h-[500px] w-full max-w-2xl items-center justify-center overflow-hidden rounded-2xl border bg-background p-4 outline-none",
        className,
      )}
    >
      {/* Background workspace & trigger */}
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-xs text-muted-foreground">
          点击按钮，或点击本区域后按 <Kbd>{hotkey}</Kbd> 唤起快捷键弹窗
        </p>
        {showTrigger ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            data-slot="keyboard-shortcuts-trigger"
          >
            <KeyboardIcon />
            {triggerLabel}
            {hotkey ? <Kbd className="ml-1">{hotkey}</Kbd> : null}
          </Button>
        ) : null}
      </div>

      {/* In-frame modal overlay & sheet */}
      {isOpen && (
        <>
          <div
            aria-hidden
            onClick={() => setOpen(false)}
            className="absolute inset-0 z-20 bg-black/45 backdrop-blur-[1px] transition-opacity"
          />
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-4">
            <div
              role="dialog"
              aria-modal="false"
              aria-labelledby={`${id}-title`}
              data-slot="keyboard-shortcuts-sheet"
              className="pointer-events-auto relative flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-xl"
            >
            <button
              type="button"
              aria-label="Close shortcuts dialog"
              onClick={() => setOpen(false)}
              className="absolute top-4 right-4 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <XIcon className="size-4" />
            </button>

            <div className="flex flex-col gap-1 border-b border-border px-5 pt-5 pb-4">
              <h2
                id={`${id}-title`}
                className="text-base font-semibold leading-none text-foreground"
              >
                {title}
              </h2>
              <p className="text-sm text-muted-foreground">
                {hotkey ? (
                  <>
                    Press <Kbd>{hotkey}</Kbd> anywhere to open this sheet.
                  </>
                ) : (
                  "Everything you can do without leaving the keyboard."
                )}
              </p>
              <div className="relative mt-2">
                <SearchIcon
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search shortcuts"
                  aria-label="Search shortcuts"
                  data-slot="keyboard-shortcuts-search"
                  className="pl-9"
                />
              </div>
            </div>

            <div
              data-slot="keyboard-shortcuts-body"
              className="flex-1 overflow-y-auto px-5 py-4"
            >
              {count ? (
                <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                  {visible.map((g, gi) => (
                    <section
                      key={g.title}
                      data-slot="keyboard-shortcuts-group"
                      aria-labelledby={`${id}-g${gi}`}
                      className="min-w-0"
                    >
                      <h3
                        id={`${id}-g${gi}`}
                        className="mb-1 text-[11px] font-medium tracking-[0.02em] text-muted-foreground uppercase"
                      >
                        {g.title}
                      </h3>
                      <ul className="divide-y divide-border">
                        {g.shortcuts.map((s) => (
                          <li
                            key={s.label}
                            className="flex h-9 items-center justify-between gap-4"
                          >
                            <span className="truncate text-sm text-foreground">
                              {s.label}
                            </span>
                            <span className="sr-only">
                              {s.keys.map((k) => spoken(k, mac)).join(" ")}
                            </span>
                            <KbdGroup aria-hidden>
                              {s.keys.map((k, i) => (
                                <Kbd key={`${k}-${i}`} aria-hidden>
                                  {keyLabel(k, mac)}
                                </Kbd>
                              ))}
                            </KbdGroup>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No shortcuts match “{query.trim()}”.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-border bg-muted/50 px-5 py-2.5 text-xs text-muted-foreground">
              <span>
                {count} {count === 1 ? "shortcut" : "shortcuts"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Kbd>Esc</Kbd> to close
              </span>
            </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function MinidevShortcutsDialogDemo() {
  const [platform, setPlatform] = React.useState<"mac" | "other">("mac");
  const [open, setOpen] = React.useState(true);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full max-w-2xl flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          支持按功能名、分组名或别名（如 command / invoice）实时过滤
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            className="h-8 text-xs"
            onClick={() => setPlatform((p) => (p === "mac" ? "other" : "mac"))}
            size="sm"
            type="button"
            variant="outline"
          >
            {platform === "mac" ? "Mac (⌘ ⇧ ↵)" : "Win/Linux (Ctrl)"}
          </Button>
          {!open && (
            <Button
              className="h-8 text-xs"
              onClick={() => setOpen(true)}
              size="sm"
              type="button"
            >
              重新打开
            </Button>
          )}
        </div>
      </div>

      <KeyboardShortcuts
        onOpenChange={setOpen}
        open={open}
        platformOverride={platform}
      />
    </div>
  );
}
