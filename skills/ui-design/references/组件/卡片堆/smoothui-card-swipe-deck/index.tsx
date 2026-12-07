// 来源: https://smoothui.dev/docs/components/card-swipe-deck | 许可证: MIT
// 移植说明: 保留原作 Motion 弹簧物理、底部支点旋转与 CardSwipeDeckHandle 命令式句柄；将 SmoothUI tokens 里的 --green 色值以组件前缀 scoped CSS 注入，并配演示卡片与命令式按钮栏。

import { useMemo, useRef, useState } from "react";
import { Heart, RotateCcw, X } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import CardSwipeDeck, {
  type CardSwipeDeckHandle,
  type CardSwipeDeckItem,
  type SwipeDirection,
} from "./card-swipe-deck";

const VARIANTS = [
  { key: "classic", label: "Like / Nope" },
  { key: "curate", label: "Save / Skip" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

interface DeckStory {
  id: string;
  tag: string;
  title: string;
  location: string;
  summary: string;
  gradient: string;
  image: string;
}

const STORIES: DeckStory[] = [
  {
    id: "kyoto",
    tag: "Architecture",
    title: "Kyoto Timber Pavilion",
    location: "Higashiyama, Japan",
    summary: "Cedar joinery framing quiet moss gardens after rain.",
    gradient: "linear-gradient(155deg, #1b4332 0%, #081c15 100%)",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "lofoten",
    tag: "Coastal",
    title: "Lofoten Glass Cabin",
    location: "Nordland, Norway",
    summary: "Floor-to-ceiling fjord light above Arctic granite cliffs.",
    gradient: "linear-gradient(155deg, #1d3557 0%, #0b132b 100%)",
    image:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "oaxaca",
    tag: "Studio",
    title: "Oaxaca Terracotta Loft",
    location: "Centro, Mexico",
    summary: "Hand-troweled lime walls and sunlit courtyard acoustics.",
    gradient: "linear-gradient(155deg, #7f4f24 0%, #3d2110 100%)",
    image:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "zurich",
    tag: "Minimal",
    title: "Lakefront Concrete Atelier",
    location: "Zurich, Switzerland",
    summary: "Brutalist clarity softened by brushed oak and morning fog.",
    gradient: "linear-gradient(155deg, #334155 0%, #0f172a 100%)",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "madeira",
    tag: "Retreat",
    title: "Madeira Cliff House",
    location: "Funchal, Portugal",
    summary: "Volcanic basalt terraces suspended over Atlantic mist.",
    gradient: "linear-gradient(155deg, #3f2b63 0%, #160e29 100%)",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
  },
];

export default function SmoothUICardSwipeDeckDemo() {
  const deckRef = useRef<CardSwipeDeckHandle>(null);
  const [variant, setVariant] = useState<Variant>("classic");
  const [counts, setCounts] = useState({ right: 0, left: 0 });
  const [empty, setEmpty] = useState(false);

  const items: CardSwipeDeckItem[] = useMemo(
    () =>
      STORIES.map((story) => ({
        id: story.id,
        content: (
          <div
            className="relative flex h-full w-full flex-col justify-end select-none"
            style={{ background: story.gradient }}
          >
            <img
              src={story.image}
              alt={story.title}
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10"
            />
            <div className="relative z-10 flex flex-col gap-1.5 p-6 text-white">
              <span className="w-fit rounded-full border border-white/20 bg-white/15 px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase backdrop-blur-md">
                {story.tag}
              </span>
              <h3 className="text-2xl leading-tight font-semibold tracking-tight">
                {story.title}
              </h3>
              <p className="text-xs font-medium text-white/70">{story.location}</p>
              <p className="mt-1 text-sm leading-snug text-white/85">
                {story.summary}
              </p>
            </div>
          </div>
        ),
      })),
    [],
  );

  const labels =
    variant === "classic"
      ? { left: "Nope", right: "Like" }
      : { left: "Skip", right: "Save" };

  const handleSwipe = (_id: string, dir: SwipeDirection) => {
    setCounts((prev) => ({
      ...prev,
      [dir]: prev[dir] + 1,
    }));
  };

  const handleReset = () => {
    deckRef.current?.reset();
    setCounts({ right: 0, left: 0 });
    setEmpty(false);
  };

  return (
    <div className="flex w-full flex-col items-center gap-5 py-2">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(next) => {
          setVariant(next);
          deckRef.current?.reset();
          setCounts({ right: 0, left: 0 });
          setEmpty(false);
        }}
      />

      <div className="flex w-full justify-center overflow-x-clip pt-1 pb-6">
        <CardSwipeDeck
          ref={deckRef}
          items={items}
          labels={labels}
          onSwipe={handleSwipe}
          onEmpty={() => setEmpty(true)}
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={labels.left}
          disabled={empty}
          onClick={() => deckRef.current?.swipeLeft()}
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-destructive shadow-sm transition-transform hover:scale-105 hover:bg-destructive/10 active:scale-95 disabled:pointer-events-none disabled:opacity-40"
        >
          <X className="size-5" />
        </button>

        <button
          type="button"
          aria-label="Reset deck"
          onClick={handleReset}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-accent active:scale-95"
        >
          <RotateCcw className="size-3.5" />
          重置
        </button>

        <button
          type="button"
          aria-label={labels.right}
          disabled={empty}
          onClick={() => deckRef.current?.swipeRight()}
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-emerald-600 shadow-sm transition-transform hover:scale-105 hover:bg-emerald-500/10 active:scale-95 disabled:pointer-events-none disabled:opacity-40 dark:text-emerald-400"
        >
          <Heart className="size-5" />
        </button>
      </div>

      <p className="text-xs text-muted-foreground">
        {labels.right}: {counts.right} · {labels.left}: {counts.left}（拖拽、按钮或聚焦按 ← / →）
      </p>
    </div>
  );
}
