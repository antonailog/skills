// 来源: https://ui.ssych.com/library/ticker-tape (https://ui.ssych.com/r/ticker-tape.json) | 许可证: MIT (savvasicevs/ssych-ui)
// 移植改动: 将 --chart-up / --chart-down 涨跌语义色收入带前缀的 ticker-tape.css（兼容暗色终端与页面明暗切换）；通过 renderIcon 提供离线矢量标的图标；新增可选 autoPlay 属性以便在 VariantTabs 中对比原作「悬停启动·按住锁停」与「持续滚屏·悬停减速停」两种交互模式。

import { useState, type ReactNode } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { TickerTape } from "./ticker-tape";

const VARIANTS = [
  { key: "continuous", label: "暗色终端（持续滚屏）" },
  { key: "pointed", label: "原作模式（悬停启动）" },
  { key: "light", label: "随主题适配" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

function renderSymbolIcon(symbol: string, size: number): ReactNode {
  switch (symbol) {
    case "BTC":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="7" fill="#f7931a" />
          <path
            d="M6.2 4.5h2.5c1.1 0 1.8.6 1.8 1.5 0 .7-.4 1.2-1 1.4.8.2 1.3.8 1.3 1.6 0 1.1-.8 1.8-2.1 1.8H6.2V4.5zm1.3 2.6h1c.5 0 .8-.3.8-.7s-.3-.7-.8-.7h-1v1.4zm0 2.6h1.2c.6 0 .9-.3.9-.8s-.3-.8-.9-.8H7.5v1.6z"
            fill="#fff"
          />
        </svg>
      );
    case "ETH":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="7" fill="#627eea" />
          <path d="M8 2.8L4.9 8.1 8 9.9l3.1-1.8L8 2.8z" fill="#fff" />
          <path
            d="M8 10.7L4.9 8.9 8 13.2l3.1-4.3L8 10.7z"
            fill="#fff"
            fillOpacity="0.72"
          />
        </svg>
      );
    case "NVDA":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <rect width="14" height="14" x="1" y="1" rx="3.5" fill="#76b900" />
          <path
            d="M4 8.2c1.4-2 3.3-2.9 5.5-2.6 1.2.2 2.1.8 2.6 1.6-.9 1.6-2.5 2.7-4.6 2.8-1.5.1-2.7-.5-3.5-1.8zm2.3.1c.6.6 1.5.9 2.4.7.8-.2 1.4-.6 1.8-1.1-.7-.5-1.6-.8-2.6-.6-.7.1-1.2.5-1.6 1z"
            fill="#fff"
          />
        </svg>
      );
    case "AAPL":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="7" fill="#52525b" />
          <path
            d="M9.4 4.2c.3-.4.5-.9.5-1.4-.5 0-1 .3-1.4.7-.3.3-.5.8-.4 1.3.5 0 1-.2 1.3-.6zm1.5 5.4c-.3.7-.7 1.4-1.3 1.4-.5 0-.7-.3-1.3-.3-.6 0-.8.3-1.3.3-.6 0-1-.7-1.4-1.5-.7-1.2-.8-2.9.2-3.7.5-.4 1.1-.5 1.6-.3.4.1.7.3.9.3.2 0 .6-.2 1.1-.3.6-.1 1.2.1 1.6.6-.9.6-.8 1.9.1 2.4-.1.4-.1.8-.2 1.1z"
            fill="#fff"
          />
        </svg>
      );
    case "SPY":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <rect width="14" height="14" x="1" y="1" rx="3.5" fill="#2563eb" />
          <path
            d="M3.5 10.8L6.5 7.6 8.8 9.4 12.5 5.2"
            fill="none"
            stroke="#fff"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "TAO":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="7" fill="#18181b" stroke="#52525b" strokeWidth="1" />
          <path
            d="M4.5 5.6h7M8 5.6v5.2c0 .6.4 1 1 1"
            fill="none"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "SOL":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <defs>
            <linearGradient id="ssych-sol" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9945ff" />
              <stop offset="100%" stopColor="#14f195" />
            </linearGradient>
          </defs>
          <circle cx="8" cy="8" r="7" fill="url(#ssych-sol)" />
          <path
            d="M4.8 5.6h5.5l.9-1H5.7l-.9 1zm0 2.9h5.5l.9-1H5.7l-.9 1zm6.4 1.9H5.7l-.9 1h5.5l.9-1z"
            fill="#09090b"
          />
        </svg>
      );
    case "AMZN":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <rect width="14" height="14" x="1" y="1" rx="3.5" fill="#f59e0b" />
          <path
            d="M4.2 9.4c2.2 1.5 5.3 1.5 7.5.1M10.4 8.8l1.6.5-.5 1.5"
            fill="none"
            stroke="#111827"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "MSFT":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <rect x="2" y="2" width="5.5" height="5.5" rx="0.8" fill="#f25022" />
          <rect x="8.5" y="2" width="5.5" height="5.5" rx="0.8" fill="#7fba00" />
          <rect x="2" y="8.5" width="5.5" height="5.5" rx="0.8" fill="#00a4ef" />
          <rect x="8.5" y="8.5" width="5.5" height="5.5" rx="0.8" fill="#ffb900" />
        </svg>
      );
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <rect width="14" height="14" x="1" y="1" rx="3.5" fill="#dc2626" />
          <path
            d="M3.5 9.5l2.2-3 2.1 2.2 2.2-3.5 2.5 4.3"
            fill="none"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export default function SsychTickerTapeDemo() {
  const [variant, setVariant] = useState<VariantKey>("continuous");

  const isDarkTerminal = variant !== "light";

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      </div>

      <div
        className={
          isDarkTerminal
            ? "ssych-ticker-tape-dark flex min-h-[168px] w-full flex-col items-center justify-center gap-4 rounded-xl border border-white/10 bg-[#080b12] px-4 py-6 shadow-sm"
            : "flex min-h-[168px] w-full flex-col items-center justify-center gap-4 rounded-xl border bg-background px-4 py-6"
        }
      >
        <div className="flex w-full max-w-[560px] items-center justify-between px-2 text-[11px]">
          <span
            className={
              isDarkTerminal
                ? "inline-flex items-center gap-1.5 font-mono uppercase tracking-wider text-white/60"
                : "inline-flex items-center gap-1.5 font-mono uppercase tracking-wider text-muted-foreground"
            }
          >
            <span className="size-1.5 rounded-full bg-emerald-400" />
            MARKET TAPE · 24H
          </span>
          <span
            className={
              isDarkTerminal
                ? "text-white/45"
                : "text-muted-foreground"
            }
          >
            {variant === "continuous"
              ? "悬停平滑刹停 · 按住标的其余淡出"
              : "移入平滑启动 · 按住或聚焦标的锁停"}
          </span>
        </div>

        <TickerTape
          key={variant}
          renderIcon={renderSymbolIcon}
          autoPlay={variant === "continuous"}
        />
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Web Animations 合成器匀速循环 + 0.12s 指数平滑起停；按住或键盘 Tab 聚焦任一标的将锁停纸带并淡化其余标的
      </p>
    </div>
  );
}
