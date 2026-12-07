// 来源: https://beamline.io/components/shortcut-recorder | 许可证: MIT (dprvda/beamline 免费开源条目)
// 移植说明: 完整保留核心录制器（shortcutFromEvent、RESERVED 保留键表、冲突/保留键二次确认 Alert、Escape 取消、Backspace 清除、修饰键校验、保存高亮动效）与 CSS @container 自适应速查表（filterRanked + Highlight）；精简外围 Beamline runtime/i18n 与 CSS Modules composes，改用作用域前缀样式表以兼容 Vite 生产打包。

import {
  Fragment,
  useCallback,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { AlertTriangle, RotateCcw, Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import "./beamline-shortcut-recorder.css";

// ============================================================================
// Platform & Controllable State Helpers
// ============================================================================

export type Platform = "mac" | "other";

const neverSub = () => () => {};
const isApplePlatform = () =>
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

function useApplePlatform() {
  return useSyncExternalStore(neverSub, isApplePlatform, () => false);
}

function useControllable<T>(
  value: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
) {
  const [own, setOwn] = useState<T>(initial);
  const current = value !== undefined ? value : own;
  const latest = useRef(current);
  latest.current = current;
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function"
          ? (next as (prev: T) => T)(latest.current)
          : next;
      latest.current = resolved;
      if (value === undefined) setOwn(resolved);
      onChange?.(resolved);
    },
    [value, onChange],
  );
  return [current, set] as const;
}

// ============================================================================
// Ranked Search & Highlight (from Beamline _shared/match.tsx)
// ============================================================================

function rank(
  query: string,
  label: string,
  keywords?: string[],
  description?: string,
): number {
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
    const hay = [
      l,
      ...(keywords ?? []).map((k) => k.toLowerCase()),
      description?.toLowerCase() ?? "",
    ];
    if (words.every((w) => hay.some((h) => h.includes(w))))
      return words.some((w) => l.startsWith(w)) ? 50 : 40;
  }
  if (description?.toLowerCase().includes(q)) return 30;
  let i = 0;
  for (const ch of l) if (ch === q[i]) i++;
  return i === q.length ? 15 : 0;
}

function filterRanked<T>(
  items: T[],
  query: string,
  get: (item: T) => {
    label: string;
    keywords?: string[];
    description?: string;
  },
): T[] {
  if (!query.trim()) return items;
  return items
    .map((item, order) => {
      const g = get(item);
      return { item, order, s: rank(query, g.label, g.keywords, g.description) };
    })
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.order - b.order)
    .map((r) => r.item);
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="bg-transparent font-semibold text-foreground">
        {text.slice(at, at + q.length)}
      </mark>
      {text.slice(at + q.length)}
    </>
  );
}

// ============================================================================
// Beamline Kbd
// ============================================================================

const MAP_MAC: Record<string, string> = {
  mod: "⌘",
  cmd: "⌘",
  ctrl: "⌃",
  alt: "⌥",
  option: "⌥",
  shift: "⇧",
  enter: "↵",
  backspace: "⌫",
  esc: "Esc",
  tab: "⇥",
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
  space: "Space",
};

const MAP_PC: Record<string, string> = {
  mod: "Ctrl",
  cmd: "Ctrl",
  ctrl: "Ctrl",
  alt: "Alt",
  option: "Alt",
  shift: "Shift",
  enter: "Enter",
  backspace: "Backspace",
  esc: "Esc",
  tab: "Tab",
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
  space: "Space",
};

const SPOKEN_KEY: Record<string, string> = {
  "⌘": "Command",
  "⌃": "Control",
  "⌥": "Option",
  "⇧": "Shift",
  "↵": "Enter",
  "⌫": "Backspace",
  "⇥": "Tab",
  "↑": "Up",
  "↓": "Down",
  "←": "Left",
  "→": "Right",
};

