// 来源：https://smoothui.dev/docs/components/social-hover-card（educlopez/smoothui）| 许可证：MIT
// 移植说明：完整保留 SocialHoverCard、SmoothButton 与 SmoothUI tokens（加 --sshc- / .sshc-root 作用域隔离）；头像与头图改为内联 SVG data URI 以保证离线单文件零外链失败；补充资料预览与加载骨架两种变体展示。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import SocialHoverCard, { type SocialProfile } from "./social-hover-card";

const AVATAR_EDU =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f43f8e"/><stop offset="100%" stop-color="#7c3aed"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><circle cx="48" cy="36" r="16" fill="#fff" fill-opacity="0.92"/><path d="M20 84c4-18 16-26 28-26s24 8 28 26" fill="#fff" fill-opacity="0.92"/></svg>`,
  );

const BANNER_EDU =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 64"><defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ec4899"/><stop offset="55%" stop-color="#a855f7"/><stop offset="100%" stop-color="#3b82f6"/></linearGradient></defs><rect width="320" height="64" fill="url(#b)"/><circle cx="270" cy="18" r="38" fill="#fff" fill-opacity="0.14"/><circle cx="64" cy="58" r="34" fill="#fff" fill-opacity="0.1"/></svg>`,
  );

const AVATAR_LINA =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs><rect width="96" height="96" fill="url(#g2)"/><circle cx="48" cy="36" r="16" fill="#fff" fill-opacity="0.92"/><path d="M20 84c4-18 16-26 28-26s24 8 28 26" fill="#fff" fill-opacity="0.92"/></svg>`,
  );

const PROFILES: Record<string, SocialProfile> = {
  edu: {
    id: "educlopez",
    name: "Eduardo Calvo",
    handle: "educlopez",
    verified: true,
    avatar: AVATAR_EDU,
    banner: BANNER_EDU,
    bio: "Design engineer crafting tactile micro-interactions and SmoothUI components.",
    stats: [
      { label: "Followers", value: 14820 },
      { label: "Following", value: 312 },
      { label: "Components", value: "68+" },
    ],
  },
  lina: {
    id: "linachen",
    name: "Lina Chen",
    handle: "linachen",
    verified: false,
    avatar: AVATAR_LINA,
    bio: "Staff product designer exploring fluid layouts, typography, and motion systems.",
    stats: [
      { label: "Followers", value: 4290 },
      { label: "Following", value: 184 },
    ],
  },
};

const VARIANTS = [
  { key: "profile", label: "资料预览卡" },
  { key: "loading", label: "骨架加载态" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function SmoothuiSocialHoverCardDemo() {
  const [variant, setVariant] = useState<Variant>("profile");
  const [followingEdu, setFollowingEdu] = useState(false);

  return (
    <div className="sshc-root flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="relative flex h-[340px] w-full flex-col items-center justify-start rounded-xl border border-border bg-background px-6 pt-8">
        {variant === "profile" ? (
          <div className="max-w-md text-center">
            <p className="text-sm leading-7 text-muted-foreground">
              The new spring motion primitives were built by{" "}
              <SocialHoverCard
                placement="bottom"
                profile={PROFILES.edu}
                following={followingEdu}
                onFollowChange={setFollowingEdu}
              />{" "}
              with visual feedback from{" "}
              <SocialHoverCard placement="bottom" profile={PROFILES.lina} />.
            </p>
            <p className="mt-3 text-xs text-muted-foreground/80">
              悬停或键盘聚焦上方 @handle（350ms 延迟展开），移入卡片保持打开并可点击 Follow 切换（当前：
              {followingEdu ? "已关注 @educlopez" : "未关注 @educlopez"}）
            </p>
          </div>
        ) : (
          <div className="max-w-md text-center">
            <p className="text-sm leading-7 text-muted-foreground">
              Hover{" "}
              <SocialHoverCard
                placement="bottom"
                profile={PROFILES.edu}
                loading
              />{" "}
              to preview the built-in loading skeleton state while profile data
              fetches.
            </p>
            <p className="mt-3 text-xs text-muted-foreground/80">
              悬停或聚焦 @educlopez 查看加载中骨架态（CardSkeleton）
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
