// 来源：https://www.prompt-kit.com/docs/prompt-suggestion ；https://www.prompt-kit.com/blocks ｜ 许可证：MIT（ibelick/prompt-kit）
// 移植说明：完整保留 PromptSuggestion（Normal 胶囊 + Highlight 关键词高亮双模式）及两个官方 block（分类展开与实时输入筛选高亮），改为正常文档流定位以适配卡片容器。

import { useState } from "react";
import { ArrowLeftIcon, ArrowUpIcon, BrainIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  PromptInput,
  PromptInputActions,
  PromptInputTextarea,
} from "./prompt-input";
import { PromptSuggestion } from "./prompt-suggestion";

const SUGGESTION_GROUPS = [
  {
    label: "Summary",
    highlight: "Summarize",
    items: [
      "Summarize a document",
      "Summarize a video",
      "Summarize a podcast",
      "Summarize a book",
    ],
  },
  {
    label: "Code",
    highlight: "Help me",
    items: [
      "Help me write React components",
      "Help me debug code",
      "Help me learn Python",
      "Help me learn SQL",
    ],
  },
  {
    label: "Design",
    highlight: "Design",
    items: [
      "Design a small logo",
      "Design a hero section",
      "Design a landing page",
      "Design a social media post",
    ],
  },
  {
    label: "Research",
    highlight: "Research",
    items: [
      "Research the best practices for SEO",
      "Research the best running shoes",
      "Research the best restaurants in Paris",
      "Research the best AI tools",
    ],
  },
];

const HOW_TO_PROMPTS = [
  "How to create a React component",
  "How to optimize website performance",
  "How to implement dark mode in a web app",
  "How to use CSS Grid effectively",
  "How to fetch data from an API in JavaScript",
  "How to build a REST API with Node.js",
  "How to deploy a Next.js application",
  "How to implement authentication in a web app",
];

const VARIANTS = [
  { key: "categories", label: "分类展开 + 前缀高亮" },
  { key: "autocomplete", label: "输入实时筛选高亮" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function PromptInputWithSuggestions() {
  const [inputValue, setInputValue] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [lastSent, setLastSent] = useState<string | null>(null);

  const handleSend = () => {
    if (inputValue.trim()) {
      setLastSent(inputValue.trim());
      setInputValue("");
      setActiveCategory("");
    }
  };

  const handlePromptInputValueChange = (value: string) => {
    setInputValue(value);
    if (value.trim() === "") {
      setActiveCategory("");
    }
  };

  const activeCategoryData = SUGGESTION_GROUPS.find(
    (group) => group.label === activeCategory,
  );
  const showCategorySuggestions = activeCategory !== "";

  return (
    <div className="flex w-full flex-col gap-4 rounded-xl border bg-background p-5 shadow-xs">
      <PromptInput
        className="border-input bg-popover relative z-10 w-full rounded-3xl border p-0 pt-1 shadow-xs"
        value={inputValue}
        onValueChange={handlePromptInputValueChange}
        onSubmit={handleSend}
      >
        <PromptInputTextarea
          placeholder="Ask anything..."
          className="min-h-[44px] pt-3 pr-4 pl-4 text-base leading-[1.3] sm:text-base md:text-base"
        />
        <PromptInputActions className="mt-4 flex w-full items-end justify-end gap-2 px-3 pb-3">
          <Button
            type="button"
            size="sm"
            className="h-9 w-9 rounded-full"
            onClick={handleSend}
            disabled={!inputValue.trim()}
            aria-label="Send"
          >
            <ArrowUpIcon className="h-4 w-4" />
          </Button>
        </PromptInputActions>
      </PromptInput>

      <div className="min-h-[168px] w-full">
        {showCategorySuggestions ? (
          <div className="flex w-full flex-col space-y-1">
            <div className="mb-1 flex items-center justify-between px-1">
              <button
                type="button"
                onClick={() => setActiveCategory("")}
                className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <ArrowLeftIcon className="size-3" />
                <span>{activeCategoryData?.label}</span>
              </button>
            </div>
            {activeCategoryData?.items.map((suggestion) => (
              <PromptSuggestion
                key={suggestion}
                highlight={activeCategoryData.highlight}
                onClick={() => {
                  setInputValue(suggestion);
                }}
              >
                {suggestion}
              </PromptSuggestion>
            ))}
          </div>
        ) : (
          <div className="flex w-full flex-wrap items-stretch justify-start gap-2">
            {SUGGESTION_GROUPS.map((suggestion) => (
              <PromptSuggestion
                key={suggestion.label}
                onClick={() => {
                  setActiveCategory(suggestion.label);
                  setInputValue("");
                }}
                className="capitalize"
              >
                <BrainIcon className="mr-1 h-4 w-4" />
                {suggestion.label}
              </PromptSuggestion>
            ))}
          </div>
        )}
      </div>

      {lastSent && (
        <p className="border-t pt-2.5 text-xs text-muted-foreground">
          已发送：<span className="font-medium text-foreground">{lastSent}</span>
        </p>
      )}
    </div>
  );
}

function PromptAutocompleteHighlight() {
  const [inputValue, setInputValue] = useState("how to");
  const [lastSent, setLastSent] = useState<string | null>(null);

  const handleSend = () => {
    if (!inputValue.trim()) return;
    setLastSent(inputValue.trim());
  };

  const promptSuggestions = HOW_TO_PROMPTS.filter((prompt) =>
    prompt.toLowerCase().includes(inputValue.toLowerCase()),
  );

  return (
    <div className="flex w-full flex-col gap-4 rounded-xl border bg-background p-5 shadow-xs">
      <PromptInput
        className="border-input bg-popover relative z-10 w-full rounded-3xl border p-0 pt-1 shadow-xs"
        value={inputValue}
        onValueChange={setInputValue}
        onSubmit={handleSend}
      >
        <PromptInputTextarea
          placeholder="Ask anything..."
          className="min-h-[44px] pt-3 pr-4 pl-4 text-base leading-[1.3] sm:text-base md:text-base"
        />
        <PromptInputActions className="mt-4 flex w-full items-end justify-end gap-2 px-3 pb-3">
          <Button
            type="button"
            size="sm"
            className="h-9 w-9 rounded-full"
            onClick={handleSend}
            disabled={!inputValue.trim()}
            aria-label="Send"
          >
            <ArrowUpIcon className="h-4 w-4" />
          </Button>
        </PromptInputActions>
      </PromptInput>

      <div className="w-full space-y-1">
        {inputValue.trim() && promptSuggestions.length > 0 ? (
          promptSuggestions.map((prompt) => (
            <PromptSuggestion
              key={prompt}
              highlight={inputValue}
              onClick={() => setInputValue(prompt)}
              className="flex h-auto flex-wrap text-left"
            >
              {prompt}
            </PromptSuggestion>
          ))
        ) : (
          <p className="px-2 py-1 text-xs text-muted-foreground">
            {inputValue.trim()
              ? "没有匹配项，试着输入 React / CSS / API / Next.js。"
              : "输入关键词（例如 how to / React / API）实时筛选并高亮匹配词。"}
          </p>
        )}
      </div>

      {lastSent && (
        <p className="border-t pt-2.5 text-xs text-muted-foreground">
          已发送：<span className="font-medium text-foreground">{lastSent}</span>
        </p>
      )}
    </div>
  );
}

export default function PromptKitPromptSuggestionDemo() {
  const [variant, setVariant] = useState<Variant>("categories");

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      {variant === "categories" ? (
        <PromptInputWithSuggestions />
      ) : (
        <PromptAutocompleteHighlight />
      )}
    </div>
  );
}