function BeamlineKbd({
  keys,
  platform,
  size = "md",
  className,
}: {
  keys: string[];
  platform?: Platform;
  size?: "sm" | "md";
  className?: string;
}) {
  const detectedMac = useApplePlatform();
  const mac = platform === undefined ? detectedMac : platform === "mac";
  const map = mac ? MAP_MAC : MAP_PC;

  const parts: string[][] = [[]];
  for (const k of keys) {
    if (k.toLowerCase() === "then") parts.push([]);
    else parts[parts.length - 1].push(k);
  }
  const steps = parts.filter((s) => s.length > 0);
  const label = (k: string) =>
    map[k.toLowerCase()] ?? (k.length === 1 ? k.toUpperCase() : k);

  return (
    <kbd className={cn("beamline-shortcut-recorder-keys", className)}>
      {steps.map((step, s) => (
        <Fragment key={s}>
          {s > 0 && (
            <span className="px-0.5 text-[11px] text-muted-foreground">
              then
            </span>
          )}
          {step.map((k, i) => {
            const shown = label(k);
            return (
              <span
                key={`${k}-${i}`}
                className={cn(
                  "beamline-shortcut-recorder-cap",
                  size === "sm" && "beamline-shortcut-recorder-cap-sm",
                )}
              >
                {SPOKEN_KEY[shown] ? (
                  <>
                    <span aria-hidden>{shown}</span>
                    <span className="sr-only">{SPOKEN_KEY[shown]}</span>
                  </>
                ) : (
                  shown
                )}
              </span>
            );
          })}
        </Fragment>
      ))}
    </kbd>
  );
}

// ============================================================================
// ShortcutRecorder & ShortcutCheatsheet
// ============================================================================

export interface ShortcutBinding {
  shortcut: string;
  label: string;
  group?: string;
}

export const RESERVED = [
  "mod+w",
  "mod+t",
  "mod+n",
  "mod+q",
  "mod+r",
  "mod+l",
  "mod+shift+n",
  "mod+shift+t",
  "mod+tab",
  "alt+f4",
  "mod+h",
  "mod+m",
];

export function shortcutFromEvent(
  e: {
    key: string;
    code: string;
    metaKey: boolean;
    ctrlKey: boolean;
    altKey: boolean;
    shiftKey: boolean;
  },
  mac: boolean,
): string | null {
  if (["Meta", "Control", "Alt", "Shift", "OS"].includes(e.key)) return null;
  const key = e.code.startsWith("Key")
    ? e.code.slice(3).toLowerCase()
    : e.code.startsWith("Digit")
      ? e.code.slice(5)
      : e.key === " "
        ? "space"
        : e.key.toLowerCase();
  const parts = [
    (mac ? e.metaKey : e.ctrlKey) && "mod",
    mac && e.ctrlKey && "ctrl",
    e.altKey && "alt",
    e.shiftKey && "shift",
    key,
  ].filter(Boolean);
  return parts.join("+");
}

const keysOf = (s: string) =>
  s
    .split("+")
    .map((k) =>
      k === "enter" ? "enter" : k.length === 1 ? k.toUpperCase() : k,
    );

export interface ShortcutRecorderProps {
  label: ReactNode;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (
    value: string | null,
    details: { replaced?: ShortcutBinding },
  ) => void;
  resetValue?: string | null;
  bindings?: ShortcutBinding[];
  warnReserved?: boolean;
  requireModifier?: boolean;
  platform?: Platform;
  placeholder?: string;
  description?: ReactNode;
  disabled?: boolean;
  id?: string;
  className?: string;
  style?: CSSProperties;
  /** Optional imperative simulation hook for interactive candidate preview */
  simulatedInput?: {
    nonce: number;
    shortcut: string;
    requireModFail?: boolean;
  } | null;
}

