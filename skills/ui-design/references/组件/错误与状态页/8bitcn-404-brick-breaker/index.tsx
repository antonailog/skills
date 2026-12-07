// 来源：https://www.8bitcn.com/blocks/not-found-brick-breaker （MIT，TheOrcDev/8bitcn-ui）
// 移植说明：完整移植 7 个源码文件及固定步长打砖块物理引擎；将 next/link 替换为普通 <a> 并拦截跳转；补齐本地 shadcn Card 原语；retro.css 移除远程 Google Fonts @import 并加 bitcn-404- 前缀防冲突；缩放画布最大宽度使整台复古像素机台完整契合 560px 迷你应用框。

import { useState } from "react";
import { NotFoundBrickBreaker } from "./not-found-brick-breaker";

export default function Bitcn404BrickBreakerDemo() {
  const [returned, setReturned] = useState(false);

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="h-full w-full overflow-y-auto">
        <NotFoundBrickBreaker
          onReturnHome={() => setReturned(true)}
        />
      </div>
      {returned && (
        <div
          role="status"
          className="bitcn-404-retro absolute top-3 right-3 z-20 flex items-center gap-2 border-2 border-foreground bg-background px-3 py-1.5 text-[10px] text-foreground shadow-sm"
        >
          <span>RETURNED HOME (/)</span>
          <button
            type="button"
            onClick={() => setReturned(false)}
            className="cursor-pointer underline"
          >
            CLOSE
          </button>
        </div>
      )}
    </div>
  );
}
