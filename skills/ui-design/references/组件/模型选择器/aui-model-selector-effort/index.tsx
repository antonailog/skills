// 来源：https://www.assistant-ui.com/elements/model-selector （assistant-ui/assistant-ui，MIT）
// 移植：用 registry 里不接运行时的纯 props 版（Radix 底座：popover + cmdk + RadioGroup），model-selection.ts、logos.tsx 原样；
// 一体式 ModelSelector 去掉了向 @assistant-ui/react 运行时注册选择的部分，选择只存在本地 state。
// Demo：触发按钮放在一个迷你聊天框的顶栏里，页签对应官方文档的几个示例：入门（Luna/Sol/Astra，Astra 带默认强度）、
// 自定义强度、搜索（按名字和厂商关键词）、厂商分组与不可用模型、能力标签，以及 outline / ghost / muted 三种外观。
// 原作没有单独的「厂商筛选」控件，按厂商找模型靠搜索框匹配 keywords

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Badge } from "@/ui/badge";
import { ArrowUpIcon } from "lucide-react";
import {
  ModelSelectorContent,
  ModelSelectorEffort,
  ModelSelectorEmpty,
  ModelSelectorGroup,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorRoot,
  ModelSelectorSearch,
  ModelSelectorTrigger,
  type ModelOption,
} from "./model-selector";
import { ModelSelector } from "./model-selector-connected";
import { ClaudeLogo, GeminiLogo, OpenAILogo } from "./logos";

const VARIANTS = [
  { key: "basic", label: "入门" },
  { key: "effort", label: "自定义强度" },
  { key: "search", label: "搜索" },
  { key: "groups", label: "分组与不可用" },
  { key: "metadata", label: "能力标签" },
  { key: "variants", label: "外观" },
] as const;
type Variant = (typeof VARIANTS)[number]["key"];

/** 官方 Getting started 示例的三个模型 */
const BASIC_MODELS: ModelOption[] = [
  { id: "gpt-6-luna", name: "GPT-6 Luna", description: "Fast and efficient" },
  { id: "gpt-6-sol", name: "GPT-6 Sol", description: "Balanced performance" },
  { id: "gpt-6-astra", name: "GPT-6 Astra", description: "Most capable", efforts: true },
];

/** samples/model-selector/reasoning-effort.tsx */
function ModelSelectorWithEffort() {
  const models: ModelOption[] = [
    {
      id: "gpt-6-astra",
      name: "GPT-6 Astra",
      efforts: [
        { id: "minimal", name: "Minimal" },
        { id: "standard", name: "Standard" },
        { id: "extended", name: "Extended" },
      ],
    },
  ];
  const [model, setModel] = useState("gpt-6-astra");
  const [effort, setEffort] = useState("standard");

  return (
    <ModelSelectorRoot
      models={models}
      value={model}
      onValueChange={setModel}
      effort={effort}
      onEffortChange={setEffort}
    >
      <ModelSelectorTrigger className="min-w-[204px]" />
      <ModelSelectorContent />
    </ModelSelectorRoot>
  );
}

/** samples/model-selector/search-and-filter.tsx */
function SearchableModelSelector() {
  const models: ModelOption[] = [
    { id: "gpt-6-luna", name: "GPT-6 Luna", keywords: ["OpenAI"], icon: <OpenAILogo /> },
    { id: "gpt-6-astra", name: "GPT-6 Astra", keywords: ["OpenAI"], icon: <OpenAILogo /> },
    { id: "claude-fable-5-1", name: "Claude Fable 5.1", keywords: ["Anthropic"], icon: <ClaudeLogo /> },
    { id: "claude-opus-5-5", name: "Claude Opus 5.5", keywords: ["Anthropic"], icon: <ClaudeLogo /> },
    { id: "gemini-3.8-flash", name: "Gemini 3.8 Flash", keywords: ["Google"], icon: <GeminiLogo /> },
  ];
  const [model, setModel] = useState("gpt-6-luna");

  return (
    <ModelSelectorRoot models={models} value={model} onValueChange={setModel}>
      <ModelSelectorTrigger />
      <ModelSelectorContent>
        <ModelSelectorSearch />
        <ModelSelectorList>
          <ModelSelectorEmpty>No matching models.</ModelSelectorEmpty>
          <ModelSelectorGroup>
            {models.map((option) => (
              <ModelSelectorItem key={option.id} model={option} />
            ))}
          </ModelSelectorGroup>
        </ModelSelectorList>
      </ModelSelectorContent>
    </ModelSelectorRoot>
  );
}

