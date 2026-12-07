// 来源：https://microkit.co/components/cursor-edge-glow-button（https://www.microkit.co/r/cursor-edge-glow-button.json） · 许可证：MIT（henriquegpb/microkit）
// 移植：组件原样照搬（零依赖、Tailwind 任意值写法），只补加载 Inter 字体。光只在按钮上方跟随光标（原作就只监听按钮外壳，不挂 window）；
// 光标靠哪边哪边的边框亮，越靠边越亮，移开后光停在原处；Tab 聚焦时光回到中间
import "./edge-glow.css";
import { CursorEdgeGlowButton } from "./component";

export default function CursorEdgeGlowButtonDemo() {
  return (
    <div className="flex h-[200px] items-center justify-center">
      <CursorEdgeGlowButton />
    </div>
  );
}
