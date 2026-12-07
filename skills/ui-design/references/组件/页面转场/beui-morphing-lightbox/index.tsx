// 来源：https://beui.dev/components/motion/image-viewer （registry morphing-lightbox.json），许可证 MIT（starc007/ui-components）
// 移植：保留完整可组合画廊灯箱（ImageViewer / Gallery / Thumbnail / Content / Counter / Caption / Previous / Next / Close）、共享 layoutId 弹性放大与回落到当前项缩略图、左右切图/手势滑动/键盘方向键、2x 缩放与拖拽平移；
// 适配 1500x560 迷你应用框：灯箱遮罩与浮层 portal 到框内并使用 absolute 定位，不锁定外部 document.body 滚动，示例图改为 6 张离线内联 SVG 摄影卡片。

import { useState } from "react";
import { Expand, Images, Sparkles } from "lucide-react";
import {
  ImageViewer,
  ImageViewerContent,
  ImageViewerGallery,
  ImageViewerThumbnail,
} from "./morphing-lightbox";
import { GALLERY_IMAGES } from "./gallery-data";

export default function BeuiMorphingLightboxDemo() {
  const [frameEl, setFrameEl] = useState<HTMLDivElement | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <div
      ref={setFrameEl}
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground shadow-sm"
    >
      {/* Mini-app top bar */}
      <header className="flex shrink-0 items-center justify-between border-b bg-muted/20 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-7 items-center justify-center rounded-lg bg-foreground text-background">
            <Images className="size-4" />
          </div>
          <div>
            <div className="text-xs font-semibold leading-none">
              Aperture Archive
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground">
              Click any thumbnail to morph · Swipe or arrows to navigate · Zoom
              &amp; pan
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 rounded-full border bg-card px-2.5 py-1 text-[11px] text-muted-foreground sm:inline-flex">
            <Sparkles className="size-3" />
            {GALLERY_IMAGES.length} frames
          </span>
          <button
            type="button"
            onClick={() => setActiveId(GALLERY_IMAGES[0].id)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
          >
            <Expand className="size-3.5" />
            Open Lightbox
          </button>
        </div>
      </header>

      {/* Gallery body */}
      <div className="flex min-h-0 flex-1 flex-col justify-center overflow-y-auto px-6 py-5">
        <ImageViewer
          images={GALLERY_IMAGES}
          value={activeId}
          onValueChange={setActiveId}
          portalContainer={frameEl}
          label="Editorial Photography Archive"
        >
          <ImageViewerGallery className="mx-auto max-w-4xl grid-cols-3 gap-4">
            {GALLERY_IMAGES.map((item) => (
              <ImageViewerThumbnail
                key={item.id}
                imageId={item.id}
                className="group border border-border/60 shadow-xs"
                imageClassName="aspect-[3/2] object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              >
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-3 pt-6 pb-2.5 text-left">
                  <div className="truncate text-xs font-medium text-white">
                    {item.alt}
                  </div>
                </div>
              </ImageViewerThumbnail>
            ))}
          </ImageViewerGallery>
          <ImageViewerContent />
        </ImageViewer>
      </div>
    </div>
  );
}
