// 来源：https://thedirectors.agency/ui/docs/tree/ （MIT，luv-jeri/0nlyType）
// 移植：将 0nlyType 纸墨令牌、tree.css、Item 点线引导（ot-item-leader）与原生 Collapsible 收窄到 .onlytype-contents-tree-scope，keyframes/counter 均加 onlytype-contents-tree- 前缀；提供官方 Branch、Outline 与 Limit 三个交互变体。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Tree, type TreeNode } from "./tree";

const archive: TreeNode[] = [
  {
    id: "harbour",
    label: "Harbour Line",
    children: [
      { id: "harbour-brief", label: "Brief", value: "12 kB" },
      {
        id: "harbour-type",
        label: "Type",
        children: [
          { id: "harbour-display", label: "Display, 200", value: "184 kB" },
          { id: "harbour-text", label: "Text, 400", value: "176 kB" },
          { id: "harbour-italic", label: "Text italic, 400", value: "181 kB" },
        ],
      },
      {
        id: "harbour-posters",
        label: "Posters",
        children: [
          { id: "harbour-a1", label: "Timetable, A1", value: "8.2 MB" },
          { id: "harbour-a2", label: "Night service, A2", value: "6.9 MB" },
        ],
      },
      { id: "harbour-invoice", label: "Invoice", value: "40 kB" },
    ],
  },
  {
    id: "salt",
    label: "Salt & Rye",
    children: [
      { id: "salt-mark", label: "The mark", value: "96 kB" },
      { id: "salt-menu", label: "Menu", value: "2.4 MB" },
    ],
  },
  { id: "drafts", label: "Drafts", children: [] },
  { id: "notes", label: "Studio notes", value: "8 kB", href: "#studio-notes" },
];

const contents: TreeNode[] = [
  {
    id: "c1",
    label: "Silence",
    value: 1,
    children: [
      { id: "c1-1", label: "The page at rest", value: 3 },
      { id: "c1-2", label: "Margins", value: 11 },
    ],
  },
  {
    id: "c2",
    label: "Measure",
    value: 19,
    children: [
      { id: "c2-1", label: "Scale", value: 21 },
      {
        id: "c2-2",
        label: "Rhythm",
        value: 30,
        children: [
          { id: "c2-2-1", label: "Tempo", value: 32 },
          { id: "c2-2-2", label: "Rests", value: 37 },
        ],
      },
      { id: "c2-3", label: "Figures", value: 44 },
    ],
  },
  { id: "c3", label: "Voice", value: 51 },
];

const longFolder: TreeNode[] = [
  {
    id: "proofs",
    label: "Kestrel Press",
    children: [
      "Contact sheet",
      "Proof, first",
      "Proof, second",
      "Proof, final",
      "Letter",
      "Estimate",
      "Photographs",
      "Cover, flat",
      "Cover, wrap",
    ].map((label, i) => ({
      id: `f${i}`,
      label,
      value: `${((i * 37) % 90) + 10} kB`,
    })),
  },
];

const VARIANTS = [
  { key: "branch", label: "细线分支" },
  { key: "outline", label: "书目编号" },
  { key: "limit", label: "长列表折尾" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function OnlytypeContentsTreeDemo() {
  const [variant, setVariant] = useState<Variant>("branch");

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="onlytype-contents-tree-scope w-full rounded-xl border border-border px-6 py-5">
        {variant === "branch" && (
          <Tree
            key="branch"
            nodes={archive}
            defaultExpanded={["harbour", "harbour-type"]}
            defaultSelected="harbour-italic"
            aria-label="The studio's archive"
          />
        )}
        {variant === "outline" && (
          <Tree
            key="outline"
            nodes={contents}
            variant="outline"
            defaultExpanded={["c1", "c2", "c2-2"]}
            defaultSelected="c2-2-2"
            aria-label="Contents"
          />
        )}
        {variant === "limit" && (
          <Tree
            key="limit"
            nodes={longFolder}
            defaultExpanded={["proofs"]}
            defaultSelected="f2"
            limit={4}
            aria-label="Kestrel Press"
          />
        )}
      </div>
    </div>
  );
}
