// 来源：https://design.helpmarq.com/components/hover-card-dwell（nikolas-sapa/ns-ui）| 许可证：MIT
// 移植说明：完整保留零依赖 IntentCoil 源码与 rAF 蓄力/2x回退/117ms释放状态机；将内联 style 与 CSS 变量抽离到 hover-card-dwell.css 并加 nhcd- 前缀隔离；在段落语境中放入 3 个词条触发器供测试划过不误触与停留展开。

import { IntentCoil } from "./hover-card-dwell";

export default function NsuiHoverCardDwellDemo() {
  return (
    <div className="nhcd-root flex h-[300px] w-full flex-col justify-between rounded-xl border border-border bg-background p-6">
      <div className="space-y-3">
        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Reading notes · Intent Gate
        </p>
        <p className="text-[15px] leading-7 text-foreground/85">
          Good pointer interfaces distinguish passing through from pausing.
          Unlike aggressive tooltips that flash on transit, a dwell gate borrows
          from{" "}
          <IntentCoil
            href="#fitts-law"
            preview={
              <span className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Human–Computer Interaction · 1954
                </span>
                <span className="font-semibold text-foreground">
                  Fitts’s Law
                </span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  The time required to acquire a target is a function of the
                  distance to and size of the target. Hover cards sit along the
                  travel path, so un-gated triggers punish fast navigation.
                </span>
              </span>
            }
          >
            Fitts’s Law
          </IntentCoil>{" "}
          and{" "}
          <IntentCoil
            href="#hicks-law"
            align="right"
            preview={
              <span className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Decision Latency · 1952
                </span>
                <span className="font-semibold text-foreground">
                  Hick–Hyman Law
                </span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  Decision time grows logarithmically with the number of
                  choices. Showing a subtle charging coil lets the reader know a
                  preview is about to open without stealing attention.
                </span>
              </span>
            }
          >
            Hick’s Law
          </IntentCoil>{" "}
          to confirm intent before revealing{" "}
          <IntentCoil
            href="#progressive-disclosure"
            preview={
              <span className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Interface Pattern
                </span>
                <span className="font-semibold text-foreground">
                  Progressive Disclosure
                </span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  Defer secondary reference material until requested. Press
                  Enter or click the link to open immediately, or press Esc to
                  return focus.
                </span>
              </span>
            }
          >
            progressive disclosure
          </IntentCoil>{" "}
          cards inline.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
        <span>悬停 350ms 蓄力满圈展开 · 中途移走 2× 退回取消</span>
        <span>点击 / Enter 立即打开 · Esc 关闭</span>
      </div>
    </div>
  );
}
