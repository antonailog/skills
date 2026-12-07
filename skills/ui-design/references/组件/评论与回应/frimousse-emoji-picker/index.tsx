// 来源: https://frimousse.liveblocks.io/ | 许可证: MIT
// 移植说明: package.json 未安装 frimousse 包，因此用已安装的 emojibase-data 编写轻量本地原语适配层 frimousse-primitive.tsx（实现 Root/Search/Viewport/Loading/Empty/List/ActiveEmoji/SkinToneSelector 及虚拟滚动与肤色切换），上层完整保留 Frimousse 官方 190 行 shadcn/ui 样式封装（含悬停彩色柔光伪元素、粘性分类头与底部预览条）。

import { useState } from "react";
import { SmileIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import { EmojiPicker } from "./emoji-picker";
import type { Emoji } from "./frimousse-primitive";

const VARIANTS = [
  { key: "inline", label: "内联选择器" },
  { key: "popover", label: "Popover 弹层" },
  { key: "loading", label: "Loading 态" },
] as const;

export default function FrimousseEmojiPickerDemo() {
  const [variant, setVariant] =
    useState<(typeof VARIANTS)[number]["key"]>("inline");
  const [picked, setPicked] = useState<Emoji | null>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);

  return (
    <div className="flex w-full max-w-[440px] flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "inline" && (
        <EmojiPicker
          columns={9}
          onEmojiSelect={(emoji) => setPicked(emoji)}
        />
      )}

      {variant === "popover" && (
        <div className="flex min-h-[140px] flex-col items-center justify-center gap-3">
          <Popover
            open={popoverOpen}
            onOpenChange={setPopoverOpen}
            modal={false}
          >
            <PopoverTrigger asChild>
              <Button variant="outline" className="gap-2">
                {picked ? (
                  <span className="text-base leading-none">{picked.emoji}</span>
                ) : (
                  <SmileIcon className="size-4" />
                )}
                <span>{picked ? picked.label : "选择表情"}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="center"
              className="w-fit border-0 bg-transparent p-0 shadow-none"
            >
              <EmojiPicker
                columns={9}
                onEmojiSelect={(emoji) => {
                  setPicked(emoji);
                  setPopoverOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
          <p className="text-xs text-muted-foreground">
            点击上方按钮打开非模态 Popover 表情选择器
          </p>
        </div>
      )}

      {variant === "loading" && (
        <EmojiPicker columns={9} isLoading />
      )}

      <div className="flex h-6 items-center gap-2 text-xs text-muted-foreground">
        {picked ? (
          <>
            <span>最近选中：</span>
            <span className="inline-flex items-center gap-1.5 rounded-md border bg-card px-2 py-0.5 font-medium text-foreground">
              <span className="text-sm leading-none">{picked.emoji}</span>
              <span>{picked.label}</span>
            </span>
          </>
        ) : (
          <span>悬停查看光晕与底部预览，点击右下角手势切换 6 种肤色</span>
        )}
      </div>
    </div>
  );
}
