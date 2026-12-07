// Source: https://smoothui.dev/docs/components/emoji-reaction | License: MIT (educlopez/smoothui)
// Ported from components/smoothui/emoji-reaction/index.tsx + registry-tokens.json:
// scoped --smoothui-emoji-reaction-brand (oklch(0.72 0.2 352.53)) for burst particles & ring,
// added VariantTabs for multi-select with picker, single-select exclusive mode, and sm/md/lg size comparison.
import { useCallback, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { EmojiReaction, type EmojiReactionItem } from "./emoji-reaction";

const INITIAL_MULTI: EmojiReactionItem[] = [
  { id: "thumbs-up", emoji: "👍", label: "Thumbs up", count: 12, reacted: true },
  { id: "heart", emoji: "❤️", label: "Love", count: 8, reacted: false },
  { id: "fire", emoji: "🔥", label: "Fire", count: 5, reacted: false },
  { id: "party", emoji: "🎉", label: "Celebrate", count: 3, reacted: false },
];

const INITIAL_SINGLE: EmojiReactionItem[] = [
  { id: "thumbs-up", emoji: "👍", label: "Thumbs up", count: 24, reacted: true },
  { id: "eyes", emoji: "👀", label: "Looking", count: 7, reacted: false },
  { id: "rocket", emoji: "🚀", label: "Ship it", count: 15, reacted: false },
  { id: "sparkles", emoji: "✨", label: "Clean", count: 4, reacted: false },
];

const INITIAL_SIZES: EmojiReactionItem[] = [
  { id: "heart", emoji: "❤️", label: "Love", count: 18, reacted: true },
  { id: "fire", emoji: "🔥", label: "Fire", count: 9, reacted: false },
  { id: "rocket", emoji: "🚀", label: "Rocket", count: 6, reacted: false },
];

const VARIANTS = [
  { key: "multi", label: "多选 + 选择器" },
  { key: "single", label: "单选互斥" },
  { key: "sizes", label: "尺寸对照" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

function applyReactionToggle(
  prev: EmojiReactionItem[],
  id: string,
  nextReacted: boolean,
): EmojiReactionItem[] {
  const exists = prev.some((r) => r.id === id);
  if (!exists && nextReacted) {
    return [
      ...prev,
      { id, emoji: id, label: `React ${id}`, count: 1, reacted: true },
    ];
  }
  return prev
    .map((item) => {
      if (item.id !== id) return item;
      const baseCount = item.count ?? 0;
      const nextCount = nextReacted
        ? baseCount + 1
        : Math.max(0, baseCount - 1);
      return { ...item, count: nextCount, reacted: nextReacted };
    })
    .filter((item) => (item.count ?? 0) > 0 || INITIAL_MULTI.some((b) => b.id === item.id) || INITIAL_SINGLE.some((b) => b.id === item.id));
}

export default function SmoothuiEmojiReactionDemo() {
  const [variant, setVariant] = useState<Variant>("multi");
  const [multiReactions, setMultiReactions] =
    useState<EmojiReactionItem[]>(INITIAL_MULTI);
  const [singleReactions, setSingleReactions] =
    useState<EmojiReactionItem[]>(INITIAL_SINGLE);
  const [sizeReactions, setSizeReactions] =
    useState<EmojiReactionItem[]>(INITIAL_SIZES);

  const onMultiReact = useCallback((id: string, nextReacted: boolean) => {
    setMultiReactions((prev) => applyReactionToggle(prev, id, nextReacted));
  }, []);

  const onSingleReact = useCallback((id: string, nextReacted: boolean) => {
    setSingleReactions((prev) => applyReactionToggle(prev, id, nextReacted));
  }, []);

  const onSizeReact = useCallback((id: string, nextReacted: boolean) => {
    setSizeReactions((prev) => applyReactionToggle(prev, id, nextReacted));
  }, []);

  return (
    <div className="w-full space-y-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="rounded-xl border bg-card p-5 shadow-xs text-card-foreground">
        {variant === "multi" && (
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Elena Park</span>
                <span>· 12m ago</span>
              </div>
              <p className="text-sm text-foreground/90 leading-relaxed">
                Shipped the spring-powered odometer counters and seeded particle
                bursts. Try clicking any chip or hovering the{" "}
                <strong className="font-medium text-foreground">+</strong>{" "}
                button to add a new reaction.
              </p>
            </div>
            <EmojiReaction
              reactions={multiReactions}
              onReact={onMultiReact}
              allowMultiple
              showPicker
              burst
              size="md"
            />
          </div>
        )}

        {variant === "single" && (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">
              单选互斥模式（<code className="rounded bg-muted px-1">allowMultiple=false</code>）：点击另一枚表情会自动撤销此前选中项并回滚计数。
            </p>
            <EmojiReaction
              reactions={singleReactions}
              onReact={onSingleReact}
              allowMultiple={false}
              showPicker
              burst
              size="md"
            />
          </div>
        )}

        {variant === "sizes" && (
          <div className="space-y-5">
            {(["sm", "md", "lg"] as const).map((sz) => (
              <div key={sz} className="space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                  size=&quot;{sz}&quot;
                </div>
                <EmojiReaction
                  reactions={sizeReactions}
                  onReact={onSizeReact}
                  allowMultiple
                  showPicker
                  burst
                  size={sz}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