/** samples/model-selector/provider-groups-and-availability.tsx */
function ModelAvailabilitySelector() {
  const openaiModels: ModelOption[] = [
    { id: "gpt-6-luna", name: "GPT-6 Luna" },
    { id: "gpt-6-astra", name: "GPT-6 Astra", efforts: true },
  ];
  const anthropicModels: ModelOption[] = [
    { id: "claude-fable-5-1", name: "Claude Fable 5.1" },
    { id: "claude-opus-5-5", name: "Claude Opus 5.5", disabled: true },
  ];
  const [model, setModel] = useState("gpt-6-luna");

  return (
    <ModelSelectorRoot
      models={[...openaiModels, ...anthropicModels]}
      value={model}
      onValueChange={setModel}
    >
      <ModelSelectorTrigger />
      <ModelSelectorContent searchable={false}>
        <ModelSelectorList>
          <ModelSelectorGroup heading="OpenAI">
            {openaiModels.map((option) => (
              <ModelSelectorItem key={option.id} model={option} />
            ))}
          </ModelSelectorGroup>
          <ModelSelectorGroup heading="Anthropic">
            {anthropicModels.map((option) => (
              <ModelSelectorItem key={option.id} model={option} />
            ))}
          </ModelSelectorGroup>
        </ModelSelectorList>
        <ModelSelectorEffort />
      </ModelSelectorContent>
    </ModelSelectorRoot>
  );
}

/** samples/model-selector/capability-metadata.tsx */
function ModelSelectorWithMetadata() {
  const models: ModelOption[] = [
    { id: "gpt-6-luna", name: "GPT-6 Luna" },
    { id: "gpt-6-astra", name: "GPT-6 Astra" },
    { id: "claude-opus-5-5", name: "Claude Opus 5.5" },
    { id: "gemini-3.8-flash", name: "Gemini 3.8 Flash" },
  ];
  const capabilities: Record<string, string[]> = {
    "gpt-6-luna": ["Tools", "1M"],
    "gpt-6-astra": ["Vision", "Tools", "1M"],
    "claude-opus-5-5": ["Vision", "Tools", "1M"],
    "gemini-3.8-flash": ["Vision", "Tools", "1M"],
  };
  const [model, setModel] = useState("gpt-6-astra");

  return (
    <ModelSelectorRoot models={models} value={model} onValueChange={setModel}>
      <ModelSelectorTrigger />
      <ModelSelectorContent searchable={false}>
        <ModelSelectorList>
          {models.map((option, index) => (
            <ModelSelectorItem
              key={option.id}
              model={option}
              className={cn(
                "rounded-none",
                index === 0 && "rounded-t-lg",
                index === models.length - 1 && "rounded-b-lg",
              )}
            >
              <span className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-medium">{option.name}</span>
                <span className="flex gap-1">
                  {capabilities[option.id]?.map((capability) => (
                    <Badge key={capability} variant="secondary">
                      {capability}
                    </Badge>
                  ))}
                </span>
              </span>
            </ModelSelectorItem>
          ))}
        </ModelSelectorList>
      </ModelSelectorContent>
    </ModelSelectorRoot>
  );
}

/** 迷你聊天框：顶栏放选择器，弹层向下展开到内容区 */
function ChatFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex h-[440px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3">{children}</div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="ml-auto max-w-[70%] rounded-2xl bg-muted px-3 py-2 text-sm">
          Which model should I use for a long refactor?
        </div>
        <div className="h-3 w-3/5 rounded bg-muted/70" />
        <div className="h-3 w-2/5 rounded bg-muted/70" />
      </div>
      <div className="p-3">
        <div className="flex items-center gap-2 rounded-xl border px-3 py-2">
          <input
            placeholder="Send a message..."
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            aria-label="Send"
            className="flex size-7 items-center justify-center rounded-full bg-foreground text-background"
          >
            <ArrowUpIcon className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Demo() {
  const [v, setV] = useState<Variant>("basic");

  return (
    <div className="flex w-full flex-col gap-4">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <ChatFrame key={v}>
        {v === "basic" && (
          <ModelSelector
            models={BASIC_MODELS}
            defaultValue="gpt-6-astra"
            defaultEffort="medium"
            size="sm"
          />
        )}
        {v === "effort" && <ModelSelectorWithEffort />}
        {v === "search" && <SearchableModelSelector />}
        {v === "groups" && <ModelAvailabilitySelector />}
        {v === "metadata" && <ModelSelectorWithMetadata />}
        {v === "variants" && (
          <>
            <ModelSelector models={BASIC_MODELS} defaultValue="gpt-6-astra" defaultEffort="high" variant="outline" size="sm" />
            <ModelSelector models={BASIC_MODELS} defaultValue="gpt-6-astra" defaultEffort="high" variant="ghost" size="sm" />
            <ModelSelector models={BASIC_MODELS} defaultValue="gpt-6-astra" defaultEffort="high" variant="muted" size="sm" />
          </>
        )}
      </ChatFrame>
    </div>
  );
}
