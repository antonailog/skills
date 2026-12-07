// 来源：https://ui.minidev.pro/docs/qr-code | 许可证：MIT（amankaushik481/minidev-ui）
// 移植说明：展示完整卡片态（含域名说明与 Download SVG）、H 级中心 Logo 挖空态与 bare 纯矢量态，支持四档纠错等级切换与实时编码内容编辑。

import { useMemo, useState } from "react";
import { QrCode as QrCodeIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Input } from "@/ui/input";
import { QrCode, encodeQr, type QrLevel } from "./qr-code";

const VARIANTS = [
  { key: "card", label: "完整卡片" },
  { key: "logo", label: "中心 Logo (H)" },
  { key: "bare", label: "纯矢量 bare" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

const LEVELS: QrLevel[] = ["L", "M", "Q", "H"];

const PRESET_VALUES = [
  { label: "文档站", value: "https://ui.minidev.pro/docs/qr-code" },
  { label: "邀请链接", value: "https://app.acme.dev/invite/team-4821" },
  { label: "Wi-Fi", value: "WIFI:T:WPA;S:StudioGuest;P:design2026;;" },
];

export default function MinidevQrCodeDemo() {
  const [variant, setVariant] = useState<VariantKey>("card");
  const [level, setLevel] = useState<QrLevel>("M");
  const [value, setValue] = useState(PRESET_VALUES[0].value);

  const handleVariantChange = (next: VariantKey) => {
    setVariant(next);
    if (next === "logo") {
      setLevel("H");
    }
  };

  const effectiveLevel: QrLevel = variant === "logo" ? "H" : level;
  const matrix = useMemo(
    () => encodeQr(value || " ", effectiveLevel),
    [value, effectiveLevel]
  );

  return (
    <div className="minidev-qr-code-scope flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="展示模式"
          items={VARIANTS}
          onChange={handleVariantChange}
          value={variant}
        />

        <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-0.5 text-xs">
          <span className="px-1.5 text-[11px] text-muted-foreground">
            纠错
          </span>
          {LEVELS.map((lv) => {
            const active = effectiveLevel === lv;
            const disabled = variant === "logo" && lv !== "H";
            return (
              <button
                key={lv}
                type="button"
                disabled={disabled}
                onClick={() => setLevel(lv)}
                className={`h-6 w-6 cursor-pointer rounded-md font-mono text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  active
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {lv}
              </button>
            );
          })}
        </div>
      </div>

      {/* 二维码主体 */}
      <div className="flex min-h-[296px] w-full flex-col items-center justify-center gap-3 py-1">
        {variant === "card" && (
          <QrCode level={effectiveLevel} size={196} value={value || " "} />
        )}

        {variant === "logo" && (
          <QrCode
            caption="Scan to join"
            level="H"
            size={196}
            value={value || " "}
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-foreground text-background shadow-xs">
              <QrCodeIcon className="size-4" />
            </span>
          </QrCode>
        )}

        {variant === "bare" && (
          <div className="rounded-xl border border-dashed border-border p-4">
            <QrCode bare level={effectiveLevel} size={196} value={value || " "} />
          </div>
        )}

        {matrix && (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            v{matrix.version} · {matrix.size}×{matrix.size} modules · mask{" "}
            {matrix.mask} · level {matrix.level}
          </span>
        )}
      </div>

      {/* 编码内容输入与快捷切换 */}
      <div className="flex w-full max-w-md flex-col gap-2">
        <Input
          aria-label="二维码编码内容"
          className="h-8 font-mono text-xs"
          onChange={(e) => setValue(e.target.value)}
          placeholder="输入链接或任意文本..."
          value={value}
        />
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {PRESET_VALUES.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setValue(item.value)}
              className={`cursor-pointer rounded-md border px-2 py-0.5 text-[11px] transition-colors ${
                value === item.value
                  ? "border-foreground/30 bg-accent font-medium text-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
