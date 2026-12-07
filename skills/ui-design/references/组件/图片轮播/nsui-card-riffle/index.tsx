// 来源: https://raw.githubusercontent.com/nikolas-sapa/ns-ui/main/registry/core/carousel-card-riffle/component.tsx | 许可: MIT (nikolas-sapa/ns-ui LICENSE)
// 移植改动: 将原作自定义颜色 token (bg-surface/text-ns-muted/ring-ns-accent) 映射为 shadcn 主题变量 (bg-card/text-muted-foreground/ring-ring)；去掉 min-h-screen 适配卡片舞台；保留原作 7 张引导卡并增设 24 张密集牌堆变体以展示压缩卡边与高速动态模糊。
"use client";

import { useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { RiffleEdge, type RiffleEdgeItem } from "./carousel-card-riffle";

type Mode = "onboarding" | "dense";

const MODES: readonly { key: Mode; label: string }[] = [
  { key: "onboarding", label: "默认 · 7 张引导卡" },
  { key: "dense", label: "厚牌堆 · 24 张压缩卡边" },
];

const STEPS: RiffleEdgeItem[] = [
  {
    id: "workspace",
    eyebrow: "Step 1 · Setup",
    title: "Name your workspace",
    description:
      "Pick a name your team will recognize — you can rename it later from settings.",
  },
  {
    id: "invite",
    eyebrow: "Step 2 · Team",
    title: "Invite teammates",
    description:
      "Add up to 10 people now by email; more can join anytime with an invite link.",
  },
  {
    id: "connect",
    eyebrow: "Step 3 · Data",
    title: "Connect a data source",
    description:
      "Link a database, spreadsheet, or API — the dashboard fills in once one is live.",
  },
  {
    id: "roles",
    eyebrow: "Step 4 · Access",
    title: "Set default roles",
    description:
      "New members land as Editors; change the default or set exceptions per person.",
  },
  {
    id: "notify",
    eyebrow: "Step 5 · Alerts",
    title: "Choose notification channels",
    description:
      "Route incidents to email, Slack, or both — quiet hours apply automatically.",
  },
  {
    id: "billing",
    eyebrow: "Step 6 · Plan",
    title: "Confirm your plan",
    description:
      "You're starting on the free tier; upgrade anytime as usage grows.",
  },
  {
    id: "review",
    eyebrow: "Step 7 · Review",
    title: "Review and finish",
    description:
      "Everything above can be changed later — this just gets the workspace live.",
  },
];

const DENSE_DECK: RiffleEdgeItem[] = Array.from({ length: 24 }, (_, i) => {
  const chapters = [
    ["Field Note", "Measure the edge", "Slow drags step card-by-card with a deterministic flip-past kick."],
    ["Field Note", "Riffle velocity", "Scrubbing past 14 cards/s switches discrete kicks into motion blur."],
    ["Field Note", "Thickness readout", "Each thin hairline represents one real card in the stack."],
    ["Field Note", "Release settle", "Letting go after a fast blur pass fires one clean arrival kick."],
  ] as const;
  const [cat, heading, body] = chapters[i % chapters.length];
  return {
    id: `note-${i + 1}`,
    eyebrow: `${cat} · #${String(i + 1).padStart(2, "0")}`,
    title: `${heading} (${i + 1}/24)`,
    description: body,
  };
});

export default function NsuiCardRiffleDemo() {
  const [mode, setMode] = useState<Mode>("onboarding");

  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      <VariantTabs items={MODES} value={mode} onChange={setMode} />

      <div className="w-full max-w-sm px-2">
        <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          {mode === "onboarding" ? "Onboarding" : "Archive · 24 Cards"}
        </p>
        <RiffleEdge
          key={mode}
          items={mode === "onboarding" ? STEPS : DENSE_DECK}
          defaultIndex={0}
          aria-label={mode === "onboarding" ? "Onboarding steps" : "Archive notes"}
        />
        <p className="mt-4 text-xs text-muted-foreground">
          Drag the edge on the right, scroll over it, or focus it and use arrow keys.
        </p>
      </div>
    </div>
  );
}
