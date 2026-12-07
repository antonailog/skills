// 来源：https://beui.dev/components/motion/radio（radio.json）｜许可证：MIT（starc007/ui-components）
// 移植说明：完整保留原作 RadioGroup / RadioGroupItem 与 SPRING_LAYOUT / SPRING_PRESS 物理弹簧参数；通过 VariantTabs 提供纵向带描述（含禁用项）与横向滑移两种演示。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { RadioGroup, RadioGroupItem } from "./radio";

const VARIANTS = [
  { key: "vertical", label: "纵向描述" },
  { key: "horizontal", label: "横向滑移" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function BeuiRadioGlideDemo() {
  const [variant, setVariant] = useState<Variant>("vertical");
  const [notify, setNotify] = useState("mentions");
  const [density, setDensity] = useState("comfortable");

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "vertical" ? (
        <div className="w-full max-w-sm rounded-xl border bg-card p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">
              Notifications
            </span>
            <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
              {notify}
            </span>
          </div>
          <RadioGroup
            aria-label="Notification preference"
            value={notify}
            onValueChange={setNotify}
            className="gap-4"
          >
            <RadioGroupItem
              value="all"
              label="All messages"
              description="Get notified for every reply and channel update."
            />
            <RadioGroupItem
              value="mentions"
              label="Direct mentions"
              description="Only notify when someone tags your handle."
            />
            <RadioGroupItem
              value="digest"
              label="Daily digest"
              description="One calm summary delivered at 9:00 AM."
            />
            <RadioGroupItem
              value="sms"
              label="SMS escalation"
              description="Available on the Team plan."
              disabled
            />
          </RadioGroup>
        </div>
      ) : (
        <div className="w-full max-w-sm rounded-xl border bg-card p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">
              Layout density
            </span>
            <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
              {density}
            </span>
          </div>
          <RadioGroup
            aria-label="Layout density"
            orientation="horizontal"
            value={density}
            onValueChange={setDensity}
            className="gap-5"
          >
            <RadioGroupItem value="compact" label="Compact" />
            <RadioGroupItem value="comfortable" label="Comfortable" />
            <RadioGroupItem value="spacious" label="Spacious" />
          </RadioGroup>
        </div>
      )}
    </div>
  );
}
