// 来源: https://reui.io/docs/tree | 许可证: MIT（keenthemes/reui 开源免费仓库 LICENSE.md，非 ReUI Pro）
// 移植调整: 将 IconPlaceholder 替换为 lucide-react 同名图标，cn 指向 @/lib/utils；在含复选框的 TreeItem 上使用 render={<div />} 避免 button 嵌套 button 告警；保留原作 c-tree-7 权限树，并用 VariantTabs 补充基于 @headless-tree/core checkboxesFeature + selectionFeature + 引导线的级联勾选变体。

import { useState } from "react";
import {
  CheckedState,
  checkboxesFeature,
  hotkeysCoreFeature,
  selectionFeature,
  syncDataLoaderFeature,
} from "@headless-tree/core";
import { useTree } from "@headless-tree/react";
import { CheckIcon, MinusIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Checkbox } from "@/ui/checkbox";
import { Tree, TreeItem, TreeItemLabel } from "./tree";

interface PermissionItem {
  name: string;
  children?: string[];
}

const items: Record<string, PermissionItem> = {
  permissions: {
    name: "All Permissions",
    children: ["users", "content", "billing", "api"],
  },
  users: {
    name: "User Management",
    children: ["users-view", "users-create", "users-edit", "users-delete"],
  },
  "users-view": { name: "View users" },
  "users-create": { name: "Create users" },
  "users-edit": { name: "Edit users" },
  "users-delete": { name: "Delete users" },
  content: {
    name: "Content Management",
    children: ["content-view", "content-publish", "content-delete"],
  },
  "content-view": { name: "View content" },
  "content-publish": { name: "Publish content" },
  "content-delete": { name: "Delete content" },
  billing: { name: "Billing", children: ["billing-view", "billing-manage"] },
  "billing-view": { name: "View invoices" },
  "billing-manage": { name: "Manage subscriptions" },
  api: { name: "API Access", children: ["api-read", "api-write"] },
  "api-read": { name: "Read access" },
  "api-write": { name: "Write access" },
};

const indent = 24;

const VARIANTS = [
  { key: "c-tree-7", label: "权限树（原作）" },
  { key: "cascading", label: "级联半选 + 引导线" },
] as const;

type DemoVariant = (typeof VARIANTS)[number]["key"];

function OriginalPermissionsTree() {
  const [checked, setChecked] = useState<Set<string>>(
    new Set([
      "users-view",
      "content-view",
      "content-publish",
      "billing-view",
      "api-read",
    ]),
  );

  const togglePermission = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const tree = useTree<PermissionItem>({
    initialState: {
      expandedItems: ["users", "content"],
    },
    indent,
    rootItemId: "permissions",
    getItemName: (item) => item.getItemData().name,
    isItemFolder: (item) => (item.getItemData()?.children?.length ?? 0) > 0,
    dataLoader: {
      getItem: (itemId) => items[itemId],
      getChildren: (itemId) => items[itemId].children ?? [],
    },
    features: [syncDataLoaderFeature, hotkeysCoreFeature],
  });

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Tree indent={indent} tree={tree} toggleIconType="plus-minus">
        {tree.getItems().map((item) => {
          const id = item.getId();
          const isLeaf = !item.isFolder();

          return (
            <TreeItem
              key={id}
              item={item}
              render={<div />}
              className="cursor-pointer"
            >
              <TreeItemLabel className="not-in-data-[folder=true]:ps-5">
                <span className="flex items-center gap-2">
                  {isLeaf && (
                    <Checkbox
                      checked={checked.has(id)}
                      onCheckedChange={() => togglePermission(id)}
                      className="size-3.5"
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}
                  {item.getItemName()}
                </span>
              </TreeItemLabel>
            </TreeItem>
          );
        })}
      </Tree>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        已授予 {checked.size} / 11 项权限
      </p>
    </div>
  );
}

function CascadingPermissionsTree() {
  const tree = useTree<PermissionItem>({
    initialState: {
      expandedItems: ["users", "content", "billing"],
      checkedItems: [
        "users-view",
        "users-create",
        "billing-view",
        "billing-manage",
      ],
    },
    indent,
    rootItemId: "permissions",
    getItemName: (item) => item.getItemData().name,
    isItemFolder: (item) => (item.getItemData()?.children?.length ?? 0) > 0,
    canCheckFolders: true,
    propagateCheckedState: true,
    dataLoader: {
      getItem: (itemId) => items[itemId],
      getChildren: (itemId) => items[itemId].children ?? [],
    },
    features: [
      syncDataLoaderFeature,
      selectionFeature,
      checkboxesFeature,
      hotkeysCoreFeature,
    ],
  });

  const checkedCount = (tree.getState().checkedItems ?? []).filter(
    (id) => !(items[id]?.children?.length),
  ).length;

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Tree
        indent={indent}
        tree={tree}
        toggleIconType="chevron"
        className="before:-ms-1 before:pointer-events-none before:absolute before:inset-0 before:bg-[repeating-linear-gradient(to_right,transparent_0,transparent_calc(var(--tree-indent)-1px),var(--border)_calc(var(--tree-indent)-1px),var(--border)_calc(var(--tree-indent)))]"
      >
        {tree.getItems().map((item) => {
          const checkedState = item.getCheckedState();
          const isChecked = checkedState === CheckedState.Checked;
          const isIndeterminate = checkedState === CheckedState.Indeterminate;

          return (
            <TreeItem
              key={item.getId()}
              item={item}
              render={<div />}
              className="cursor-pointer"
            >
              <TreeItemLabel className="not-in-data-[folder=true]:ps-7">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isIndeterminate ? "mixed" : isChecked}
                  aria-label={`Toggle ${item.getItemName()}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    item.toggleCheckedState();
                  }}
                  className={`mr-1.5 flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border shadow-xs transition-colors ${
                    isChecked || isIndeterminate
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background"
                  }`}
                >
                  {isIndeterminate ? (
                    <MinusIcon className="size-3" strokeWidth={2.5} />
                  ) : isChecked ? (
                    <CheckIcon className="size-3" strokeWidth={2.5} />
                  ) : null}
                </button>
                <span className="truncate">{item.getItemName()}</span>
              </TreeItemLabel>
            </TreeItem>
          );
        })}
      </Tree>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        勾选父模块可级联全选/取消子项（已选 {checkedCount} / 11 项叶子权限）
      </p>
    </div>
  );
}

export default function ReUIPermissionsTreeDemo() {
  const [variant, setVariant] = useState<DemoVariant>("c-tree-7");

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="flex w-full justify-center rounded-xl border bg-background p-4 shadow-xs">
        {variant === "c-tree-7" ? (
          <OriginalPermissionsTree />
        ) : (
          <CascadingPermissionsTree />
        )}
      </div>
    </div>
  );
}
