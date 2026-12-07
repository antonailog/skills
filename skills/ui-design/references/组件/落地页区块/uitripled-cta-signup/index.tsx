// 来源：https://ui.tripled.work/components/cta-hero-block （https://ui.tripled.work/r/cta-hero-block-shadcnui.json），许可证 MIT（moumen-soliman/uitripled）
// 移植：framer-motion 改为 motion/react，shadcn 原语切到 @/ui/* 并在本目录补入 Card；将 4 枚外链 DiceBear 头像替换为离线内联矢量头像；为邮箱表单补全校验与提交成功反馈、为右侧视频卡片补充点击播放/暂停交互；按 560px 迷你应用框微调纵向留白使其一屏完整呈现，并配重放入场按钮。

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/ui/button";
import { CTAHeroBlock } from "./cta-hero-block";

export default function UitripledCtaSignupDemo() {
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setReplayKey((k) => k + 1)}
        >
          <RotateCcw className="size-3.5" />
          重放入场动画
        </Button>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div className="h-full overflow-y-auto">
          <CTAHeroBlock key={replayKey} />
        </div>
      </div>
    </div>
  );
}
