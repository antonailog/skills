// 来源: https://beui.dev/components/motion/not-found-spotlight | 许可证: MIT（https://github.com/starc007/ui-components/blob/main/LICENSE）
// 移植说明: 原样保留 beUI NotFoundSpotlight 与辅助模块（shared、use-hover-capable、ease、i18n）；按钮拦截默认跳转改为卡片内状态提示，增加 VariantTabs 便于体验默认 404 探照、通用标语探照及触控/降级清晰态。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { NotFoundSpotlight } from "./spotlight";

const VARIANTS = [
  { key: "default", label: "默认 404 探照" },
  { key: "custom", label: "暗底文案探照" },
  { key: "fallback", label: "触控 / 降级清晰态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function BeuiSpotlightRevealDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const [clicked, setClicked] = useState<string | null>(null);

  const handleAction = (action: "home" | "browse") => {
    setClicked(action === "home" ? "已点击 Back home" : "已点击 Browse components");
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(v) => {
          setVariant(v);
          setClicked(null);
        }}
      />

      {variant === "default" && (
        <NotFoundSpotlight onActionClick={handleAction} />
      )}

      {variant === "custom" && (
        <NotFoundSpotlight
          code="BEUI"
          title="Move cursor across the dark canvas"
          description="Same spotlight mask layer works for hero lockups, secret drops, or teaser headlines."
          homeLabel="Explore gallery"
          browseLabel="View tokens"
          onActionClick={handleAction}
        />
      )}

      {variant === "fallback" && (
        <NotFoundSpotlight
          forceFallback
          title="Touch & reduced-motion fallback"
          description="When hover is unavailable or prefers-reduced-motion is active, the bright layer renders directly."
          onActionClick={handleAction}
        />
      )}

      {clicked && (
        <p className="text-xs text-muted-foreground">{clicked}</p>
      )}
    </div>
  );
}
