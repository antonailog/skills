// 来源：https://beui.dev/r/select-morph.json（演示页 https://beui.dev/components/motion/select）| 许可证：MIT（starc007/ui-components）
// 移植说明：完整保留原语及 use-listbox/use-on-open/use-row-cursor hooks，将未定义的 --color-border-strong 映射为 hover:border-foreground/30，并用 VariantTabs 展示占位符/受控/预设/禁用态。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  MorphSelect,
  MorphSelectContent,
  MorphSelectItem,
  MorphSelectTrigger,
  MorphSelectValue,
} from "./select-morph";

const VARIANTS = [
  { key: "interactive", label: "受控选择（含禁用项）" },
  { key: "states", label: "预设值 & 禁用态" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function BeuiMorphSelectDemo() {
  const [variant, setVariant] = useState<VariantKey>("interactive");
  const [region, setRegion] = useState<string | undefined>(undefined);

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "interactive" ? (
        <div className="flex min-h-[250px] w-full max-w-xs flex-col items-stretch gap-3 pt-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Deploy region</span>
            {region ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="h-5 px-1.5 text-xs"
                onClick={() => setRegion(undefined)}
              >
                Reset
              </Button>
            ) : (
              <span>Click or ArrowDown</span>
            )}
          </div>
          <MorphSelect value={region} onValueChange={setRegion}>
            <MorphSelectTrigger>
              <MorphSelectValue placeholder="Choose a region" />
            </MorphSelectTrigger>
            <MorphSelectContent>
              <MorphSelectItem value="iad1">Washington, D.C. (iad1)</MorphSelectItem>
              <MorphSelectItem value="sfo1">San Francisco (sfo1)</MorphSelectItem>
              <MorphSelectItem value="fra1">Frankfurt (fra1)</MorphSelectItem>
              <MorphSelectItem value="hnd1">Tokyo (hnd1)</MorphSelectItem>
              <MorphSelectItem value="gru1" disabled>
                São Paulo (maintenance)
              </MorphSelectItem>
            </MorphSelectContent>
          </MorphSelect>
        </div>
      ) : (
        <div className="flex min-h-[250px] w-full max-w-xs flex-col gap-5 pt-2">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-muted-foreground">
              Uncontrolled with defaultValue
            </span>
            <MorphSelect defaultValue="linear">
              <MorphSelectTrigger>
                <MorphSelectValue placeholder="Pick easing" />
              </MorphSelectTrigger>
              <MorphSelectContent>
                <MorphSelectItem value="spring">Spring (bouncy)</MorphSelectItem>
                <MorphSelectItem value="linear">Smooth glide</MorphSelectItem>
                <MorphSelectItem value="snappy">Snappy</MorphSelectItem>
                <MorphSelectItem value="gentle">Gentle</MorphSelectItem>
              </MorphSelectContent>
            </MorphSelect>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-muted-foreground">Disabled</span>
            <MorphSelect defaultValue="locked" disabled>
              <MorphSelectTrigger>
                <MorphSelectValue placeholder="Locked" />
              </MorphSelectTrigger>
              <MorphSelectContent>
                <MorphSelectItem value="locked">Read-only workspace</MorphSelectItem>
              </MorphSelectContent>
            </MorphSelect>
          </div>
        </div>
      )}
    </div>
  );
}
