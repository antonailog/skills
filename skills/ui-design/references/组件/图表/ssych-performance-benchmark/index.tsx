// 来源: https://ui.ssych.com/r/performance-chart.json & https://ui.ssych.com/r/segmented-control.json (MIT)
// 移植说明: 原样保留纯 SVG + motion/react 渲染、基准下拉菜单、周期分段与十字准星擦洗；将原作 registry cssVars 局部限定在容器内，并置入干净背景面片以匹配 AxisTag 遮底与避免点阵背景干扰
import { PerformanceChart } from "./performance-chart"
import "./styles.css"

export default function Demo() {
  return (
    <div className="ssych-performance-benchmark-scope mx-auto w-full max-w-[548px] rounded-2xl border border-border bg-background p-6 text-foreground shadow-xs">
      <PerformanceChart className="w-full" />
    </div>
  )
}
