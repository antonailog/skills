// 来源: https://shadcnspace.com/components/marquee (marquee-03.json) | 许可证: MIT (shadcnspace/shadcnspace)
// 移植改动: 将内联全局 <style> 抽离至独立 CSS 并加 shadcnspace-marquee-vertical- 前缀防撞名；Card 组件内聚到本目录；外链头像改为离线 SVG data URI；新增 VariantTabs 便于桌面端切换查看三列与窄屏单列折叠态。

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Card, CardContent } from "./card";
import { Marquee } from "./marquee";

type Review = {
  name: string;
  username: string;
  body: string;
  profile: string;
};

function portraitAvatar(initials: string, bg1: string, bg2: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="64" height="64" rx="32" fill="url(#g)"/><circle cx="32" cy="24" r="10" fill="rgba(255,255,255,0.22)"/><path d="M14 54c2.5-10 10-15 18-15s15.5 5 18 15" fill="rgba(255,255,255,0.22)"/><text x="32" y="37" text-anchor="middle" fill="#ffffff" font-family="ui-sans-serif,system-ui,sans-serif" font-size="20" font-weight="600">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const reviews: Review[] = [
  {
    name: "Ken Masters",
    username: "@kmasters",
    body: "“Our productivity has nearly doubled since onboarding. Automation features removed repetitive tasks, allowing our team to focus on building instead of managing operations.”",
    profile: portraitAvatar("KM", "#3b82f6", "#1d4ed8"),
  },
  {
    name: "Kira Athrun",
    username: "@kathrun",
    body: "“What surprised us most was how quickly our team adapted. Minimal learning curve, excellent documentation, and powerful features make it a must-have for modern SaaS companies.”",
    profile: portraitAvatar("KA", "#8b5cf6", "#6d28d9"),
  },
  {
    name: "Lirael Nassun",
    username: "@lnassun",
    body: "“This is easily one of the most reliable SaaS tools we’ve adopted. The UI is intuitive, integrations are seamless, and it saves us countless hours every week.”",
    profile: portraitAvatar("LN", "#10b981", "#047857"),
  },
  {
    name: "Jessica",
    username: "@jessica",
    body: "Switching to this platform streamlined our entire workflow. Setup was effortless, performance improved instantly, and our team now ships features faster without worrying about infrastructure.",
    profile: portraitAvatar("JE", "#f59e0b", "#d97706"),
  },
  {
    name: "Jenny",
    username: "@jenny",
    body: "“We evaluated multiple solutions, but this stood out immediately. It’s fast, scalable, and thoughtfully designed for growing teams that need stability without added complexity.”",
    profile: portraitAvatar("JN", "#ec4899", "#be185d"),
  },
  {
    name: "Kira Athrun",
    username: "@kathrun",
    body: "“What surprised us most was how quickly our team adapted. Minimal learning curve, excellent documentation, and powerful features make it a must-have for modern SaaS companies.”",
    profile: portraitAvatar("KA", "#8b5cf6", "#6d28d9"),
  },
  {
    name: "Ken Masters",
    username: "@kmasters",
    body: "“Our productivity has nearly doubled since onboarding. Automation features removed repetitive tasks, allowing our team to focus on building instead of managing operations.”",
    profile: portraitAvatar("KM", "#3b82f6", "#1d4ed8"),
  },
];

const ReviewCard = ({ profile, name, username, body }: Review) => {
  return (
    <Card className="relative w-full max-w-sm cursor-pointer overflow-hidden border border-border bg-card p-4 shadow-none">
      <CardContent className="flex flex-col gap-2 p-0">
        <div className="flex flex-row items-center gap-2">
          <img
            className="rounded-full"
            width="32"
            height="32"
            alt={name}
            src={profile}
          />
          <div className="flex min-w-0 flex-col">
            <p className="truncate text-sm font-medium text-foreground">{name}</p>
            <p className="truncate text-xs font-medium text-muted-foreground">
              {username}
            </p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-foreground">{body}</p>
      </CardContent>
    </Card>
  );
};

const VARIANTS = [
  { key: "three", label: "三列交错" },
  { key: "mobile", label: "窄屏单列" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function VerticalMarqueeDemo() {
  const [variant, setVariant] = useState<Variant>("three");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <div className="relative flex h-[500px] w-full flex-row items-center justify-center overflow-hidden rounded-xl border bg-background">
        <div className="flex h-full w-full flex-row items-center justify-center gap-3 px-3">
          {variant === "three" ? (
            <>
              <Marquee
                pauseOnHover
                vertical
                className="flex h-full min-w-0 flex-1 [--duration:20s]"
              >
                {reviews
                  .filter((_, i) => i % 3 === 0)
                  .map((review, idx) => (
                    <ReviewCard key={idx} {...review} />
                  ))}
              </Marquee>
              <Marquee
                reverse
                pauseOnHover
                vertical
                className="flex h-full min-w-0 flex-1 [--duration:20s]"
              >
                {reviews
                  .filter((_, i) => i % 3 === 1)
                  .map((review, idx) => (
                    <ReviewCard key={idx} {...review} />
                  ))}
              </Marquee>
              <Marquee
                pauseOnHover
                vertical
                className="hidden h-full min-w-0 flex-1 sm:flex [--duration:20s]"
              >
                {reviews
                  .filter((_, i) => i % 3 === 2)
                  .map((review, idx) => (
                    <ReviewCard key={idx} {...review} />
                  ))}
              </Marquee>
            </>
          ) : (
            <Marquee
              pauseOnHover
              vertical
              className="flex h-full max-w-sm flex-1 [--duration:20s]"
            >
              {reviews.map((review, idx) => (
                <ReviewCard key={idx} {...review} />
              ))}
            </Marquee>
          )}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-linear-to-b from-background" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-background" />
      </div>
    </div>
  );
}
