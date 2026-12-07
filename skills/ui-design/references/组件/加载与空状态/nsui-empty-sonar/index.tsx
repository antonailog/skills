// 来源：https://design.helpmarq.com/r/empty-state-sonar.json（演示页 https://design.helpmarq.com/components/empty-state-sonar） | 许可证：MIT（nikolas-sapa/ns-ui）
// 移植改动：提取内联 <style> 至 empty-state-sonar.css 并将全部类名/keyframes/CSS 变量加上 nsui-empty-sonar- 前缀；将未定义的 text-ns-muted 映射为 shadcn 的 text-muted-foreground；Demo 提供声呐空态 ↔ 拉取到达（冻结声呐并生长骨架行 → 淡入内容）的完整交互重放。

import { useState } from "react";
import { RotateCcw, Radar } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { EchoSound, type EchoSoundItem } from "./empty-state-sonar";

const MODES = [
  { key: "empty", label: "声呐探测态" },
  { key: "loaded", label: "数据到达演示" },
] as const;

type ModeKey = (typeof MODES)[number]["key"];

const SAMPLE_RESULTS: { id: string; title: string; meta: string; tag: string }[] = [
  { id: "r1", title: "Realtime webhook delivery queue", meta: "Updated 2m ago · eu-west-1", tag: "Active" },
  { id: "r2", title: "Edge cache invalidation rules", meta: "Updated 14m ago · global", tag: "Synced" },
  { id: "r3", title: "Billing usage aggregation job", meta: "Updated 1h ago · us-east-1", tag: "Healthy" },
  { id: "r4", title: "Audit log retention policy", meta: "Updated 3h ago · compliance", tag: "Verified" },
];

function buildItems(): EchoSoundItem[] {
  return SAMPLE_RESULTS.map((row) => ({
    id: row.id,
    content: (
      <div className="flex h-full items-center justify-between rounded-lg border border-border bg-card px-3.5 text-left">
        <div className="min-w-0">
          <div className="truncate text-sm font-medium text-foreground">{row.title}</div>
          <div className="truncate text-xs text-muted-foreground">{row.meta}</div>
        </div>
        <span className="ml-3 shrink-0 rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          {row.tag}
        </span>
      </div>
    ),
  }));
}

const SAMPLE_ITEMS: EchoSoundItem[] = buildItems();

export default function NsuiEmptySonarDemo() {
  const [mode, setMode] = useState<ModeKey>("empty");
  const [query, setQuery] = useState("webhook latency");

  const items = mode === "loaded" ? SAMPLE_ITEMS : null;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <div className="flex items-center gap-2">
          {mode === "empty" ? (
            <Button type="button" size="sm" onClick={() => setMode("loaded")}>
              <Radar className="size-3.5" />
              触发数据到达
            </Button>
          ) : (
            <Button type="button" size="sm" variant="outline" onClick={() => setMode("empty")}>
              <RotateCcw className="size-3.5" />
              重置声呐空态
            </Button>
          )}
        </div>
      </div>

      <div className="w-full rounded-xl border border-border bg-background p-5">
        <EchoSound
          items={items}
          query={query}
          rowHeight={52}
          rowGap={10}
          stageRows={4}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>声呐波纹周期探测；点击「触发数据到达」可在任意时刻原地冻结波纹并生长出骨架行。</span>
        <div className="flex items-center gap-1.5">
          <span>查询词：</span>
          {["webhook latency", ""].map((q) => (
            <button
              key={q || "none"}
              type="button"
              onClick={() => setQuery(q)}
              className={`cursor-pointer rounded-md border px-2 py-0.5 transition-colors ${
                query === q
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {q ? `"${q}"` : "无关键词"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
