// 来源: https://motion-primitives.com/docs/toolbar-expandable | 许可证: MIT (ibelick/motion-primitives)
// 移植改动: 保留原作 ToolbarExpandable 与 useClickOutside 的全部动效、react-use-measure 高度测量和 4 组面板内容；补齐 dark: 深色类并在卡片容器内居中定位，面板内按钮点击增加本地反馈提示。

import { useState } from "react";
import { ToolbarExpandable } from "./toolbar-expandable";

export default function MpToolbarExpandableDemo() {
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div className="relative flex h-[320px] w-full flex-col items-center justify-between overflow-hidden rounded-xl border border-border bg-background p-5">
      <div className="flex w-full items-center justify-between text-xs text-muted-foreground">
        <span>点击底部工具图标展开上方自适应高度面板，点空白处自动收拢</span>
        {lastAction ? (
          <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 font-medium text-foreground">
            已触发：{lastAction}
          </span>
        ) : null}
      </div>

      <ToolbarExpandable onAction={setLastAction} />
    </div>
  );
}
