// 来源: https://ui.watermelon.sh/animated-components/switch-disclosure | 许可证: MIT
// 移植说明: 保留原作 SwitchDisclosure 完整动效与配色，仅修正暗色拼写 typo（dark:bg-nuetral-800）并改为响应式 max-w-[340px]

"use client"

import { SwitchDisclosure } from "./switch-disclosure"

export default function WatermelonSwitchDisclosureDemo() {
  return (
    <div className="flex min-h-[160px] w-full items-center justify-center">
      <SwitchDisclosure />
    </div>
  )
}
