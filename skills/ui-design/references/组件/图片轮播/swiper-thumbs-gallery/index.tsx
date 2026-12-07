// 来源: https://swiperjs.com/demos/310-thumbs-gallery-loop/core.html & 300-thumbs-gallery/core.html | 许可: MIT (nolimits4web/swiper)
// 移植改动: package.json 未安装 swiper，按任务书约定改用已装的 embla-carousel-react（loop + dragFree）近似还原 Swiper 官方双向循环缩略图画廊（310 Loop 版与 300 Standard 版），原样保留黑底舞台、80%/20% 比例、10px 间距、4 列缩略图与 0.4/1.0 激活不透明度及白色左右导航箭头，10 张抽象图使用内联离线 SVG 素材
"use client";

import * as React from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { ABSTRACT_SLIDES } from "./artwork";

type Variant = "loop" | "standard";

const VARIANTS: { key: Variant; label: string }[] = [
  { key: "loop", label: "无限循环版（310 Loop）" },
  { key: "standard", label: "标准边界版（300 Standard）" },
];

function SwiperThumbsGallery({ loop }: { loop: boolean }) {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [canPrev, setCanPrev] = React.useState(loop);
  const [canNext, setCanNext] = React.useState(true);

  const [mainRef, mainApi] = useEmblaCarousel({
    loop,
    align: "start",
    duration: 24,
  });

  const [thumbsRef, thumbsApi] = useEmblaCarousel({
    containScroll: "keepSnaps",
    dragFree: true,
    loop: false,
    align: "start",
  });

  const onThumbClick = React.useCallback(
    (index: number) => {
      if (!mainApi) return;
      mainApi.scrollTo(index);
    },
    [mainApi],
  );

  const onSelect = React.useCallback(() => {
    if (!mainApi) return;
    const nextIdx = mainApi.selectedScrollSnap();
    setSelectedIndex(nextIdx);
    setCanPrev(mainApi.canScrollPrev());
    setCanNext(mainApi.canScrollNext());
    if (thumbsApi) {
      thumbsApi.scrollTo(nextIdx);
    }
  }, [mainApi, thumbsApi]);

  React.useEffect(() => {
    if (!mainApi) return;
    onSelect();
    mainApi.on("select", onSelect);
    mainApi.on("reInit", onSelect);
    return () => {
      mainApi.off("select", onSelect);
      mainApi.off("reInit", onSelect);
    };
  }, [mainApi, onSelect]);

  return (
    <div
      className="w-full max-w-[580px] overflow-hidden rounded-xl bg-black p-2.5 text-white select-none"
      role="region"
      aria-roledescription="carousel"
      aria-label="Swiper thumbs gallery"
    >
      {/* Main gallery (~80% height) */}
      <div className="relative h-[300px] w-full overflow-hidden">
        <div ref={mainRef} className="h-full w-full overflow-hidden">
          <div className="-ml-[10px] flex h-full">
            {ABSTRACT_SLIDES.map((slide) => (
              <div
                key={slide.id}
                className="h-full min-w-0 shrink-0 grow-0 basis-full pl-[10px]"
              >
                <div className="h-full w-full overflow-hidden bg-neutral-800">
                  <img
                    src={slide.src}
                    alt={slide.title}
                    draggable={false}
                    className="block h-full w-full object-cover"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Swiper-style white navigation arrows */}
        <button
          type="button"
          aria-label="Previous slide"
          disabled={!canPrev}
          onClick={() => mainApi?.scrollPrev()}
          className={cn(
            "absolute top-1/2 left-2 z-10 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white transition-opacity",
            "hover:bg-black/30 focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none",
            "disabled:cursor-not-allowed disabled:opacity-35",
          )}
        >
          <ChevronLeft className="size-8 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]" />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          disabled={!canNext}
          onClick={() => mainApi?.scrollNext()}
          className={cn(
            "absolute top-1/2 right-2 z-10 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white transition-opacity",
            "hover:bg-black/30 focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none",
            "disabled:cursor-not-allowed disabled:opacity-35",
          )}
        >
          <ChevronRight className="size-8 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]" />
        </button>

        <span className="pointer-events-none absolute right-2.5 bottom-2.5 rounded bg-black/55 px-2 py-0.5 text-[11px] font-medium tracking-wider text-white/90 tabular-nums">
          {selectedIndex + 1} / {ABSTRACT_SLIDES.length}
        </span>
      </div>

      {/* FreeMode Thumbnail strip (~20% height, 4 slides per view, 10px gap) */}
      <div className="h-[78px] w-full pt-[10px]">
        <div
          ref={thumbsRef}
          className="h-full w-full cursor-grab overflow-hidden active:cursor-grabbing"
        >
          <div className="-ml-[10px] flex h-full">
            {ABSTRACT_SLIDES.map((slide, index) => {
              const isActive = index === selectedIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Select ${slide.title}`}
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => onThumbClick(index)}
                  className={cn(
                    "h-full min-w-0 shrink-0 grow-0 basis-1/4 cursor-pointer pl-[10px] transition-opacity duration-200 focus-visible:outline-none",
                    isActive ? "opacity-100" : "opacity-40 hover:opacity-75",
                  )}
                >
                  <div
                    className={cn(
                      "h-full w-full overflow-hidden bg-neutral-800",
                      isActive && "ring-2 ring-white/90 ring-inset",
                    )}
                  >
                    <img
                      src={slide.src}
                      alt=""
                      draggable={false}
                      className="block h-full w-full object-cover"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SwiperThumbsGalleryDemo() {
  const [variant, setVariant] = React.useState<Variant>("loop");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <SwiperThumbsGallery key={variant} loop={variant === "loop"} />
    </div>
  );
}
