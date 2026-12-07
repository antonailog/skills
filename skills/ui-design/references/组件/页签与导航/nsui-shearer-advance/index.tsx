// Source: https://design.helpmarq.com/components/shearer-advance | License: MIT (nikolas-sapa/ns-ui)
// Ported: scoped --nsui-sa-muted CSS variable in nsui-shearer-advance.css; built interactive VariantTabs covering loading, exhausted, and idle states plus a simulated batch-loading list context.
"use client";

import { useEffect, useRef, useState } from "react";
import { PlayIcon, RotateCcwIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ShearerAdvance } from "./shearer-advance";
import "./nsui-shearer-advance.css";

const VARIANTS = [
  { key: "loading", label: "加载推进 (loading)" },
  { key: "exhausted", label: "已耗尽停泊 (exhausted)" },
  { key: "idle", label: "待机静止 (idle)" },
  { key: "feed", label: "模拟批次加载" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const ALL_ROWS = [
  { id: "LOG-401", text: "Indexed 1,240 workspace documents", ms: "14ms" },
  { id: "LOG-402", text: "Hydrated navigation breadcrumb cache", ms: "9ms" },
  { id: "LOG-403", text: "Compacted telemetry segments", ms: "22ms" },
  { id: "LOG-404", text: "Synced permissions snapshot", ms: "11ms" },
  { id: "LOG-405", text: "Flushed incremental search index", ms: "18ms" },
  { id: "LOG-406", text: "Verified archive checksum", ms: "7ms" },
];

export default function NsuiShearerAdvanceDemo() {
  const [variant, setVariant] = useState<Variant>("loading");
  const [visibleCount, setVisibleCount] = useState(2);
  const [batchLoading, setBatchLoading] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const feedExhausted = visibleCount >= ALL_ROWS.length;

  const loadNextBatch = () => {
    if (batchLoading || feedExhausted) return;
    setBatchLoading(true);
    timerRef.current = window.setTimeout(() => {
      setVisibleCount((c) => Math.min(ALL_ROWS.length, c + 2));
      setBatchLoading(false);
    }, 1600);
  };

  const resetFeed = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setBatchLoading(false);
    setVisibleCount(2);
  };

  const loading =
    variant === "loading" ? true : variant === "feed" ? batchLoading : false;
  const exhausted =
    variant === "exhausted"
      ? true
      : variant === "feed"
        ? feedExhausted
        : false;

  return (
    <div className="nsui-sa-scope mx-auto flex w-full max-w-[520px] flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full rounded-xl border bg-background p-5 shadow-xs">
        {variant === "feed" ? (
          <>
            <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
              <span className="tabular-nums">
                已加载 {visibleCount} / {ALL_ROWS.length} 条记录
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={batchLoading || feedExhausted}
                  onClick={loadNextBatch}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <PlayIcon className="size-3" />
                  拉取下一批
                </button>
                <button
                  type="button"
                  onClick={resetFeed}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <RotateCcwIcon className="size-3" />
                  重置
                </button>
              </div>
            </div>
            <ul className="mb-3 divide-y divide-border rounded-lg border text-xs">
              {ALL_ROWS.slice(0, visibleCount).map((row) => (
                <li
                  key={row.id}
                  className="flex items-center justify-between gap-2 px-3 py-2"
                >
                  <span className="font-mono text-muted-foreground">
                    {row.id}
                  </span>
                  <span className="flex-1 truncate text-foreground">
                    {row.text}
                  </span>
                  <span className="font-mono text-muted-foreground tabular-nums">
                    {row.ms}
                  </span>
                </li>
              ))}
            </ul>
            <ShearerAdvance loading={loading} exhausted={exhausted} />
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {batchLoading
                ? "正在推进加载下一批…"
                : feedExhausted
                  ? "已全部加载完成，采煤机平稳停泊在轨道终点。"
                  : "待机中，点击「拉取下一批」观察推进与终态停泊。"}
            </p>
          </>
        ) : (
          <>
            <div className="rounded-lg border border-dashed bg-muted/20 px-4 py-3">
              <ShearerAdvance loading={loading} exhausted={exhausted} />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {variant === "loading" &&
                  "往返切割推进 · 下方输送带单向运转 · 液压支架波浪跟进"}
                {variant === "exhausted" &&
                  "列表已到底 · 机身停泊在末端止挡线处 · 滚筒与传送带静止"}
                {variant === "idle" &&
                  "未加载态 · 停留在固定错峰静态帧（与 reduced-motion 同帧）"}
              </span>
              <span className="shrink-0 font-mono text-[11px] uppercase">
                {variant}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
