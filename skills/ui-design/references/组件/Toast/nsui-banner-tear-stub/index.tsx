// 来源：https://design.helpmarq.com/r/banner-tear-stub.json （MIT，nikolas-sapa/ns-ui）
// 移植改动：去掉 demo.tsx 的 min-h-screen；样式抽到独立 CSS 并加 nsui-banner-tear-stub 前缀与作用域变量（兼容 html.dark）；焦点转移补 preventScroll 防止候选页跳滚；顶部用 VariantTabs 切换普通（info）与紧急（urgent）两种原作变体。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { TearStub } from "./tear-stub";

const VARIANTS = [
  { key: "info", label: "普通公告 (info)" },
  { key: "urgent", label: "紧急警告 (urgent)" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function NsuiBannerTearStubDemo() {
  const [variant, setVariant] = useState<Variant>("info");

  return (
    <div className="nsui-banner-tear-stub-scope flex w-full flex-col items-center gap-6 py-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="flex w-full max-w-md flex-col items-start gap-4">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-(--nsui-banner-tear-stub-muted)">
          dismiss, then click the stub to reopen
        </p>

        {variant === "info" ? (
          <TearStub
            key="info"
            className="w-full"
            variant="info"
            title="Scheduled maintenance"
            description="This workspace will be read-only for about ten minutes starting at 02:00 UTC tonight."
          />
        ) : (
          <TearStub
            key="urgent"
            className="w-full"
            variant="urgent"
            title="API rate limit near cap"
            description="92% of your hourly request quota has been consumed. Upgrade or enable backoff before 03:00 UTC."
          />
        )}
      </div>
    </div>
  );
}
