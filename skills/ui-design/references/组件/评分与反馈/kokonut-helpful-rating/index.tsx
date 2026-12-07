// 来源：https://kokonutui.com/docs/feedback/helpful-rating（https://kokonutui.com/r/helpful-rating.json） · 许可证：MIT（kokonut-labs/kokonutui）
// 移植：原样保留 HelpfulRating 单文件实现（动态 SVG 面孔变形、5 档滑动胶囊、低分/高分快捷原因芯片、可选补充框、感谢态与 Change my answer 重置）。
import HelpfulRating from "./helpful-rating";

export default function KokonutHelpfulRatingDemo() {
  return (
    <div className="flex w-full justify-center">
      <HelpfulRating />
    </div>
  );
}
