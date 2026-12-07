// 来源: https://ui.watermelon.sh/components/tree-menu | 许可证: MIT（WatermelonCorp/watermelon-platform）
// 移植调整: 为 motion layoutId 添加 useId 命名空间前缀防候选页跨组件冲突；收紧上下留白适配卡片高度，并补充 4 层嵌套演示数据与叶子选中回调展示。

import { useState } from "react";
import { TreeMenu, type MenuItem } from "./tree-menu";

const MENU_DATA: MenuItem[] = [
  {
    id: "workspace",
    label: "Workspace",
    children: [
      {
        id: "design-system",
        label: "Design System",
        children: [
          {
            id: "foundations",
            label: "Foundations",
            children: [
              { id: "color-tokens", label: "Color Tokens" },
              { id: "typography", label: "Typography Scale" },
              { id: "motion-curves", label: "Motion Curves" },
            ],
          },
          {
            id: "primitives",
            label: "Primitives",
            children: [
              { id: "buttons", label: "Buttons" },
              { id: "dialogs", label: "Dialogs" },
              { id: "tree-menu", label: "Tree Menu" },
            ],
          },
          { id: "figma-kit", label: "Figma Library" },
        ],
      },
      {
        id: "engineering",
        label: "Engineering",
        children: [
          { id: "frontend", label: "Frontend Architecture" },
          { id: "api-gateway", label: "API Gateway" },
          { id: "observability", label: "Observability" },
        ],
      },
      { id: "roadmap", label: "Q4 Roadmap" },
    ],
  },
  {
    id: "products",
    label: "Products",
    children: [
      {
        id: "analytics",
        label: "Analytics",
        children: [
          { id: "funnels", label: "Conversion Funnels" },
          { id: "retention", label: "Cohort Retention" },
        ],
      },
      { id: "automation", label: "Workflow Automation" },
      { id: "integrations", label: "Integrations" },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    children: [
      { id: "profile", label: "Profile & Security" },
      { id: "billing", label: "Billing & Usage" },
      { id: "api-keys", label: "API Keys" },
    ],
  },
  { id: "changelog", label: "Changelog" },
];

export default function WatermelonTreeMenuDemo() {
  const [selected, setSelected] = useState<MenuItem | null>(null);

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-3">
      <div className="w-full overflow-hidden rounded-2xl border bg-background shadow-xs">
        <TreeMenu menuData={MENU_DATA} onSelect={setSelected} />
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {selected
          ? `已选中叶子项：${selected.label}（${selected.id}）`
          : "点击深色父级下钻层级，点击顶部面包屑返回任意祖先层"}
      </p>
    </div>
  );
}
