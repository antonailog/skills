// 来源：https://smoothui.dev/docs/components/pinned-list （educlopez/smoothui，registry https://smoothui.dev/r/pinned-list.json） · 许可证：MIT
// 移植：组件本体原样保留于 pinned-list.tsx（含弹簧飞跃、落点微压缩、图钉 45° 旋转、roving tabindex 键盘导航与 maxPinned 上限）；仅将 bg-brand / text-brand 改为 smoothui-pinned-list.css 作用域变量。
import { useState } from "react";
import {
  FileText,
  FolderKanban,
  GitBranch,
  Inbox,
  Sparkles,
  Terminal,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import PinnedList, { type PinnedListItem } from "./pinned-list";
import "./smoothui-pinned-list.css";

const WORKSPACE_ITEMS: PinnedListItem[] = [
  {
    id: "roadmap",
    title: "Q4 Product Roadmap",
    meta: "Updated 12m ago · Strategy",
    icon: <FolderKanban className="size-4" />,
    pinned: true,
  },
  {
    id: "design-tokens",
    title: "Design System Tokens",
    meta: "Updated 1h ago · Foundations",
    icon: <Sparkles className="size-4" />,
    pinned: true,
  },
  {
    id: "release-branch",
    title: "release/v2.8-candidate",
    meta: "CI passing · 4 checks",
    icon: <GitBranch className="size-4" />,
  },
  {
    id: "cli-spec",
    title: "CLI Migration Spec",
    meta: "Edited yesterday · Docs",
    icon: <Terminal className="size-4" />,
  },
  {
    id: "feedback",
    title: "Customer Feedback Triage",
    meta: "18 unread · Inbox",
    icon: <Inbox className="size-4" />,
  },
  {
    id: "changelog",
    title: "Public Changelog Draft",
    meta: "Review requested · Notes",
    icon: <FileText className="size-4" />,
  },
];

const VARIANTS = [
  { key: "preset", label: "默认置顶（上限 3）" },
  { key: "empty", label: "空置顶起始" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("preset");
  const [pinnedIds, setPinnedIds] = useState<string[]>([
    "roadmap",
    "design-tokens",
  ]);

  const handleVariantChange = (next: Variant) => {
    setVariant(next);
    setPinnedIds(next === "preset" ? ["roadmap", "design-tokens"] : []);
  };

  return (
    <div className="smoothui-pinned-list-scope mx-auto flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={handleVariantChange}
        />
        <span className="text-xs text-muted-foreground tabular-nums">
          Pinned {pinnedIds.length}/3
        </span>
      </div>

      <div className="w-full rounded-2xl border border-border bg-card p-3 shadow-xs">
        <PinnedList
          items={WORKSPACE_ITEMS}
          label="Workspace shortcuts"
          maxPinned={3}
          pinnedIds={pinnedIds}
          onPinnedChange={setPinnedIds}
          emptyPinnedMessage="Click any item (or press P) to pin it to the top."
        />
      </div>
    </div>
  );
}
