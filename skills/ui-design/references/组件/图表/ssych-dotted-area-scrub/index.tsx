// 来源: https://ui.ssych.com/r/dotted-area-chart.json (MIT)
// 移植说明: 原样保留纯 SVG 点阵面积、擦洗切分高亮与 LiveFigure 动态数字；将原作 registry cssVars 局部限定在容器内，并置入干净背景面片以防点阵底纹与候选舞台背景重叠
import { DottedAreaChart } from "./dotted-area-chart"
import "./styles.css"

export default function Demo() {
  return (
    <div className="ssych-dotted-area-scrub-scope mx-auto w-full max-w-[608px] rounded-2xl border border-border bg-background p-6 text-foreground shadow-xs">
      <DottedAreaChart className="w-full" />
    </div>
  )
}
