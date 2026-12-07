// 来源: https://intentui.com/docs/components/collections/tree | 许可证: MIT（intentui/intentui 仓库 LICENSE）
// 移植调整: 将内部 cx/Checkbox 辅助内联至 tree.tsx；因项目未安装 tailwindcss-react-aria-components，改用显式 data-[selected]/data-[dragging]/data-[drop-target]/data-[focus-visible] 类并映射 --tree-active-bg 至 shadcn 主题变量；修正缩进引导线渐变步进并补充 DropIndicator、循环拖入防护、单/多选切换及重置按钮。

import { useState } from "react";
import {
  DocumentIcon,
  DocumentTextIcon,
  FolderIcon,
  FolderOpenIcon,
  PlayCircleIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import { useTreeData } from "@react-stately/data";
import { RotateCcwIcon } from "lucide-react";
import {
  Collection,
  DropIndicator,
  type Key,
  type TreeItemProps as TreeItemPrimitiveProps,
  useDragAndDrop,
} from "react-aria-components";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Tree, TreeContent, TreeItem as PrimitiveItem } from "./tree";

interface FileNode {
  id: string;
  name: string;
  children?: FileNode[];
}

const fileStructure: FileNode[] = [
  {
    id: "departments",
    name: "departments",
    children: [
      {
        id: "sales",
        name: "sales",
        children: [
          {
            id: "reports",
            name: "reports",
            children: [
              { id: "q1", name: "Q1.pdf" },
              { id: "q2", name: "Q2.pdf" },
              { id: "q3", name: "Q3.pdf" },
            ],
          },
          {
            id: "s-clients",
            name: "s-clients",
            children: [
              { id: "europe", name: "europe.xlsx" },
              { id: "asia", name: "asia.xlsx" },
            ],
          },
        ],
      },
      {
        id: "hr",
        name: "hr",
        children: [
          {
            id: "d-docs",
            name: "d-docs",
            children: [
              { id: "policy", name: "leave-policy.pdf" },
              { id: "handbook", name: "handbook.pdf" },
              { id: "benefits", name: "benefits.pdf" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "projects",
    name: "projects",
    children: [
      {
        id: "revamp",
        name: "website-revamp",
        children: [
          {
            id: "designs",
            name: "designs",
            children: [
              { id: "home", name: "home.fig" },
              { id: "about", name: "about.fig" },
              { id: "pricing", name: "pricing.fig" },
            ],
          },
        ],
      },
      {
        id: "mobile",
        name: "mobile-app",
        children: [
          {
            id: "ios",
            name: "ios",
            children: [
              { id: "v1", name: "v1.0.ipa" },
              { id: "v2", name: "v2.0.ipa" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "clients",
    name: "clients",
    children: [
      {
        id: "acme",
        name: "acme-corp",
        children: [
          {
            id: "contracts",
            name: "contracts",
            children: [
              { id: "c-2024", name: "2024.pdf" },
              { id: "c-2025", name: "2025.pdf" },
            ],
          },
        ],
      },
      {
        id: "initech",
        name: "initech",
        children: [
          {
            id: "invoices",
            name: "invoices",
            children: [
              { id: "inv1", name: "inv-001.pdf" },
              { id: "inv2", name: "inv-002.pdf" },
              { id: "inv3", name: "inv-003.pdf" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "legal",
    name: "legal",
    children: [
      {
        id: "nda",
        name: "nda",
        children: [
          { id: "partner-a", name: "partner-a.pdf" },
          { id: "partner-b", name: "partner-b.pdf" },
        ],
      },
      {
        id: "terms",
        name: "terms",
        children: [
          { id: "t-2024", name: "2024.pdf" },
          { id: "t-2025", name: "2025.pdf" },
        ],
      },
    ],
  },
  {
    id: "resources",
    name: "resources",
    children: [
      {
        id: "docs",
        name: "docs",
        children: [
          { id: "api", name: "api.md" },
          { id: "auth", name: "auth.md" },
          { id: "sdk", name: "sdk.md" },
        ],
      },
      {
        id: "videos",
        name: "videos",
        children: [
          { id: "intro", name: "intro.mp4" },
          { id: "setup", name: "setup.mp4" },
        ],
      },
    ],
  },
];

interface DemoTreeItemProps extends Partial<TreeItemPrimitiveProps> {
  title: string;
}

function DemoTreeItem({ title, children, ...props }: DemoTreeItemProps) {
  return (
    <PrimitiveItem textValue={title} {...props}>
      <TreeContent>
        {({ isExpanded, hasChildItems }) => (
          <>
            {hasChildItems ? (
              isExpanded ? (
                <FolderOpenIcon className="text-muted-foreground" />
              ) : (
                <FolderIcon className="text-muted-foreground" />
              )
            ) : title.endsWith(".fig") ? (
              <Squares2X2Icon className="text-muted-foreground" />
            ) : title.endsWith(".mp4") ? (
              <PlayCircleIcon className="text-muted-foreground" />
            ) : title.endsWith(".pdf") ? (
              <DocumentIcon className="text-muted-foreground" />
            ) : (
              <DocumentTextIcon className="text-muted-foreground" />
            )}
            <span className="truncate">{title}</span>
          </>
        )}
      </TreeContent>
      {children}
    </PrimitiveItem>
  );
}

const SELECTION_VARIANTS = [
  { key: "single", label: "单选拖拽" },
  { key: "multiple", label: "多选批量拖拽" },
] as const;

type SelectionVariant = (typeof SELECTION_VARIANTS)[number]["key"];

function IntentDragTreeCanvas({
  selectionMode,
}: {
  selectionMode: SelectionVariant;
}) {
  const [lastMove, setLastMove] = useState<string | null>(null);
  const tree = useTreeData<FileNode>({
    initialItems: fileStructure,
  });

  const isDescendant = (ancestorKey: Key, candidateKey: Key): boolean => {
    let curr = tree.getItem(candidateKey);
    while (curr?.parentKey != null) {
      if (curr.parentKey === ancestorKey) return true;
      curr = tree.getItem(curr.parentKey);
    }
    return false;
  };

  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) =>
      [...keys].map((key) => ({
        "text/plain": tree.getItem(key)?.value.name ?? String(key),
      })),
    renderDropIndicator(target) {
      return (
        <DropIndicator
          target={target}
          className="relative z-20 mx-2 h-0.5 rounded-full bg-primary opacity-0 data-[drop-target]:opacity-100"
        />
      );
    },
    onMove(e) {
      const keyArray = Array.from(e.keys);
      if (
        keyArray.some(
          (k) => k === e.target.key || isDescendant(k, e.target.key),
        )
      ) {
        return;
      }

      const targetName =
        tree.getItem(e.target.key)?.value.name ?? String(e.target.key);
      const movedNames = keyArray
        .map((k) => tree.getItem(k)?.value.name ?? String(k))
        .join(", ");

      if (e.target.dropPosition === "before") {
        tree.moveBefore(e.target.key, e.keys);
        setLastMove(`已将 ${movedNames} 移至 ${targetName} 之前`);
      } else if (e.target.dropPosition === "after") {
        tree.moveAfter(e.target.key, e.keys);
        setLastMove(`已将 ${movedNames} 移至 ${targetName} 之后`);
      } else if (e.target.dropPosition === "on") {
        const targetNode = tree.getItem(e.target.key);
        if (targetNode) {
          const targetIndex = targetNode.children
            ? targetNode.children.length
            : 0;
          for (let i = 0; i < keyArray.length; i++) {
            tree.move(keyArray[i], e.target.key, targetIndex + i);
          }
          setLastMove(`已将 ${movedNames} 移入 ${targetName}`);
        }
      }
    },
  });

  return (
    <div className="flex w-full flex-col gap-2">
      <Tree
        aria-label="File system"
        items={tree.items}
        selectionMode={selectionMode}
        defaultExpandedKeys={["departments", "sales", "reports"]}
        dragAndDropHooks={dragAndDropHooks}
        className="max-h-[440px]"
      >
        {function renderItem(item) {
          return (
            <DemoTreeItem id={item.key} title={item.value.name}>
              <Collection items={item.children ?? []}>{renderItem}</Collection>
            </DemoTreeItem>
          );
        }}
      </Tree>
      <p className="border-t pt-2 text-xs text-muted-foreground" aria-live="polite">
        {lastMove ?? "拖拽节点到目标项内部成为子级，或拖至缝隙前后重排"}
      </p>
    </div>
  );
}

export default function IntentUIDragTreeDemo() {
  const [selectionMode, setSelectionMode] =
    useState<SelectionVariant>("single");
  const [resetKey, setResetKey] = useState(0);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between gap-2">
        <VariantTabs
          items={SELECTION_VARIANTS}
          value={selectionMode}
          onChange={setSelectionMode}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 gap-1 px-2 text-xs"
          onClick={() => setResetKey((k) => k + 1)}
        >
          <RotateCcwIcon className="size-3.5" />
          重置
        </Button>
      </div>
      <div className="w-full rounded-xl border bg-background p-3 shadow-xs">
        <IntentDragTreeCanvas
          key={`${selectionMode}-${resetKey}`}
          selectionMode={selectionMode}
        />
      </div>
    </div>
  );
}
