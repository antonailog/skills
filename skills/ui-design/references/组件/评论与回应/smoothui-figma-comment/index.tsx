// 来源: https://smoothui.dev/docs/components/figma-comment | 许可证: MIT
// 移植说明: 移除 SmoothUI 站内数据模块 smoothui-data/ImageKit 依赖，改用内联 SVG 头像；将 Motion v14 的进出场 blur/opacity transition 拆分至 animate/exit；在演示画布内放置多枚评论钉点，支持点击展开与点外部收起。

import { useState } from "react";
import FigmaComment from "./figma-comment";

function makeAvatar(initials: string, bg: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><rect width="48" height="48" rx="24" fill="${bg}"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="ui-sans-serif,system-ui,sans-serif" font-size="18" font-weight="600">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const PINS = [
  {
    id: "pin-1",
    authorName: "Elena Lopez",
    timestamp: "Just now",
    avatarUrl: makeAvatar("EL", "#2563eb"),
    message:
      "What happens if we adjust this to handle a light and dark mode? I'm not sure if we're ready to handle...",
    width: 210,
    left: "16%",
    top: "66%",
    defaultOpen: true,
  },
  {
    id: "pin-2",
    authorName: "Marcus Chen",
    timestamp: "4m ago",
    avatarUrl: makeAvatar("MC", "#059669"),
    message:
      "Tighten the CTA padding by 4px so the primary action aligns with the pricing grid.",
    width: 205,
    left: "56%",
    top: "52%",
    defaultOpen: false,
  },
  {
    id: "pin-3",
    authorName: "Sora Sato",
    timestamp: "12m ago",
    avatarUrl: makeAvatar("SS", "#d97706"),
    message:
      "Looks great on mobile! Can we bump contrast on the secondary label?",
    width: 196,
    left: "34%",
    top: "84%",
    defaultOpen: false,
  },
] as const;

export default function SmoothUIFigmaCommentDemo() {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    "pin-1": true,
  });

  const openCount = Object.values(openIds).filter(Boolean).length;

  return (
    <div className="flex w-full max-w-[540px] flex-col gap-3">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>点击画布上的水滴头像钉点展开评论，点击空白处自动收起</span>
        <span className="tabular-nums">
          已展开 {openCount} / {PINS.length}
        </span>
      </div>

      {/* 模拟 Figma 设计画布舞台 */}
      <div className="relative h-[280px] w-full overflow-hidden rounded-xl border bg-background/80 shadow-xs">
        {/* 背景微弱线框设计稿占位，帮助感知画布钉点定位 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 flex flex-col gap-3 rounded-lg border border-dashed border-border/80 bg-muted/25 p-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="size-2.5 rounded-full bg-border" />
              <div className="h-2.5 w-24 rounded-full bg-border/80" />
            </div>
            <div className="flex gap-1.5">
              <div className="h-5 w-14 rounded-md bg-border/60" />
              <div className="h-5 w-16 rounded-md bg-primary/15" />
            </div>
          </div>
          <div className="mt-2 grid flex-1 grid-cols-3 gap-3">
            <div className="col-span-2 flex flex-col gap-2 rounded-md border border-border/60 bg-background/60 p-3">
              <div className="h-3 w-3/4 rounded bg-border/80" />
              <div className="h-2 w-full rounded bg-border/50" />
              <div className="h-2 w-5/6 rounded bg-border/50" />
              <div className="mt-auto flex gap-2">
                <div className="h-6 w-20 rounded-md bg-primary/20" />
                <div className="h-6 w-16 rounded-md bg-border/60" />
              </div>
            </div>
            <div className="flex flex-col gap-2 rounded-md border border-border/60 bg-background/60 p-3">
              <div className="h-12 w-full rounded bg-border/50" />
              <div className="h-2 w-4/5 rounded bg-border/70" />
              <div className="h-2 w-2/3 rounded bg-border/50" />
            </div>
          </div>
        </div>

        {/* Figma 钉点评论气泡 */}
        {PINS.map((pin) => (
          <div
            key={pin.id}
            className="absolute z-10"
            style={{ left: pin.left, top: pin.top }}
          >
            <FigmaComment
              authorName={pin.authorName}
              avatarAlt={pin.authorName}
              avatarUrl={pin.avatarUrl}
              defaultOpen={pin.defaultOpen}
              message={pin.message}
              timestamp={pin.timestamp}
              width={pin.width}
              onOpenChange={(open) =>
                setOpenIds((prev) =>
                  prev[pin.id] === open ? prev : { ...prev, [pin.id]: open }
                )
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
}
