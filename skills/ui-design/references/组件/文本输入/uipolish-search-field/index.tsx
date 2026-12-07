// 来源：https://uipolish.com/components/search-field （MIT，cortez/uipolish，https://uipolish.com/r/search-field.json）
// 移植改动：将 uipolish tokens 作用域化到 .uip-sf-scope（跟随 html.dark），@property 与 @keyframes 加 uip-sf- 前缀；为避免候选页多 Demo 抢焦点，默认关闭全局 document 快捷键监听，改为在 Demo 卡片区域内按 / 聚焦。

import { useEffect, useMemo, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { SearchField } from "./search-field";
import "./uipolish-search-field.css";

const VIEWS = [
  { key: "interactive", label: "交互搜索" },
  { key: "states", label: "全状态一览" },
] as const;

type View = (typeof VIEWS)[number]["key"];

const ITEMS = [
  { title: "Search field", meta: "Reserved clear slot · two-step Escape" },
  { title: "Command palette", meta: "Keyboard-first navigation & actions" },
  { title: "Model picker", meta: "Grouped list with quick filter" },
  { title: "Alert banner", meta: "Inline feedback with tonal border" },
  { title: "Split view", meta: "Resizable panes with keyboard handle" },
];

function InteractiveView() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [forceLoading, setForceLoading] = useState(false);
  const [clearCount, setClearCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const handleChange = (next: string) => {
    setQuery(next);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    if (!next.trim()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    timerRef.current = window.setTimeout(() => {
      setLoading(false);
      timerRef.current = null;
    }, 950);
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ITEMS;
    return ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q),
    );
  }, [query]);

  const busy = forceLoading || loading;

  return (
    <div
      tabIndex={-1}
      onKeyDown={(e) => {
        const target = e.target as HTMLElement | null;
        if (
          e.key === "/" &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.altKey &&
          target &&
          !/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
        ) {
          e.preventDefault();
          inputRef.current?.focus();
          inputRef.current?.select();
        }
      }}
      className="flex w-full max-w-md flex-col gap-3 rounded-xl border border-(--ui-border) bg-(--ui-surface) p-4 outline-none"
      style={{ boxShadow: "var(--ui-shadow-resting)" }}
    >
      <SearchField
        ref={inputRef}
        label="Search components"
        placeholder="Search components…"
        shortcut="/"
        value={query}
        loading={busy}
        onChange={(e) => handleChange(e.target.value)}
        onClear={() => {
          setQuery("");
          setLoading(false);
          setClearCount((c) => c + 1);
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-(--ui-muted)">
        <span>一次 Esc 清空，再按 Esc 失焦</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setForceLoading((v) => !v)}
            className="cursor-pointer rounded-md border border-(--ui-border-strong) px-2 py-1 text-xs text-(--ui-foreground) transition-colors hover:bg-(--ui-fill)"
          >
            {forceLoading ? "停止加载呼吸" : "演示加载呼吸"}
          </button>
          {clearCount > 0 && (
            <span className="tabular-nums text-(--ui-subtle)">已清除 {clearCount} 次</span>
          )}
        </div>
      </div>

      <ul className="divide-y divide-(--ui-border) rounded-lg border border-(--ui-border)">
        {results.length > 0 ? (
          results.map((item) => (
            <li
              key={item.title}
              className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
            >
              <span className="font-medium text-(--ui-foreground)">{item.title}</span>
              <span className="truncate text-xs text-(--ui-muted)">{item.meta}</span>
            </li>
          ))
        ) : (
          <li className="px-3 py-4 text-center text-xs text-(--ui-muted)">
            No matches for “{query}”
          </li>
        )}
      </ul>
    </div>
  );
}

function StatesView() {
  return (
    <div
      className="flex w-full max-w-md flex-col gap-4 rounded-xl border border-(--ui-border) bg-(--ui-surface) p-4"
      style={{ boxShadow: "var(--ui-shadow-resting)" }}
    >
      <SearchField
        label="Empty with shortcut hint"
        showLabel
        placeholder="Search files…"
        shortcut="/"
      />
      <SearchField
        label="Filled (reserved clear slot, zero text shift)"
        showLabel
        defaultValue="search-field.module.css"
        placeholder="Search files…"
      />
      <SearchField
        label="Loading (magnifier breathes after 300ms)"
        showLabel
        defaultValue="keyboard"
        loading
        placeholder="Search files…"
      />
      <SearchField
        label="Disabled"
        showLabel
        defaultValue="Read-only query"
        disabled
        placeholder="Search files…"
      />
    </div>
  );
}

export default function UiPolishSearchFieldDemo() {
  const [view, setView] = useState<View>("interactive");

  return (
    <div className="uip-sf-scope flex w-full flex-col items-center gap-4">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />
      {view === "interactive" ? <InteractiveView /> : <StatesView />}
    </div>
  );
}
