// https://beui.dev/components/motion/file-tree | License: MIT (starc007/ui-components)
// 保留原作 FileTree / FileTreeFolder / FileTreeFile / SharedLayoutBg / ease / i18n 全部源码与物理弹簧动画；
// 仅调整内部导入路径为同目录相对路径，并补充标准项目树与受控展开/收起演示。

import { useState } from "react";
import {
  FileCode2,
  FileJson,
  FileText,
  Image as ImageIcon,
  Lock,
  ChevronsDownUp,
  ChevronsUpDown,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { FileTree, FileTreeFile, FileTreeFolder } from "./file-tree";
import { LocaleProvider } from "./i18n";

const ALL_FOLDERS = ["src", "src/components", "src/components/motion", "src/lib", "public"];

const VARIANTS = [
  { key: "default", label: "项目文件树" },
  { key: "custom-icons", label: "自定义图标 + 禁用项" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("default");
  const [selected, setSelected] = useState<string>("src/components/motion/file-tree.tsx");
  const [expandedIds, setExpandedIds] = useState<string[]>([
    "src",
    "src/components",
    "src/components/motion",
  ]);

  const allExpanded = expandedIds.length === ALL_FOLDERS.length;

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <Button
          variant="outline"
          size="xs"
          onClick={() => setExpandedIds(allExpanded ? [] : ALL_FOLDERS)}
        >
          {allExpanded ? (
            <>
              <ChevronsDownUp className="size-3.5" />
              全部收起
            </>
          ) : (
            <>
              <ChevronsUpDown className="size-3.5" />
              全部展开
            </>
          )}
        </Button>
      </div>

      <LocaleProvider locale="zh-CN" messages={{ fileTree: { label: "项目文件" } }}>
        <div className="rounded-xl border border-border bg-card p-2 shadow-xs">
          {variant === "default" ? (
            <FileTree
              value={selected}
              onValueChange={setSelected}
              expandedIds={expandedIds}
              onExpandedChange={setExpandedIds}
            >
              <FileTreeFolder value="src" name="src">
                <FileTreeFolder value="src/components" name="components">
                  <FileTreeFolder value="src/components/motion" name="motion">
                    <FileTreeFile
                      value="src/components/motion/file-tree.tsx"
                      name="file-tree.tsx"
                    />
                    <FileTreeFile
                      value="src/components/motion/shared-layout-bg.tsx"
                      name="shared-layout-bg.tsx"
                    />
                  </FileTreeFolder>
                  <FileTreeFile
                    value="src/components/button.tsx"
                    name="button.tsx"
                  />
                </FileTreeFolder>
                <FileTreeFolder value="src/lib" name="lib">
                  <FileTreeFile value="src/lib/ease.ts" name="ease.ts" />
                  <FileTreeFile value="src/lib/i18n.tsx" name="i18n.tsx" />
                  <FileTreeFile value="src/lib/utils.ts" name="utils.ts" />
                </FileTreeFolder>
                <FileTreeFile value="src/index.css" name="index.css" />
              </FileTreeFolder>
              <FileTreeFolder value="public" name="public">
                <FileTreeFile value="public/og-cover.png" name="og-cover.png" />
                <FileTreeFile value="public/favicon.svg" name="favicon.svg" />
              </FileTreeFolder>
              <FileTreeFile value="package.json" name="package.json" />
              <FileTreeFile value="README.md" name="README.md" />
            </FileTree>
          ) : (
            <FileTree
              value={selected}
              onValueChange={setSelected}
              expandedIds={expandedIds}
              onExpandedChange={setExpandedIds}
              indent={16}
            >
              <FileTreeFolder value="src" name="src">
                <FileTreeFolder value="src/components" name="components">
                  <FileTreeFolder value="src/components/motion" name="motion">
                    <FileTreeFile
                      value="src/components/motion/file-tree.tsx"
                      name="file-tree.tsx"
                      icon={<FileCode2 className="size-4 text-sky-500" />}
                    />
                    <FileTreeFile
                      value="src/components/motion/shared-layout-bg.tsx"
                      name="shared-layout-bg.tsx"
                      icon={<FileCode2 className="size-4 text-sky-500" />}
                    />
                  </FileTreeFolder>
                  <FileTreeFile
                    value="src/components/button.tsx"
                    name="button.tsx"
                    icon={<FileCode2 className="size-4 text-sky-500" />}
                  />
                </FileTreeFolder>
                <FileTreeFolder value="src/lib" name="lib">
                  <FileTreeFile
                    value="src/lib/ease.ts"
                    name="ease.ts"
                    icon={<FileCode2 className="size-4 text-blue-500" />}
                  />
                  <FileTreeFile
                    value="src/lib/i18n.tsx"
                    name="i18n.tsx"
                    icon={<FileCode2 className="size-4 text-blue-500" />}
                  />
                </FileTreeFolder>
              </FileTreeFolder>
              <FileTreeFolder value="public" name="public">
                <FileTreeFile
                  value="public/og-cover.png"
                  name="og-cover.png"
                  icon={<ImageIcon className="size-4 text-emerald-500" />}
                />
              </FileTreeFolder>
              <FileTreeFile
                value="package.json"
                name="package.json"
                icon={<FileJson className="size-4 text-amber-500" />}
              />
              <FileTreeFile
                value=".env.production"
                name=".env.production (locked)"
                disabled
                icon={<Lock className="size-4" />}
              />
              <FileTreeFile
                value="README.md"
                name="README.md"
                icon={<FileText className="size-4 text-muted-foreground" />}
              />
            </FileTree>
          )}
        </div>
      </LocaleProvider>

      <div className="flex items-center justify-between rounded-lg border border-border/70 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
        <span className="truncate font-mono">{selected}</span>
        <span className="shrink-0 pl-2">支持 ↑↓←→ 键盘导航</span>
      </div>
    </div>
  );
}
