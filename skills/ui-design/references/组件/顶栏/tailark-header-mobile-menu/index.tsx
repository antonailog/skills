// 来源：https://oss.tailark.com/view/dusk-hero-section-1 （registry https://oss.tailark.com/r/radix/dusk-hero-section-1 ，顶栏 header.tsx），许可证 MIT（tailark/blocks）
// 移植：演示照原作 dusk hero-section-1 落地页，整页滚动改成迷你框里的滚动容器；顶部切换「桌面 / 窄屏」，窄屏把框缩到 390px，
// 汉堡变叉、顶栏撑满整框、大字菜单可点，打开时锁住框里的滚动；断点全部改成按框宽的容器查询；
// next/image 换成 img，产品截图 /mail2.png 从 oss.tailark.com 下载压成 webp 放在本文件夹；Button / Logo / 品牌 SVG 照 tailark dusk 的 registry 复制进来；框内链接点了不跳转。
import { useCallback, useRef, useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { HeroHeader } from "./header";
import mail2 from "./mail2.webp";
import { Spotify, SupabaseFull, Hulu, Bolt, FirebaseFull, Beacon, Claude, VercelFull } from "./svgs";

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

function HeroSection() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [locked, setLocked] = useState(false);
  const onWheelOutside = useCallback((dy: number) => scrollRef.current?.scrollBy({ top: dy }), []);

  return (
    <div className="@container absolute inset-0">
      <HeroHeader onMenuChange={setLocked} onWheelOutside={onWheelOutside} />
      <div ref={scrollRef} className={cn("absolute inset-0 overflow-x-hidden", locked ? "overflow-y-hidden" : "overflow-y-auto")}>
        <main className="overflow-hidden">
          <section>
            <div className="relative pt-24 @3xl:pt-36">
              <div className="mx-auto max-w-7xl">
                <div className="px-6 text-center @min-[40rem]:mx-auto @5xl:mr-auto @5xl:mt-0">
                  <a href="#link" className="group mx-auto flex w-fit items-center gap-3 rounded-full p-1 pl-4 transition-colors duration-300">
                    <span className="text-sm font-medium">New:</span>
                    <span className="text-muted-foreground text-sm">Introducing the living customer graph</span>

                    <div className="size-6 overflow-hidden rounded-full duration-500">
                      <div className="flex w-12 -translate-x-1/2 duration-500 ease-in-out group-hover:translate-x-0">
                        <span className="flex size-6">
                          <ArrowRight className="m-auto size-3" />
                        </span>
                        <span className="flex size-6">
                          <ArrowRight className="m-auto size-3" />
                        </span>
                      </div>
                    </div>
                  </a>

                  <h1 className="mx-auto mt-8 max-w-4xl text-balance text-5xl font-medium tracking-tight @3xl:text-6xl @5xl:mt-12 @7xl:text-7xl">Customer universe, beautifully connected</h1>
                  <p className="text-muted-foreground mx-auto mt-4 max-w-2xl text-balance @3xl:text-lg">Every account, signal, conversation, and next move in one living workspace that helps teams turn momentum into revenue.</p>

                  <div className="mt-6 flex flex-col items-center justify-center gap-2 @3xl:flex-row">
                    <Button key={1} asChild>
                      <a href="#">
                        <span className="text-nowrap">Explore the graph</span>
                      </a>
                    </Button>

                    <Button key={2} asChild variant="ghost">
                      <a href="#">
                        <span className="text-nowrap">Watch the flow</span>
                      </a>
                    </Button>
                  </div>
                </div>

                <div className="relative mt-8 overflow-hidden p-6 @max-[40rem]:-mr-56 @min-[40rem]:mt-16">
                  <div className="rounded-4xl mask-t-from-25% mask-t-to-65% bg-linear-to-b absolute inset-0 border to-zinc-600"></div>
                  <div className="bg-background ring-foreground/6.5 before:mask-radial-at-top-left before:mask-radial-from-65% before:mask-radial-[100%_60%] before:ring-foreground before:border-foreground/10 relative rounded-2xl p-2 shadow-xl shadow-black/50 ring before:absolute before:-inset-px before:z-10 before:size-56 before:rounded-tl-2xl before:border-l before:border-t">
                    <div className="bg-foreground/2 z-1 absolute inset-0 rounded-2xl"></div>
                    <img className="bg-background aspect-15/8 relative rounded-2xl" src={mail2} alt="app screen" width="2700" height="1440" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-background pb-16 pt-6 @3xl:pb-32">
            <div className="group relative m-auto max-w-5xl px-6">
              <div className="absolute inset-0 z-10 flex scale-95 items-center justify-center opacity-0 duration-500 group-hover:scale-100 group-hover:opacity-100">
                <a href="/" className="block text-sm duration-150 hover:opacity-75">
                  <span> See the network</span>

                  <ChevronRight className="ml-1 inline-block size-3" />
                </a>
              </div>
              <div className="group-hover:blur-xs **:fill-foreground mx-auto mt-12 grid max-w-2xl grid-cols-3 gap-x-12 gap-y-8 transition-all duration-500 group-hover:opacity-50 @min-[40rem]:gap-x-16 @min-[40rem]:gap-y-14 @3xl:grid-cols-4">
                <div className="flex items-center">
                  <Bolt className="mx-auto h-5 w-full" />
                </div>
                <div className="flex items-center">
                  <VercelFull className="mx-auto h-4 w-full" />
                </div>
                <div className="flex items-center">
                  <SupabaseFull className="mx-auto h-6" />
                </div>
                <div className="flex items-center">
                  <Hulu className="mx-auto h-4 w-full" />
                </div>
                <div className="flex items-center">
                  <Spotify className="mx-auto h-6 w-full" />
                </div>
                <div className="flex items-center">
                  <FirebaseFull className="mx-auto h-6 w-full" />
                </div>
                <div className="hidden items-center @min-[40rem]:flex">
                  <Beacon className="mx-auto h-4 w-full" />
                </div>

                <div className="hidden items-center @min-[40rem]:flex">
                  <Claude className="mx-auto h-5 w-full" />
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
