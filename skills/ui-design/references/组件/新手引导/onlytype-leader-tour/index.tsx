// 来源：https://thedirectors.agency/ui/docs/tour/ | 许可证：MIT（luv-jeri/0nlyType）
// 移植说明：完整保留无黑屏遮罩的 SVG 牵引线、实心锚点圆点、剪裁波纹展开的墨水胶囊批注卡与 01/04 排版细节；将原生 <dialog> 顶层 fixed 覆盖层替换为演示框内 absolute 覆盖层，并在局部作用域定义 0nlyType 纸墨色彩与动效变量。

import * as React from "react";
import { RotateCcw } from "lucide-react";

import { Button } from "@/ui/button";
import { Tour, TourContent, TourStep } from "./tour";

export default function OnlyTypeLeaderTourDemo() {
  const [open, setOpen] = React.useState(true);
  const [step, setStep] = React.useState(1);

  const restart = () => {
    setStep(1);
    setOpen(true);
  };

  return (
    <div className="w-full space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {open
            ? `牵引批注导览 · 第 ${String(step).padStart(2, "0")} / 04 步（第 4 步无目标居中）`
            : "导览已收起，点击右侧按钮重新展开"}
        </span>
        <Button variant="outline" size="xs" onClick={restart}>
          <RotateCcw className="size-3" />
          重放批注
        </Button>
      </div>

      <div className="onlytype-leader-tour-scope relative flex h-[430px] w-full flex-col justify-between overflow-hidden rounded-xl border bg-[#f7f5f0] p-6 text-[#141413] dark:bg-[#161615] dark:text-[#f3f1ec]">
        {/* 顶部编辑栏 */}
        <div className="flex items-center justify-between border-b border-current/12 pb-3">
          <div className="flex items-baseline gap-3">
            <span
              data-ot-target="masthead"
              className="font-serif text-base font-semibold tracking-tight"
            >
              No. 08 · Monograph
            </span>
            <span className="text-[11px] opacity-55">Draft · Saved</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span
              data-ot-target="measure"
              className="rounded border border-current/15 px-2 py-0.5 font-mono text-[11px]"
            >
              64ch · 15/22
            </span>
            <button
              type="button"
              data-ot-target="publish"
              onClick={restart}
              className="cursor-pointer rounded-full bg-[#141413] px-3 py-1 text-xs font-medium text-[#f7f5f0] transition-opacity hover:opacity-85 dark:bg-[#f3f1ec] dark:text-[#161615]"
            >
              Publish
            </button>
          </div>
        </div>

        {/* 中部排版画布 */}
        <div className="mx-auto my-auto max-w-md space-y-3 py-4">
          <p className="font-mono text-[11px] uppercase tracking-widest opacity-50">
            Essay · Typography
          </p>
          <h3 className="font-serif text-2xl font-medium leading-snug tracking-tight">
            Keeping the page visible while pointing to what matters.
          </h3>
          <p className="text-sm leading-relaxed opacity-75">
            Instead of dimming the entire screen behind a heavy veil, each step hangs an ink
            callout on a hairline leader ending in a single dot on the control it explains.
          </p>
        </div>

        {/* 底部栏 */}
        <div className="flex items-center justify-between border-t border-current/12 pt-3 font-mono text-[11px] opacity-55">
          <span>Words 412</span>
          <span>Press Next or Back to step through</span>
        </div>

        <Tour
          open={open}
          onOpenChange={setOpen}
          value={step}
          onValueChange={setStep}
        >
          <TourContent>
            <TourStep target='[data-ot-target="masthead"]' title="The issue masthead">
              Your document stays completely un-dimmed. The dot lands on the edge and draws out a hairline leader.
            </TourStep>
            <TourStep target='[data-ot-target="measure"]' title="Optical measure">
              Set line length and leading here. The callout automatically leans toward the roomier side of the canvas.
            </TourStep>
            <TourStep target='[data-ot-target="publish"]' title="Ready to print">
              When the anchor sits near the right edge, the leader swings left so the ink pill never clips.
            </TourStep>
            <TourStep title="You are all set">
              Omit the target and the callout stands alone in the center with no leader line at all.
            </TourStep>
          </TourContent>
        </Tour>
      </div>
    </div>
  );
}
