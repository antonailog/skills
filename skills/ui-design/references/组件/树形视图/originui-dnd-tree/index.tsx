// 来源: https://coss.com/origin/tree | 许可证: MIT（origin-space/originui 仓库 LICENSE）
// 移植调整: 将 cn 指向 @/lib/utils；给 Tree 容器补齐 relative 定位使 TreeDragLine 水平插入线精准对齐；用 VariantTabs 集成 comp-569（多选拖拽重排 + 键盘拖拽）与 comp-575（文件编辑器拖拽 + 引导线）双官方范例，并补充重置按钮。

import {
  createOnDropHandler,
  dragAndDropFeature,
  hotkeysCoreFeature,
  keyboardDragAndDropFeature,
  selectionFeature,
  syncDataLoaderFeature,
} from "@headless-tree/core";
import { AssistiveTreeDescription, useTree } from "@headless-tree/react";
import {
  RiBracesLine,
  RiCodeSSlashLine,
  RiFileLine,
  RiFileTextLine,
  RiImageLine,
  RiReactjsLine,
} from "@remixicon/react";
import { FolderIcon, FolderOpenIcon, RotateCcwIcon } from "lucide-react";
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Tree, TreeDragLine, TreeItem, TreeItemLabel } from "./tree";

const VARIANTS = [
  { key: "comp-569", label: "多选拖拽重排" },
  { key: "comp-575", label: "文件编辑器拖拽" },
] as const;

type DemoKey = (typeof VARIANTS)[number]["key"];

interface OrgItem {
  name: string;
  children?: string[];
}

const initialOrgItems: Record<string, OrgItem> = {
  apis: { name: "APIs" },
  backend: { children: ["apis", "infrastructure"], name: "Backend" },
  company: {
    children: ["engineering", "marketing", "operations"],
    name: "Company",
  },
  components: { name: "Components" },
  content: { name: "Content" },
  "design-system": {
    children: ["components", "tokens", "guidelines"],
    name: "Design System",
  },
  engineering: {
    children: ["frontend", "backend", "platform-team"],
    name: "Engineering",
  },
  finance: { name: "Finance" },
  frontend: { children: ["design-system", "web-platform"], name: "Frontend" },
  guidelines: { name: "Guidelines" },
  hr: { name: "HR" },
  infrastructure: { name: "Infrastructure" },
  marketing: { children: ["content", "seo"], name: "Marketing" },
  operations: { children: ["hr", "finance"], name: "Operations" },
  "platform-team": { name: "Platform Team" },
  seo: { name: "SEO" },
  tokens: { name: "Tokens" },
  "web-platform": { name: "Web Platform" },
};

const indent = 20;

function Comp569Demo() {
  const [items, setItems] = useState(initialOrgItems);

  const tree = useTree<OrgItem>({
    canReorder: true,
    dataLoader: {
      getChildren: (itemId) => items[itemId]?.children ?? [],
      getItem: (itemId) => items[itemId],
    },
    features: [
      syncDataLoaderFeature,
      selectionFeature,
      hotkeysCoreFeature,
      dragAndDropFeature,
      keyboardDragAndDropFeature,
    ],
    getItemName: (item) => item.getItemData().name,
    indent,
    initialState: {
      expandedItems: ["engineering", "frontend", "design-system"],
      selectedItems: ["components"],
    },
    isItemFolder: (item) => (item.getItemData()?.children?.length ?? 0) > 0,
    onDrop: createOnDropHandler((parentItem, newChildrenIds) => {
      setItems((prevItems) => ({
        ...prevItems,
        [parentItem.getId()]: {
          ...prevItems[parentItem.getId()],
          children: newChildrenIds,
        },
      }));
    }),
    rootItemId: "company",
  });

  return (
    <div className="flex w-full flex-col gap-2">
      <Tree indent={indent} tree={tree}>
        <AssistiveTreeDescription tree={tree} />
        {tree.getItems().map((item) => (
          <TreeItem item={item} key={item.getId()}>
            <TreeItemLabel>
              <span className="flex items-center gap-2">
                {item.isFolder() &&
                  (item.isExpanded() ? (
                    <FolderOpenIcon className="pointer-events-none size-4 text-muted-foreground" />
                  ) : (
                    <FolderIcon className="pointer-events-none size-4 text-muted-foreground" />
                  ))}
                {item.getItemName()}
              </span>
            </TreeItemLabel>
          </TreeItem>
        ))}
        <TreeDragLine />
      </Tree>
      <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>支持 Cmd/Shift 多选、拖拽入文件夹或缝隙重排</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 gap-1 px-2 text-xs"
          onClick={() => setItems(initialOrgItems)}
        >
          <RotateCcwIcon className="size-3.5" />
          重置
        </Button>
      </div>
    </div>
  );
}

interface FileItem {
  name: string;
  children?: string[];
  fileExtension?: string;
}

