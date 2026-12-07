// 来源：https://ui.watermelon.sh/animated-components/show-qr | 许可证：MIT（WatermelonCorp/watermelon-platform）
// 移植说明：居中展示 ShowQr 折叠/展开二合一微件，顶部提供常用分享链接切换以验证扫码内容与复制确认动效。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ShowQr } from "./show-qr";

const LINKS = [
  { key: "profile", label: "个人主页", value: "https://ui.watermelon.sh" },
  {
    key: "invite",
    label: "团队邀请",
    value: "https://watermelon.sh/invite/team-alpha",
  },
  {
    key: "event",
    label: "活动签到",
    value: "https://watermelon.sh/checkin/conf-2026",
  },
] as const;

type LinkKey = (typeof LINKS)[number]["key"];

export default function WatermelonShowQrDemo() {
  const [linkKey, setLinkKey] = useState<LinkKey>("profile");
  const current = LINKS.find((item) => item.key === linkKey) ?? LINKS[0];

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs
        ariaLabel="分享链接"
        items={LINKS}
        onChange={setLinkKey}
        value={linkKey}
      />

      <div className="flex min-h-[340px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-border/70 bg-background/80 p-6">
        <ShowQr value={current.value} />
        <p className="font-mono text-[11px] text-muted-foreground">
          {current.value}
        </p>
      </div>
    </div>
  );
}
