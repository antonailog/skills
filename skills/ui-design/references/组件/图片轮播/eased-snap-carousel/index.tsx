// 来源: https://eased.dev/r/carousel.json | 许可: MIT (easedui/ui)
// 移植改动: 合并上游 eased-tokens / eased-motion / eased-gesture / eased-scroll-fade 依赖至同目录，CSS 变量统一加 --esc- 前缀并收窄在 .eased-snap-carousel-root，内置官方 Customer stories 演示并用 VariantTabs 切换拉伸胶囊点 / 进度条 / 居中循环三种形态
"use client";

import { useState, type ReactNode } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Carousel } from "./carousel";
import "./eased-snap-carousel.css";

type Variant = "dots" | "bar" | "center";

const VARIANTS: { key: Variant; label: string }[] = [
  { key: "dots", label: "弹性拉伸指示点" },
  { key: "bar", label: "进度条指示器" },
  { key: "center", label: "居中循环吸附" },
];

const STORIES = [
  {
    metric: "9 → 2 days",
    label: "to close the books each month",
    quote:
      "Reconciliation used to eat the first week of every month. Now the ledger is clean by the 2nd and finance spends that week on forecasting.",
    name: "Maya Okafor",
    role: "Controller, Fieldwork",
    hue: 22,
  },
  {
    metric: "€184k",
    label: "in duplicate payments caught in Q2",
    quote:
      "It flagged two invoices from the same supplier with different PO numbers on day one. That alone paid for the year.",
    name: "Jonas Weber",
    role: "Head of AP, Nordlicht",
    hue: 220,
  },
  {
    metric: "3.4×",
    label: "more invoices per person",
    quote:
      "We grew from 40 to 130 suppliers without hiring. Approvals happen in Slack and nobody chases signatures any more.",
    name: "Priya Raman",
    role: "Finance Ops Lead, Tidepool",
    hue: 155,
  },
  {
    metric: "41 min",
    label: "from receipt to approved expense",
    quote:
      "People snap a receipt and forget about it. Policy checks run before a manager ever sees it.",
    name: "Tomás Herrera",
    role: "CFO, Brightline Studio",
    hue: 280,
  },
  {
    metric: "0",
    label: "audit findings for the first time in four years",
    quote:
      "Every approval has a trail our auditors could follow without asking us a single question.",
    name: "Hana Sato",
    role: "VP Finance, Kumo Health",
    hue: 48,
  },
];

function InitialAvatar({ name, hue }: { name: string; hue: number }) {
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span
      aria-hidden
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white"
      style={{ backgroundColor: `oklch(55% 0.12 ${hue})` }}
    >
      {initials}
    </span>
  );
}

function DemoFrame({
  title,
  meta,
  children,
}: {
  title: string;
  meta: string;
  children: ReactNode;
}) {
  return (
    <div className="eased-snap-carousel-root flex w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border border-(--esc-line-subtle) bg-(--esc-surface) shadow-(--esc-shadow-resting)">
      <div className="flex items-center justify-between border-b border-(--esc-line-subtle) px-4 py-3">
        <span className="text-[13px] font-medium text-(--esc-text)">
          {title}
        </span>
        <span className="text-xs text-(--esc-text-muted) tabular-nums">
          {meta}
        </span>
      </div>
      {children}
    </div>
  );
}

export default function EasedSnapCarouselDemo() {
  const [variant, setVariant] = useState<Variant>("dots");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <DemoFrame title="Customer stories" meta={`${STORIES.length} teams`}>
        <div className="flex min-h-0 flex-1 flex-col py-4 [--carousel-inset:16px]">
          <Carousel
            key={variant}
            aria-label="Customer stories"
            slideSize={variant === "center" ? "min(76%, 20rem)" : "min(85%, 22rem)"}
            align={variant === "center" ? "center" : "start"}
            indicator={variant === "bar" ? "bar" : "dots"}
            loop={variant === "center"}
            className="min-h-0 flex-1"
            slideClassName="flex"
          >
            {STORIES.map((s) => (
              <figure
                key={s.name}
                className="flex w-full flex-col rounded-[10px] border border-(--esc-line-subtle) bg-(--esc-surface-sunken) p-4 select-none"
              >
                <p className="text-2xl leading-tight font-semibold tracking-[-0.02em] text-(--esc-text) tabular-nums">
                  {s.metric}
                </p>
                <p className="mt-0.5 text-[13px] text-(--esc-text-muted)">
                  {s.label}
                </p>
                <blockquote className="mt-4 line-clamp-5 text-sm leading-relaxed text-pretty text-(--esc-text-secondary)">
                  “{s.quote}”
                </blockquote>
                <figcaption className="mt-auto flex items-center gap-2.5 pt-4">
                  <InitialAvatar name={s.name} hue={s.hue} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[13px] font-medium text-(--esc-text)">
                      {s.name}
                    </span>
                    <span className="truncate text-xs text-(--esc-text-muted)">
                      {s.role}
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </Carousel>
        </div>
      </DemoFrame>
    </div>
  );
}
