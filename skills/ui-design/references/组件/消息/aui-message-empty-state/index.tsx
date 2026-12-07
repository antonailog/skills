// 来源：https://www.assistant-ui.com/elements/empty-state（https://r.assistant-ui.com/elements-empty-state.json） · 许可证：MIT（assistant-ui/assistant-ui）
// 移植：empty-state / surfaces 原样（standalone 版），EmptyStateComposer 多一个可选 value（见 empty-state.tsx 顶部）。
// Demo 照官方 demo/elements/empty-state.tsx 和 states 夹具（默认、无建议、发送禁用、多个建议）；「重放」重新挂载，再看一遍入场。
// 原作 standalone 演示里胶囊没接点击；这里照文档 runtime 写法的默认行为：点胶囊把这句填进输入框，再点发送清空。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  EmptyState,
  EmptyStateComposer,
  EmptyStateGreeting,
  EmptyStateSuggestion,
  EmptyStateSuggestions,
} from "./empty-state";

const SUGGESTIONS = ["Explain this repo", "Find a bug", "Write a migration"];
const MANY = [
  "Explain this repo",
  "Find why the converter drops empty parts",
  "Write a migration for 0.14",
  "Summarize yesterday's PRs",
  "Add a regression test",
  "Review my open diff",
];

const VARIANTS = [
  { key: "default", label: "默认" },
  { key: "no-suggestions", label: "无建议" },
  { key: "disabled", label: "发送禁用" },
  { key: "many", label: "多个建议" },
] as const;
type VariantKey = (typeof VARIANTS)[number]["key"];

function Story({ variant }: { variant: VariantKey }) {
  const [draft, setDraft] = useState("");
  const disabled = variant === "disabled";
  const suggestions = variant === "many" ? MANY : variant === "no-suggestions" ? [] : SUGGESTIONS;

  return (
    <EmptyState>
      <EmptyStateGreeting>
        {variant === "many" ? "Good morning, Harry. Where do we start?" : "What are we building?"}
      </EmptyStateGreeting>
      {suggestions.length > 0 && (
        <EmptyStateSuggestions>
          {suggestions.map((suggestion, i) => (
            <EmptyStateSuggestion
              key={suggestion}
              index={i}
              disabled={disabled}
              onClick={() => setDraft(suggestion)}
            >
              {suggestion}
            </EmptyStateSuggestion>
          ))}
        </EmptyStateSuggestions>
      )}
      <EmptyStateComposer
        placeholder="Ask anything"
        value={draft}
        onSend={disabled ? undefined : () => setDraft("")}
      />
    </EmptyState>
  );
}

export default function Demo() {
  const [variant, setVariant] = useState<VariantKey>("default");
  const [run, setRun] = useState(0);

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          重放
        </button>
      </div>
      <div className="flex min-h-72 w-full items-center justify-center py-6">
        <Story key={`${variant}-${run}`} variant={variant} />
      </div>
    </div>
  );
}
