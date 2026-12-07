// 来源：https://caliperui.site/docs/components/push-button （Caliper UI，free 部分 MIT）
// 移植：push-button.tsx / .css 照原作；Caliper 的 tokens.css 收窄到 Demo 根 .caliper-push-button（深色跟 html.dark），css 选择器前加 Demo 根。
// Demo 上半照原作文档预览「Lesson complete」面板（Tailwind 主题名 rounded-overlay / shadow-resting 这类改成读 Caliper 变量的任意值写法），
// 下半补一张 3 种变体 × 3 种尺寸 + 禁用的对照表，方便逐个按。
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { PushButton } from "./push-button";
import "./tokens.css";

function Panel({ title, context, className = "max-w-md", children }: { title: string; context: string; className?: string; children: ReactNode }) {
  return (
    <section className={`grid w-full gap-5 rounded-(--radius-overlay) border border-(--border) bg-(--background) p-6 shadow-(--shadow-resting) max-sm:p-4 ${className}`}>
      <div className="grid gap-1">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-(--muted-foreground)">{context}</p>
      </div>
      {children}
    </section>
  );
}

const VARIANTS = ["default", "secondary", "accent"] as const;
const SIZES = ["sm", "md", "lg"] as const;

export default function Demo() {
  return (
    <div className="caliper-push-button grid w-full justify-items-center gap-6 text-(--foreground)">
      <Panel title="Lesson complete" context="12 new words · 4 minutes · no mistakes" className="max-w-sm">
        <div className="grid justify-items-center gap-1 rounded-(--radius-surface) bg-(--muted) py-6 text-center">
          <p className="text-4xl font-bold tabular-nums">+20</p>
          <p className="text-sm text-(--muted-foreground)">points today</p>
        </div>
        <div className="grid gap-3">
          <PushButton variant="accent" size="lg">
            Continue <ArrowRight aria-hidden />
          </PushButton>
          <div className="grid grid-cols-2 gap-3">
            <PushButton variant="secondary">Review</PushButton>
            <PushButton>Share</PushButton>
          </div>
          <PushButton disabled size="sm">
            Next lesson unlocks tomorrow
          </PushButton>
        </div>
      </Panel>

      <div className="grid w-full gap-3 rounded-(--radius-surface) bg-(--background) p-5">
        {VARIANTS.map((v) => (
          <div key={v} className="flex flex-wrap items-end gap-3">
            <span className="w-20 shrink-0 pb-2 font-mono text-xs text-(--muted-foreground)">{v}</span>
            {SIZES.map((s) => (
              <PushButton key={s} variant={v} size={s}>
                {s === "sm" ? "Small" : s === "md" ? "Medium" : "Large"}
              </PushButton>
            ))}
            <PushButton variant={v} disabled>
              Disabled
            </PushButton>
          </div>
        ))}
      </div>
    </div>
  );
}
