// 来源: https://uselayouts.com/docs/components/editorial-deck | 许可证: MIT
// 移植说明: 保留原作杂志画报风叠卡、横向拖拽倾斜与两段式抬升回底（lift -> tuck）动画及底部页码点直达；外框加圆角与内边距适配候选演示区，卡片高度固定为 h-72 使桌面与窄屏高度一致。

import { EditorialDeck } from "./editorial-deck";

export default function UseLayoutsEditorialDeckDemo() {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-black/5 shadow-xs">
      <EditorialDeck className="py-8" />
    </div>
  );
}
