// 来源: https://www.cult-ui.com/docs/components/tweet-grid | 许可证: MIT (nolly-studio/cult-ui LICENSE.md)
// 移植调整: 保留原作 class-variance-authority 的 columns(1-5) 与 spacing(sm/md/lg) 多列瀑布流变体及 break-inside-avoid 布局；用离线本地推文数据还原真实推特卡（避免离线网络拉取失败），增加列数/间距/加载与失效态切换及点赞交互，并用容器查询适配候选页卡片宽度。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { TweetGrid, type TweetItemData } from "./tweet-grid";

const SAMPLE_TWEETS: TweetItemData[] = [
  {
    id: "1803456789012345601",
    author: "Jordan Nolton",
    handle: "@nolton_dev",
    initials: "JN",
    avatarBg: "bg-neutral-900 dark:bg-neutral-700",
    verified: true,
    date: "10:24 AM · Mar 18, 2026",
    content:
      "Dropped @cult_ui TweetGrid onto our launch page and went from a messy flex wrap to a clean multi-column Wall of Love in 3 minutes. #tailwindcss",
    replies: 14,
    reposts: 42,
    likes: 318,
  },
  {
    id: "1803456789012345602",
    author: "Hannah Park",
    handle: "@hannah_designs",
    initials: "HP",
    avatarBg: "bg-indigo-600",
    verified: true,
    date: "4:15 PM · Mar 19, 2026",
    content:
      "The cva column + spacing variants make it effortless to tune density across desktop and mobile without touching Masonry JS. Pure CSS columns + break-inside-avoid just works.",
    mediaLabel: "Zero-JS multi-column masonry · 1 to 5 cols",
    replies: 9,
    reposts: 27,
    likes: 204,
  },
  {
    id: "1803456789012345603",
    author: "Samir Patel",
    handle: "@samirships",
    initials: "SP",
    avatarBg: "bg-emerald-600",
    verified: false,
    date: "9:02 AM · Mar 21, 2026",
    content:
      "Short punchy social proof cards mixed with longer threads actually pack cleanly now. Zero awkward row gaps.",
    replies: 4,
    reposts: 11,
    likes: 89,
  },
  {
    id: "1803456789012345604",
    author: "Claire Moreau",
    handle: "@claire_eng",
    initials: "CM",
    avatarBg: "bg-amber-600",
    verified: true,
    date: "2:48 PM · Mar 22, 2026",
    content:
      "We swapped out an embedded iframe widget that added 420ms to LCP. Static tweet cards inside @cult_ui TweetGrid load instantaneously and respect dark mode automatically. #webperf",
    replies: 18,
    reposts: 53,
    likes: 412,
  },
  {
    id: "1803456789012345605",
    author: "Theo Brooks",
    handle: "@theobrooks",
    initials: "TB",
    avatarBg: "bg-sky-600",
    verified: true,
    date: "6:11 PM · Mar 23, 2026",
    content:
      "Love how easy it is to swap spacing between sm, md, and lg when reusing the same wall in a sidebar vs. full marketing section.",
    replies: 6,
    reposts: 19,
    likes: 147,
  },
  {
    id: "1803456789012345606",
    author: "Mina Sato",
    handle: "@minasato_ui",
    initials: "MS",
    avatarBg: "bg-rose-600",
    verified: true,
    date: "11:37 AM · Mar 25, 2026",
    content:
      "Paired TweetGrid with skeleton fallbacks and a not-found state for deleted posts — our customer showcase has never broken once in production. #react",
    replies: 12,
    reposts: 31,
    likes: 265,
  },
];

const COLUMN_TABS = [
  { key: "1", label: "1 列" },
  { key: "2", label: "2 列" },
  { key: "3", label: "3 列" },
  { key: "4", label: "4 列" },
  { key: "5", label: "5 列" },
] as const;

const SPACING_TABS = [
  { key: "sm", label: "紧凑 sm" },
  { key: "md", label: "标准 md" },
  { key: "lg", label: "宽松 lg" },
] as const;

const MODE_TABS = [
  { key: "wall", label: "推文墙" },
  { key: "states", label: "含加载/失效态" },
] as const;

type ColumnKey = (typeof COLUMN_TABS)[number]["key"];
type SpacingKey = (typeof SPACING_TABS)[number]["key"];
type ModeKey = (typeof MODE_TABS)[number]["key"];

export default function CultTweetGridDemo() {
  const [cols, setCols] = useState<ColumnKey>("2");
  const [spacing, setSpacing] = useState<SpacingKey>("md");
  const [mode, setMode] = useState<ModeKey>("wall");
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  const toggleLike = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const displayTweets: TweetItemData[] =
    mode === "states"
      ? [
          SAMPLE_TWEETS[0],
          { ...SAMPLE_TWEETS[1], state: "loading" },
          SAMPLE_TWEETS[2],
          { ...SAMPLE_TWEETS[3], state: "not-found" },
          SAMPLE_TWEETS[4],
          SAMPLE_TWEETS[5],
        ]
      : SAMPLE_TWEETS;

  const columnNumber = Number(cols) as 1 | 2 | 3 | 4 | 5;

  return (
    <div className="@container w-full space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs
          items={COLUMN_TABS}
          value={cols}
          onChange={setCols}
          ariaLabel="列数"
        />
        <VariantTabs
          items={SPACING_TABS}
          value={spacing}
          onChange={setSpacing}
          ariaLabel="间距"
        />
        <VariantTabs
          items={MODE_TABS}
          value={mode}
          onChange={setMode}
          ariaLabel="卡片状态"
        />
      </div>

      <TweetGrid
        tweets={displayTweets}
        columns={columnNumber}
        spacing={spacing}
        likedIds={likedIds}
        onToggleLike={toggleLike}
        className="mx-auto"
      />
    </div>
  );
}
