// 来源：https://cojeev.com/ui/docs/accordion-gallery/ | 许可证：MIT (https://github.com/luv-jeri/cojeev-ui/blob/main/LICENSE)
// 移植修改：完整保留横/纵双方向展开、点击与键盘（方向键/Home/End）切换、展开态显色缩放与故事卡片揭示、data-motion 静帧降级；CSS 类名与变量加 cojeev-accordion-gallery 前缀并接入 shadcn 主题色，去除站内 settings 依赖；适配 1500×560 布局类迷你应用框。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  AccordionGallery,
  type AccordionGalleryItem,
} from "./accordion-gallery";

const ORIENTATIONS = [
  { key: "horizontal", label: "横向手风琴" },
  { key: "vertical", label: "纵向手风琴" },
] as const;

type OrientationKey = (typeof ORIENTATIONS)[number]["key"];

const GALLERY_ITEMS: AccordionGalleryItem[] = [
  {
    id: "atelier",
    src: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1200&q=80&auto=format&fit=crop",
    alt: "Sunlit minimalist architectural studio interior",
    title: "Daylight Atelier",
    description:
      "Warm plaster surfaces and quiet proportions designed to catch morning shadows across the worktable.",
    href: "#atelier",
  },
  {
    id: "coastline",
    src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80&auto=format&fit=crop",
    alt: "Calm coastal horizon at golden hour",
    title: "Tidal Horizon",
    description:
      "Long-exposure coastal studies capturing the slow rhythm between low tide and incoming fog.",
    href: "#coastline",
  },
  {
    id: "botanical",
    src: "https://images.unsplash.com/photo-1470058869958-2a77ade41c02?w=1200&q=80&auto=format&fit=crop",
    alt: "Lush deep green tropical greenhouse foliage",
    title: "Glasshouse Flora",
    description:
      "Filtered conservatory light layered through broad botanical leaves after a summer misting.",
    href: "#botanical",
  },
  {
    id: "monolith",
    src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80&auto=format&fit=crop",
    alt: "Geometric modern glass facade looking skyward",
    title: "Urban Monolith",
    description:
      "Structural steel and glass rhythms photographed from street level in crisp winter overcast.",
    href: "#monolith",
  },
  {
    id: "highland",
    src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80&auto=format&fit=crop",
    alt: "Dramatic alpine peaks emerging through mountain clouds",
    title: "Alpine Ridge",
    description:
      "High-altitude granite ridges emerging above the cloud line just before sunrise breaks.",
    href: "#highland",
  },
];

export default function CojeevAccordionGalleryDemo() {
  const [orientation, setOrientation] = useState<OrientationKey>("horizontal");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [motionEnabled, setMotionEnabled] = useState(true);
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div className="relative flex h-[560px] w-full flex-col gap-3 overflow-hidden rounded-xl border bg-background p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <VariantTabs
            items={ORIENTATIONS}
            value={orientation}
            onChange={setOrientation}
          />
          <span className="hidden text-xs text-muted-foreground sm:inline">
            点击面板或使用方向键切换 · 当前{" "}
            {String(selectedIndex + 1).padStart(2, "0")}/
            {String(GALLERY_ITEMS.length).padStart(2, "0")}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {lastAction && (
            <span className="rounded-md border border-border bg-muted px-2.5 py-1 text-xs text-foreground">
              {lastAction}
            </span>
          )}
          <button
            type="button"
            onClick={() => setMotionEnabled((v) => !v)}
            className="cursor-pointer rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            过渡动效：{motionEnabled ? "开" : "关 (still)"}
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        <AccordionGallery
          items={GALLERY_ITEMS}
          orientation={orientation}
          selectedIndex={selectedIndex}
          onSelectionChange={(idx) => {
            setSelectedIndex(idx);
            setLastAction(null);
          }}
          motionEnabled={motionEnabled}
          onActionClick={(item, event) => {
            event.preventDefault();
            setLastAction(`已触发外链：Explore ${item.title}`);
          }}
        />
      </div>
    </div>
  );
}
