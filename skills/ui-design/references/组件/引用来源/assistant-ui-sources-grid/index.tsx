// 来源：https://www.assistant-ui.com/elements/sources | 许可证：MIT（assistant-ui/assistant-ui）
// 移植调整：collapsible-root.tsx 使用 @base-ui/react/collapsible，完整保留原作 collapsePanel 的 --collapsible-panel-height 高度过渡与 data-panel-open 箭头旋转；Demo 用 VariantTabs 切换网格卡片、列表模式、隐藏触发胶囊常驻展开三种形态。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Sources, type Source } from "./sources";

const VARIANTS = [
  { key: "grid", label: "网格卡片" },
  { key: "list", label: "列表模式" },
  { key: "always-open", label: "常驻展开" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const DEMO_SOURCES: Source[] = [
  {
    title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
    url: "https://arxiv.org/abs/2005.11401",
    snippet:
      "Combines parametric memory with a dense vector index so generated answers remain grounded in inspectable documents.",
    author: "Lewis et al.",
    publishedAt: "2020-05-22",
  },
  {
    title: "Evaluating Attribution in Large Language Models",
    url: "https://research.google/pubs/",
    snippet:
      "Defines citation recall and precision benchmarks to measure whether every factual claim maps back to retrieved passages.",
    author: "Google Research",
    publishedAt: "2024-03-14",
  },
  {
    title: "Designing Trustworthy AI Citations & Source Cards",
    url: "https://www.nngroup.com/articles/ai-citations/",
    snippet:
      "Readers verify answers faster when provenance cards surface domain, snippet, and publication date without crowding prose.",
    author: "Nielsen Norman Group",
    publishedAt: "2025-01-10",
  },
  {
    domain: "internal-wiki",
    title: "Q3 Search Grounding Architecture Notes",
    snippet:
      "Internal design memo covering source deduplication, domain extraction, and non-link fallback entries.",
    author: "Platform Team",
    publishedAt: "2025-09-01",
  },
];

export default function AssistantUiSourcesGridDemo() {
  const [variant, setVariant] = useState<Variant>("grid");
  const [open, setOpen] = useState(true);

  const isAlwaysOpen = variant === "always-open";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(next) => {
          setVariant(next);
          if (next === "always-open") setOpen(true);
        }}
      />

      <div className="flex w-full justify-center rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs">
        <Sources
          sources={DEMO_SOURCES}
          open={isAlwaysOpen ? true : open}
          onOpenChange={setOpen}
          layout={variant === "list" ? "list" : "grid"}
          hideTrigger={isAlwaysOpen}
          className="max-w-md"
        />
      </div>
    </div>
  );
}
