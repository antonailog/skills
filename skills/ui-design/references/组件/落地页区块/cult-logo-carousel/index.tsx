// 来源：https://www.cult-ui.com/docs/components/logo-carousel （https://www.cult-ui.com/r/logo-carousel.json），许可证 MIT（nolly-studio/cult-ui）
// 移植：完整保留原作 14 枚内联 SVG 品牌与交错定时模糊弹入/退出动画；修复 columnCount 变更时重新分组、为内部 SVG defs id 加上组件前缀防撞名，并将纯黑单色品牌改为 currentColor 以自适配深色模式；在 560px 迷你落地页框内用 VariantTabs 切换 3/4/5/2 列并附暂停/重排控制。

import { useState } from "react";
import { Pause, Play, Shuffle } from "lucide-react";
import { Button } from "@/ui/button";
import { VariantTabs } from "@/lib/variant-tabs";
import { LogoCarousel } from "./logo-carousel";

const VARIANTS = [
  { key: "3", label: "3 列（经典）" },
  { key: "4", label: "4 列（宽屏）" },
  { key: "5", label: "5 列（全宽）" },
  { key: "2", label: "2 列（紧凑）" },
] as const;

type ColVariant = (typeof VARIANTS)[number]["key"];

export default function CultLogoCarouselDemo() {
  const [cols, setCols] = useState<ColVariant>("3");
  const [paused, setPaused] = useState(false);
  const [seed, setSeed] = useState(42);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={cols} onChange={setCols} />
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? (
              <>
                <Play className="size-3.5" />
                继续轮换
              </>
            ) : (
              <>
                <Pause className="size-3.5" />
                暂停轮换
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSeed((s) => s + 7)}
          >
            <Shuffle className="size-3.5" />
            重新分组
          </Button>
        </div>
      </div>

      <div className="relative flex h-[560px] w-full flex-col justify-between overflow-hidden rounded-xl border bg-background">
        {/* Subtle landing page header context */}
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-border/60 px-6 text-xs text-muted-foreground">
          <span className="font-semibold tracking-tight text-foreground">
            new cult
          </span>
          <div className="flex items-center gap-5">
            <span>Showcase</span>
            <span>Components</span>
            <span>Templates</span>
          </div>
        </header>

        {/* Cult UI Logo Carousel hero band */}
        <section className="flex flex-1 flex-col items-center justify-center px-6 py-12">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-center space-y-10 text-center">
            <div className="space-y-2">
              <p className="text-sm font-medium tracking-tight text-muted-foreground">
                The best are already here
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">
                Join new cult
              </h2>
            </div>

            <div className="flex w-full items-center justify-center py-4">
              <LogoCarousel
                columnCount={Number(cols)}
                paused={paused}
                seed={seed}
              />
            </div>

            <p className="text-xs text-muted-foreground">
              每 2 秒自左向右交错延迟（200ms/列）模糊滑入下一组品牌
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
