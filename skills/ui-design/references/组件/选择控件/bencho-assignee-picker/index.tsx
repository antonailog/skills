// 来源：https://bencho.dev/r/picker.json（演示页 https://bencho.dev/blocks/picker）| 许可证：MIT（cabralorenzo/bencho）
// 移植说明：将 framer-motion 改为 motion/react，CSS 类名与 token 作用域化并加 bencho-assignee-picker- 前缀，通过 VariantTabs 演示原作 Row / Grid 两种 stack 排列。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Picker } from "./Picker";

const STACK_MODES = [
  { key: "Row", label: "叠层行（Row）" },
  { key: "Grid", label: "四宫格（Grid）" },
] as const;

type StackMode = (typeof STACK_MODES)[number]["key"];

export default function BenchoAssigneePickerDemo() {
  const [stack, setStack] = useState<StackMode>("Row");

  return (
    <div
      className="bencho-assignee-picker-scope flex w-full flex-col items-center gap-5"
      data-stroke="on"
    >
      <VariantTabs items={STACK_MODES} value={stack} onChange={setStack} />
      <div className="flex items-center justify-center py-2">
        <Picker stack={stack} />
      </div>
    </div>
  );
}
