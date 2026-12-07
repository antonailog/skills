// 来源: https://hextaui.com/docs/tree | 许可证: MIT（preetsuthar17/HextaUI 开源免费仓库 LICENSE，按约定保留 hextaui- 前缀）
// 移植调整: 将 cn 指向 @/lib/utils；在本地补齐 Base UI 三态 Checkbox（支持 indeterminate）与 Spinner；将 ease-out-quint 与 ring-focus-ring 映射为项目可用值；用 VariantTabs 集成官方复选框、肘形连线与懒加载三个示例并支持切换连线风格/密度/RTL。

import * as React from "react";
import {
  IconFile,
  IconFolder,
  IconFolderOpen,
  IconPackage,
  IconRefresh,
} from "@tabler/icons-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Spinner } from "./spinner";
import { Tree, TreeGroup, TreeItem, TreeItemLabel } from "./tree";

const VARIANTS = [
  { key: "checkboxes", label: "级联复选" },
  { key: "connectors", label: "肘形连线" },
  { key: "lazy", label: "异步懒加载" },
] as const;

type DemoKey = (typeof VARIANTS)[number]["key"];
type TreeVariant = "default" | "lines" | "connectors";
type TreeSize = "default" | "sm";

const permissions = [
  {
    value: "projects",
    label: "Projects",
    children: [
      { value: "projects.view", label: "View projects" },
      { value: "projects.edit", label: "Edit projects" },
      { value: "projects.delete", label: "Delete projects" },
    ],
  },
  {
    value: "members",
    label: "Members",
    children: [
      { value: "members.invite", label: "Invite members" },
      { value: "members.remove", label: "Remove members" },
    ],
  },
  {
    value: "billing",
    label: "Billing",
    children: [
      { value: "billing.invoices", label: "View invoices" },
      { value: "billing.plan", label: "Change plan", disabled: true },
    ],
  },
];

const permissionLeaves = permissions.flatMap((group) => group.children);

function TreeCheckboxesDemo({
  variant,
  size,
}: {
  variant: TreeVariant;
  size: TreeSize;
}) {
  const [checked, setChecked] = React.useState<string[]>([
    "projects.view",
    "members.invite",
    "members.remove",
  ]);
  const count = permissionLeaves.filter((leaf) =>
    checked.includes(leaf.value),
  ).length;

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Tree
        aria-label="Permissions"
        variant={variant}
        size={size}
        checkboxes
        checkedValues={checked}
        onCheckedValuesChange={setChecked}
        defaultExpandedValues={["projects", "members", "billing"]}
      >
        {permissions.map((group) => (
          <TreeItem key={group.value} value={group.value}>
            <TreeItemLabel>{group.label}</TreeItemLabel>
            <TreeGroup>
              {group.children.map((permission) => (
                <TreeItem
                  key={permission.value}
                  value={permission.value}
                  disabled={"disabled" in permission}
                >
                  <TreeItemLabel
                    meta={"disabled" in permission ? "Owner only" : null}
                  >
                    {permission.label}
                  </TreeItemLabel>
                </TreeItem>
              ))}
            </TreeGroup>
          </TreeItem>
        ))}
      </Tree>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {count} of {permissionLeaves.length} permissions granted
      </p>
    </div>
  );
}

type Dependency = {
  name: string;
  version: string;
  dependencies?: Dependency[];
};

const dependencies: Dependency[] = [
  {
    name: "next",
    version: "16.3.8",
    dependencies: [
      { name: "@next/env", version: "16.3.8" },
      {
        name: "postcss",
        version: "8.5.6",
        dependencies: [
          { name: "nanoid", version: "3.3.11" },
          { name: "picocolors", version: "1.1.1" },
          { name: "source-map-js", version: "1.2.1" },
        ],
      },
      { name: "styled-jsx", version: "5.1.7" },
    ],
  },
  {
    name: "react-dom",
    version: "19.3.0",
    dependencies: [{ name: "scheduler", version: "0.27.0" }],
  },
];

function renderDependencies(items: Dependency[], parent = ""): React.ReactNode {
  return items.map((item) => {
    const value = `${parent}/${item.name}`;
    return (
      <TreeItem key={value} value={value}>
        <TreeItemLabel icon={<IconPackage />} meta={item.version}>
          {item.name}
        </TreeItemLabel>
        {item.dependencies ? (
          <TreeGroup>{renderDependencies(item.dependencies, value)}</TreeGroup>
        ) : null}
      </TreeItem>
    );
  });
}

