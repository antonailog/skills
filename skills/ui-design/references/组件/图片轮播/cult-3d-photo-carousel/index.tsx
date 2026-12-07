// 来源：https://www.cult-ui.com/r/three-d-carousel.json（附 Demo：https://www.cult-ui.com/r/three-d-carousel-demo.json），许可证：MIT (nolly-studio/cult-ui LICENSE.md)
// 移植说明：完整保留 Motion 3D 圆柱外壁旋转环、拖拽惯性弹簧与点击平滑展开灯箱；将灯箱从 fixed 改为卡片内 absolute 防止遮挡候选页，按容器宽度自适应柱面半径，并用 14 张离线 SVG 图替代 picsum.photos 外链。

import ThreeDPhotoCarousel from "./three-d-carousel";

export default function Cult3DPhotoCarouselDemo() {
  return (
    <div className="flex w-full flex-col gap-3">
      <ThreeDPhotoCarousel />
      <p className="text-center text-xs text-muted-foreground">
        左右拖拽旋转 3D 照片环 · 点击任意卡片弹出居中灯箱，点击遮罩返回
      </p>
    </div>
  );
}
