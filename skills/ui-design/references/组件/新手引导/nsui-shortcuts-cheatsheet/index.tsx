// 来源: https://design.helpmarq.com/components/shortcuts-cheat-sheet | 许可证: MIT (nikolas-sapa/ns-ui)
// 移植说明: 移除原生 <dialog>.showModal()、autoFocus 与全局 window 键盘劫持，改为框内内联/框内弹窗双态展示并在面板聚焦后捕获真实按键；完整保留双通道组合键解析器（canonicalBase/parseShortcut/chordMatchesEvent）、序列匹配（G then P）与物理键帽下压动效。

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { Keyboard } from "lucide-react";

import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import "./nsui-shortcuts-cheatsheet.css";

const MODIFIER_KEYS = new Set([
  "Shift",
  "Control",
  "Alt",
  "Meta",
  "CapsLock",
  "OS",
]);
const SEQUENCE_WINDOW_MS = 1200;
const STEP_GAP_MS = 60;

export type QuickKeyChord = {
  tokens: string[];
  base: string;
  ctrl: boolean;
  meta: boolean;
  shift: boolean;
  alt: boolean;
};

export type QuickKeyShortcut = {
  keys: string[];
  label: string;
};

export type QuickKeySection = { title: string; items: QuickKeyShortcut[] };

export interface QuickKeyProps {
  sections: QuickKeySection[];
  title?: string;
  columns?: 1 | 2;
  liveEcho?: boolean;
  echoDuration?: number;
  isAppleOverride?: boolean;
  onClose?: () => void;
  className?: string;
}

const NAMED_BASE: Record<string, string> = {
  esc: "ESC",
  escape: "ESC",
  enter: "ENTER",
  return: "ENTER",
  tab: "TAB",
  space: "SPACE",
  spacebar: "SPACE",
  backspace: "BACKSPACE",
  delete: "DELETE",
  del: "DELETE",
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
};

export function canonicalBase(raw: string): string {
  if (raw === " ") return "SPACE";
  if (raw.length === 1) return raw.toUpperCase();
  return NAMED_BASE[raw.toLowerCase()] ?? raw.toUpperCase();
}

export function parseShortcut(
  keys: string[],
  isApple: boolean,
): QuickKeyChord[] {
  const steps: string[][] = [[]];
  for (const token of keys) {
    if (/^(then|>)$/i.test(token)) steps.push([]);
    else steps[steps.length - 1].push(token);
  }
  return steps
    .filter((tokens) => tokens.length > 0)
    .map((tokens) => {
      const chord: QuickKeyChord = {
        tokens,
        base: "",
        ctrl: false,
        meta: false,
        shift: false,
        alt: false,
      };
      for (const token of tokens) {
        switch (token.toLowerCase()) {
          case "mod":
            if (isApple) chord.meta = true;
            else chord.ctrl = true;
            break;
          case "ctrl":
          case "control":
          case "⌃":
            chord.ctrl = true;
            break;
          case "meta":
          case "cmd":
          case "command":
          case "⌘":
            chord.meta = true;
            break;
          case "shift":
          case "⇧":
            chord.shift = true;
            break;
          case "alt":
          case "opt":
          case "option":
          case "⌥":
            chord.alt = true;
            break;
          default:
            chord.base = canonicalBase(token);
        }
      }
      return chord;
    });
}

export type QuickKeyEvent = {
  key: string;
  code?: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
};

function baseMatches(chord: QuickKeyChord, e: QuickKeyEvent): boolean {
  if (canonicalBase(e.key) === chord.base) return true;
  if (!e.code || chord.base.length !== 1) return false;
  if (!chord.ctrl && !chord.meta && !chord.alt) return false;
  if (chord.base >= "A" && chord.base <= "Z")
    return e.code === `Key${chord.base}`;
  if (chord.base >= "0" && chord.base <= "9")
    return e.code === `Digit${chord.base}`;
  return false;
}

export function chordMatchesEvent(
  chord: QuickKeyChord,
  e: QuickKeyEvent,
  lenientShift = false,
): boolean {
  if (!chord.base) return false;
  if (
    e.ctrlKey !== chord.ctrl ||
    e.metaKey !== chord.meta ||
    e.altKey !== chord.alt
  )
    return false;
  if (lenientShift) {
    if (chord.shift || !e.shiftKey || chord.base.length !== 1) return false;
  } else if (e.shiftKey !== chord.shift) {
    return false;
  }
  return baseMatches(chord, e);
}

