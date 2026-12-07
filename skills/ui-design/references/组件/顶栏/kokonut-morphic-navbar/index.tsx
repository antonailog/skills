// 来源：https://kokonutui.com/docs/navigation/morphic-navbar （https://kokonutui.com/r/morphic-navbar.json），许可证 MIT
// 移植：组件本体照抄进 morphic-navbar.tsx；去掉 next/link、usePathname（链接一律用 <a>，pathname 恒为 null）；
// followHash 不再 pushState、不滚页面（原作演示的 hash 本来就没有目标元素，只移动裂缝）；
// compact 折叠原作监听 window 滚动，改成新增的 scrollContainerRef，监听迷你框里的滚动容器。
// 演示：顶部切换「常规 / compact」，compact 下框内往下滚 80px 折叠成「当前项 + 展开箭头」。
import { useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import MorphicNavbar from "./morphic-navbar";

const VARIANTS = [
  { key: "default", label: "常规" },
  { key: "compact", label: "compact（滚动折叠）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function Frame({ compact }: { compact: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative h-full">
      <div className="absolute inset-x-0 top-0 z-10 pt-3">
        <MorphicNavbar compact={compact} scrollContainerRef={scrollRef} />
      </div>
      <div className="h-full overflow-y-auto" ref={scrollRef}>
        <div className="mx-auto flex max-w-3xl flex-col gap-4 px-6 pt-24 pb-12">
          <div className="flex flex-col gap-2 pb-4">
            <h2 className="font-semibold text-2xl text-foreground tracking-tight">
              Selected work
            </h2>
            <p className="max-w-lg text-muted-foreground text-sm">
              Click a link to move the split, or press and drag across the bar
              to scrub — flick and let go to land further along.
              {compact
                ? " Scroll this frame past 80px to fold the bar."
                : null}
            </p>
          </div>
          {Array.from({ length: 16 }, (_, index) => (
            <div
              className="flex h-24 items-end rounded-xl border border-foreground/10 bg-muted/40 p-4 text-muted-foreground text-sm"
              key={index}
            >
              Project {String(index + 1).padStart(2, "0")}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Demo() {
  const [v, setV] = useState<Variant>("default");

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <Frame compact={v === "compact"} key={v} />
      </div>
    </div>
  );
}
