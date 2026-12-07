// 来源：https://elements.ai-sdk.dev/components/file-tree （Apache-2.0，vercel/ai-elements）
// 移植：将 @repo/shadcn-ui 改为项目内 @/ui/collapsible 与 @/lib/utils；在官方示例基础上增加受控全部展开/收起按钮与 FileTreeActions 行尾操作槽演示变体。

import { useState } from "react";
import { CheckIcon, CopyIcon, FileCode2Icon, FileJsonIcon, FileTextIcon, StarIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  FileTree,
  FileTreeActions,
  FileTreeFile,
  FileTreeFolder,
  FileTreeIcon,
  FileTreeName,
} from "./file-tree";

const ALL_FOLDERS = ["src", "src/components", "src/hooks", "src/lib"];

const VARIANTS = [
  { key: "default", label: "基础组合" },
  { key: "actions", label: "行尾操作槽" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function VercelAiFileTreeDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const [selectedPath, setSelectedPath] = useState<string | undefined>("src/components/button.tsx");
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(["src", "src/components"]));
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [starred, setStarred] = useState<Set<string>>(() => new Set(["src/app.tsx"]));

  const handleCopy = (path: string) => {
    setCopiedPath(path);
    window.setTimeout(() => {
      setCopiedPath((prev) => (prev === path ? null : prev));
    }, 1200);
  };

  const toggleStar = (path: string) => {
    setStarred((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const renderActionRow = (path: string, name: string, icon: React.ReactNode) => {
    const isStarred = starred.has(path);
    const isCopied = copiedPath === path;
    return (
      <FileTreeFile key={path} name={name} path={path} className="group">
        <span className="size-4 shrink-0" />
        <FileTreeIcon>{icon}</FileTreeIcon>
        <FileTreeName>{name}</FileTreeName>
        <FileTreeActions>
          <button
            type="button"
            aria-label={`收藏 ${name}`}
            onClick={() => toggleStar(path)}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <StarIcon className={isStarred ? "size-3.5 fill-amber-400 text-amber-500" : "size-3.5"} />
          </button>
          <button
            type="button"
            aria-label={`复制路径 ${path}`}
            onClick={() => handleCopy(path)}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            {isCopied ? <CheckIcon className="size-3.5 text-emerald-500" /> : <CopyIcon className="size-3.5" />}
          </button>
        </FileTreeActions>
      </FileTreeFile>
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <div className="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setExpanded(new Set(ALL_FOLDERS))}
            className="cursor-pointer rounded-md border border-border bg-background px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            展开全部
          </button>
          <button
            type="button"
            onClick={() => setExpanded(new Set())}
            className="cursor-pointer rounded-md border border-border bg-background px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            收起全部
          </button>
        </div>
      </div>

      {variant === "default" ? (
        <FileTree
          expanded={expanded}
          onExpandedChange={setExpanded}
          onSelect={setSelectedPath}
          selectedPath={selectedPath}
        >
          <FileTreeFolder name="src" path="src">
            <FileTreeFolder name="components" path="src/components">
              <FileTreeFile name="button.tsx" path="src/components/button.tsx" />
              <FileTreeFile name="input.tsx" path="src/components/input.tsx" />
              <FileTreeFile name="modal.tsx" path="src/components/modal.tsx" />
            </FileTreeFolder>
            <FileTreeFolder name="hooks" path="src/hooks">
              <FileTreeFile name="use-auth.ts" path="src/hooks/use-auth.ts" />
              <FileTreeFile name="use-theme.ts" path="src/hooks/use-theme.ts" />
            </FileTreeFolder>
            <FileTreeFolder name="lib" path="src/lib">
              <FileTreeFile name="utils.ts" path="src/lib/utils.ts" />
            </FileTreeFolder>
            <FileTreeFile name="app.tsx" path="src/app.tsx" />
            <FileTreeFile name="main.tsx" path="src/main.tsx" />
          </FileTreeFolder>
          <FileTreeFile name="package.json" path="package.json" />
          <FileTreeFile name="tsconfig.json" path="tsconfig.json" />
          <FileTreeFile name="README.md" path="README.md" />
        </FileTree>
      ) : (
        <FileTree
          expanded={expanded}
          onExpandedChange={setExpanded}
          onSelect={setSelectedPath}
          selectedPath={selectedPath}
        >
          <FileTreeFolder name="src" path="src">
            <FileTreeFolder name="components" path="src/components">
              {renderActionRow("src/components/button.tsx", "button.tsx", <FileCode2Icon className="size-4 text-sky-500" />)}
              {renderActionRow("src/components/input.tsx", "input.tsx", <FileCode2Icon className="size-4 text-sky-500" />)}
              {renderActionRow("src/components/modal.tsx", "modal.tsx", <FileCode2Icon className="size-4 text-sky-500" />)}
            </FileTreeFolder>
            <FileTreeFolder name="lib" path="src/lib">
              {renderActionRow("src/lib/utils.ts", "utils.ts", <FileCode2Icon className="size-4 text-sky-500" />)}
            </FileTreeFolder>
            {renderActionRow("src/app.tsx", "app.tsx", <FileCode2Icon className="size-4 text-sky-500" />)}
          </FileTreeFolder>
          {renderActionRow("package.json", "package.json", <FileJsonIcon className="size-4 text-amber-500" />)}
          {renderActionRow("README.md", "README.md", <FileTextIcon className="size-4 text-muted-foreground" />)}
        </FileTree>
      )}

      <div className="flex items-center justify-between rounded-md border bg-muted/30 px-3 py-1.5 font-mono text-xs text-muted-foreground">
        <span className="truncate">选中：{selectedPath ?? "无"}</span>
        {copiedPath && <span className="shrink-0 text-emerald-600 dark:text-emerald-400">已复制路径</span>}
      </div>
    </div>
  );
}