function displayToken(token: string, isApple: boolean): string {
  switch (token.toLowerCase()) {
    case "mod":
      return isApple ? "⌘" : "Ctrl";
    case "meta":
    case "cmd":
    case "command":
      return isApple ? "⌘" : "Win";
    case "ctrl":
    case "control":
      return isApple ? "⌃" : "Ctrl";
    case "shift":
      return isApple ? "⇧" : "Shift";
    case "alt":
    case "opt":
    case "option":
      return isApple ? "⌥" : "Alt";
    case "space":
      return "Space";
    default:
      return token;
  }
}

const SPOKEN: Record<string, string> = {
  "⌘": "Command",
  "⇧": "Shift",
  "⌥": "Option",
  "⌃": "Control",
  "↑": "Up arrow",
  "↓": "Down arrow",
  "←": "Left arrow",
  "→": "Right arrow",
  "?": "Question mark",
  "/": "Slash",
  ",": "Comma",
  ".": "Period",
};

function spokenKeys(chords: QuickKeyChord[], isApple: boolean): string {
  return chords
    .map((chord) =>
      chord.tokens
        .map((token) => {
          const shown = displayToken(token, isApple);
          return SPOKEN[shown] ?? shown;
        })
        .join(" plus "),
    )
    .join(", then ");
}

