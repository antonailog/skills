// 来源：https://smoothui.dev/docs/components/floating-navbar （https://smoothui.dev/r/floating-navbar.json 、smooth-button.json；演示代码 educlopez/smoothui apps/docs/examples/floating-navbar.tsx），许可证 MIT
// 移植：组件本体照抄进 floating-navbar.tsx，同库 smooth-button 照抄进 smooth-button.tsx；focus-visible:ring-brand 的 brand 色没有全局 token，写成 SmoothUI 默认品牌色字面量。
// 演示照官网：containerRef 指向迷你框里的滚动容器，下滚先收缩再隐藏、上滚出现；顶部多一个「顶部 + Logo / 按钮」「底部」变体演示 logo、actions、position 三个属性。
import { Home, Layers, Settings, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import FloatingNavbar, { type FloatingNavbarItem } from "./floating-navbar";
import SmoothButton from "./smooth-button";

const NAV_ITEMS: FloatingNavbarItem[] = [
  { icon: <Home className="size-4" />, id: "home", label: "Home" },
  { icon: <Layers className="size-4" />, id: "features", label: "Features" },
  {
    icon: <Sparkles className="size-4" />,
    id: "pricing",
    label: "Pricing",
  },
  {
    icon: <Settings className="size-4" />,
    id: "settings",
    label: "Settings",
  },
];

const SECTION_COUNT = 24;

const VARIANTS = [
  { key: "top", label: "顶部（官网演示）" },
  { key: "logo", label: "顶部 + Logo / 按钮" },
  { key: "bottom", label: "底部" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function Frame({ variant }: { variant: Variant }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState("home");
  const withExtras = variant === "logo";

  return (
    <div className="relative h-full overflow-hidden bg-muted/30">
      <FloatingNavbar
        actions={
          withExtras ? (
            <SmoothButton shape="pill" size="sm">
              Sign up
            </SmoothButton>
          ) : undefined
        }
        activeId={activeId}
        containerRef={scrollRef}
        items={NAV_ITEMS}
        logo={
          withExtras ? (
            <span className="flex size-7 items-center justify-center rounded-full bg-foreground font-semibold text-background text-xs">
              S
            </span>
          ) : undefined
        }
        onActiveChange={setActiveId}
        position={variant === "bottom" ? "bottom" : "top"}
      />
      <div className="h-full overflow-y-auto" ref={scrollRef}>
        <div
          className={
            variant === "bottom"
              ? "mx-auto flex max-w-3xl flex-col gap-4 px-6 pt-10 pb-24"
              : "mx-auto flex max-w-3xl flex-col gap-4 px-6 pt-20 pb-10"
          }
        >
          {Array.from({ length: SECTION_COUNT }, (_, index) => (
            <div
              className="rounded-xl border border-foreground/10 bg-background p-4 text-muted-foreground text-sm"
              key={index}
            >
              Section {index + 1} — scroll down to see the navbar hide and
              shrink, scroll up to reveal it again.
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Demo() {
  const [v, setV] = useState<Variant>("top");

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <Frame key={v} variant={v} />
      </div>
    </div>
  );
}
