// 来源: https://uipkge.dev/react/components/tree-select | 许可证: MIT（uday-a/uipkge-registry 仓库 LICENSE）
// 移植调整: 将 Popover 改为非模态并支持 portalContainer 挂入 Demo 容器内，避免多 Demo 并存时弹层冲突；使用 VariantTabs 演示多选级联半选、单选搜索、加载/禁用及多尺寸状态。

import { useState } from "react";
import { XIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { TreeSelect } from "./TreeSelect";
import type { TreeSelectNode } from "./types";

const VARIANTS = [
  { key: "multiple", label: "多选级联半选" },
  { key: "single", label: "单选搜索" },
  { key: "states", label: "加载与禁用态" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const DEPARTMENT_TREE: TreeSelectNode[] = [
  {
    value: "engineering",
    label: "Engineering",
    children: [
      {
        value: "frontend",
        label: "Frontend",
        children: [
          { value: "design-systems", label: "Design Systems" },
          { value: "web-app", label: "Web App" },
          { value: "mobile-web", label: "Mobile Web" },
        ],
      },
      {
        value: "backend",
        label: "Backend",
        children: [
          { value: "core-api", label: "Core API" },
          { value: "data-pipeline", label: "Data Pipeline" },
        ],
      },
      { value: "legacy", label: "Legacy Systems (Frozen)", disabled: true },
    ],
  },
  {
    value: "design",
    label: "Design",
    children: [
      { value: "product-design", label: "Product Design" },
      { value: "brand-studio", label: "Brand Studio" },
    ],
  },
  {
    value: "operations",
    label: "Operations",
    children: [
      { value: "people-hr", label: "People & HR" },
      { value: "finance-legal", label: "Finance & Legal" },
    ],
  },
];

function findLabel(nodes: TreeSelectNode[], value: string): string {
  for (const n of nodes) {
    if (n.value === value) return n.label;
    if (n.children) {
      const found = findLabel(n.children, value);
      if (found) return found;
    }
  }
  return "";
}

export default function UIPKGETreeSelectDemo() {
  const [variant, setVariant] = useState<VariantKey>("multiple");
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);
  const [multiValue, setMultiValue] = useState<string[]>([
    "design-systems",
    "web-app",
    "core-api",
  ]);
  const [singleValue, setSingleValue] = useState<string | null>(
    "product-design",
  );

  return (
    <div
      ref={setPortalEl}
      className="relative flex w-full max-w-md flex-col items-center gap-4 pb-8"
    >
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full rounded-xl border bg-background p-5 shadow-xs">
        {variant === "multiple" && (
          <div className="flex flex-col gap-3">
            <label className="text-xs font-medium text-muted-foreground">
              Departments (Multi-select with cascading indeterminate)
            </label>
            <TreeSelect
              multiple
              searchable
              defaultExpandAll
              data={DEPARTMENT_TREE}
              value={multiValue}
              portalContainer={portalEl}
              placeholder="Select departments..."
              searchPlaceholder="Filter departments..."
              onValueChange={(next) =>
                setMultiValue(Array.isArray(next) ? next : [])
              }
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {multiValue.length === 0 ? (
                <span className="text-xs text-muted-foreground">
                  No teams selected
                </span>
              ) : (
                multiValue.map((val) => (
                  <span
                    key={val}
                    className="inline-flex items-center gap-1 rounded-full border bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                  >
                    {findLabel(DEPARTMENT_TREE, val) || val}
                    <button
                      type="button"
                      aria-label={`Remove ${val}`}
                      onClick={() =>
                        setMultiValue((prev) => prev.filter((x) => x !== val))
                      }
                      className="cursor-pointer text-muted-foreground hover:text-foreground"
                    >
                      <XIcon className="size-3" />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>
        )}

        {variant === "single" && (
          <div className="flex flex-col gap-3">
            <label className="text-xs font-medium text-muted-foreground">
              Owner Team (Single-select with search)
            </label>
            <TreeSelect
              searchable
              defaultExpandAll
              data={DEPARTMENT_TREE}
              value={singleValue}
              portalContainer={portalEl}
              placeholder="Choose a team..."
              searchPlaceholder="Search teams..."
              onValueChange={(next) =>
                setSingleValue(typeof next === "string" ? next : null)
              }
            />
            <p className="font-mono text-xs text-muted-foreground">
              value:{" "}
              <span className="text-foreground">{singleValue ?? "null"}</span>
            </p>
          </div>
        )}

        {variant === "states" && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Loading state
              </span>
              <TreeSelect
                loading
                data={DEPARTMENT_TREE}
                placeholder="Fetching hierarchy..."
                portalContainer={portalEl}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Disabled state
              </span>
              <TreeSelect
                disabled
                data={DEPARTMENT_TREE}
                defaultValue="core-api"
                portalContainer={portalEl}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Size sm
                </span>
                <TreeSelect
                  size="sm"
                  data={DEPARTMENT_TREE}
                  defaultValue="web-app"
                  portalContainer={portalEl}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Size lg
                </span>
                <TreeSelect
                  size="lg"
                  data={DEPARTMENT_TREE}
                  defaultValue="brand-studio"
                  portalContainer={portalEl}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
