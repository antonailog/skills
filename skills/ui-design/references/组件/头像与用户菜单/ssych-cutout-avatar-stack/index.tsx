// 来源：https://ssych.com/library/avatar-stack （savvasicevs/ssych-ui） · 许可证：MIT（savvasicevs/ssych-ui LICENSE）
// 移植：完整保留原作 213 行 AvatarStack（28px 硬币 8px 叠放、2px 页面同色分隔环、悬停/聚焦/轻触 3px 上抬与其余淡出、底部原地 2px blur 切换姓名与角色、+N 溢出清单）；补齐原作 --chart-1..5 / --chart-amber 令牌至局部 CSS，/lab-icons/avatars/abs-*.svg 替换为内置梯度圆球 SVG，并提供首字母色币变体切换。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { AvatarStack } from "./avatar-stack";
import "./ssych-cutout-avatar-stack.css";

const VARIANTS = [
  { key: "orbs", label: "梯度圆球（默认）" },
  { key: "initials", label: "首字母色币" },
] as const;

type Mode = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [mode, setMode] = useState<Mode>("orbs");
  const [max, setMax] = useState(4);

  return (
    <div className="ssych-cutout-avatar-stack-scope mx-auto flex w-full max-w-md flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={mode} onChange={setMode} />

      <div className="flex w-full flex-col gap-6 rounded-2xl border border-border bg-background p-6 shadow-xs">
        <div className="flex items-center justify-between gap-4 pb-5">
          <div>
            <p className="text-xs font-medium text-foreground">Rates & Quant Desk</p>
            <p className="text-[11px] text-muted-foreground">
              悬停、点击或键盘聚焦头像与 +N 查看成员与角色
            </p>
          </div>
          <div className="pr-16">
            <AvatarStack
              key={`${mode}-${max}`}
              images={mode === "initials" ? [] : undefined}
              max={max}
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
          <span>折叠上限（max）</span>
          <div className="flex items-center gap-1.5">
            {[3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setMax(n)}
                className={`cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                  max === n
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