export function QuickKeyPanel({
  sections,
  title = "Keyboard Shortcuts",
  columns = 2,
  liveEcho = true,
  echoDuration = 220,
  isAppleOverride,
  onClose,
  className = "",
}: QuickKeyProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const flashTimers = useRef<number[]>([]);
  const pendingRef = useRef<{ row: string; step: number } | null>(null);
  const pendingTimer = useRef(0);
  const titleId = useId();

  const [flash, setFlash] = useState<string | null>(null);
  const [lastMatched, setLastMatched] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);

  const [detectedApple, setDetectedApple] = useState(true);
  useEffect(() => {
    const nav = navigator as Navigator & {
      userAgentData?: { platform?: string };
    };
    const platform =
      nav.userAgentData?.platform ||
      navigator.platform ||
      navigator.userAgent ||
      "";
    setDetectedApple(/mac|iphone|ipad|ipod/i.test(platform));
  }, []);

  const isApple = isAppleOverride ?? detectedApple;

  const rows = useMemo(
    () =>
      sections.map((section, s) => ({
        ...section,
        items: section.items.map((item, i) => ({
          ...item,
          rowKey: `${s}-${i}`,
          chords: parseShortcut(item.keys, isApple),
        })),
      })),
    [sections, isApple],
  );

  const flatRows = useMemo(
    () => rows.flatMap((section) => section.items),
    [rows],
  );

  const clearFlashTimers = useCallback(() => {
    flashTimers.current.forEach(clearTimeout);
    flashTimers.current = [];
  }, []);

  const flashStep = useCallback(
    (rowKey: string, step: number, label: string) => {
      clearFlashTimers();
      setFlash(`${rowKey}:${step}`);
      setLastMatched(label);
      flashTimers.current.push(
        window.setTimeout(() => setFlash(null), Math.max(40, echoDuration)),
      );
    },
    [clearFlashTimers, echoDuration],
  );

  const rehearse = useCallback(
    (rowKey: string, stepCount: number, label: string) => {
      clearFlashTimers();
      const beat = Math.max(40, echoDuration) + STEP_GAP_MS;
      setFlash(`${rowKey}:0`);
      setLastMatched(label);
      for (let step = 1; step < stepCount; step += 1) {
        flashTimers.current.push(
          window.setTimeout(() => setFlash(`${rowKey}:${step}`), step * beat),
        );
      }
      flashTimers.current.push(
        window.setTimeout(() => setFlash(null), stepCount * beat),
      );
    },
    [clearFlashTimers, echoDuration],
  );

  const handleKeyDownCapture = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      if (!liveEcho) return;
      if (MODIFIER_KEYS.has(e.key)) return;
      if (e.key === "Escape") {
        pendingRef.current = null;
        if (onClose) {
          e.preventDefault();
          onClose();
        }
        return;
      }
      if (e.key === "Tab") {
        pendingRef.current = null;
        return;
      }
      if (
        (e.key === "Enter" || e.key === " ") &&
        (e.target as HTMLElement | null)?.closest?.("button")
      ) {
        return;
      }

      const ev: QuickKeyEvent = {
        key: e.key,
        code: e.code,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        shiftKey: e.shiftKey,
        altKey: e.altKey,
      };

      const pending = pendingRef.current;
      if (pending) {
        const row = flatRows.find((r) => r.rowKey === pending.row);
        const chord = row?.chords[pending.step];
        if (
          row &&
          chord &&
          (chordMatchesEvent(chord, ev) || chordMatchesEvent(chord, ev, true))
        ) {
          e.preventDefault();
          e.stopPropagation();
          flashStep(row.rowKey, pending.step, row.label);
          clearTimeout(pendingTimer.current);
          pendingRef.current =
            pending.step + 1 < row.chords.length
              ? { row: row.rowKey, step: pending.step + 1 }
              : null;
          if (pendingRef.current) {
            pendingTimer.current = window.setTimeout(() => {
              pendingRef.current = null;
            }, SEQUENCE_WINDOW_MS);
          }
          return;
        }
        pendingRef.current = null;
        clearTimeout(pendingTimer.current);
      }

      const hit =
        flatRows.find((r) => r.chords[0] && chordMatchesEvent(r.chords[0], ev)) ??
        flatRows.find(
          (r) => r.chords[0] && chordMatchesEvent(r.chords[0], ev, true),
        );
      if (!hit) return;

      e.preventDefault();
      e.stopPropagation();
      flashStep(hit.rowKey, 0, hit.label);
      if (hit.chords.length > 1) {
        pendingRef.current = { row: hit.rowKey, step: 1 };
        clearTimeout(pendingTimer.current);
        pendingTimer.current = window.setTimeout(() => {
          pendingRef.current = null;
        }, SEQUENCE_WINDOW_MS);
      }
    },
    [liveEcho, onClose, flatRows, flashStep],
  );

  useEffect(
    () => () => {
      flashTimers.current.forEach(clearTimeout);
      flashTimers.current = [];
      clearTimeout(pendingTimer.current);
    },
    [],
  );

  const activeRowKey = flash ? flash.split(":")[0] : null;

  return (
    <div
      ref={panelRef}
      aria-labelledby={titleId}
      className={`nsui-shortcuts-cheatsheet-panel w-full ${className}`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
      onFocus={() => setFocused(true)}
      onKeyDownCapture={handleKeyDownCapture}
      role="region"
      tabIndex={0}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-2 px-5 pt-5 pb-4 sm:px-6">
        <h2
          id={titleId}
          className="text-base font-semibold tracking-tight text-foreground"
        >
          {title}
        </h2>
        <p className="nsui-shortcuts-cheatsheet-muted shrink-0 text-xs">
          {focused
            ? "键盘已就绪 · 直接按任意快捷键"
            : "点击面板后按键试按，或点行演示"}
        </p>
      </header>

      <div
        className={`grid gap-x-6 gap-y-5 px-5 pb-2 sm:px-6 ${
          columns === 2 ? "sm:grid-cols-2" : "grid-cols-1"
        }`}
      >
        {rows.map((section, s) => (
          <section
            key={`${section.title}-${s}`}
            aria-labelledby={`${titleId}-s${s}`}
          >
            <h3
              id={`${titleId}-s${s}`}
              className="nsui-shortcuts-cheatsheet-muted mb-2 px-2 text-[11px] font-medium tracking-[0.06em] uppercase"
            >
              {section.title}
            </h3>
            <ul className="flex flex-col gap-0.5">
              {section.items.map((item) => (
                <li key={item.rowKey}>
                  <button
                    type="button"
                    data-active={
                      activeRowKey === item.rowKey ? "" : undefined
                    }
                    data-rehearse
                    onClick={() => {
                      rehearse(item.rowKey, item.chords.length, item.label);
                      panelRef.current?.focus();
                    }}
                    aria-label={`${item.label}: ${spokenKeys(item.chords, isApple)}`}
                    className="nsui-shortcuts-cheatsheet-row"
                  >
                    <span
                      aria-hidden
                      className="min-w-0 truncate text-[13px] text-foreground"
                    >
                      {item.label}
                    </span>
                    <span
                      aria-hidden
                      className="flex shrink-0 items-center gap-1"
                    >
                      {item.chords.map((chord, step) => (
                        <span key={step} className="flex items-center gap-1">
                          {step > 0 && (
                            <span className="nsui-shortcuts-cheatsheet-then">
                              then
                            </span>
                          )}
                          {chord.tokens.map((token, t) => (
                            <kbd
                              key={t}
                              className="nsui-shortcuts-cheatsheet-cap"
                              data-pressed={
                                flash === `${item.rowKey}:${step}`
                                  ? ""
                                  : undefined
                              }
                            >
                              {displayToken(token, isApple)}
                            </kbd>
                          ))}
                        </span>
                      ))}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <footer className="mt-2 flex items-center justify-between gap-4 border-t border-border px-5 py-3 sm:px-6">
        <p className="nsui-shortcuts-cheatsheet-muted flex items-center gap-2 text-xs">
          {lastMatched ? (
            <span>
              Matched:{" "}
              <strong className="font-medium text-foreground">
                {lastMatched}
              </strong>
            </span>
          ) : (
            <>
              <kbd className="nsui-shortcuts-cheatsheet-cap" aria-hidden>
                Esc
              </kbd>
              <span>{onClose ? "to close" : "click any row to rehearse"}</span>
            </>
          )}
        </p>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="nsui-shortcuts-cheatsheet-close"
          >
            Close
          </button>
        ) : (
          <button
            type="button"
            onClick={() => panelRef.current?.focus()}
            className="nsui-shortcuts-cheatsheet-close"
          >
            {focused ? "Listening…" : "Focus to type"}
          </button>
        )}
      </footer>
    </div>
  );
}

const DEMO_SECTIONS: QuickKeySection[] = [
  {
    title: "Navigation",
    items: [
      { keys: ["Mod", "K"], label: "Command palette" },
      { keys: ["G", "then", "P"], label: "Go to projects" },
      { keys: ["G", "then", "I"], label: "Go to inbox" },
      { keys: ["/"], label: "Quick filter" },
    ],
  },
  {
    title: "Editing",
    items: [
      { keys: ["Mod", "Z"], label: "Undo" },
      { keys: ["Mod", "Shift", "Z"], label: "Redo" },
      { keys: ["Mod", "Enter"], label: "Submit comment" },
      { keys: ["?"], label: "Open shortcuts" },
    ],
  },
];

const VIEW_MODES = [
  { key: "inline", label: "内联面板" },
  { key: "modal", label: "框内弹窗" },
] as const;

export default function NsuiShortcutsCheatsheetDemo() {
  const [view, setView] = useState<"inline" | "modal">("inline");
  const [modalOpen, setModalOpen] = useState(true);
  const [platform, setPlatform] = useState<"mac" | "win">("mac");

  return (
    <div className="nsui-shortcuts-cheatsheet-root flex w-full flex-col items-center gap-3">
      <div className="flex w-full max-w-2xl flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="展示模式"
          items={VIEW_MODES}
          onChange={(next) => {
            setView(next);
            if (next === "modal") setModalOpen(true);
          }}
          value={view}
        />
        <div className="flex items-center gap-1.5">
          <Button
            className="h-8 text-xs"
            onClick={() => setPlatform((p) => (p === "mac" ? "win" : "mac"))}
            size="sm"
            type="button"
            variant="outline"
          >
            {platform === "mac" ? "macOS (⌘)" : "Windows (Ctrl)"}
          </Button>
        </div>
      </div>

      {view === "inline" ? (
        <div className="w-full max-w-2xl">
          <QuickKeyPanel
            isAppleOverride={platform === "mac"}
            sections={DEMO_SECTIONS}
          />
        </div>
      ) : (
        <div className="relative flex min-h-[430px] w-full max-w-2xl items-center justify-center overflow-hidden rounded-2xl border bg-background p-4">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex size-10 items-center justify-center rounded-xl border bg-muted/50 text-foreground">
              <Keyboard className="size-5" />
            </div>
            <p className="text-sm text-muted-foreground">
              弹窗态会将按键事件截获在速查面板内
            </p>
            <Button
              onClick={() => setModalOpen(true)}
              size="sm"
              type="button"
              variant="outline"
            >
              Open Shortcuts Sheet
            </Button>
          </div>

          {modalOpen && (
            <>
              <div
                aria-hidden
                className="nsui-shortcuts-cheatsheet-scrim absolute inset-0 z-10"
                onClick={() => setModalOpen(false)}
              />
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-4">
                <div className="pointer-events-auto w-full max-w-xl">
                  <QuickKeyPanel
                    isAppleOverride={platform === "mac"}
                    onClose={() => setModalOpen(false)}
                    sections={DEMO_SECTIONS}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
