// 来源：https://raw.githubusercontent.com/miurla/morphic/main/components/action-buttons.tsx ｜ 许可证：Apache-2.0（miurla/morphic）
// 移植说明：移除 PostHog captureClient 埋点，仅在展开分类态时绑定 Esc/失焦/点击外部监听避免空闲干扰，配上方搜索框演示 Morphic 首屏完整交互。

import { useRef, useState } from "react";
import { IconArrowUp } from "@tabler/icons-react";
import { Button } from "@/ui/button";
import { ActionButtons } from "./action-buttons";

export default function MorphicActionButtonsDemo() {
  const [query, setQuery] = useState("");
  const [lastCategory, setLastCategory] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (value?: string) => {
    const text = (value ?? query).trim();
    if (!text) return;
    setSubmitted(text);
    setQuery("");
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3 rounded-xl border bg-background p-5 shadow-xs">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className="flex items-end gap-2 rounded-2xl border bg-muted/30 px-3.5 py-2.5 focus-within:ring-1 focus-within:ring-ring"
      >
        <textarea
          ref={inputRef}
          rows={2}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder="Ask a question..."
          className="w-full resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <Button
          type="submit"
          size="icon-sm"
          className="shrink-0 rounded-full"
          disabled={!query.trim()}
          aria-label="Send"
        >
          <IconArrowUp className="size-4" />
        </Button>
      </form>

      <ActionButtons
        inputRef={inputRef}
        onCategoryClick={(category) => setLastCategory(category)}
        onSelectPrompt={(prompt) => {
          setQuery(prompt);
          setSubmitted(prompt);
        }}
      />

      <div className="flex items-center justify-between border-t pt-2.5 text-xs text-muted-foreground">
        <span className="truncate">
          {submitted
            ? `已填入：${submitted}`
            : lastCategory
              ? `当前查看分类：${lastCategory}（按 Esc 或点外部退回）`
              : "点击下方分类胶囊，在 232px 定高容器内原地交叉淡化展开示例列表。"}
        </span>
      </div>
    </div>
  );
}
