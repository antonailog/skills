// 来源：https://uipolish.com/r/empty-state.json（演示页 https://uipolish.com/docs/empty-state） | 许可证：MIT（cortez/uipolish）
// 移植改动：将 foundation tokens 收敛至 .uipolish-empty-state-scope 并适配 .dark 切换；完整保留原生 CSS Modules 样式与 16px 矢量笔画变形 Icon 引擎；Demo 增加场景切换、compact/page 尺寸切换与实时图标形变交互。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { EmptyState } from "./empty-state";
import type { IconName } from "./icons";
import "./uipolish-tokens.css";

type PresetKey = "inbox" | "search" | "folder" | "page";

const PRESETS: readonly {
  key: PresetKey;
  label: string;
  icon: IconName;
  size: "compact" | "page";
  title: string;
  description: string;
  primaryLabel: string;
  secondaryLabel?: string;
}[] = [
  {
    key: "inbox",
    label: "收件箱",
    icon: "inbox",
    size: "compact",
    title: "Nothing in your inbox",
    description: "Messages from teammates and system alerts will appear here as they arrive.",
    primaryLabel: "Compose message",
    secondaryLabel: "Filter settings",
  },
  {
    key: "search",
    label: "无搜索结果",
    icon: "search",
    size: "compact",
    title: "No matching items",
    description: "Try a shorter query or clear active filters to browse all records.",
    primaryLabel: "Clear filters",
  },
  {
    key: "folder",
    label: "空文件夹",
    icon: "folder",
    size: "compact",
    title: "This folder is empty",
    description: "Upload documents or move existing files here to keep them organized.",
    primaryLabel: "Upload files",
    secondaryLabel: "New subfolder",
  },
  {
    key: "page",
    label: "整页尺寸",
    icon: "branch",
    size: "page",
    title: "No deployments yet",
    description: "Connect a repository to build and preview every branch automatically.",
    primaryLabel: "Connect repository",
    secondaryLabel: "Read docs",
  },
];

const MORPH_ICONS: readonly IconName[] = [
  "inbox",
  "folder",
  "search",
  "file",
  "calendar",
  "branch",
  "terminal",
  "sparkle",
];

export default function UiPolishEmptyStateDemo() {
  const [presetKey, setPresetKey] = useState<PresetKey>("inbox");
  const [iconOverride, setIconOverride] = useState<IconName | null>(null);
  const [sizeOverride, setSizeOverride] = useState<"compact" | "page" | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const preset = PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0];
  const activeIcon = iconOverride ?? preset.icon;
  const activeSize = sizeOverride ?? preset.size;

  const handlePresetChange = (key: PresetKey) => {
    setPresetKey(key);
    setIconOverride(null);
    setSizeOverride(null);
    setFeedback(null);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={PRESETS.map(({ key, label }) => ({ key, label }))}
          value={presetKey}
          onChange={handlePresetChange}
        />
        <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-0.5 text-xs">
          {(["compact", "page"] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSizeOverride(sz)}
              className={`cursor-pointer rounded-md px-2.5 py-1 transition-colors ${
                activeSize === sz
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      <div className="uipolish-empty-state-scope w-full rounded-xl border border-border bg-background">
        <EmptyState
          icon={activeIcon}
          size={activeSize}
          title={preset.title}
          description={preset.description}
          action={
            <button
              type="button"
              className="uipolish-empty-state-btn uipolish-empty-state-btn-primary"
              onClick={() => setFeedback(`已触发：${preset.primaryLabel}`)}
            >
              {preset.primaryLabel}
            </button>
          }
          secondaryAction={
            preset.secondaryLabel ? (
              <button
                type="button"
                className="uipolish-empty-state-btn uipolish-empty-state-btn-secondary"
                onClick={() => setFeedback(`已触发：${preset.secondaryLabel}`)}
              >
                {preset.secondaryLabel}
              </button>
            ) : undefined
          }
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-1">点击切换线稿变形：</span>
          {MORPH_ICONS.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setIconOverride(name)}
              className={`cursor-pointer rounded-md border px-2 py-0.5 font-mono transition-colors ${
                activeIcon === name
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
        {feedback && <span className="text-foreground">{feedback}</span>}
      </div>
    </div>
  );
}
