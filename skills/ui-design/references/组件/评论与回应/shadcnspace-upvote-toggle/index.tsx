// Source: https://shadcnspace.com/components/toggle (toggle-03) | License: MIT (shadcnspace/shadcnspace)
// Ported directly from toggle-03.tsx with optional initialCount/defaultUpvoted props, initial={false}
// on the arrow motion wrapper to avoid a mount-time unvote bounce, plus a contextual list variant.
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { UpvoteToggle } from "./toggle-03";

const VARIANTS = [
  { key: "standalone", label: "基础按钮（原作）" },
  { key: "context", label: "榜单卡片示例" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const POSTS = [
  {
    id: "p1",
    title: "Local-first Markdown Sync Engine",
    tagline: "Zero-latency CRDT sync across desktop & mobile workspaces",
    count: 42,
    upvoted: false,
  },
  {
    id: "p2",
    title: "Keyboard-first Diff Reviewer",
    tagline: "Inline annotations and single-keystroke hunk approvals",
    count: 128,
    upvoted: true,
  },
  {
    id: "p3",
    title: "SQLite Branching CLI",
    tagline: "Instant copy-on-write database snapshots for pull requests",
    count: 9,
    upvoted: false,
  },
];

export default function ShadcnSpaceUpvoteToggleDemo() {
  const [variant, setVariant] = useState<Variant>("standalone");

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "standalone" ? (
        <div className="flex w-full max-w-md flex-col items-center justify-center gap-3 rounded-xl border bg-card px-6 py-12 shadow-xs">
          <UpvoteToggle initialCount={42} defaultUpvoted={false} />
          <p className="text-xs text-muted-foreground">
            点击切换投票：三角箭头弹跳、强调色边框点亮、数字纵向滚入
          </p>
        </div>
      ) : (
        <div className="w-full max-w-lg divide-y divide-border overflow-hidden rounded-xl border bg-card shadow-xs">
          {POSTS.map((post) => (
            <div
              key={post.id}
              className="flex items-center justify-between gap-4 p-4"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {post.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {post.tagline}
                </p>
              </div>
              <div className="shrink-0">
                <UpvoteToggle
                  initialCount={post.count}
                  defaultUpvoted={post.upvoted}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
