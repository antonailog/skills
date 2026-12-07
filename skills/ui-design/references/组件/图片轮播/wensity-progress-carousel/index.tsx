// 来源: https://ui.wensity.com/r/carousel.json | 许可: MIT (wensity/registry)
// 移植改动: 将 framer-motion 改为 motion/react，并将原 registry 的 --primitive-* CSS 变量与 data-surface="control" 样式加 --wpc- 前缀收窄在 .wensity-progress-carousel-root；用 VariantTabs 展示自动播放展开进度点 / 循环底部进度条 / 缩略图导航 / 纵向轮播四种形态
"use client";

import * as React from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { WENSITY_SLIDES, type WensitySlide } from "./artwork";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselProgress,
  CarouselThumbnails,
  useCarouselAutoplayPaused,
} from "./carousel";
import "./wensity-progress-carousel.css";

type Variant = "autoplay-dots" | "progress-bar" | "thumbnails" | "vertical";

const VARIANTS: { key: Variant; label: string }[] = [
  { key: "autoplay-dots", label: "自动播放进度点" },
  { key: "progress-bar", label: "循环进度条" },
  { key: "thumbnails", label: "缩略图指示器" },
  { key: "vertical", label: "纵向轮播" },
];

function SlideView({ slide }: { slide: WensitySlide }) {
  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden select-none">
      <img
        src={slide.src}
        alt={slide.title}
        draggable={false}
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <p className="text-[11px] font-medium tracking-[0.14em] text-white/75 uppercase">
          {slide.tag}
        </p>
        <p className="mt-1 text-lg font-semibold tracking-tight">
          {slide.title}
        </p>
        <p className="mt-0.5 text-xs text-white/80">{slide.subtitle}</p>
      </div>
    </div>
  );
}

function PauseStatusBadge() {
  const paused = useCarouselAutoplayPaused();
  return (
    <span className="text-[11px] font-medium text-muted-foreground">
      {paused ? "已悬停/聚焦暂停" : "自动播放中（悬停暂停）"}
    </span>
  );
}

export default function WensityProgressCarouselDemo() {
  const [variant, setVariant] = React.useState<Variant>("autoplay-dots");

  return (
    <div className="wensity-progress-carousel-root flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "autoplay-dots" && (
        <Carousel
          key="autoplay-dots"
          autoplay
          autoplayInterval={3500}
          loop
          pauseOnHover
          className="flex w-full max-w-[540px] flex-col gap-3"
        >
          <CarouselContent>
            {WENSITY_SLIDES.map((s) => (
              <CarouselItem key={s.id}>
                <SlideView slide={s} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CarouselDots />
              <PauseStatusBadge />
            </div>
            <div className="flex items-center gap-1.5">
              <CarouselPrevious />
              <CarouselNext />
            </div>
          </div>
        </Carousel>
      )}

      {variant === "progress-bar" && (
        <Carousel
          key="progress-bar"
          autoplay
          autoplayInterval={3200}
          loop
          pauseOnHover
          className="flex w-full max-w-[540px] flex-col gap-3"
        >
          <CarouselContent>
            {WENSITY_SLIDES.map((s) => (
              <CarouselItem key={s.id}>
                <SlideView slide={s} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselProgress />
          <div className="flex items-center justify-between gap-3">
            <PauseStatusBadge />
            <div className="flex items-center gap-1.5">
              <CarouselPrevious />
              <CarouselNext />
            </div>
          </div>
        </Carousel>
      )}

      {variant === "thumbnails" && (
        <Carousel
          key="thumbnails"
          loop={false}
          className="flex w-full max-w-[540px] flex-col gap-3"
        >
          <CarouselContent>
            {WENSITY_SLIDES.map((s) => (
              <CarouselItem key={s.id}>
                <SlideView slide={s} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="flex items-center justify-between gap-3">
            <CarouselThumbnails>
              {WENSITY_SLIDES.map((s) => (
                <img
                  key={s.id}
                  src={s.src}
                  alt={s.title}
                  className="h-10 w-16 object-cover"
                />
              ))}
            </CarouselThumbnails>
            <div className="flex items-center gap-1.5">
              <CarouselPrevious />
              <CarouselNext />
            </div>
          </div>
        </Carousel>
      )}

      {variant === "vertical" && (
        <Carousel
          key="vertical"
          orientation="vertical"
          loop
          className="flex w-full max-w-[540px] items-center gap-3"
        >
          <CarouselContent className="flex-1">
            {WENSITY_SLIDES.map((s) => (
              <CarouselItem key={s.id}>
                <SlideView slide={s} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="flex flex-col items-center gap-2">
            <CarouselPrevious />
            <CarouselDots className="flex-col" />
            <CarouselNext />
          </div>
        </Carousel>
      )}
    </div>
  );
}
