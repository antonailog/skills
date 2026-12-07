// 来源：https://ui.mekaigames.com/components/pill-nav （https://ui.mekaigames.com/r/pill-nav.json 、theme.json），许可证 MIT
// 移植：组件本体照抄进 pill-nav.tsx；theme 里的 font-display、text-bone 两个类没有全局 token，换成同值的字面量（Montserrat 字体栈、#f4ede3）。
// 演示照官网预览：logo「H」+ Work / Studio / Journal / Contact，链接不跳转（preventDefault）；迷你框用 Mekai 的深色底（ink 色），
// 顶部切换「宽屏 / 窄屏」，窄屏把导航放进 390px 宽的框，collapse="auto" 按容器宽度折叠成菜单按钮，点开是下拉面板。
import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { PillNav } from "./pill-nav";

const ITEMS = [
  { label: "Work", href: "#work" },
  { label: "Studio", href: "#studio" },
  { label: "Journal", href: "#journal" },
  { label: "Contact", href: "#contact" },
];

const PROJECTS = [
  { title: "Ashfall", tag: "Game · 2026" },
  { title: "Low Tide", tag: "Brand · 2025" },
  { title: "Kiln", tag: "Web · 2025" },
  { title: "Night Market", tag: "Game · 2024" },
];

const VARIANTS = [
  { key: "wide", label: "宽屏" },
  { key: "narrow", label: "窄屏（折叠成菜单）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function Site({ narrow }: { narrow: boolean }) {
  return (
    <div className="h-full overflow-y-auto bg-[#0c0a09] text-[#f4ede3]">
      <header className="sticky top-0 z-20 px-4 pt-4">
        <PillNav
          items={ITEMS}
          logo="H"
          onNavigate={() => {
            /* 演示：不跳转 */
          }}
        />
      </header>
      <main className={cn("mx-auto flex max-w-4xl flex-col gap-6 px-6 pb-12", narrow ? "pt-10" : "pt-14")}>
        <div className="flex flex-col gap-3">
          <span className="inline-flex items-center gap-2 font-bold text-[#ff784f] text-[0.7rem] uppercase tracking-[0.28em]">
            Portfolio
          </span>
          <h2 className={cn("font-black tracking-tight", narrow ? "text-3xl" : "text-5xl")}>
            Selected work
          </h2>
          <p className="max-w-md text-[#b9b0a4] text-sm">
            Point at a link to preview where you are going, click to slide the
            active pill over.
          </p>
        </div>
        <div className={cn("grid gap-4", narrow ? "grid-cols-1" : "grid-cols-2")}>
          {PROJECTS.map((p) => (
            <div
              className="flex h-40 flex-col justify-end rounded-3xl bg-[#171412] p-5"
              key={p.title}
            >
              <span className="font-bold text-lg">{p.title}</span>
              <span className="text-[#857c71] text-xs">{p.tag}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default function Demo() {
  const [v, setV] = useState<Variant>("wide");

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        {v === "wide" ? (
          <Site key="wide" narrow={false} />
        ) : (
          <div className="flex h-full items-center justify-center bg-muted/40 p-4">
            <div className="relative h-full w-[390px] overflow-hidden rounded-[1.75rem] border shadow-sm">
              <Site key="narrow" narrow />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
