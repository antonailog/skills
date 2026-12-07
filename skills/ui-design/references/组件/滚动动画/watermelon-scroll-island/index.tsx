// 来源：https://ui.watermelon.sh/animated-components/scroll-island ｜ 许可证：MIT（Watermelon UI 官方文档声明 MIT）
// 移植改动：1) 移除 createPortal(document.body) 与 fixed z-9999，改为迷你应用框内 absolute 定位与遮罩，避免遮挡或干扰候选页；2) 章节跳转改用 contentRef.scrollTo 代替 document.getElementById().scrollIntoView() 防止连带滚动外层页面；3) 将 Next.js <style jsx global> 迁入带前缀的 watermelon-scroll-island.css；4) 保留顶部原版形态，并补充底部悬浮随章节切标题模式。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { ScrollIsland, type Topic } from "./scroll-island";

const VARIANTS = [
  { key: "top", label: "顶部悬浮（原版 Index）" },
  { key: "bottom", label: "底部悬浮（动态章节标题）" },
] as const;

type IslandMode = (typeof VARIANTS)[number]["key"];

const SAMPLE_TOPICS: Topic[] = [
  {
    id: "island-intro",
    title: "01. What Makes a Dynamic Scroll Island",
    content:
      "A floating scroll island compresses three traditionally separate reading aids—a circular progress indicator, a table-of-contents trigger, and a numeric reading percentage—into a single dark pill. Instead of occupying permanent sidebar width, it hovers unobtrusively over long-form content and expands on demand with spring-driven layout morphing. Scroll inside this frame to watch the conic ring fill continuously from 0% to 100%.",
  },
  {
    id: "island-physics",
    title: "02. Spring Morphing & Measured Height",
    content:
      "Smoothly animating from a compact 240px capsule to a 400px directory requires knowing the exact rendered height of the expanded list. Using react-use-measure with MotionConfig spring physics (bounce: 0.2, duration: 0.7), the pill interpolates width, height, and border-radius simultaneously from 32px to 24px without abrupt jumps or clipped list items.",
  },
  {
    id: "island-conic",
    title: "03. Conic Gradient Progress Ring",
    content:
      "Rather than recalculating SVG stroke-dashoffset on every scroll frame, the circular progress indicator uses a single CSS conic-gradient layered behind an inset dark mask. This produces razor-sharp edges at any device pixel ratio and pairs cleanly with tabular-nums percentage typography so the right edge of the pill never jitters as digits change from 9% to 10% or 99% to 100%.",
  },
  {
    id: "island-navigation",
    title: "04. Instant Section Jumping & Highlight",
    content:
      "Clicking the capsule reveals the full chapter directory above a softly blurred backdrop. Selecting any topic collapses the island, smoothly scrolls the reading container directly to that section, and triggers a gentle flash highlight so your eyes immediately lock onto the destination heading without losing reading flow.",
  },
  {
    id: "island-containment",
    title: "05. Scoped Container Scrolling",
    content:
      "In modern documentation workspaces, articles frequently live inside nested split panes or modal readers rather than the root browser window. Binding scroll listeners and scrollTo navigation directly to the container ref keeps the floating island fully self-contained and prevents unintended jumps on outer layouts.",
  },
  {
    id: "island-polish",
    title: "06. Tactile Micro-Interactions",
    content:
      "Subtle details complete the experience: the chevron rotates 180 degrees along the same spring curve as the container expansion, active chapters stay highlighted inside the directory, and clicking anywhere on the blurred backdrop dismisses the expanded menu cleanly.",
  },
];

export default function WatermelonScrollIslandDemo() {
  const [mode, setMode] = useState<IslandMode>("top");

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={mode} onChange={setMode} />
        <span className="text-xs text-muted-foreground">
          框内滚动看圆形进度环与百分比，点击黑色灵动岛展开目录并跳转章节
        </span>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <ScrollIsland
          key={mode}
          topics={SAMPLE_TOPICS}
          position={mode}
          showActiveTitle={mode === "bottom"}
        />
      </div>
    </div>
  );
}
