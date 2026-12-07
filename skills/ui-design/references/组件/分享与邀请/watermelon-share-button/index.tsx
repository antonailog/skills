// 来源：https://ui.watermelon.sh/r/share-button.json | 许可证：MIT（WatermelonCorp/watermelon-platform）
// 移植说明：展示 sm / md / lg 尺寸与前后缀图标变体，悬停原地错峰展开 GitHub / X / Facebook 图标列并支持点击回调反馈与触屏展开切换。

import { useEffect, useRef, useState } from "react";
import { Check, Eye } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { ShareButton, type SharePlatform } from "./share-button";

const ICON_MODES = [
  { key: "prefix", label: "前置图标" },
  { key: "suffix", label: "后置图标" },
  { key: "none", label: "纯文字" },
] as const;

type IconMode = (typeof ICON_MODES)[number]["key"];

const PLATFORM_LABELS: Record<SharePlatform, string> = {
  github: "GitHub",
  x: "X",
  facebook: "Facebook",
};

export default function WatermelonShareButtonDemo() {
  const [iconMode, setIconMode] = useState<IconMode>("prefix");
  const [locked, setLocked] = useState(false);
  const [lastClicked, setLastClicked] = useState<SharePlatform | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handlePlatformClick = (platform: SharePlatform) => {
    setLastClicked(platform);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setLastClicked(null), 2200);
  };

  const iconProp = iconMode === "none" ? undefined : iconMode;

  return (
    <div className="flex w-full flex-col items-center gap-5 py-2">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="图标位置"
          items={ICON_MODES}
          onChange={setIconMode}
          value={iconMode}
        />
        <Button
          className="h-8 text-xs"
          onClick={() => setLocked((v) => !v)}
          size="sm"
          type="button"
          variant={locked ? "default" : "outline"}
        >
          <Eye className="size-3.5" />
          {locked ? "恢复悬停" : "锁定展开态"}
        </Button>
      </div>

      {/* 主演示区：多尺寸并排 */}
      <div className="flex min-h-[140px] w-full flex-col items-center justify-center gap-6 rounded-xl border border-border/70 bg-background/80 px-6 py-8">
        <div className="flex flex-wrap items-center justify-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <ShareButton
              forceExpanded={locked}
              icon={iconProp}
              onIconClick={handlePlatformClick}
              size="sm"
            >
              Share
            </ShareButton>
            <span className="font-mono text-[11px] text-muted-foreground">
              sm
            </span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <ShareButton
              forceExpanded={locked}
              icon={iconProp}
              onIconClick={handlePlatformClick}
              size="md"
            >
              Share
            </ShareButton>
            <span className="font-mono text-[11px] text-muted-foreground">
              md
            </span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <ShareButton
              forceExpanded={locked}
              icon={iconProp}
              onIconClick={handlePlatformClick}
              size="lg"
            >
              Share
            </ShareButton>
            <span className="font-mono text-[11px] text-muted-foreground">
              lg
            </span>
          </div>
        </div>

        <div className="h-5 text-xs text-muted-foreground">
          {lastClicked ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-medium text-emerald-600 dark:text-emerald-400">
              <Check className="size-3.5" />
              已触发分享回调：{PLATFORM_LABELS[lastClicked]}
            </span>
          ) : (
            <span>将鼠标悬停在任意按钮上展开社交图标，点击单图标触发回调</span>
          )}
        </div>
      </div>
    </div>
  );
}
