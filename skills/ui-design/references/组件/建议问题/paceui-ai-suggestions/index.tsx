// 来源：https://paceui.com/components/gsap/ai-suggestions ；https://paceui.com/components/native-ai/chat-suggestions ｜ 许可证：MIT（paceui/gsap）
// 移植说明：完整移植 Motion 版、GSAP 版 AISuggestions 与 Native AI ChatSuggestions 三个原文件，使用 VariantTabs 切换体验，输入打字时联动触发高度+模糊收起。

import { useEffect, useState } from "react";
import { ArrowUpIcon, RotateCcw, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { AISuggestion, AISuggestions } from "./ai-suggestions";
import { GsapAISuggestions } from "./gsap-ai-suggestions";
import { ChatSuggestions } from "./native-ai-chat-suggestions";
import "./paceui-ai-suggestions.css";

const PROMPTS = [
  "Summarize the latest quarterly report",
  "Draft a release announcement",
  "Refactor this hook for readability",
  "Generate SQL for weekly retention",
  "Compare REST vs GraphQL trade-offs",
  "Write unit tests for auth flow",
];

const VARIANTS = [
  { key: "motion", label: "Motion 版" },
  { key: "gsap", label: "GSAP 版" },
  { key: "native", label: "Native AI（骨架与关闭）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function CollapsibleBarDemo({ engine }: { engine: "motion" | "gsap" }) {
  const [input, setInput] = useState("");
  const [forceHide, setForceHide] = useState(false);
  const [showStartGradient, setShowStartGradient] = useState(true);
  const [showEndGradient, setShowEndGradient] = useState(true);
  const [sentPrompt, setSentPrompt] = useState<string | null>(null);

  const show = !forceHide && input.trim().length === 0;
  const Container = engine === "motion" ? AISuggestions : GsapAISuggestions;

  const handleSend = () => {
    if (!input.trim()) return;
    setSentPrompt(input.trim());
    setInput("");
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-3 rounded-xl border bg-background p-4 shadow-xs">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Button
          type="button"
          size="xs"
          variant={show ? "secondary" : "outline"}
          onClick={() => {
            if (input.trim().length > 0) {
              setInput("");
              setForceHide(false);
            } else {
              setForceHide((prev) => !prev);
            }
          }}
        >
          {show ? "收起建议条" : "展开建议条"}
        </Button>
        <Button
          type="button"
          size="xs"
          variant={showStartGradient ? "secondary" : "outline"}
          onClick={() => setShowStartGradient((v) => !v)}
        >
          左侧渐隐：{showStartGradient ? "开" : "关"}
        </Button>
        <Button
          type="button"
          size="xs"
          variant={showEndGradient ? "secondary" : "outline"}
          onClick={() => setShowEndGradient((v) => !v)}
        >
          右侧渐隐：{showEndGradient ? "开" : "关"}
        </Button>
      </div>

      <div className="min-w-0">
        <Container
          show={show}
          showStartGradient={showStartGradient}
          showEndGradient={showEndGradient}
        >
          {PROMPTS.map((item) => (
            <AISuggestion
              key={item}
              suggestion={item}
              onClick={() => setInput(item)}
            />
          ))}
        </Container>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="开始打字观察建议条模糊收起，清空后自动展开..."
          className="text-sm"
        />
        <Button
          type="submit"
          size="icon-sm"
          disabled={!input.trim()}
          aria-label="Send"
        >
          <ArrowUpIcon className="size-4" />
        </Button>
      </form>

      {sentPrompt && (
        <p className="text-xs text-muted-foreground">
          已发送：<span className="font-medium text-foreground">{sentPrompt}</span>
        </p>
      )}
    </div>
  );
}

function NativeChatSuggestionsDemo() {
  const [isLoading, setIsLoading] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [batch, setBatch] = useState(0);

  useEffect(() => {
    if (!isLoading) return;
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [isLoading]);

  const items =
    batch % 2 === 0
      ? PROMPTS.slice(0, 4)
      : [
          "Show me a step-by-step example",
          "What edge cases should I watch for?",
          "Turn this into a checklist",
          "Explain it more simply",
        ];

  return (
    <div className="flex w-full min-w-0 flex-col gap-3 rounded-xl border bg-background p-4 shadow-xs">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="xs"
          variant="outline"
          onClick={() => {
            setDismissed(false);
            setIsLoading(true);
            setBatch((b) => b + 1);
          }}
        >
          <Sparkles className="size-3" />
          模拟生成（骨架态）
        </Button>
        {dismissed && (
          <Button
            type="button"
            size="xs"
            variant="secondary"
            onClick={() => {
              setDismissed(false);
              setBatch((b) => b + 1);
            }}
          >
            <RotateCcw className="size-3" />
            恢复建议条
          </Button>
        )}
      </div>

      <div className="min-h-9 min-w-0">
        <ChatSuggestions
          suggestions={items}
          isLoading={isLoading}
          onSelect={(val) => setSelected(val)}
          onClose={() => setDismissed(true)}
        />
        {dismissed && (
          <p className="py-1.5 text-xs text-muted-foreground">
            已通过右侧关闭按钮隐藏，点击上方「恢复建议条」重新显示。
          </p>
        )}
      </div>

      {selected && (
        <p className="text-xs text-muted-foreground">
          已选追问：<span className="font-medium text-foreground">{selected}</span>
        </p>
      )}
    </div>
  );
}

export default function PaceuiAiSuggestionsDemo() {
  const [variant, setVariant] = useState<Variant>("motion");

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      {variant === "motion" && <CollapsibleBarDemo key="motion" engine="motion" />}
      {variant === "gsap" && <CollapsibleBarDemo key="gsap" engine="gsap" />}
      {variant === "native" && <NativeChatSuggestionsDemo />}
    </div>
  );
}
