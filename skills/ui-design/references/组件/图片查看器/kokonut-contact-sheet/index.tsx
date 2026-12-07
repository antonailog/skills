// 来源：https://kokonutui.com/docs/media/contact-sheet | 许可证：MIT（kokonut-labs/kokonutui）
// 移植说明：完整移植原作 contact-sheet.tsx（底片接触印相网格、齿孔与胶片编号、3x 光学放大镜 Loupe、红蜡笔手绘圈选/划掉动效、聚焦帧键盘 p/x/Backspace 快捷标记与 Clear/Export 统计）；将外链 Unsplash 图替换为离线高精 3:2 SVG 风景/人像图以避免离线断图。

import ContactSheet from "./contact-sheet";

export default function KokonutContactSheetDemo() {
  return (
    <div className="flex w-full justify-center">
      <ContactSheet />
    </div>
  );
}