function TreeConnectorsDemo({ size }: { size: TreeSize }) {
  return (
    <Tree
      aria-label="Dependencies"
      variant="connectors"
      size={size}
      selectionMode="none"
      defaultExpandedValues={["/next", "/next/postcss", "/react-dom"]}
      className="w-full max-w-xs"
    >
      {renderDependencies(dependencies)}
    </Tree>
  );
}

function listFiles(folder: string) {
  return new Promise<string[]>((resolve) =>
    setTimeout(
      () => resolve([`${folder}-1.log`, `${folder}-2.log`, `${folder}-3.log`]),
      900,
    ),
  );
}

function RemoteFolder({ name }: { name: string }) {
  const [files, setFiles] = React.useState<string[] | null>(null);
  const loading = React.useRef(false);

  return (
    <TreeItem
      value={name}
      onExpandedChange={(expanded) => {
        if (expanded && files === null && !loading.current) {
          loading.current = true;
          listFiles(name).then(setFiles);
        }
      }}
    >
      <TreeItemLabel icon={<IconFolder />} expandedIcon={<IconFolderOpen />}>
        {name}
      </TreeItemLabel>
      <TreeGroup aria-busy={files === null}>
        {files === null ? (
          <TreeItem value={`${name}/loading`} disabled>
            <TreeItemLabel icon={<Spinner size="sm" label="Loading files" />}>
              Loading…
            </TreeItemLabel>
          </TreeItem>
        ) : (
          files.map((file) => (
            <TreeItem key={file} value={`${name}/${file}`}>
              <TreeItemLabel icon={<IconFile />}>{file}</TreeItemLabel>
            </TreeItem>
          ))
        )}
      </TreeGroup>
    </TreeItem>
  );
}

function TreeLazyDemo({
  variant,
  size,
}: {
  variant: TreeVariant;
  size: TreeSize;
}) {
  const [resetKey, setResetKey] = React.useState(0);

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Tree
        key={resetKey}
        aria-label="Server logs"
        variant={variant}
        size={size}
        className="w-full"
      >
        <RemoteFolder name="api" />
        <RemoteFolder name="worker" />
        <RemoteFolder name="cron" />
      </Tree>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>展开文件夹触发 900ms 异步加载</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 gap-1 px-2 text-xs"
          onClick={() => setResetKey((k) => k + 1)}
        >
          <IconRefresh className="size-3.5" />
          重放
        </Button>
      </div>
    </div>
  );
}

export default function HextaUITreeCheckboxesDemo() {
  const [tab, setTab] = React.useState<DemoKey>("checkboxes");
  const [variant, setVariant] = React.useState<TreeVariant>("lines");
  const [size, setSize] = React.useState<TreeSize>("default");
  const [rtl, setRtl] = React.useState(false);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs items={VARIANTS} value={tab} onChange={setTab} />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
        {tab !== "connectors" && (
          <div className="inline-flex items-center rounded-md border bg-background p-0.5">
            {(["default", "lines", "connectors"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVariant(v)}
                className={`cursor-pointer rounded px-2 py-1 text-xs transition-colors ${
                  variant === v
                    ? "bg-muted font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {v === "default" ? "无连线" : v === "lines" ? "引导线" : "肘形线"}
              </button>
            ))}
          </div>
        )}
        <div className="inline-flex items-center rounded-md border bg-background p-0.5">
          {(["default", "sm"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSize(s)}
              className={`cursor-pointer rounded px-2 py-1 text-xs transition-colors ${
                size === s
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {s === "default" ? "默认密度" : "紧凑 sm"}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setRtl((prev) => !prev)}
          className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors ${
            rtl
              ? "border-primary bg-primary text-primary-foreground"
              : "bg-background text-muted-foreground hover:text-foreground"
          }`}
        >
          {rtl ? "RTL" : "LTR"}
        </button>
      </div>

      <div
        dir={rtl ? "rtl" : "ltr"}
        className="flex w-full justify-center rounded-xl border bg-background p-4 shadow-xs"
      >
        {tab === "checkboxes" && (
          <TreeCheckboxesDemo variant={variant} size={size} />
        )}
        {tab === "connectors" && <TreeConnectorsDemo size={size} />}
        {tab === "lazy" && <TreeLazyDemo variant={variant} size={size} />}
      </div>
    </div>
  );
}
