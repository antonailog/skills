// 来源: https://github.com/mrlightful/shadcn-tree-view | 许可证: MIT（mrlightful/shadcn-tree-view 仓库 LICENSE）
// 移植调整: 将 @radix-ui/react-accordion 改为项目已装统一包 radix-ui 的 Accordion；补充带 id 前缀的手风琴展开/收起 keyframes；给 TreeView 容器加 isolate 修复 before:-z-10 行高亮被卡片背景遮挡问题；为根目录拖放区补齐 onDragOver 并保证拖放悬停文字对比度；内置三态图标、行尾快捷操作、禁用项、全展开切换与 HTML5 拖放改层级演示。

import * as React from "react";
import {
  FileCode2,
  FileJson,
  FileText,
  Folder,
  FolderCheck,
  FolderOpen,
  Lock,
  Plus,
  RotateCcw,
  Star,
  Trash2,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { TreeView, type TreeDataItem } from "./tree-view";

interface RawNode {
  id: string;
  name: string;
  kind: "folder" | "code" | "json" | "doc" | "locked";
  disabled?: boolean;
  children?: RawNode[];
}

const INITIAL_TREE: RawNode[] = [
  {
    id: "src",
    name: "src",
    kind: "folder",
    children: [
      {
        id: "components",
        name: "components",
        kind: "folder",
        children: [
          { id: "tree-view.tsx", name: "tree-view.tsx", kind: "code" },
          { id: "button.tsx", name: "button.tsx", kind: "code" },
        ],
      },
      {
        id: "hooks",
        name: "hooks",
        kind: "folder",
        children: [
          { id: "use-tree.ts", name: "use-tree.ts", kind: "code" },
        ],
      },
      { id: "app.tsx", name: "app.tsx", kind: "code" },
    ],
  },
  {
    id: "docs",
    name: "docs",
    kind: "folder",
    children: [
      { id: "getting-started.md", name: "getting-started.md", kind: "doc" },
      { id: "drag-and-drop.md", name: "drag-and-drop.md", kind: "doc" },
    ],
  },
  { id: "package.json", name: "package.json", kind: "json" },
  { id: "secrets.env", name: "secrets.env（只读禁用）", kind: "locked", disabled: true },
];

function cloneNodes(nodes: RawNode[]): RawNode[] {
  return nodes.map((n) => ({
    ...n,
    children: n.children ? cloneNodes(n.children) : undefined,
  }));
}

function containsNode(node: RawNode, targetId: string): boolean {
  if (node.id === targetId) return true;
  return node.children?.some((c) => containsNode(c, targetId)) ?? false;
}

function removeNode(
  nodes: RawNode[],
  id: string,
): { removed: RawNode | null; rest: RawNode[] } {
  let removed: RawNode | null = null;
  const rest: RawNode[] = [];
  for (const n of nodes) {
    if (n.id === id) {
      removed = n;
      continue;
    }
    if (n.children) {
      const sub = removeNode(n.children, id);
      if (sub.removed) removed = sub.removed;
      rest.push({ ...n, children: sub.rest });
    } else {
      rest.push(n);
    }
  }
  return { removed, rest };
}

function insertIntoFolder(
  nodes: RawNode[],
  targetId: string,
  nodeToInsert: RawNode,
): RawNode[] {
  if (!targetId) {
    return [...nodes, nodeToInsert];
  }
  return nodes.map((n) => {
    if (n.id === targetId) {
      return {
        ...n,
        children: [...(n.children ?? []), nodeToInsert],
      };
    }
    if (n.children) {
      return {
        ...n,
        children: insertIntoFolder(n.children, targetId, nodeToInsert),
      };
    }
    return n;
  });
}

function findNode(nodes: RawNode[], id: string): RawNode | null {
  for (const n of nodes) {
    if (n.id === id) return n;
    if (n.children) {
      const found = findNode(n.children, id);
      if (found) return found;
    }
  }
  return null;
}

const EXPAND_VARIANTS = [
  { key: "default", label: "按需展开" },
  { key: "expandAll", label: "全部展开" },
] as const;

type ExpandMode = (typeof EXPAND_VARIANTS)[number]["key"];

export default function MrlightfulShadcnTreeViewDemo() {
  const [nodes, setNodes] = React.useState<RawNode[]>(() =>
    cloneNodes(INITIAL_TREE),
  );
  const [expandMode, setExpandMode] = React.useState<ExpandMode>("default");
  const [treeKey, setTreeKey] = React.useState(0);
  const [selectedName, setSelectedName] = React.useState<string>("tree-view.tsx");
  const [starredIds, setStarredIds] = React.useState<Set<string>>(
    () => new Set(["tree-view.tsx"]),
  );
  const [statusNote, setStatusNote] = React.useState<string>(
    "拖拽文件或文件夹落入目标文件夹；悬停或选中行右侧出现快捷操作",
  );

  const toggleStar = (id: string) => {
    setStarredIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addFileToFolder = (folderId: string, folderName: string) => {
    const newId = `note-${Date.now().toString(36)}`;
    const newNode: RawNode = {
      id: newId,
      name: `new-file-${Math.floor(Math.random() * 90 + 10)}.ts`,
      kind: "code",
    };
    setNodes((prev) => insertIntoFolder(prev, folderId, newNode));
    setStatusNote(`已在 ${folderName} 中新建 ${newNode.name}`);
  };

  const deleteLeaf = (id: string, name: string) => {
    setNodes((prev) => removeNode(prev, id).rest);
    setStatusNote(`已移除 ${name}`);
  };

  const handleDocumentDrag = React.useCallback(
    (source: TreeDataItem, target: TreeDataItem) => {
      setNodes((prev) => {
        const srcNode = findNode(prev, source.id);
        if (!srcNode) return prev;
        if (target.id && containsNode(srcNode, target.id)) return prev;
        const targetNode = target.id ? findNode(prev, target.id) : null;
        if (targetNode && !targetNode.children) return prev;

        const { removed, rest } = removeNode(prev, source.id);
        if (!removed) return prev;
        const next = insertIntoFolder(rest, target.id, removed);
        setStatusNote(
          target.id
            ? `已将 ${source.name} 拖入 ${target.name}`
            : `已将 ${source.name} 移至根目录`,
        );
        return next;
      });
    },
    [],
  );

  const toTreeData = React.useCallback(
    (list: RawNode[]): TreeDataItem[] =>
      list.map((n) => {
        const isFolder = n.kind === "folder";
        const isStarred = starredIds.has(n.id);
        const icon =
          n.kind === "folder"
            ? Folder
            : n.kind === "code"
              ? FileCode2
              : n.kind === "json"
                ? FileJson
                : n.kind === "locked"
                  ? Lock
                  : FileText;

        return {
          id: n.id,
          name: n.name,
          icon,
          openIcon: isFolder ? FolderOpen : undefined,
          selectedIcon: isFolder ? FolderCheck : undefined,
          draggable: !n.disabled,
          droppable: isFolder,
          disabled: n.disabled,
          actions: n.disabled ? undefined : (
            <div className="flex items-center gap-0.5">
              {isFolder ? (
                <span
                  role="button"
                  tabIndex={0}
                  title="新建文件"
                  onClick={(e) => {
                    e.stopPropagation();
                    addFileToFolder(n.id, n.name);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      addFileToFolder(n.id, n.name);
                    }
                  }}
                  className="inline-flex size-6 items-center justify-center rounded hover:bg-background/80 text-muted-foreground hover:text-foreground"
                >
                  <Plus className="size-3.5" />
                </span>
              ) : (
                <>
                  <span
                    role="button"
                    tabIndex={0}
                    title={isStarred ? "取消标星" : "标星"}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStar(n.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleStar(n.id);
                      }
                    }}
                    className={`inline-flex size-6 items-center justify-center rounded hover:bg-background/80 ${
                      isStarred
                        ? "text-amber-500"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Star
                      className="size-3.5"
                      fill={isStarred ? "currentColor" : "none"}
                    />
                  </span>
                  <span
                    role="button"
                    tabIndex={0}
                    title="删除文件"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteLeaf(n.id, n.name);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.stopPropagation();
                        deleteLeaf(n.id, n.name);
                      }
                    }}
                    className="inline-flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-background/80 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </span>
                </>
              )}
            </div>
          ),
          children: n.children ? toTreeData(n.children) : undefined,
        };
      }),
    [starredIds],
  );

  const treeData = React.useMemo(() => toTreeData(nodes), [nodes, toTreeData]);

  const handleReset = () => {
    setNodes(cloneNodes(INITIAL_TREE));
    setStarredIds(new Set(["tree-view.tsx"]));
    setSelectedName("tree-view.tsx");
    setStatusNote("已重置为初始目录结构");
    setTreeKey((k) => k + 1);
  };

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between gap-2">
        <VariantTabs
          items={EXPAND_VARIANTS}
          value={expandMode}
          onChange={(mode) => {
            setExpandMode(mode);
            setTreeKey((k) => k + 1);
          }}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 gap-1 px-2 text-xs"
          onClick={handleReset}
        >
          <RotateCcw className="size-3.5" />
          重置
        </Button>
      </div>

      <div className="w-full rounded-xl border bg-background p-2 shadow-xs">
        <TreeView
          key={treeKey}
          data={treeData}
          initialSelectedItemId="tree-view.tsx"
          expandAll={expandMode === "expandAll"}
          onSelectChange={(item) => setSelectedName(item?.name ?? "无")}
          onDocumentDrag={handleDocumentDrag}
        />
      </div>

      <div className="flex w-full flex-col gap-0.5 text-xs text-muted-foreground">
        <div>当前选中：{selectedName}</div>
        <div aria-live="polite">{statusNote}</div>
      </div>
    </div>
  );
}
