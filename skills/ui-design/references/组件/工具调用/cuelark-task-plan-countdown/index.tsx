// 来源：https://ui.cuelark.com/components/plan （cuelark/ui，registry https://ui.cuelark.com/r/plan.json + theme / button / motion） · 许可证：MIT
// 移植：plan / button / motion 三个文件同库展开进本文件夹；theme.json 的颜色令牌和 cue-marks / cue-label / cue-kbd 工具类
//   改成 cuelark-task-plan-countdown.css 里带前缀的类，令牌只在 Demo 外层生效；ctl 尺寸、ease-cue、shadow-raised、bg-signal 换成等值的任意值类
// 改动：⌘⏎ / Esc 原作挂在 window 上，改成只在焦点落在卡片里时生效（卡片加了 tabIndex=-1，点一下卡片空白处即可）；
//   官网主题 --cl-marks 为 0（对位线不可见），这里设成 1 才看得到四角对位线锁定
// Demo：照官网演示（同一组 6 步、autoRun 8 秒、下方 Reset 重来），官网演示关了快捷键，这里保留组件默认的快捷键和按键提示；
//   顶部加「已批准 / 已拒绝」两个历史态（defaultState）
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "./button";
import { Plan } from "./plan";
import "./cuelark-task-plan-countdown.css";

const steps = [
  { label: "Create a shared tax helper", done: true },
  { label: "Use it in the invoice API" },
  { label: "Use it in the PDF renderer" },
  { label: "Add tests for both paths" },
  { label: "Update the changelog" },
  { label: "Open a pull request" },
];

type State = "pending" | "approved" | "rejected";

const VARIANTS = [
  { key: "pending", label: "待批（8 秒自动执行）" },
  { key: "approved", label: "历史 · 已批准" },
  { key: "rejected", label: "历史 · 已拒绝" },
] as const;

export default function Demo() {
  const [v, setV] = useState<State>("pending");
  const [run, setRun] = useState(0);
  return (
    <div className="cuelark-task-plan-countdown flex w-full flex-col items-center gap-6">
      <VariantTabs items={VARIANTS} value={v} onChange={(k) => (setV(k), setRun((r) => r + 1))} className="self-start" />
      <div className="grid w-full max-w-md gap-3">
        <Plan key={`${v}-${run}`} title="Plan · fix tax on invoices" steps={steps} autoRun={8} defaultState={v} />
        <Button variant="ghost" size="xs" className="w-fit" onClick={() => setRun((r) => r + 1)}>
          Reset
        </Button>
      </div>
    </div>
  );
}
