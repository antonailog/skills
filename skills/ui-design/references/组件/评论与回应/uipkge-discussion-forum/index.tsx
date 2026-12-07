// Source: https://uipkge.dev/blocks/peer-discussion-forum | License: MIT (uday-a/uipkge-registry)
// Ported from PeerDiscussionForum.tsx: local Card primitive, @/ui/* imports, Textarea onValueChange -> onChange,
// mapped semantic tokens (success/warning/info/chart-1/chart-2) to Tailwind colors, container-query layout + VariantTabs.
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { PeerDiscussionForum } from "./PeerDiscussionForum";

const VARIANTS = [
  { key: "core", label: "核心讨论串" },
  { key: "full", label: "完整版（含侧栏）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function UipkgeDiscussionForumDemo() {
  const [variant, setVariant] = useState<Variant>("core");

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      </div>
      <div className="max-h-[640px] overflow-y-auto rounded-xl border bg-background p-3 shadow-xs">
        <PeerDiscussionForum showSidebar={variant === "full"} />
      </div>
    </div>
  );
}
