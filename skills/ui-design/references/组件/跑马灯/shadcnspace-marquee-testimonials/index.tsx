// 来源: https://shadcnspace.com/components/marquee (marquee-01) | 许可证: MIT (shadcnspace/shadcnspace)
// 移植说明: 内联 <style> 抽离至带 id 前缀的 styles.css 防全局撞名；本地补齐 shadcn Card；头像改为离线可用的内联 SVG 肖像；修复原数组重复 username key

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Card, CardContent } from "./card";
import { Marquee } from "./marquee";

function makeAvatar(initials: string, bg: string, accent: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg}"/><stop offset="100%" stop-color="${accent}"/></linearGradient></defs>
    <rect width="64" height="64" rx="32" fill="url(#g)"/>
    <circle cx="32" cy="24" r="10" fill="rgba(255,255,255,0.28)"/>
    <path d="M14 54c3-10 10-15 18-15s15 5 18 15" fill="rgba(255,255,255,0.22)"/>
    <text x="32" y="38" text-anchor="middle" font-family="ui-sans-serif,system-ui,sans-serif" font-size="20" font-weight="700" fill="#ffffff">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const REVIEWS = [
  {
    id: "ken-1",
    name: "Ken Masters",
    username: "@kmasters",
    body: "“Our productivity has nearly doubled since onboarding. Automation features removed repetitive tasks, allowing our team to focus on building instead of managing operations.”",
    profile: makeAvatar("KM", "#3b82f6", "#1d4ed8"),
  },
  {
    id: "kira-1",
    name: "Kira Athrun",
    username: "@kathrun",
    body: "“What surprised us most was how quickly our team adapted. Minimal learning curve, excellent documentation, and powerful features make it a must-have for modern SaaS companies.”",
    profile: makeAvatar("KA", "#8b5cf6", "#6d28d9"),
  },
  {
    id: "lirael-1",
    name: "Lirael Nassun",
    username: "@lnassun",
    body: "“This is easily one of the most reliable SaaS tools we’ve adopted. The UI is intuitive, integrations are seamless, and it saves us countless hours every week.”",
    profile: makeAvatar("LN", "#10b981", "#047857"),
  },
  {
    id: "jessica-1",
    name: "Jessica",
    username: "@jessica",
    body: "Switching to this platform streamlined our entire workflow. Setup was effortless, performance improved instantly, and our team now ships features faster without worrying about infrastructure.",
    profile: makeAvatar("JE", "#f59e0b", "#d97706"),
  },
  {
    id: "jenny-1",
    name: "Jenny",
    username: "@jenny",
    body: "“We evaluated multiple solutions, but this stood out immediately. It’s fast, scalable, and thoughtfully designed for growing teams that need stability without added complexity.”",
    profile: makeAvatar("JN", "#ec4899", "#be185d"),
  },
  {
    id: "kira-2",
    name: "Kira Athrun",
    username: "@kathrun",
    body: "“What surprised us most was how quickly our team adapted. Minimal learning curve, excellent documentation, and powerful features make it a must-have for modern SaaS companies.”",
    profile: makeAvatar("KA", "#6366f1", "#4338ca"),
  },
  {
    id: "ken-2",
    name: "Ken Masters",
    username: "@kmasters",
    body: "“Our productivity has nearly doubled since onboarding. Automation features removed repetitive tasks, allowing our team to focus on building instead of managing operations.”",
    profile: makeAvatar("KM", "#0ea5e9", "#0369a1"),
  },
];

const firstRow = REVIEWS.slice(0, Math.floor(REVIEWS.length / 2));
const secondRow = REVIEWS.slice(Math.floor(REVIEWS.length / 2));

const SPEED_TABS = [
  { key: "normal", label: "默认双行 (20s)" },
  { key: "slow", label: "舒缓阅读 (36s)" },
  { key: "fast", label: "轻快节奏 (12s)" },
] as const;

type SpeedTab = (typeof SPEED_TABS)[number]["key"];

const ReviewCard = ({
  profile,
  name,
  username,
  body,
}: {
  profile: string;
  name: string;
  username: string;
  body: string;
}) => {
  return (
    <Card className="relative h-full w-64 cursor-pointer overflow-hidden border-border bg-card p-4 shadow-none transition-colors hover:border-foreground/30">
      <CardContent className="flex flex-col gap-2 p-0">
        <div className="flex flex-row items-center gap-2">
          <img
            className="size-8 rounded-full"
            width="32"
            height="32"
            alt={name}
            src={profile}
          />
          <div className="flex flex-col">
            <p className="text-sm font-medium text-foreground">{name}</p>
            <p className="text-xs font-medium text-muted-foreground">
              {username}
            </p>
          </div>
        </div>
        <p className="line-clamp-2 text-sm text-foreground">{body}</p>
      </CardContent>
    </Card>
  );
};

export default function ShadcnspaceMarqueeTestimonialsDemo() {
  const [speedTab, setSpeedTab] = useState<SpeedTab>("normal");
  const duration =
    speedTab === "slow" ? "36s" : speedTab === "fast" ? "12s" : "20s";

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={SPEED_TABS}
          value={speedTab}
          onChange={setSpeedTab}
        />
        <span className="text-xs text-muted-foreground">
          悬停任意一行独立暂停
        </span>
      </div>

      <div className="relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border bg-background py-6">
        <Marquee pauseOnHover duration={duration}>
          {firstRow.map((review) => (
            <ReviewCard key={review.id} {...review} />
          ))}
        </Marquee>
        <Marquee reverse pauseOnHover duration={duration}>
          {secondRow.map((review) => (
            <ReviewCard key={review.id} {...review} />
          ))}
        </Marquee>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-background" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l from-background" />
      </div>
    </div>
  );
}
