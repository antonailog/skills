// 来源：https://pastaui.com/docs/component/color-picker | 许可证：MIT（syeddhasnainn/pastaui）
// 移植说明：完整保留 Base UI Popover、Solar Icons、Tailwind 26 色系搜索与多停靠点 Linear/Radial/Conic 渐变编辑器；将未定义的 shadow-card 替换为等效边框阴影，并将弹层 portal 约束进演示框

import { useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ColorPicker, ColorPickerPopover } from "./color-picker";

const VARIANTS = [
  { key: "gradient", label: "渐变编辑器" },
  { key: "solid", label: "纯色 Tailwind 色板" },
  { key: "popover", label: "弹层触发器" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const RECENT_COLORS = ["#615fff", "#f6339a", "#00bc7d", "#ff6900", "#2b7fff", "#18181b"];

export default function PastaUiColorPickerDemo() {
  const [variant, setVariant] = useState<Variant>("gradient");
  const [gradientValue, setGradientValue] = useState(
    "linear-gradient(135deg, #615fff 0%, #f6339a 52%, #ffb900 100%)",
  );
  const [solidValue, setSolidValue] = useState("#2b7fff");
  const [popoverValue, setPopoverValue] = useState(
    "linear-gradient(135deg, #00b8db 0%, #615fff 100%)",
  );
  const popoverHostRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex w-full flex-col items-center gap-5 py-2">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "gradient" && (
        <div className="flex w-full max-w-96 flex-col items-center gap-3">
          <div className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-2.5 shadow-xs">
            <div
              aria-label="当前渐变预览"
              className="h-10 w-24 shrink-0 rounded-xl ring-1 ring-black/10 ring-inset dark:ring-white/15"
              style={{ background: gradientValue || "transparent" }}
            />
            <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted-foreground">
              {gradientValue || "none"}
            </code>
          </div>
          <ColorPicker
            allowGradient
            allowNone
            recentColors={RECENT_COLORS}
            value={gradientValue}
            onValueChange={setGradientValue}
          />
        </div>
      )}

      {variant === "solid" && (
        <div className="flex w-full max-w-96 flex-col items-center gap-3">
          <ColorPicker
            allowNone
            recentColors={RECENT_COLORS}
            value={solidValue}
            onValueChange={setSolidValue}
          />
        </div>
      )}

      {variant === "popover" && (
        <div
          ref={popoverHostRef}
          className="relative flex min-h-[620px] w-full flex-col items-center justify-start gap-4 pt-3"
        >
          <p className="text-xs text-muted-foreground">
            点击胶囊触发器展开 Base UI Popover，可在纯色与线性/径向/锥形渐变间切换
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <ColorPickerPopover
              allowGradient
              allowNone
              label="Fill"
              align="center"
              recentColors={RECENT_COLORS}
              value={popoverValue}
              onValueChange={setPopoverValue}
              portalContainer={popoverHostRef}
            />
            <div
              className="h-11 w-28 rounded-full border border-border shadow-xs"
              style={{ background: popoverValue || "transparent" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
