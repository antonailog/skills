// 来源：https://smoothui.dev/docs/components/animated-tags （educlopez/smoothui，registry https://smoothui.dev/r/animated-tags.json） · 许可证：MIT
// 移植：保留 SmoothUI 双池标签流转、blur(4px) + y 轴弹簧进退场与 layout 重排；修正待选标签在 shadcn 主题下 text-primary-foreground 与 bg-background 对比度冲突为 text-foreground，并将 AnimatePresence mode="popLayout" 放进列表容器内使退场动画生效。
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import AnimatedTags from "./animated-tags";

const ALL_TAGS = [
  "react",
  "tailwindcss",
  "typescript",
  "motion",
  "nextjs",
  "radix-ui",
  "figma",
];

const VARIANTS = [
  { key: "prefilled", label: "双池预选" },
  { key: "empty", label: "空池起始" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("prefilled");
  const [selected, setSelected] = useState<string[]>(["react", "tailwindcss"]);

  const handleVariantChange = (next: Variant) => {
    setVariant(next);
    setSelected(next === "prefilled" ? ["react", "tailwindcss"] : []);
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={variant}
          onChange={handleVariantChange}
        />
        <button
          type="button"
          onClick={() => handleVariantChange(variant)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          重置
        </button>
      </div>

      <div className="w-full rounded-2xl border border-border bg-card shadow-xs">
        <AnimatedTags
          className="w-full"
          initialTags={ALL_TAGS}
          selectedTags={selected}
          onChange={setSelected}
        />
      </div>
    </div>
  );
}
