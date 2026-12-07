// 来源：https://ui.minidev.pro/docs/org-chart | 许可证：MIT（amankaushik481/minidev-ui）
// 移植说明：补齐 MiniDev 语义色变量至局部 .minidev-org-scope，并包装进 1500×560 布局迷你应用框，支持展开深度切换与节点详情联动。
import { useState } from "react";
import { Building2, Keyboard, Users } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { OrgChart, MINIDEV_SAMPLE_ORG, type OrgNode } from "./org-chart";
import "./org-chart.css";

const PRESETS = [
  { key: "default", label: "默认展开（CTO 分支）" },
  { key: "all", label: "全部展开（4 层）" },
  { key: "top", label: "仅顶层（深度 0）" },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

function countDescendants(node: OrgNode): number {
  return (node.children ?? []).reduce((sum, c) => sum + 1 + countDescendants(c), 0);
}

export default function MiniDevOrgChartDemo() {
  const [preset, setPreset] = useState<PresetKey>("default");
  const [selected, setSelected] = useState<OrgNode>(MINIDEV_SAMPLE_ORG.children![0]!);

  const expandProps =
    preset === "all"
      ? { defaultExpandDepth: 4, defaultExpanded: [] as string[] }
      : preset === "top"
        ? { defaultExpandDepth: 0, defaultExpanded: [] as string[] }
        : { defaultExpandDepth: 0, defaultExpanded: ["theo"] };

  return (
    <div className="minidev-org-scope relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-(--minidev-org-bg) text-(--minidev-org-fg)">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-(--minidev-org-border) bg-(--minidev-org-surface) px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-lg bg-(--minidev-org-accent-soft) text-(--minidev-org-accent-fg)">
            <Building2 className="size-4" />
          </span>
          <div>
            <div className="text-[13px] font-semibold leading-tight">Northwind Organization</div>
            <div className="text-[11px] text-(--minidev-org-fg-muted)">
              12 people · 5 teams · click count pill to fold branches
            </div>
          </div>
        </div>
        <VariantTabs items={PRESETS} value={preset} onChange={setPreset} />
      </header>

      <div className="flex min-h-0 flex-1 items-start justify-center overflow-auto p-5">
        <OrgChart
          key={preset}
          data={MINIDEV_SAMPLE_ORG}
          {...expandProps}
          selectedId={selected.id}
          onSelect={setSelected}
          className="max-w-full"
        />
      </div>

      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-(--minidev-org-border) bg-(--minidev-org-surface) px-4 py-2 text-xs text-(--minidev-org-fg-muted)">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-medium text-(--minidev-org-fg)">
            <Users className="size-3.5 text-(--minidev-org-accent-fg)" />
            {selected.name}
          </span>
          <span>{selected.role}</span>
          {selected.team && (
            <span className="rounded-full bg-(--minidev-org-sunken) px-2 py-0.5 text-[11px] text-(--minidev-org-fg)">
              {selected.team}
            </span>
          )}
          <span className="font-mono text-[11px] tabular-nums">
            {countDescendants(selected)} reports
          </span>
        </div>
        <div className="hidden items-center gap-1.5 text-[11px] sm:flex">
          <Keyboard className="size-3.5" />
          <span>方向键移动焦点 · Enter/Space 选中并折叠 · Home/End 跳转</span>
        </div>
      </footer>
    </div>
  );
}
