// 来源：https://ui.watermelon.sh/animated-components/expandable-profile-card （WatermelonCorp/watermelon-platform） · 许可证：MIT（WatermelonCorp/watermelon-platform LICENSE）
// 移植：完整保留原作 112 行 Motion 共享元素布局变形动画（卡片容器、图片、职位与姓名 layoutId 联动过渡、展开右侧淡入说明与毛玻璃遮罩）；将全屏 fixed 80vh 改为卡片内 relative/absolute 固定高度框并加 LayoutGroup 隔离，外部 Unsplash 图片替换为离线 SVG 肖像，紧凑卡暗色渐变上的标题改为白色以适配浅色模式，并接通 Connect 按钮点击状态与 Esc 收起。
import ExpandableProfileCard from "./expandable-profile-card";

export default function Demo() {
  return (
    <div className="relative mx-auto flex h-[484px] w-full max-w-[600px] flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl border border-border bg-background/60 p-6">
      <ExpandableProfileCard />
      <p className="text-center text-xs text-muted-foreground">
        点击卡片原地变形展开双栏资料卡 · 点击遮罩、关闭按钮或按 Esc 收起
      </p>
    </div>
  );
}
