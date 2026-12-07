// 来源: https://ui.shadcn.com/r/styles/new-york-v4/carousel.json | 许可: MIT (shadcn-ui/ui)
// 移植改动: 保留官方 shadcn/ui new-york-v4 Carousel 原语与基础/多栏/Autoplay/纵向四组演示，用 VariantTabs 切换并补充 setApi 页码反馈与循环开关
"use client";

import * as React from "react";
import Autoplay from "embla-carousel-autoplay";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "./carousel";

type Variant = "basic" | "sizes" | "autoplay" | "vertical";

const VARIANTS: { key: Variant; label: string }[] = [
  { key: "basic", label: "基础单卡" },
  { key: "sizes", label: "多列分栏" },
  { key: "autoplay", label: "Autoplay 插件" },
  { key: "vertical", label: "纵向轨道" },
];

function SlideCard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border bg-card text-card-foreground shadow-sm select-none",
        className,
      )}
    >
      {children}
    </div>
  );
}

function BasicDemo() {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(1);
  const [count, setCount] = React.useState(5);

  React.useEffect(() => {
    if (!api) return;
    const sync = () => {
      setCount(api.scrollSnapList().length);
      setCurrent(api.selectedScrollSnap() + 1);
    };
    sync();
    api.on("select", sync);
    api.on("reInit", sync);
    return () => {
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api]);

  return (
    <div className="flex flex-col items-center gap-3 px-12">
      <Carousel setApi={setApi} className="w-full max-w-xs">
        <CarouselContent>
          {Array.from({ length: 5 }).map((_, index) => (
            <CarouselItem key={index}>
              <div className="p-1">
                <SlideCard>
                  <div className="flex aspect-square items-center justify-center p-6">
                    <span className="text-4xl font-semibold tabular-nums">
                      {index + 1}
                    </span>
                  </div>
                </SlideCard>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <p className="text-xs text-muted-foreground tabular-nums">
        Slide {current} of {count}
      </p>
    </div>
  );
}

function SizesDemo() {
  const [loop, setLoop] = React.useState(true);

  return (
    <div className="flex w-full flex-col items-center gap-3 px-12">
      <Carousel
        key={loop ? "loop" : "no-loop"}
        opts={{ align: "start", loop }}
        className="w-full max-w-md"
      >
        <CarouselContent>
          {Array.from({ length: 6 }).map((_, index) => (
            <CarouselItem key={index} className="basis-1/2 sm:basis-1/3">
              <div className="p-1">
                <SlideCard>
                  <div className="flex aspect-square items-center justify-center p-5">
                    <span className="text-3xl font-semibold tabular-nums">
                      {index + 1}
                    </span>
                  </div>
                </SlideCard>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none">
        <input
          type="checkbox"
          checked={loop}
          onChange={(e) => setLoop(e.target.checked)}
          className="accent-foreground"
        />
        循环滑动（opts.loop）
      </label>
    </div>
  );
}

function AutoplayDemo() {
  const plugin = React.useRef(
    Autoplay({ delay: 2000, stopOnInteraction: true }),
  );
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(1);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (!api) return;
    const sync = () => setCurrent(api.selectedScrollSnap() + 1);
    sync();
    api.on("select", sync);
    return () => {
      api.off("select", sync);
    };
  }, [api]);

  return (
    <div className="flex flex-col items-center gap-3 px-12">
      <Carousel
        setApi={setApi}
        opts={{ loop: true }}
        plugins={[plugin.current]}
        className="w-full max-w-xs"
        onMouseEnter={() => {
          plugin.current.stop();
          setPaused(true);
        }}
        onMouseLeave={() => {
          plugin.current.reset();
          setPaused(false);
        }}
      >
        <CarouselContent>
          {Array.from({ length: 5 }).map((_, index) => (
            <CarouselItem key={index}>
              <div className="p-1">
                <SlideCard>
                  <div className="flex aspect-square flex-col items-center justify-center gap-1 p-6">
                    <span className="text-4xl font-semibold tabular-nums">
                      {index + 1}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Autoplay · 2s
                    </span>
                  </div>
                </SlideCard>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <p className="text-xs text-muted-foreground tabular-nums">
        Slide {current} / 5 · {paused ? "悬停已暂停" : "自动播放中（悬停暂停）"}
      </p>
    </div>
  );
}

function VerticalDemo() {
  return (
    <div className="flex flex-col items-center py-12">
      <Carousel
        opts={{ align: "start" }}
        orientation="vertical"
        className="w-full max-w-xs"
      >
        <CarouselContent className="-mt-1 h-[200px]">
          {Array.from({ length: 5 }).map((_, index) => (
            <CarouselItem key={index} className="basis-1/2 pt-1">
              <div className="p-1">
                <SlideCard>
                  <div className="flex items-center justify-center p-6">
                    <span className="text-3xl font-semibold tabular-nums">
                      {index + 1}
                    </span>
                  </div>
                </SlideCard>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}

export default function ShadcnEmblaCarouselDemo() {
  const [variant, setVariant] = React.useState<Variant>("basic");

  return (
    <div className="flex w-full flex-col items-center gap-5 py-2">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="flex w-full items-center justify-center">
        {variant === "basic" && <BasicDemo />}
        {variant === "sizes" && <SizesDemo />}
        {variant === "autoplay" && <AutoplayDemo />}
        {variant === "vertical" && <VerticalDemo />}
      </div>
    </div>
  );
}
