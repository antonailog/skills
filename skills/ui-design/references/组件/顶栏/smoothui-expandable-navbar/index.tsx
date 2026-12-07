// 来源：https://smoothui.dev/docs/components/expandable-navbar （https://smoothui.dev/r/expandable-navbar.json 、smooth-button.json；演示代码 educlopez/smoothui apps/docs/examples/expandable-navbar.tsx），许可证 MIT
// 移植：组件本体照抄进 expandable-navbar.tsx，同库 smooth-button 照抄进 smooth-button.tsx；演示面板照官网（三个小节、width 480），text-brand 没有全局 token，写成 SmoothUI 默认品牌色字面量。
// 迷你框里把导航放在顶部居中、浮在主内容上方，展开的面板盖住下面的内容；顶部变体切换 openOnHover（悬停打开 / 只点击打开）。
import { ArrowRight, Layers, Palette, Sparkles } from "lucide-react";
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import ExpandableNavbar, { type ExpandableNavbarItem } from "./expandable-navbar";

const BRAND = "text-[oklch(0.72_0.2_352.53)]";

const PRODUCT_LINKS = [
  { description: "Buttons, inputs, and form controls", label: "Components" },
  { description: "Ready-made page sections", label: "Blocks" },
  { description: "Reusable animation hooks", label: "Hooks" },
];

const RESOURCE_LINKS = [
  { description: "Guides and API references", label: "Documentation" },
  { description: "Live component playground", label: "Showcase" },
  { description: "Release notes and updates", label: "Changelog" },
];

const NAV_ITEMS: ExpandableNavbarItem[] = [
  {
    id: "product",
    label: "Product",
    panel: (
      <div className="grid grid-cols-3 gap-3">
        {PRODUCT_LINKS.map((link) => (
          <div className="flex flex-col gap-1" key={link.label}>
            <span className="flex items-center gap-1.5 font-medium text-foreground text-sm">
              <Layers aria-hidden="true" className={`size-4 ${BRAND}`} />
              {link.label}
            </span>
            <span className="text-muted-foreground text-xs">
              {link.description}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "resources",
    label: "Resources",
    panel: (
      <div className="grid grid-cols-3 gap-3">
        {RESOURCE_LINKS.map((link) => (
          <div className="flex flex-col gap-1" key={link.label}>
            <span className="flex items-center gap-1.5 font-medium text-foreground text-sm">
              <Sparkles aria-hidden="true" className={`size-4 ${BRAND}`} />
              {link.label}
            </span>
            <span className="text-muted-foreground text-xs">
              {link.description}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "pricing",
    label: "Pricing",
    panel: (
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="flex items-center gap-1.5 font-medium text-foreground text-sm">
            <Palette aria-hidden="true" className={`size-4 ${BRAND}`} />
            Simple, transparent pricing
          </span>
          <span className="text-muted-foreground text-xs">
            Free for personal projects. Upgrade any time.
          </span>
        </div>
        <span className={`flex items-center gap-1 font-medium text-sm ${BRAND}`}>
          View plans
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </span>
      </div>
    ),
  },
];

const VARIANTS = [
  { key: "hover", label: "悬停打开（默认）" },
  { key: "click", label: "只点击打开" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [v, setV] = useState<Variant>("hover");

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div className="absolute inset-x-0 top-6 z-20 flex justify-center px-4">
          <ExpandableNavbar
            items={NAV_ITEMS}
            key={v}
            openOnHover={v === "hover"}
            width={480}
          />
        </div>
        <main className="h-full overflow-y-auto bg-muted/30">
          <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 pt-36 pb-12">
            <div className="flex flex-col gap-3 text-center">
              <span className="mx-auto rounded-full border border-foreground/10 bg-background px-3 py-1 text-muted-foreground text-xs">
                Now with expandable panels
              </span>
              <h2 className="font-semibold text-3xl text-foreground tracking-tight">
                Build smoother interfaces
              </h2>
              <p className="mx-auto max-w-md text-muted-foreground text-sm">
                Hover or click a section in the navbar above — the pill grows
                into a panel measured to fit its content.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  className="h-28 rounded-xl border border-foreground/10 bg-background p-4 text-muted-foreground text-sm"
                  key={index}
                >
                  Card {index + 1}
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
