// 来源：https://www.boardui.com/zh-hans/components/tree-view （MIT，boardui/boardui）
// 移植：保留原 React Aria + Motion + Remixicon 树组件及弯曲引导线算法；收窄 BoardUI 语义色令牌到 .boardui-tree-view-scope（--btv-*），内联 DirectionProvider 支持 RTL 镜像；整合官方文件树、多选、禁用/空态与 RTL 四个演示变体，并支持实时切换 size 与 showGuides。

import { useState } from "react";
import type { Selection } from "react-aria-components";
import { RiFolder3Line } from "@remixicon/react";
import { VariantTabs } from "@/lib/variant-tabs";
import { DirectionProvider } from "./direction";
import { TreeView, TreeViewItem } from "./tree-view";
import "./boardui-tree-view.css";

const VARIANTS = [
  { key: "default", label: "文件树" },
  { key: "multiple", label: "多选" },
  { key: "states", label: "禁用与空态" },
  { key: "rtl", label: "RTL 镜像" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function BoarduiTreeViewDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const [size, setSize] = useState<"md" | "sm">("md");
  const [showGuides, setShowGuides] = useState(true);
  const [multiSelected, setMultiSelected] = useState<Selection>(new Set(["overview", "guidelines"]));

  const selectedCount = multiSelected === "all" ? 4 : multiSelected.size;

  return (
    <div className="boardui-tree-view-scope mx-auto flex w-full max-w-md flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "default" && (
        <div className="flex w-full max-w-sm flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSize("md")}
                className={`cursor-pointer rounded-md border px-2 py-0.5 transition-colors ${
                  size === "md"
                    ? "border-foreground/30 bg-muted font-medium text-foreground"
                    : "border-transparent hover:bg-muted/60"
                }`}
              >
                md (36px)
              </button>
              <button
                type="button"
                onClick={() => setSize("sm")}
                className={`cursor-pointer rounded-md border px-2 py-0.5 transition-colors ${
                  size === "sm"
                    ? "border-foreground/30 bg-muted font-medium text-foreground"
                    : "border-transparent hover:bg-muted/60"
                }`}
              >
                sm (32px)
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowGuides((v) => !v)}
              className={`cursor-pointer rounded-md border px-2 py-0.5 transition-colors ${
                showGuides
                  ? "border-foreground/30 bg-muted font-medium text-foreground"
                  : "border-border hover:bg-muted/60"
              }`}
            >
              引导线：{showGuides ? "开" : "关"}
            </button>
          </div>
          <TreeView
            aria-label="Project files"
            size={size}
            showGuides={showGuides}
            defaultExpandedKeys={["src", "components"]}
            defaultSelectedKeys={["components"]}
          >
            <TreeViewItem id="src" label="src">
              <TreeViewItem id="components" label="components">
                <TreeViewItem id="button" label="button.tsx" iconClassName="text-(--btv-accent-700) opacity-100" />
                <TreeViewItem id="button-styles" label="button.module.css" iconClassName="text-(--btv-chart-5-active) opacity-100" />
                <TreeViewItem id="input" label="input.tsx" iconClassName="text-(--btv-accent-700) opacity-100" />
              </TreeViewItem>
              <TreeViewItem id="hooks" label="hooks">
                <TreeViewItem id="use-theme" label="use-theme.ts" iconClassName="text-(--btv-accent-700) opacity-100" />
                <TreeViewItem id="use-media-query" label="use-media-query.ts" iconClassName="text-(--btv-accent-700) opacity-100" />
              </TreeViewItem>
              <TreeViewItem id="page" label="page.tsx" iconClassName="text-(--btv-accent-700) opacity-100" />
            </TreeViewItem>
            <TreeViewItem id="public" label="public">
              <TreeViewItem id="logo" label="logo.svg" iconClassName="text-(--btv-chart-5-active) opacity-100" />
              <TreeViewItem id="favicon" label="favicon.ico" />
            </TreeViewItem>
            <TreeViewItem id="readme" label="README.md" iconClassName="text-(--btv-chart-1-active) opacity-100" />
            <TreeViewItem id="package" label="package.json" />
            <TreeViewItem id="tsconfig" label="tsconfig.json" />
          </TreeView>
        </div>
      )}

      {variant === "multiple" && (
        <div className="flex w-full max-w-sm flex-col gap-2">
          <TreeView
            aria-label="Documents to share"
            selectionMode="multiple"
            defaultExpandedKeys={["documents"]}
            selectedKeys={multiSelected}
            onSelectionChange={setMultiSelected}
          >
            <TreeViewItem id="documents" label="Documents" trailingContent="3 files">
              <TreeViewItem id="overview" label="Overview.md" iconClassName="text-(--btv-chart-1-active) opacity-100" />
              <TreeViewItem id="guidelines" label="Guidelines.md" iconClassName="text-(--btv-chart-1-active) opacity-100" />
              <TreeViewItem id="changelog" label="Changelog.md" iconClassName="text-(--btv-chart-1-active) opacity-100" />
            </TreeViewItem>
            <TreeViewItem id="assets" label="Assets" trailingContent="2 files">
              <TreeViewItem id="brand-kit" label="brand-kit.fig" iconClassName="text-(--btv-chart-5-active) opacity-100" />
              <TreeViewItem id="icons" label="icons.svg" iconClassName="text-(--btv-chart-5-active) opacity-100" />
            </TreeViewItem>
          </TreeView>
          <p className="px-2 text-xs text-muted-foreground">已选 {selectedCount} 项（点击行切换多选）</p>
        </div>
      )}

      {variant === "states" && (
        <div className="flex w-full max-w-sm flex-col gap-3">
          <TreeView aria-label="Repository files" size="sm" showGuides={false} defaultSelectedKeys={["index"]}>
            <TreeViewItem id="index" label="index.tsx" iconClassName="text-(--btv-accent-700) opacity-100" />
            <TreeViewItem id="private" label="Private files" isDisabled trailingContent="Restricted" />
            <TreeViewItem id="archive" label="Archive" icon={RiFolder3Line} trailingContent="Empty" />
          </TreeView>
          <TreeView aria-label="Search results" renderEmptyState={() => "No matching files."}>
            {[]}
          </TreeView>
        </div>
      )}

      {variant === "rtl" && (
        <div className="w-full max-w-sm">
          <DirectionProvider locale="ar">
            <TreeView aria-label="ملفات المشروع" defaultExpandedKeys={["project", "design"]} defaultSelectedKeys={["logo"]}>
              <TreeViewItem id="project" label="المشروع">
                <TreeViewItem id="design" label="التصميم">
                  <TreeViewItem id="logo" label="الشعار.svg" iconClassName="text-(--btv-chart-5-active) opacity-100" />
                  <TreeViewItem id="palette" label="الألوان.json" />
                </TreeViewItem>
                <TreeViewItem id="notes" label="الملاحظات.md" iconClassName="text-(--btv-chart-1-active) opacity-100" />
              </TreeViewItem>
            </TreeView>
          </DirectionProvider>
        </div>
      )}
    </div>
  );
}
