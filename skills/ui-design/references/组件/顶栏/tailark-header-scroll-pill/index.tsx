// 来源：https://oss.tailark.com/view/veil-hero-section-2 （registry https://oss.tailark.com/r/radix/veil-hero-section-2 ，顶栏 header.tsx），许可证 MIT（tailark/blocks）
// 移植：演示照原作 veil hero-section-2 落地页，整页滚动改成迷你框里的滚动容器，往下滚过 75px 两侧淡出、中间长出胶囊；
// 顶部切换「桌面 / 窄屏」，窄屏把框缩到 390px 演示汉堡菜单；断点全部改成按框宽的容器查询；
// next/image 换成 img，背景图从 Unsplash 下载压成 webp 放在本文件夹；Card / Button / Logo / 品牌 SVG 照 tailark veil 的 registry 复制进来；框内链接点了不跳转。
import { useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "./button";
import { Card } from "./card";
import { HeroHeader } from "./header";
import heroBg from "./hero-bg.webp";
import { Supabase, Slack, Twilio, Linear, Figma, Vercel, Firebase, ClerkIconLight as Clerk, Claude } from "./svgs";

const VARIANTS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏" },
] as const;

export default function Demo() {
  const [v, setV] = useState<(typeof VARIANTS)[number]["key"]>("desktop");

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div
        className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background"
        onClickCapture={(e) => {
          if ((e.target as HTMLElement).closest("a")) e.preventDefault();
        }}
      >
        {v === "desktop" ? (
          <HeroSection key="desktop" />
        ) : (
          <div className="flex h-full items-center justify-center bg-muted/40 p-4">
            <div className="relative h-full w-[390px] overflow-hidden rounded-[1.75rem] border bg-background shadow-sm">
              <HeroSection key="mobile" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const cardCls = "shadow-foreground/10 flex h-8 w-fit items-center gap-2 rounded-xl px-3 @min-[40rem]:h-10 @min-[40rem]:px-4";
const labelCls = "text-nowrap font-medium @max-[40rem]:text-xs";

function HeroSection() {
  const scrollRef = useRef<HTMLDivElement>(null);
  return (
    <div ref={scrollRef} className="@container absolute inset-0 overflow-x-hidden overflow-y-auto">
      {/* 原作 nav 是 fixed：这里用一个 sticky 的零高度壳把它钉在框顶，滚轮在顶栏上也能滚动内容 */}
      <div className="sticky top-0 z-20 h-0">
        <HeroHeader containerRef={scrollRef} />
      </div>
      <main className="overflow-hidden">
        <section className="bg-background">
          <div className="relative pb-32 pt-44">
            <div className="mask-radial-from-45% mask-radial-to-75% mask-radial-at-top mask-radial-[75%_100%] @3xl:aspect-9/4 absolute inset-0 aspect-square opacity-65 dark:opacity-5">
              <img
                src={heroBg}
                alt="hero background"
                width={2102}
                height={1694}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="relative z-10 mx-auto w-full max-w-5xl px-6">
              <div className="mx-auto mb-16 max-w-xl @5xl:mb-24">
                <div className="**:fill-foreground grid scale-95 grid-cols-3 gap-12">
                  <div className="ml-auto blur-[2px]">
                    <Card className={cardCls}>
                      <Supabase className="size-4" />
                      <span className={labelCls}>Supabase</span>
                    </Card>
                  </div>
                  <div className="ml-auto">
                    <Card className={cardCls}>
                      <Slack className="size-4" />
                      <span className={labelCls}>Slack</span>
                    </Card>
                  </div>
                  <div className="ml-auto blur-[2px]">
                    <Card className={cardCls}>
                      <Figma className="size-4" />
                      <span className={labelCls}>Figma</span>
                    </Card>
                  </div>
                  <div className="mr-auto">
                    <Card className={cardCls}>
                      <Vercel className="size-4" />
                      <span className={labelCls}>Vercel</span>
                    </Card>
                  </div>
                  <div className="blur-[2px]">
                    <Card className={cardCls}>
                      <Firebase className="size-3 @min-[40rem]:size-4" />
                      <span className={labelCls}>Firebase</span>
                    </Card>
                  </div>
                  <div>
                    <Card className={cardCls}>
                      <Linear className="size-3 @min-[40rem]:size-4" />
                      <span className={labelCls}>Linear</span>
                    </Card>
                  </div>
                  <div className="ml-auto blur-[2px]">
                    <Card className={cardCls}>
                      <Twilio className="size-3 @min-[40rem]:size-4" />
                      <span className={labelCls}>Twilio</span>
                    </Card>
                  </div>
                  <div>
                    <Card className={cardCls}>
                      <Claude className="size-3 @min-[40rem]:size-4" />
                      <span className={labelCls}>Claude AI</span>
                    </Card>
                  </div>
                  <div className="blur-[2px]">
                    <Card className={cardCls}>
                      <Clerk className="size-3 @min-[40rem]:size-4" />
                      <span className={labelCls}>Clerk </span>
                    </Card>
                  </div>
                </div>
              </div>
              <div className="mx-auto max-w-md text-center">
                <h1 className="text-balance font-serif text-4xl font-medium @min-[40rem]:text-5xl">Ship faster. Integrate smarter.</h1>
                <p className="text-muted-foreground mt-4 text-balance">Veil is your all-in-one engine for adding seamless integrations to your app.</p>

                <Button asChild className="mt-6 pr-1.5">
                  <a href="#link">
                    <span className="text-nowrap">Start Building</span>
                    <ChevronRight className="opacity-50" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
