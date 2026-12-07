// 来源：https://ui.wensity.com/components/gooey-navigation-menu ｜ 许可证：MIT（wensity/registry LICENSE）
// 移植改动：framer-motion 改为 motion/react；SVG 滤镜 ID 加组件前缀；悬停标签背景补齐 --popover 回退以适配当前主题变量。

import { useMemo, useState } from "react";
import {
  IconBell,
  IconBookmark,
  IconHome,
  IconMessage,
  IconSearch,
  IconSettings,
} from "@tabler/icons-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  GooeyNavigationMenu,
  type GooeyMenuItem,
} from "./gooey-navigation-menu";

const VARIANTS = [
  { key: "arc-up", label: "180° 上弧" },
  { key: "quarter", label: "90° 扇角" },
  { key: "chili", label: "Chili 配色" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

export default function WensityGooeyFabDemo() {
  const [variant, setVariant] = useState<VariantKey>("arc-up");
  const [selected, setSelected] = useState<string | null>(null);

  const items = useMemo<GooeyMenuItem[]>(() => {
    const base: GooeyMenuItem[] = [
      {
        id: "home",
        label: "Home",
        icon: <IconHome stroke={1.9} />,
        onSelect: () => setSelected("Home"),
      },
      {
        id: "search",
        label: "Search",
        icon: <IconSearch stroke={1.9} />,
        onSelect: () => setSelected("Search"),
      },
      {
        id: "messages",
        label: "Messages",
        icon: <IconMessage stroke={1.9} />,
        onSelect: () => setSelected("Messages"),
      },
      {
        id: "bookmarks",
        label: "Saved",
        icon: <IconBookmark stroke={1.9} />,
        onSelect: () => setSelected("Saved"),
      },
      {
        id: "settings",
        label: "Settings",
        icon: <IconSettings stroke={1.9} />,
        onSelect: () => setSelected("Settings"),
      },
    ];
    if (variant === "quarter") {
      return base.slice(0, 4).map((it, idx) =>
        idx === 3
          ? {
              id: "alerts",
              label: "Alerts",
              icon: <IconBell stroke={1.9} />,
              onSelect: () => setSelected("Alerts"),
            }
          : it,
      );
    }
    return base;
  }, [variant]);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={(v) => {
            setVariant(v);
            setSelected(null);
          }}
          ariaLabel="液态展开样式"
        />
        {selected && (
          <span className="rounded-full border bg-background px-2.5 py-1 text-xs font-medium text-foreground">
            已选：{selected}
          </span>
        )}
      </div>

      <div className="relative flex h-[340px] w-full items-center justify-center overflow-hidden rounded-xl border bg-background">
        <p className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 text-xs text-muted-foreground">
          点击圆形主按钮体验 SVG 液态拉丝分裂，悬停子钮显示标签
        </p>

        <div className="translate-y-10">
          {variant === "arc-up" && (
            <GooeyNavigationMenu
              key="arc-up"
              items={items}
              radius={92}
              arc={180}
              direction="up"
            />
          )}
          {variant === "quarter" && (
            <GooeyNavigationMenu
              key="quarter"
              items={items}
              radius={96}
              arc={110}
              direction="up"
            />
          )}
          {variant === "chili" && (
            <GooeyNavigationMenu
              key="chili"
              items={items}
              radius={92}
              arc={180}
              direction="up"
              blobClassName="bg-[#cd1c18]"
              iconClassName="text-white"
            />
          )}
        </div>
      </div>
    </div>
  );
}