const initialFileItems: Record<string, FileItem> = {
  app: {
    children: ["app/layout.tsx", "app/page.tsx", "app/(dashboard)", "app/api"],
    name: "app",
  },
  "app/(dashboard)": {
    children: ["app/(dashboard)/dashboard"],
    name: "(dashboard)",
  },
  "app/(dashboard)/dashboard": {
    children: ["app/(dashboard)/dashboard/page.tsx"],
    name: "dashboard",
  },
  "app/(dashboard)/dashboard/page.tsx": {
    fileExtension: "tsx",
    name: "page.tsx",
  },
  "app/api": { children: ["app/api/hello"], name: "api" },
  "app/api/hello": { children: ["app/api/hello/route.ts"], name: "hello" },
  "app/api/hello/route.ts": { fileExtension: "ts", name: "route.ts" },
  "app/layout.tsx": { fileExtension: "tsx", name: "layout.tsx" },
  "app/page.tsx": { fileExtension: "tsx", name: "page.tsx" },
  components: {
    children: ["components/button.tsx", "components/card.tsx"],
    name: "components",
  },
  "components/button.tsx": { fileExtension: "tsx", name: "button.tsx" },
  "components/card.tsx": { fileExtension: "tsx", name: "card.tsx" },
  lib: { children: ["lib/utils.ts"], name: "lib" },
  "lib/utils.ts": { fileExtension: "ts", name: "utils.ts" },
  "next.config.mjs": { fileExtension: "mjs", name: "next.config.mjs" },
  "package.json": { fileExtension: "json", name: "package.json" },
  public: {
    children: ["public/favicon.ico", "public/vercel.svg"],
    name: "public",
  },
  "public/favicon.ico": { fileExtension: "ico", name: "favicon.ico" },
  "public/vercel.svg": { fileExtension: "svg", name: "vercel.svg" },
  "README.md": { fileExtension: "md", name: "README.md" },
  root: {
    children: [
      "app",
      "components",
      "lib",
      "public",
      "package.json",
      "tailwind.config.ts",
      "tsconfig.json",
      "next.config.mjs",
      "README.md",
    ],
    name: "Project Root",
  },
  "tailwind.config.ts": { fileExtension: "ts", name: "tailwind.config.ts" },
  "tsconfig.json": { fileExtension: "json", name: "tsconfig.json" },
};

function getFileIcon(extension: string | undefined, className: string) {
  switch (extension) {
    case "tsx":
    case "jsx":
      return <RiReactjsLine className={className} />;
    case "ts":
    case "js":
    case "mjs":
      return <RiCodeSSlashLine className={className} />;
    case "json":
      return <RiBracesLine className={className} />;
    case "svg":
    case "ico":
    case "png":
    case "jpg":
      return <RiImageLine className={className} />;
    case "md":
      return <RiFileTextLine className={className} />;
    default:
      return <RiFileLine className={className} />;
  }
}

function Comp575Demo() {
  const [items, setItems] = useState(initialFileItems);

  const tree = useTree<FileItem>({
    canReorder: false,
    dataLoader: {
      getChildren: (itemId) => items[itemId]?.children ?? [],
      getItem: (itemId) => items[itemId],
    },
    features: [
      syncDataLoaderFeature,
      selectionFeature,
      hotkeysCoreFeature,
      dragAndDropFeature,
      keyboardDragAndDropFeature,
    ],
    getItemName: (item) => item.getItemData()?.name ?? "Unknown",
    indent,
    initialState: {
      expandedItems: ["app", "app/(dashboard)", "app/(dashboard)/dashboard"],
      selectedItems: ["components"],
    },
    isItemFolder: (item) => (item.getItemData()?.children?.length ?? 0) > 0,
    onDrop: createOnDropHandler((parentItem, newChildrenIds) => {
      setItems((prevItems) => {
        const sortedChildren = [...newChildrenIds].sort((a, b) => {
          const itemA = prevItems[a];
          const itemB = prevItems[b];
          const isAFolder = (itemA?.children?.length ?? 0) > 0;
          const isBFolder = (itemB?.children?.length ?? 0) > 0;
          if (isAFolder && !isBFolder) return -1;
          if (!isAFolder && isBFolder) return 1;
          return (itemA?.name ?? "").localeCompare(itemB?.name ?? "");
        });

        return {
          ...prevItems,
          [parentItem.getId()]: {
            ...prevItems[parentItem.getId()],
            children: sortedChildren,
          },
        };
      });
    }),
    rootItemId: "root",
  });

  return (
    <div className="flex w-full flex-col gap-2">
      <Tree
        className="before:-ms-1 relative before:pointer-events-none before:absolute before:inset-0 before:bg-[repeating-linear-gradient(to_right,transparent_0,transparent_calc(var(--tree-indent)-1px),var(--border)_calc(var(--tree-indent)-1px),var(--border)_calc(var(--tree-indent)))]"
        indent={indent}
        tree={tree}
      >
        <AssistiveTreeDescription tree={tree} />
        {tree.getItems().map((item) => (
          <TreeItem className="pb-0!" item={item} key={item.getId()}>
            <TreeItemLabel className="rounded-none py-1">
              <span className="flex items-center gap-2">
                {!item.isFolder() &&
                  getFileIcon(
                    item.getItemData()?.fileExtension,
                    "text-muted-foreground pointer-events-none size-4",
                  )}
                {item.getItemName()}
              </span>
            </TreeItemLabel>
          </TreeItem>
        ))}
      </Tree>
      <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>拖入文件夹自动按目录优先字母序排列</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 gap-1 px-2 text-xs"
          onClick={() => setItems(initialFileItems)}
        >
          <RotateCcwIcon className="size-3.5" />
          重置
        </Button>
      </div>
    </div>
  );
}

export default function OriginUIDndTreeDemo() {
  const [variant, setVariant] = useState<DemoKey>("comp-569");

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="w-full rounded-xl border bg-background p-4 shadow-xs">
        {variant === "comp-569" ? <Comp569Demo /> : <Comp575Demo />}
      </div>
    </div>
  );
}
