// 来源: https://magicui.design/docs/components/tweet-card | 许可证: MIT (magicuidesign/magicui LICENSE.md)
// 移植调整: 移除 Next.js 服务端异步 getTweet 网络拉取，直接用 react-tweet 的 enrichTweet + 本地静态 Tweet 数据驱动 MagicTweet 离线渲染；提供纯文本、多图媒体、骨架加载与失效回退四种状态及 X/Twitter 图标切换。

import { useState } from "react";
import type { Tweet } from "react-tweet/api";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  MagicTweet,
  TweetNotFound,
  TweetSkeleton,
  type TweetLogo,
} from "./tweet-card";

const BASE_EDIT_CONTROL = {
  edit_tweet_ids: ["1800000000000000001"],
  editable_until_msecs: "1718000000000",
  is_edit_eligible: false,
  edits_remaining: "5",
};

const MEDIA_TEXT =
  "Just shipped our new landing page using @magicui components and #tailwindcss. The tweet card social proof section looks insanely crisp out of the box https://magicui.design";

const rangeOf = (text: string, needle: string): [number, number] => {
  const start = text.indexOf(needle);
  return [start, start + needle.length];
};

const TWEET_MEDIA: Tweet = {
  __typename: "Tweet",
  lang: "en",
  favorite_count: 1842,
  conversation_count: 64,
  news_action_type: "conversation",
  created_at: "2026-04-12T15:30:00.000Z",
  id_str: "1800000000000000001",
  text: MEDIA_TEXT,
  display_text_range: [0, MEDIA_TEXT.length],
  isEdited: false,
  isStaleEdit: false,
  edit_control: BASE_EDIT_CONTROL,
  user: {
    id_str: "42001",
    name: "Dillion Verma",
    screen_name: "dillionverma",
    profile_image_url_https:
      "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?auto=format&fit=crop&w=120&q=80",
    profile_image_shape: "Circle",
    verified: false,
    is_blue_verified: true,
  },
  entities: {
    hashtags: [{ indices: rangeOf(MEDIA_TEXT, "#tailwindcss"), text: "tailwindcss" }],
    urls: [
      {
        display_url: "magicui.design",
        expanded_url: "https://magicui.design",
        indices: rangeOf(MEDIA_TEXT, "https://magicui.design"),
        url: "https://magicui.design",
      },
    ],
    user_mentions: [
      {
        id_str: "99001",
        indices: rangeOf(MEDIA_TEXT, "@magicui"),
        name: "Magic UI",
        screen_name: "magicui",
      },
    ],
    symbols: [],
  },
  photos: [
    {
      backgroundColor: { red: 24, green: 24, blue: 27 },
      cropCandidates: [{ x: 0, y: 0, w: 800, h: 480 }],
      expandedUrl: "https://magicui.design/docs/components/tweet-card",
      url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
      width: 800,
      height: 480,
    },
    {
      backgroundColor: { red: 15, green: 23, blue: 42 },
      cropCandidates: [{ x: 0, y: 0, w: 800, h: 480 }],
      expandedUrl: "https://magicui.design/docs/components/tweet-card",
      url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
      width: 800,
      height: 480,
    },
  ],
};

const TWEET_TEXT: Tweet = {
  __typename: "Tweet",
  lang: "en",
  favorite_count: 936,
  conversation_count: 29,
  news_action_type: "conversation",
  created_at: "2026-04-10T09:12:00.000Z",
  id_str: "1800000000000000002",
  text: "Honestly the cleanest React social proof card I've dropped into a repo all year. Zero iframe jank, instant dark mode, and supports both @reacttweet static JSON and live IDs. #reactjs",
  display_text_range: [0, 182],
  isEdited: false,
  isStaleEdit: false,
  edit_control: BASE_EDIT_CONTROL,
  user: {
    id_str: "42002",
    name: "Maya Lin",
    screen_name: "mayalin_dev",
    profile_image_url_https:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
    profile_image_shape: "Circle",
    verified: false,
    is_blue_verified: true,
  },
  entities: {
    hashtags: [{ indices: [174, 182], text: "reactjs" }],
    urls: [],
    user_mentions: [
      {
        id_str: "99002",
        indices: [136, 147],
        name: "react-tweet",
        screen_name: "reacttweet",
      },
    ],
    symbols: [],
  },
};

const STATES = [
  { key: "media", label: "多图推文" },
  { key: "text", label: "纯文本推文" },
  { key: "skeleton", label: "骨架加载" },
  { key: "not-found", label: "失效回退" },
] as const;

type StateKey = (typeof STATES)[number]["key"];

export default function MagicuiTweetCardDemo() {
  const [state, setState] = useState<StateKey>("media");
  const [logo, setLogo] = useState<TweetLogo>("x");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={STATES}
          value={state}
          onChange={setState}
          ariaLabel="推文卡片状态"
        />
        {(state === "media" || state === "text") && (
          <button
            type="button"
            onClick={() => setLogo((l) => (l === "x" ? "twitter" : "x"))}
            className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            图标：{logo === "x" ? "X" : "Twitter"}
          </button>
        )}
      </div>

      <div className="flex w-full justify-center py-1">
        {state === "media" && (
          <MagicTweet tweet={TWEET_MEDIA} logo={logo} className="shadow-sm" />
        )}
        {state === "text" && (
          <MagicTweet tweet={TWEET_TEXT} logo={logo} className="shadow-sm" />
        )}
        {state === "skeleton" && <TweetSkeleton className="max-w-lg" />}
        {state === "not-found" && <TweetNotFound className="max-w-lg py-10" />}
      </div>
    </div>
  );
}
