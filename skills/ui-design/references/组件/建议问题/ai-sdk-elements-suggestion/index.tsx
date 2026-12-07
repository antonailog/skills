// 来源：https://elements.ai-sdk.dev/components/suggestion ｜ 许可证：Apache-2.0（vercel/ai-elements）
// 移植说明：完整保留 Suggestions + Suggestion 原语；合并官方 example-suggestion 与 example-suggestion-input 双示例并用 VariantTabs 切换，输入框外壳改用本地 @/ui 组件。

import { useState, type FormEvent } from "react";
import { GlobeIcon, MicIcon, PlusIcon, SendIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Suggestion, Suggestions } from "./suggestion";

const SUGGESTIONS = [
  "What are the latest trends in AI?",
  "How does machine learning work?",
  "Explain quantum computing",
  "Best practices for React development",
  "Tell me about TypeScript benefits",
  "How to optimize database queries?",
  "What is the difference between SQL and NoSQL?",
  "Explain cloud computing basics",
];

const MODELS = [
  { id: "gpt-4", name: "GPT-4" },
  { id: "gpt-3.5-turbo", name: "GPT-3.5 Turbo" },
  { id: "claude-2", name: "Claude 2" },
  { id: "claude-instant", name: "Claude Instant" },
  { id: "palm-2", name: "PaLM 2" },
  { id: "llama-2-70b", name: "Llama 2 70B" },
  { id: "llama-2-13b", name: "Llama 2 13B" },
  { id: "cohere-command", name: "Command" },
  { id: "mistral-7b", name: "Mistral 7B" },
];

const VARIANTS = [
  { key: "input", label: "联动输入框" },
  { key: "basic", label: "独立建议条" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function WithInputExample() {
  const [model, setModel] = useState<string>(MODELS[0].id);
  const [text, setText] = useState<string>("");
  const [searchEnabled, setSearchEnabled] = useState(false);
  const [submitted, setSubmitted] = useState<{
    text: string;
    modelName: string;
  } | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const modelName = MODELS.find((m) => m.id === model)?.name ?? model;
    setSubmitted({ text: text.trim(), modelName });
    setText("");
  };

  const handleSuggestionClick = (suggestion: string) => {
    setText(suggestion);
  };

  return (
    <div className="grid w-full min-w-0 gap-4">
      <div className="min-w-0">
        <Suggestions>
          {SUGGESTIONS.map((suggestion) => (
            <Suggestion
              key={suggestion}
              onClick={handleSuggestionClick}
              suggestion={suggestion}
            />
          ))}
        </Suggestions>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full overflow-hidden rounded-xl border bg-background shadow-xs focus-within:ring-1 focus-within:ring-ring"
      >
        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          placeholder="Ask me about anything..."
          className="w-full resize-none bg-transparent px-3.5 pt-3 pb-2 text-sm outline-none placeholder:text-muted-foreground"
        />
        <div className="flex items-center justify-between gap-2 border-t border-border/60 px-2.5 py-2">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              aria-label="Attach"
            >
              <PlusIcon size={16} />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              aria-label="Voice input"
            >
              <MicIcon size={16} />
            </Button>
            <Button
              type="button"
              variant={searchEnabled ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setSearchEnabled((prev) => !prev)}
              className="gap-1.5 text-xs text-muted-foreground data-[active=true]:text-foreground"
              data-active={searchEnabled}
            >
              <GlobeIcon size={15} />
              <span>Search</span>
            </Button>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger
                size="sm"
                className="h-8 border-none bg-transparent px-2 text-xs text-muted-foreground shadow-none hover:bg-accent hover:text-foreground focus-visible:ring-0"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                {MODELS.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            size="icon-sm"
            disabled={!text.trim()}
            aria-label="Send"
          >
            <SendIcon size={15} />
          </Button>
        </div>
      </form>

      {submitted && (
        <div className="flex items-center justify-between rounded-lg border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
          <span className="truncate">
            Sent to <strong className="text-foreground">{submitted.modelName}</strong>:{" "}
            {submitted.text}
          </span>
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="ml-2 shrink-0 cursor-pointer text-xs underline hover:text-foreground"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}

function BasicExample() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="grid w-full min-w-0 gap-3">
      <div className="min-w-0">
        <Suggestions>
          {SUGGESTIONS.map((suggestion) => (
            <Suggestion
              key={suggestion}
              onClick={(val) => setSelected(val)}
              suggestion={suggestion}
            />
          ))}
        </Suggestions>
      </div>
      <p className="text-xs text-muted-foreground">
        {selected ? (
          <>
            Selected suggestion:{" "}
            <span className="font-medium text-foreground">{selected}</span>
          </>
        ) : (
          "横向拖动或滚轮滑动查看全部 8 条建议，点击胶囊触发 onClick(suggestion)。"
        )}
      </p>
    </div>
  );
}

export default function AiSdkElementsSuggestionDemo() {
  const [variant, setVariant] = useState<Variant>("input");

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="w-full min-w-0 rounded-xl border bg-background p-4 shadow-xs">
        {variant === "input" ? <WithInputExample /> : <BasicExample />}
      </div>
    </div>
  );
}