export function ShortcutRecorder({
  label,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  resetValue,
  bindings = [],
  warnReserved = true,
  requireModifier = true,
  platform,
  placeholder = "Not set",
  description,
  disabled,
  id,
  className,
  style,
  simulatedInput,
}: ShortcutRecorderProps) {
  const [value, setValue] = useControllable(valueProp, defaultValue);
  const [recording, setRecording] = useState(false);
  const [live, setLive] = useState<string[]>([]);
  const [pending, setPending] = useState<{
    shortcut: string;
    clash?: ShortcutBinding;
    reserved?: boolean;
  } | null>(null);
  const [note, setNote] = useState<string>();
  const [saved, setSaved] = useState(0);
  const lastNonce = useRef<number | null>(null);

  const detected = useApplePlatform();
  const mac = platform ? platform === "mac" : detected;
  const auto = useId();
  const fieldId = id ?? `shortcut-${auto}`;

  const commit = useCallback(
    (s: string | null, replaced?: ShortcutBinding) => {
      setValue(s);
      onValueChange?.(s, { replaced });
      setPending(null);
      setNote(undefined);
      setSaved((n) => n + 1);
    },
    [onValueChange, setValue],
  );

  const processCandidate = useCallback(
    (s: string, hasModifier: boolean) => {
      if (requireModifier && !hasModifier && !/^f\d{1,2}$/.test(s)) {
        setNote(`Add ${mac ? "⌘" : "Ctrl"}, Alt or Shift to the key.`);
        setLive([]);
        return;
      }
      setRecording(false);
      setLive([]);
      const clash = bindings.find((b) => b.shortcut === s);
      const reserved = warnReserved && RESERVED.includes(s);
      if (s === value) {
        setNote(undefined);
        return;
      }
      setNote(undefined);
      if (clash || reserved) setPending({ shortcut: s, clash, reserved });
      else commit(s);
    },
    [bindings, commit, mac, requireModifier, value, warnReserved],
  );

  if (simulatedInput && simulatedInput.nonce !== lastNonce.current) {
    lastNonce.current = simulatedInput.nonce;
    if (simulatedInput.requireModFail) {
      setRecording(true);
      setPending(null);
      setNote(`Add ${mac ? "⌘" : "Ctrl"}, Alt or Shift to the key.`);
    } else {
      const clash = bindings.find((b) => b.shortcut === simulatedInput.shortcut);
      const reserved =
        warnReserved && RESERVED.includes(simulatedInput.shortcut);
      setRecording(false);
      setNote(undefined);
      if (clash || reserved) {
        setPending({ shortcut: simulatedInput.shortcut, clash, reserved });
      }
    }
  }

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!recording) return;
    e.preventDefault();
    e.stopPropagation();
    const mods = [
      (mac ? e.metaKey : e.ctrlKey) && "mod",
      mac && e.ctrlKey && "ctrl",
      e.altKey && "alt",
      e.shiftKey && "shift",
    ].filter(Boolean) as string[];
    const s = shortcutFromEvent(e, mac);
    if (!s) {
      setLive(mods);
      return;
    }
    if (!mods.length && e.key === "Escape") {
      setRecording(false);
      setLive([]);
      setNote(undefined);
      return;
    }
    if (!mods.length && (e.key === "Backspace" || e.key === "Delete")) {
      setRecording(false);
      setLive([]);
      commit(null);
      return;
    }
    processCandidate(s, mods.length > 0);
  };

  const help =
    note ?? (recording ? "Escape cancels · Backspace clears" : description);

  return (
    <div
      data-slot="shortcut-recorder"
      style={style}
      className={cn("flex min-w-0 flex-col gap-1.5", className)}
    >
      <label
        htmlFor={fieldId}
        className="text-xs font-medium text-foreground select-none"
      >
        {label}
      </label>

      <div className="flex items-center gap-2">
        <button
          id={fieldId}
          type="button"
          disabled={disabled}
          aria-pressed={recording}
          aria-describedby={`${fieldId}-help`}
          data-slot="shortcut-recorder-field"
          data-recording={recording ? "" : undefined}
          data-saved={saved ? (saved % 2 ? "a" : "b") : undefined}
          data-disabled={disabled ? "" : undefined}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget && e.animationName.includes("saved"))
              setSaved(0);
          }}
          onClick={() => {
            setRecording((r) => !r);
            setPending(null);
            setNote(undefined);
            setLive([]);
          }}
          onKeyDown={onKey}
          onBlur={() => {
            setRecording(false);
            setLive([]);
          }}
          className="beamline-shortcut-recorder-frame flex-1 cursor-pointer text-left"
        >
          {recording ? (
            live.length ? (
              <BeamlineKbd platform={platform} keys={live} />
            ) : (
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <span aria-hidden className="beamline-shortcut-recorder-dot" />
                Press the keys…
              </span>
            )
          ) : value ? (
            <BeamlineKbd platform={platform} keys={keysOf(value)} />
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </button>

        {resetValue !== undefined && value !== resetValue && (
          <Button
            variant="ghost"
            size="sm"
            type="button"
            className="size-8 p-0 text-muted-foreground hover:text-foreground"
            aria-label="Reset to default"
            onClick={() => commit(resetValue)}
          >
            <RotateCcw className="size-3.5" />
          </Button>
        )}
      </div>

      {help && (
        <p
          id={`${fieldId}-help`}
          aria-live="polite"
          className={cn(
            "flex items-start gap-1.5 text-xs leading-snug",
            note ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground",
          )}
        >
          {note && <AlertTriangle aria-hidden className="mt-0.5 size-3.5 shrink-0" />}
          <span>{help}</span>
        </p>
      )}

      {pending && (
        <div
          role="alert"
          className="beamline-shortcut-recorder-alert mt-0.5 flex-col sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
            />
            <div className="min-w-0">
              <BeamlineKbd
                platform={platform}
                keys={keysOf(pending.shortcut)}
                size="sm"
              />{" "}
              {pending.clash ? (
                <>
                  already runs{" "}
                  <b className="font-medium text-foreground">
                    {pending.clash.label}
                  </b>
                  .
                </>
              ) : (
                <>
                  is usually kept by the browser or system and may not reach the
                  app.
                </>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 pl-6 sm:pl-0">
            <Button
              size="sm"
              type="button"
              variant="outline"
              className="h-7 px-2.5 text-xs"
              onClick={() => setPending(null)}
            >
              Keep current
            </Button>
            <Button
              size="sm"
              type="button"
              className="h-7 px-2.5 text-xs"
              onClick={() => commit(pending.shortcut, pending.clash)}
            >
              {pending.clash ? "Replace" : "Use anyway"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function ShortcutCheatsheet({
  bindings,
  platform,
  className,
}: {
  bindings: ShortcutBinding[];
  platform?: Platform;
  className?: string;
}) {
  const [q, setQ] = useState("");
  const shown = filterRanked(bindings, q, (b) => ({
    label: b.label,
    keywords: [b.shortcut, b.group ?? ""],
  }));
  const groups = [...new Set(shown.map((b) => b.group ?? ""))];

  return (
    <div
      data-slot="shortcut-cheatsheet"
      className={cn("@container grid gap-3", className)}
    >
      <div className="beamline-shortcut-recorder-frame">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <input
          type="search"
          role="searchbox"
          aria-label="Search shortcuts"
          placeholder="Search shortcuts"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="h-full w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setQ("")}
            className="inline-flex size-5 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      <div className="grid content-start gap-3 @lg:grid-cols-2 @lg:gap-x-6">
        {groups.map((g) => (
          <section
            key={g}
            aria-label={g || "Shortcuts"}
            className="grid content-start gap-0.5"
          >
            {g && (
              <h4 className="px-2 pb-0.5 text-xs font-medium text-muted-foreground">
                {g}
              </h4>
            )}
            {shown
              .filter((b) => (b.group ?? "") === g)
              .map((b) => (
                <div
                  key={b.shortcut + b.label}
                  data-slot="shortcut-cheatsheet-row"
                  className="beamline-shortcut-recorder-row"
                >
                  <span className="min-w-0 truncate" title={b.label}>
                    <Highlight text={b.label} query={q} />
                  </span>
                  <BeamlineKbd
                    platform={platform}
                    keys={keysOf(b.shortcut)}
                    size="sm"
                    className="shrink-0"
                  />
                </div>
              ))}
          </section>
        ))}
      </div>

      {!shown.length && (
        <p className="px-2 text-sm text-muted-foreground">
          No shortcut matches “{q}”.
        </p>
      )}
    </div>
  );
}

// ============================================================================
// Demo Component
// ============================================================================

const INITIAL_BINDINGS: (ShortcutBinding & { id: string; defaultKey: string })[] = [
  { id: "search", label: "Quick search", shortcut: "mod+k", defaultKey: "mod+k", group: "Navigation" },
  { id: "sidebar", label: "Toggle sidebar", shortcut: "mod+b", defaultKey: "mod+b", group: "Navigation" },
  { id: "new-doc", label: "New document", shortcut: "mod+shift+e", defaultKey: "mod+shift+e", group: "Workspace" },
  { id: "save", label: "Save changes", shortcut: "mod+s", defaultKey: "mod+s", group: "Editor" },
  { id: "undo", label: "Undo action", shortcut: "mod+z", defaultKey: "mod+z", group: "Editor" },
  { id: "comment", label: "Add comment", shortcut: "mod+shift+m", defaultKey: "mod+shift+m", group: "Workspace" },
];

const LAYOUT_TABS = [
  { key: "wide", label: "宽容器双栏" },
  { key: "narrow", label: "窄容器单栏 (@container)" },
] as const;

export default function BeamlineShortcutRecorderDemo() {
  const [layout, setLayout] = useState<"wide" | "narrow">("wide");
  const [platform, setPlatform] = useState<Platform>("mac");
  const [entries, setEntries] = useState(INITIAL_BINDINGS);
  const [sim, setSim] = useState<{
    nonce: number;
    shortcut: string;
    requireModFail?: boolean;
  } | null>(null);

  const editableIds = ["search", "sidebar", "new-doc"];

  const updateBinding = (
    id: string,
    nextShortcut: string | null,
    replaced?: ShortcutBinding,
  ) => {
    setEntries((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return { ...item, shortcut: nextShortcut ?? "" };
        }
        if (replaced && item.label === replaced.label && item.shortcut === replaced.shortcut) {
          return { ...item, shortcut: "" };
        }
        return item;
      }),
    );
  };

  const activeBindings: ShortcutBinding[] = entries
    .filter((e) => e.shortcut)
    .map(({ shortcut, label, group }) => ({ shortcut, label, group }));

  return (
    <div className="beamline-shortcut-recorder-root flex w-full flex-col items-center gap-3">
      <div className="flex w-full max-w-2xl flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="容器宽度模式"
          items={LAYOUT_TABS}
          onChange={setLayout}
          value={layout}
        />
        <div className="flex items-center gap-1.5">
          <Button
            className="h-8 text-xs"
            onClick={() => setPlatform((p) => (p === "mac" ? "other" : "mac"))}
            size="sm"
            type="button"
            variant="outline"
          >
            {platform === "mac" ? "Mac (⌘)" : "Win/Linux (Ctrl)"}
          </Button>
          <Button
            className="h-8 gap-1 text-xs"
            onClick={() => {
              setEntries(INITIAL_BINDINGS);
              setSim(null);
            }}
            size="sm"
            type="button"
            variant="outline"
          >
            <RotateCcw className="size-3.5" />
            重置
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "flex w-full flex-col gap-5 rounded-2xl border bg-background p-5 shadow-xs transition-[max-width] duration-200",
          layout === "wide" ? "max-w-2xl" : "max-w-[360px]",
        )}
      >
        {/* Recorders Section */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              Custom Shortcuts
            </h3>
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setSim({ nonce: Date.now(), shortcut: "mod+b" })
                }
                className="cursor-pointer rounded-md border px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                演示冲突
              </button>
              <button
                type="button"
                onClick={() =>
                  setSim({ nonce: Date.now(), shortcut: "mod+w" })
                }
                className="cursor-pointer rounded-md border px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                演示保留键
              </button>
              <button
                type="button"
                onClick={() =>
                  setSim({
                    nonce: Date.now(),
                    shortcut: "k",
                    requireModFail: true,
                  })
                }
                className="cursor-pointer rounded-md border px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                缺修饰键
              </button>
            </div>
          </div>

          <div className="grid gap-3">
            {entries
              .filter((e) => editableIds.includes(e.id))
              .map((entry, idx) => (
                <ShortcutRecorder
                  key={entry.id}
                  label={entry.label}
                  value={entry.shortcut || null}
                  resetValue={entry.defaultKey}
                  platform={platform}
                  description={
                    idx === 0
                      ? "Click to record a combo (e.g. ⌘⇧P), Backspace clears"
                      : undefined
                  }
                  bindings={activeBindings.filter(
                    (b) => b.label !== entry.label,
                  )}
                  simulatedInput={idx === 0 ? sim : null}
                  onValueChange={(next, { replaced }) =>
                    updateBinding(entry.id, next, replaced)
                  }
                />
              ))}
          </div>
        </div>

        <div className="border-t border-border" />

        {/* Container-query Cheatsheet */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground">
            Shortcut Cheatsheet
          </h3>
          <ShortcutCheatsheet bindings={activeBindings} platform={platform} />
        </div>
      </div>
    </div>
  );
}
