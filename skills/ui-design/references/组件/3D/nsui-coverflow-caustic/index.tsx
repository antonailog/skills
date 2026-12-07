// 来源：https://design.helpmarq.com/components/gallery-coverflow-caustic（https://raw.githubusercontent.com/nikolas-sapa/ns-ui/main/registry/core/gallery-coverflow-caustic/component.tsx），许可证：MIT（nikolas-sapa/ns-ui）
// 移植说明：完整保留 Direct-DOM rAF 驱动的 3D Coverflow、值噪声抽象卡面、三池 Lissajous 磨砂焦散光斑与拖拽速度色差描边；改用带前缀的 scoped 亮暗色 hex 变量以兼容 shadcn oklch 主题并自动响应 html.dark 切换。

import { CausticCoverflow } from "./CausticCoverflow";

export default function NsuiCoverflowCausticDemo() {
  return (
    <div className="flex w-full flex-col gap-3">
      <CausticCoverflow />
      <p className="text-center text-xs text-muted-foreground">
        拖拽甩动查看速度色差 · 点击两侧卡片居中吸附 · 支持滚轮与方向键切换
      </p>
    </div>
  );
}
