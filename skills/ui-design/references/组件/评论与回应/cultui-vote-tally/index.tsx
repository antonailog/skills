// Source: https://www.cult-ui.com/docs/components/vote-tally | License: MIT (nolly-studio/cult-ui)
// Ported from vote-tally.tsx + vote-tally-demo.tsx: switched @radix-ui/react-use-controllable-state
// import to unified radix-ui/internal, kept both Full & Compact original examples with VariantTabs
// and added a sortBy toggle (votes-desc / votes-asc / none) to inspect live reordering.
import { useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { VoteTally, type VoteTallyValue } from "./vote-tally";

const VARIANTS = [
  { key: "full", label: "功能投票榜（受控）" },
  { key: "compact", label: "紧凑列表（非受控）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];
type SortMode = "votes-desc" | "votes-asc" | "none";

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: "votes-desc", label: "票数降序" },
  { value: "votes-asc", label: "票数升序" },
  { value: "none", label: "默认顺序" },
];

const FEATURES = [
  {
    id: "dark-mode",
    title: "Dark Mode",
    description:
      "Add system-wide dark mode support with automatic detection",
  },
  {
    id: "keyboard-shortcuts",
    title: "Keyboard Shortcuts",
    description: "Customizable keyboard shortcuts for power users",
  },
  {
    id: "export-pdf",
    title: "Export to PDF",
    description: "Export documents and reports as PDF files",
  },
  {
    id: "api-access",
    title: "API Access",
    description: "Public API for third-party integrations",
  },
  {
    id: "mobile-app",
    title: "Mobile App",
    description: "Native iOS and Android applications",
  },
] as const;

function VoteTallyExample() {
  const [sortBy, setSortBy] = useState<SortMode>("votes-desc");
  const [votes, setVotes] = useState<VoteTallyValue>({
    "dark-mode": 142,
    "keyboard-shortcuts": 89,
    "export-pdf": 67,
    "api-access": 203,
    "mobile-app": 156,
  });

  const [votedItems, setVotedItems] = useState<Set<string>>(
    new Set(["dark-mode"]),
  );

  return (
    <div className="w-full max-w-md space-y-3 rounded-lg border border-border bg-card p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          排序方式（sortBy）
        </span>
        <div
          className="inline-flex items-center gap-0.5 rounded-md border border-border bg-muted/40 p-0.5"
          role="group"
          aria-label="排序方式"
        >
          {SORT_OPTIONS.map((opt) => {
            const active = sortBy === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSortBy(opt.value)}
                className={cn(
                  "cursor-pointer rounded px-2 py-0.5 text-[11px] font-medium transition-colors",
                  active
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <VoteTally.Root
        className="flex flex-col gap-2"
        onValueChange={setVotes}
        onVotedItemsChange={setVotedItems}
        value={votes}
        votedItems={votedItems}
      >
        <VoteTally.Group className="flex flex-col gap-2" sortBy={sortBy}>
          {FEATURES.map((feature) => (
            <VoteTally.Item
              className={cn(
                "flex items-start gap-3 rounded-lg border border-border bg-background p-3 transition-colors",
                "data-voted:bg-muted",
                "data-disabled:cursor-not-allowed data-disabled:opacity-50",
              )}
              key={feature.id}
              value={feature.id}
            >
              <VoteTally.Trigger
                className={cn(
                  "flex shrink-0 cursor-pointer flex-col items-center gap-0.5 rounded-md border px-2 py-1.5 transition-colors",
                  "border-border bg-background text-muted-foreground",
                  "hover:bg-muted hover:text-foreground",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  "data-[state=voted]:bg-muted data-[state=voted]:text-foreground",
                  "disabled:pointer-events-none disabled:opacity-50",
                )}
              >
                <ArrowUp aria-hidden className="size-4" />
                <VoteTally.Count className="text-xs font-medium tabular-nums" />
              </VoteTally.Trigger>

              <div className="flex min-w-0 flex-col gap-0.5">
                <VoteTally.Title className="text-sm font-medium text-balance text-foreground">
                  {feature.title}
                </VoteTally.Title>
                <VoteTally.Description className="text-sm text-pretty text-muted-foreground">
                  {feature.description}
                </VoteTally.Description>
              </div>
            </VoteTally.Item>
          ))}
        </VoteTally.Group>
      </VoteTally.Root>
    </div>
  );
}

function VoteTallyCompact() {
  return (
    <div className="w-full max-w-sm rounded-lg border border-border bg-card p-4 shadow-xs">
      <VoteTally.Root
        className="flex flex-col gap-1"
        defaultValue={{
          "feature-a": 12,
          "feature-b": 12,
          "feature-c": 24,
        }}
      >
        <VoteTally.Group className="flex flex-col gap-1" sortBy="votes-desc">
          {[
            { id: "feature-a", title: "Inline editing" },
            { id: "feature-b", title: "Batch operations" },
            { id: "feature-c", title: "Auto-save drafts" },
          ].map((feature) => (
            <VoteTally.Item
              className={cn(
                "flex items-center justify-between gap-2 rounded px-2 py-1.5 transition-colors",
                "hover:bg-muted",
                "data-voted:bg-muted",
              )}
              key={feature.id}
              value={feature.id}
            >
              <VoteTally.Title className="text-sm text-foreground">
                {feature.title}
              </VoteTally.Title>

              <VoteTally.Trigger
                className={cn(
                  "flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-xs transition-colors",
                  "text-muted-foreground hover:text-foreground",
                  "data-[state=voted]:font-medium data-[state=voted]:text-foreground",
                )}
              >
                <ArrowUp aria-hidden className="size-3" />
                <VoteTally.Count className="tabular-nums" />
              </VoteTally.Trigger>
            </VoteTally.Item>
          ))}
        </VoteTally.Group>
      </VoteTally.Root>
    </div>
  );
}

export default function CultuiVoteTallyDemo() {
  const [variant, setVariant] = useState<Variant>("full");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      {variant === "full" ? <VoteTallyExample /> : <VoteTallyCompact />}
    </div>
  );
}
