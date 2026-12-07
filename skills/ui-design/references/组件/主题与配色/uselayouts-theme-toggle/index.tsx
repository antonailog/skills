// 来源：https://uselayouts.com/docs/components/theme-toggle（MIT，iurvish/uselayouts）
// 移植说明：完整保留零依赖凹槽轨道、12 颗防滑圆点径向渐变滑块与多层次内阴影质感，补充可选受控属性与键盘焦点环显示，并配合明暗底板展示双态实体质感。

import { useState } from "react";
import ThemeToggle from "./theme-toggle";

export default function UseLayoutsThemeToggleDemo() {
  const [checked, setChecked] = useState(false);

  return (
    <div
      className={`mx-auto flex w-full max-w-md flex-col items-center justify-center rounded-xl border px-6 py-8 transition-colors duration-300 ${
        checked
          ? "border-[#1e293b] bg-[#0f172a] text-[#f8fafc]"
          : "border-[#e2e8f0] bg-[#f8fafc] text-[#0f172a]"
      }`}
    >
      <ThemeToggle checked={checked} onCheckedChange={setChecked} />
      <p className="text-xs font-medium opacity-70">
        {checked ? "Dark · 右位开启" : "Light · 左位关闭"}（支持点击与键盘 Space 切换）
      </p>
    </div>
  );
}
