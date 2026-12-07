// 来源：https://rosepinetheme.com/palette/ （@rose-pine/palette v4.0.1 Dawn & Main）｜许可证：MIT
// 移植说明：将 Rosé Pine Dawn（浅色淡桃奶白）与 Main（深色暗梅紫）双模 CSS 变量隔离在 Demo 容器作用域内（不改全局主题）；呈现雾粉松绿低饱和色阶、文艺创作台浅/深双模对照与实时 WCAG 2.1 对比度计算。

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Layers,
  Moon,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  XCircle,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./theme.css";

type Mode = "light" | "dark";
type ViewKey = "dual" | "palette" | "contrast";
type StatusKey = "success" | "warning" | "error" | "info";
type CodeFmt = "both" | "hex" | "oklch";

interface TokenItem {
  varName: string;
  label: string;
  m3Role: string;
  lightHex: string;
  lightOklch: string;
  darkHex: string;
  darkOklch: string;
}

const VIEWS = [
  { key: "dual", label: "浅/深双模对照" },
  { key: "palette", label: "雾粉色阶与 Token" },
  { key: "contrast", label: "WCAG 对比度矩阵" },
] as const;

const SIGNATURE_SWATCHES = [
  { step: "Dawn", hex: "#faf4ed", oklch: "oklch(0.970 0.011 71.9)" },
  { step: "Surface", hex: "#fffaf3", oklch: "oklch(0.987 0.011 76.6)" },
  { step: "Overlay", hex: "#f2e9e1", oklch: "oklch(0.939 0.015 64.3)" },
  { step: "Pine", hex: "#286983", oklch: "oklch(0.491 0.077 228.0)" },
  { step: "Love", hex: "#9e4962", oklch: "oklch(0.520 0.116 3.4)" },
  { step: "Main", hex: "#191724", oklch: "oklch(0.213 0.025 291.1)" },
  { step: "M-Surf", hex: "#1f1d2e", oklch: "oklch(0.241 0.032 289.1)" },
  { step: "M-Text", hex: "#e0def4", oklch: "oklch(0.909 0.030 290.0)" },
  { step: "Rose", hex: "#ebbcba", oklch: "oklch(0.836 0.054 21.1)" },
  { step: "Foam", hex: "#9ccfd8", oklch: "oklch(0.822 0.054 209.6)" },
  { step: "Gold", hex: "#f6c177", oklch: "oklch(0.843 0.110 74.6)" },
  { step: "Iris", hex: "#c4a7e7", oklch: "oklch(0.776 0.095 305.0)" },
];

const TOKENS: TokenItem[] = [
  { varName: "--background", label: "Background (Base)", m3Role: "surface", lightHex: "#faf4ed", lightOklch: "oklch(0.970 0.011 71.9)", darkHex: "#191724", darkOklch: "oklch(0.213 0.025 291.1)" },
  { varName: "--foreground", label: "Foreground (Text)", m3Role: "on-surface", lightHex: "#575279", lightOklch: "oklch(0.460 0.063 289.6)", darkHex: "#e0def4", darkOklch: "oklch(0.909 0.030 290.0)" },
  { varName: "--card", label: "Card (Surface)", m3Role: "surface-container-low", lightHex: "#fffaf3", lightOklch: "oklch(0.987 0.011 76.6)", darkHex: "#1f1d2e", darkOklch: "oklch(0.241 0.032 289.1)" },
  { varName: "--card-foreground", label: "Card Fg", m3Role: "on-surface", lightHex: "#464261", lightOklch: "oklch(0.396 0.052 289.7)", darkHex: "#e0def4", darkOklch: "oklch(0.909 0.030 290.0)" },
  { varName: "--primary", label: "Primary (Pine / Rose)", m3Role: "primary", lightHex: "#286983", lightOklch: "oklch(0.491 0.077 228.0)", darkHex: "#ebbcba", darkOklch: "oklch(0.836 0.054 21.1)" },
  { varName: "--primary-foreground", label: "Primary Fg", m3Role: "on-primary", lightHex: "#fffaf3", lightOklch: "oklch(0.987 0.011 76.6)", darkHex: "#191724", darkOklch: "oklch(0.213 0.025 291.1)" },
  { varName: "--secondary", label: "Secondary (Overlay)", m3Role: "secondary-container", lightHex: "#f2e9e1", lightOklch: "oklch(0.939 0.015 64.3)", darkHex: "#26233a", darkOklch: "oklch(0.271 0.042 289.2)" },
  { varName: "--secondary-foreground", label: "Secondary Fg", m3Role: "on-secondary", lightHex: "#575279", lightOklch: "oklch(0.460 0.063 289.6)", darkHex: "#e0def4", darkOklch: "oklch(0.909 0.030 290.0)" },
  { varName: "--muted", label: "Muted", m3Role: "surface-container-high", lightHex: "#f2e9e1", lightOklch: "oklch(0.939 0.015 64.3)", darkHex: "#21202e", darkOklch: "oklch(0.251 0.026 287.6)" },
  { varName: "--muted-foreground", label: "Muted Fg (Subtle)", m3Role: "on-surface-variant", lightHex: "#6b6782", lightOklch: "oklch(0.527 0.042 291.7)", darkHex: "#9a96b5", darkOklch: "oklch(0.687 0.045 291.1)" },
  { varName: "--accent", label: "Accent (Highlight)", m3Role: "tertiary-container", lightHex: "#e9e0ee", lightOklch: "oklch(0.918 0.021 313.8)", darkHex: "#2d2a42", darkOklch: "oklch(0.300 0.043 289.3)" },
  { varName: "--accent-foreground", label: "Accent Fg", m3Role: "on-tertiary", lightHex: "#575279", lightOklch: "oklch(0.460 0.063 289.6)", darkHex: "#e0def4", darkOklch: "oklch(0.909 0.030 290.0)" },
  { varName: "--border", label: "Border", m3Role: "outline-variant", lightHex: "#dfdad9", lightOklch: "oklch(0.892 0.006 31.1)", darkHex: "#403d52", darkOklch: "oklch(0.372 0.036 291.1)" },
  { varName: "--input", label: "Input", m3Role: "outline", lightHex: "#cecacd", lightOklch: "oklch(0.843 0.006 334.0)", darkHex: "#524f67", darkOklch: "oklch(0.440 0.039 290.4)" },
  { varName: "--ring", label: "Focus Ring", m3Role: "focus", lightHex: "#286983", lightOklch: "oklch(0.491 0.077 228.0)", darkHex: "#ebbcba", darkOklch: "oklch(0.836 0.054 21.1)" },
  { varName: "--destructive", label: "Destructive (Love)", m3Role: "error", lightHex: "#9e4962", lightOklch: "oklch(0.520 0.116 3.4)", darkHex: "#eb6f92", darkOklch: "oklch(0.698 0.156 4.2)" },
  { varName: "--destructive-foreground", label: "Destructive Fg", m3Role: "on-error", lightHex: "#fffaf3", lightOklch: "oklch(0.987 0.011 76.6)", darkHex: "#191724", darkOklch: "oklch(0.213 0.025 291.1)" },
  { varName: "--success", label: "Success (Pine / Foam)", m3Role: "semantic.success", lightHex: "#286983", lightOklch: "oklch(0.491 0.077 228.0)", darkHex: "#9ccfd8", darkOklch: "oklch(0.822 0.054 209.6)" },
  { varName: "--success-subtle", label: "Success Subtle", m3Role: "success-container", lightHex: "#e3f0f2", lightOklch: "oklch(0.946 0.014 207.9)", darkHex: "#202d36", darkOklch: "oklch(0.289 0.024 238.9)" },
  { varName: "--success-subtle-foreground", label: "Success Subtle Fg", m3Role: "on-success-container", lightHex: "#1c4d61", lightOklch: "oklch(0.396 0.062 228.4)", darkHex: "#c4e5eb", darkOklch: "oklch(0.900 0.036 209.8)" },
  { varName: "--warning", label: "Warning (Gold)", m3Role: "semantic.warning", lightHex: "#985e10", lightOklch: "oklch(0.535 0.113 66.7)", darkHex: "#f6c177", darkOklch: "oklch(0.843 0.110 74.6)" },
  { varName: "--warning-subtle", label: "Warning Subtle", m3Role: "warning-container", lightHex: "#f9efd9", lightOklch: "oklch(0.954 0.031 86.5)", darkHex: "#342a22", darkOklch: "oklch(0.294 0.020 60.5)" },
  { varName: "--warning-subtle-foreground", label: "Warning Subtle Fg", m3Role: "on-warning-container", lightHex: "#6b4008", lightOklch: "oklch(0.414 0.088 65.8)", darkHex: "#fbe0b5", darkOklch: "oklch(0.918 0.063 79.3)" },
  { varName: "--error-subtle", label: "Error Subtle", m3Role: "error-container", lightHex: "#f7e6eb", lightOklch: "oklch(0.940 0.020 357.6)", darkHex: "#361f2b", darkOklch: "oklch(0.274 0.040 347.5)" },
  { varName: "--error-subtle-foreground", label: "Error Subtle Fg", m3Role: "on-error-container", lightHex: "#733045", lightOklch: "oklch(0.408 0.097 2.7)", darkHex: "#f6b4c7", darkOklch: "oklch(0.836 0.080 0.1)" },
  { varName: "--info", label: "Info (Iris)", m3Role: "semantic.info", lightHex: "#6e5a8c", lightOklch: "oklch(0.508 0.081 302.0)", darkHex: "#c4a7e7", darkOklch: "oklch(0.776 0.095 305.0)" },
  { varName: "--info-subtle", label: "Info Subtle", m3Role: "info-container", lightHex: "#efeaf5", lightOklch: "oklch(0.944 0.016 306.4)", darkHex: "#2b243b", darkOklch: "oklch(0.279 0.043 297.6)" },
  { varName: "--info-subtle-foreground", label: "Info Subtle Fg", m3Role: "on-info-container", lightHex: "#4c3b66", lightOklch: "oklch(0.390 0.074 301.3)", darkHex: "#e0d0f5", darkOklch: "oklch(0.882 0.053 304.9)" },
  { varName: "--sidebar", label: "Sidebar", m3Role: "sidebar-surface", lightHex: "#f4ede8", lightOklch: "oklch(0.950 0.010 58.2)", darkHex: "#1f1d2e", darkOklch: "oklch(0.241 0.032 289.1)" },
  { varName: "--chart-1", label: "Chart 1 (Pine / Rose)", m3Role: "series-1", lightHex: "#286983", lightOklch: "oklch(0.491 0.077 228.0)", darkHex: "#ebbcba", darkOklch: "oklch(0.836 0.054 21.1)" },
  { varName: "--chart-2", label: "Chart 2 (Love / Foam)", m3Role: "series-2", lightHex: "#b4637a", lightOklch: "oklch(0.599 0.107 2.7)", darkHex: "#9ccfd8", darkOklch: "oklch(0.822 0.054 209.6)" },
  { varName: "--chart-3", label: "Chart 3 (Iris)", m3Role: "series-3", lightHex: "#907aa9", lightOklch: "oklch(0.617 0.074 305.7)", darkHex: "#c4a7e7", darkOklch: "oklch(0.776 0.095 305.0)" },
  { varName: "--chart-4", label: "Chart 4 (Gold)", m3Role: "series-4", lightHex: "#ea9d34", lightOklch: "oklch(0.755 0.146 69.7)", darkHex: "#f6c177", darkOklch: "oklch(0.843 0.110 74.6)" },
  { varName: "--chart-5", label: "Chart 5 (Foam / Love)", m3Role: "series-5", lightHex: "#56949f", lightOklch: "oklch(0.629 0.066 210.1)", darkHex: "#eb6f92", darkOklch: "oklch(0.698 0.156 4.2)" },
];

const TOKEN_MAP = Object.fromEntries(TOKENS.map((t) => [t.varName, t])) as Record<string, TokenItem>;

const AUDIT_PAIRS: { label: string; fg: string; bg: string }[] = [
  { label: "正文 / Base 画布", fg: "--foreground", bg: "--background" },
  { label: "次要文字 / Base", fg: "--muted-foreground", bg: "--background" },
  { label: "主按钮 / Pine·Rose", fg: "--primary-foreground", bg: "--primary" },
  { label: "主色 / Base 画布", fg: "--primary", bg: "--background" },
  { label: "卡片正文 / Surface", fg: "--card-foreground", bg: "--card" },
  { label: "强调文字 / Highlight", fg: "--accent-foreground", bg: "--accent" },
  { label: "危险文字 / Love", fg: "--destructive-foreground", bg: "--destructive" },
  { label: "成功提示 / Foam 浅底", fg: "--success-subtle-foreground", bg: "--success-subtle" },
  { label: "警告提示 / Gold 浅底", fg: "--warning-subtle-foreground", bg: "--warning-subtle" },
  { label: "错误提示 / Love 浅底", fg: "--error-subtle-foreground", bg: "--error-subtle" },
  { label: "信息提示 / Iris 浅底", fg: "--info-subtle-foreground", bg: "--info-subtle" },
];

const CHART_DATA = [
  { label: "随笔", value: 86, varName: "--chart-1" },
  { label: "播客", value: 74, varName: "--chart-2" },
  { label: "书摘", value: 62, varName: "--chart-3" },
  { label: "灵感", value: 49, varName: "--chart-4" },
  { label: "归档", value: 36, varName: "--chart-5" },
];

const STATUS_META: Record<StatusKey, { label: string; title: string; detail: string; Icon: typeof CheckCircle2 }> = {
  success: { label: "已存", title: "Dawn / Main 15 角色就绪", detail: "浅色松青 #286983、深色干枯玫瑰 #EBBCBA 全通过 AA。", Icon: CheckCircle2 },
  warning: { label: "待审", title: "播客音频章节未校对", detail: "第 14 期转写稿还有 2 处时间戳等待确认。", Icon: AlertTriangle },
  error: { label: "失败", title: "RSS 订阅推送超时", detail: "目标站点未响应，已保留本地 Markdown 备份。", Icon: XCircle },
  info: { label: "诗意", title: "莫兰迪雾粉与北欧松木", detail: "低饱和暗梅紫与淡桃奶白适合长文与知识创作。", Icon: Info },
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function wcagLevel(ratio: number): "AAA" | "AA" | "AA-L" | "Fail" {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA-L";
  return "Fail";
}

function WcagBadge({ ratio }: { ratio: number }) {
  const level = wcagLevel(ratio);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
        level === "AAA"
          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
          : level === "AA"
            ? "bg-sky-500/15 text-sky-700 dark:text-sky-300"
            : level === "AA-L"
              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
              : "bg-red-500/15 text-red-700 dark:text-red-300",
      )}
    >
      {ratio.toFixed(2)}:1 · {level}
    </span>
  );
}

interface MiniAppProps {
  mode: Mode;
  activeNav: number;
  onNavChange: (i: number) => void;
  activeStatus: StatusKey;
  onStatusChange: (s: StatusKey) => void;
  activeBar: number;
  onBarChange: (i: number) => void;
  noteTitle: string;
  onNoteTitleChange: (v: string) => void;
  zenMode: boolean;
  onZenModeChange: (v: boolean) => void;
  publishCount: number;
  onPublish: () => void;
}

function RosePineMini({
  mode,
  activeNav,
  onNavChange,
  activeStatus,
  onStatusChange,
  activeBar,
  onBarChange,
  noteTitle,
  onNoteTitleChange,
  zenMode,
  onZenModeChange,
  publishCount,
  onPublish,
}: MiniAppProps) {
  const status = STATUS_META[activeStatus];
  const StatusIcon = status.Icon;
  const navItems = ["笔记", "播客", "专栏"];

  return (
    <div
      className={cn(
        mode === "light" ? "pal-rose-pine-dawn-main-light" : "pal-rose-pine-dawn-main-dark",
        "flex h-full min-w-0 flex-col bg-background text-foreground",
      )}
    >
      <div
        className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-1.5"
        style={{ backgroundColor: "var(--sidebar)", borderColor: "var(--sidebar-border)" }}
      >
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            {mode === "light" ? <Sun className="size-2.5" /> : <Moon className="size-2.5" />}
            {mode === "light" ? "Dawn #FAF4ED" : "Main #191724"}
          </span>
          <div className="flex items-center gap-0.5">
            {navItems.map((item, idx) => (
              <button
                key={item}
                type="button"
                onClick={() => onNavChange(idx)}
                className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors"
                style={{
                  backgroundColor: activeNav === idx ? "var(--accent)" : "transparent",
                  color: activeNav === idx ? "var(--accent-foreground)" : "var(--muted-foreground)",
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPublish}
            className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            发布手记
          </button>
          <button
            type="button"
            onClick={() => onStatusChange("error")}
            className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium"
            style={{ backgroundColor: "var(--destructive)", color: "var(--destructive-foreground)" }}
          >
            撤回
          </button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[1.12fr_0.88fr] gap-2.5 p-2.5">
        <div className="flex min-h-0 flex-col gap-2">
          <div
            className="flex flex-1 flex-col justify-between rounded-lg border p-2.5"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--card-foreground)" }}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[10px] font-medium" style={{ color: "var(--muted-foreground)" }}>
                  创作沉淀分布 · {navItems[activeNav]}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-lg font-semibold tracking-tight tabular-nums">14,820 字</span>
                  <span
                    className="rounded px-1 text-[10px] font-medium"
                    style={{ backgroundColor: "var(--success-subtle)", color: "var(--success-subtle-foreground)" }}
                  >
                    连续 12 天
                  </span>
                </div>
              </div>
              <span
                className="rounded border px-1.5 py-0.5 font-mono text-[10px]"
                style={{ backgroundColor: "var(--muted)", borderColor: "var(--border)", color: "var(--muted-foreground)" }}
              >
                {CHART_DATA[activeBar].label}
              </span>
            </div>

            <div className="mt-2 flex h-[92px] items-end gap-2 pt-2">
              {CHART_DATA.map((d, i) => {
                const selected = i === activeBar;
                return (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() => onBarChange(i)}
                    className="flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-1"
                  >
                    <span
                      className="text-[9px] tabular-nums"
                      style={{ color: selected ? "var(--foreground)" : "var(--muted-foreground)" }}
                    >
                      {d.value}%
                    </span>
                    <div
                      className="w-full rounded-t transition-all"
                      style={{
                        height: `${Math.round((d.value / 95) * 60)}px`,
                        backgroundColor: `var(${d.varName})`,
                        outline: selected ? "2px solid var(--ring)" : "none",
                        outlineOffset: "1px",
                      }}
                    />
                    <span className="text-[9px]" style={{ color: "var(--muted-foreground)" }}>
                      {d.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="rounded-lg border p-2"
            style={{
              backgroundColor: `var(--${activeStatus}-subtle)`,
              borderColor: "var(--border)",
              color: `var(--${activeStatus}-subtle-foreground)`,
            }}
          >
            <div className="flex items-start gap-2">
              <StatusIcon className="mt-0.5 size-3.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold leading-tight">{status.title}</div>
                <div className="mt-0.5 text-[10px] leading-snug opacity-90">{status.detail}</div>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {(["success", "warning", "error", "info"] as StatusKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => onStatusChange(k)}
                  className="cursor-pointer rounded px-1.5 py-0.5 text-[10px] font-medium"
                  style={{
                    backgroundColor: activeStatus === k ? `var(--${k})` : "var(--card)",
                    color: activeStatus === k ? `var(--${k}-foreground)` : "var(--card-foreground)",
                    border: "1px solid var(--border)",
                  }}
                >
                  {STATUS_META[k].label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          className="flex flex-col justify-between rounded-lg border p-2.5"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--card-foreground)" }}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold">手记排印设置</span>
              <span
                className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                style={{ backgroundColor: "var(--secondary)", color: "var(--secondary-foreground)" }}
              >
                {mode === "light" ? "Pine" : "Rose"}
              </span>
            </div>

            <label className="block space-y-1">
              <span className="text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                专栏标题（焦点环 --ring）
              </span>
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => onNoteTitleChange(e.target.value)}
                className="w-full rounded-md border px-2 py-1 text-[11px] outline-none focus:ring-2"
                style={{
                  backgroundColor: "var(--background)",
                  borderColor: "var(--input)",
                  color: "var(--foreground)",
                  // @ts-expect-error Tailwind ring var
                  "--tw-ring-color": "var(--ring)",
                }}
              />
            </label>

            <div
              className="flex items-center justify-between rounded-md border px-2 py-1.5"
              style={{ backgroundColor: "var(--muted)", borderColor: "var(--border)" }}
            >
              <div className="leading-tight">
                <div className="text-[10px] font-medium">专注阅读氛围</div>
                <div className="text-[9px]" style={{ color: "var(--muted-foreground)" }}>
                  雾粉低饱和 · 诗意克制
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={zenMode}
                onClick={() => onZenModeChange(!zenMode)}
                className="relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full transition-colors"
                style={{ backgroundColor: zenMode ? "var(--primary)" : "var(--input)" }}
              >
                <span
                  className={cn(
                    "inline-block size-3 rounded-full transition-transform",
                    zenMode ? "translate-x-3.5" : "translate-x-0.5",
                  )}
                  style={{ backgroundColor: zenMode ? "var(--primary-foreground)" : "var(--background)" }}
                />
              </button>
            </div>
          </div>

          <div className="mt-2 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onPublish}
                className="flex-1 cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
              >
                归档发布{publishCount > 0 ? ` (${publishCount})` : ""}
              </button>
              <button
                type="button"
                onClick={() => onNoteTitleChange("松木与暮色观察笔记")}
                className="cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: "var(--secondary)",
                  borderColor: "var(--border)",
                  color: "var(--secondary-foreground)",
                }}
              >
                重置
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1 pt-1">
              {[
                { k: "Base", v: "--background" },
                { k: "Surf", v: "--card" },
                { k: "Over", v: "--secondary" },
                { k: "Main", v: "--primary" },
              ].map((s) => (
                <div
                  key={s.k}
                  className="flex items-center gap-1 rounded border px-1 py-0.5 text-[9px]"
                  style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
                >
                  <span
                    className="size-2 shrink-0 rounded-xs border"
                    style={{ backgroundColor: `var(${s.v})`, borderColor: "var(--input)" }}
                  />
                  <span className="truncate">{s.k}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RosePineDawnMainDemo() {
  const [view, setView] = useState<ViewKey>("dual");
  const [codeFmt, setCodeFmt] = useState<CodeFmt>("both");
  const [paletteMode, setPaletteMode] = useState<Mode>("light");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [activeNav, setActiveNav] = useState(0);
  const [activeStatus, setActiveStatus] = useState<StatusKey>("success");
  const [activeBar, setActiveBar] = useState(0);
  const [noteTitle, setNoteTitle] = useState("松木与暮色观察笔记");
  const [zenMode, setZenMode] = useState(true);
  const [publishCount, setPublishCount] = useState(0);

  const [pairMode, setPairMode] = useState<Mode>("dark");
  const [pairFg, setPairFg] = useState("--primary-foreground");
  const [pairBg, setPairBg] = useState("--primary");

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1400);
  };

  const quickAudits = useMemo(() => {
    const pick = [
      { label: "正文", fg: "--foreground", bg: "--background" },
      { label: "主钮", fg: "--primary-foreground", bg: "--primary" },
      { label: "次文", fg: "--muted-foreground", bg: "--background" },
      { label: "错误", fg: "--destructive-foreground", bg: "--destructive" },
    ];
    return pick.map((p) => {
      const f = TOKEN_MAP[p.fg];
      const b = TOKEN_MAP[p.bg];
      return {
        label: p.label,
        light: contrastRatio(f.lightHex, b.lightHex),
        dark: contrastRatio(f.darkHex, b.darkHex),
      };
    });
  }, []);

  const customPair = useMemo(() => {
    const f = TOKEN_MAP[pairFg] ?? TOKENS[1];
    const b = TOKEN_MAP[pairBg] ?? TOKENS[0];
    const fgHex = pairMode === "light" ? f.lightHex : f.darkHex;
    const bgHex = pairMode === "light" ? b.lightHex : b.darkHex;
    return { fgHex, bgHex, ratio: contrastRatio(fgHex, bgHex) };
  }, [pairMode, pairFg, pairBg]);

  const copyAllCss = () => {
    const lines = [
      ":root {",
      ...TOKENS.map((t) => `  ${t.varName}: ${t.lightHex}; /* ${t.lightOklch} */`),
      "}",
      ".dark {",
      ...TOKENS.map((t) => `  ${t.varName}: ${t.darkHex}; /* ${t.darkOklch} */`),
      "}",
    ].join("\n");
    void copyText("all-css", lines);
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-3.5 py-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-1">
              <span className="size-4 rounded-full border border-stone-300 bg-[#faf4ed]" />
              <span className="size-4 rounded-full border border-rose-300 bg-[#ebbcba]" />
              <span className="size-4 rounded-full border border-slate-700 bg-[#191724]" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">Rosé Pine · Dawn / Main 雾粉松绿</div>
              <div className="text-[10px] text-muted-foreground">@rose-pine/palette v4.0.1 · 15 角色 · MIT</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Rosé Pine 配色视图" />
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-md border bg-background p-0.5 text-[11px]">
            {(
              [
                { k: "both", l: "HEX+OKLCH" },
                { k: "hex", l: "HEX" },
                { k: "oklch", l: "OKLCH" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.k}
                type="button"
                onClick={() => setCodeFmt(opt.k)}
                className={cn(
                  "cursor-pointer rounded px-1.5 py-0.5 font-medium transition-colors",
                  codeFmt === opt.k ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {opt.l}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={copyAllCss}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border bg-background px-2 text-[11px] font-medium hover:bg-muted"
          >
            {copiedKey === "all-css" ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
            {copiedKey === "all-css" ? "已复制 CSS" : "复制 CSS"}
          </button>
        </div>
      </header>

      {view === "dual" && (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b bg-background px-3.5 py-2">
            <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto no-scrollbar">
              {SIGNATURE_SWATCHES.map((sw) => {
                const isCopied = copiedKey === `sw-${sw.step}`;
                const val = codeFmt === "oklch" ? sw.oklch : sw.hex;
                return (
                  <button
                    key={sw.step}
                    type="button"
                    onClick={() => copyText(`sw-${sw.step}`, val)}
                    title={`点击复制 ${sw.step} ${sw.hex}`}
                    className="flex min-w-[70px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-md border bg-card text-left transition-transform hover:-translate-y-0.5"
                  >
                    <div className="h-5 w-full border-b" style={{ backgroundColor: sw.hex }} />
                    <div className="px-1.5 py-1 leading-tight">
                      <div className="flex items-center justify-between text-[9px] font-semibold">
                        <span>{sw.step}</span>
                        {isCopied && <Check className="size-2.5 text-emerald-600" />}
                      </div>
                      {(codeFmt === "both" || codeFmt === "hex") && (
                        <div className="font-mono text-[9px] text-muted-foreground">{sw.hex}</div>
                      )}
                      {(codeFmt === "both" || codeFmt === "oklch") && (
                        <div className="truncate font-mono text-[8px] text-muted-foreground/85">
                          {sw.oklch.replace("oklch(", "").replace(")", "")}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setView("contrast")}
              className="hidden shrink-0 cursor-pointer flex-col gap-1 rounded-lg border bg-muted/35 px-2.5 py-1.5 text-left transition-colors hover:bg-muted/60 lg:flex"
            >
              <div className="flex items-center gap-1 text-[10px] font-semibold">
                <ShieldCheck className="size-3 text-emerald-600" />
                WCAG 2.1 实算（全量 AA+）
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10px] tabular-nums">
                {quickAudits.map((q) => (
                  <div key={q.label} className="flex items-center justify-between gap-1.5">
                    <span className="text-muted-foreground">{q.label}</span>
                    <span className="font-mono font-medium">
                      L {q.light.toFixed(1)} · D {q.dark.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            </button>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-2 divide-x overflow-hidden">
            <RosePineMini
              mode="light"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              noteTitle={noteTitle}
              onNoteTitleChange={setNoteTitle}
              zenMode={zenMode}
              onZenModeChange={setZenMode}
              publishCount={publishCount}
              onPublish={() => setPublishCount((c) => c + 1)}
            />
            <RosePineMini
              mode="dark"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              noteTitle={noteTitle}
              onNoteTitleChange={setNoteTitle}
              zenMode={zenMode}
              onZenModeChange={setZenMode}
              publishCount={publishCount}
              onPublish={() => setPublishCount((c) => c + 1)}
            />
          </div>
        </div>
      )}

      {view === "palette" && (
        <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-muted-foreground" />
              <span className="text-xs font-semibold">Base → Surface → Overlay 层级与 Pine / Rose / Foam / Iris 语义（点击复制）</span>
            </div>
            <div className="inline-flex rounded-md border bg-muted/40 p-0.5 text-[11px]">
              {(["light", "dark"] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaletteMode(m)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 font-medium",
                    paletteMode === m ? "bg-background shadow-2xs" : "text-muted-foreground",
                  )}
                >
                  {m === "light" ? <Sun className="size-3" /> : <Moon className="size-3" />}
                  {m === "light" ? "浅色 Dawn" : "深色 Main"}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4 grid grid-cols-6 gap-2 sm:grid-cols-12">
            {SIGNATURE_SWATCHES.map((sw) => (
              <button
                key={sw.step}
                type="button"
                onClick={() => copyText(`sig-${sw.step}`, `${sw.hex} /* ${sw.oklch} */`)}
                className="cursor-pointer overflow-hidden rounded-lg border bg-card text-left hover:shadow-sm"
              >
                <div className="h-8 w-full border-b" style={{ backgroundColor: sw.hex }} />
                <div className="p-1.5 leading-tight">
                  <div className="flex items-center justify-between text-[9.5px] font-semibold">
                    <span>{sw.step}</span>
                    {copiedKey === `sig-${sw.step}` && <Check className="size-2.5 text-emerald-600" />}
                  </div>
                  <div className="font-mono text-[9px] text-muted-foreground">{sw.hex}</div>
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
            {TOKENS.map((t) => {
              const hex = paletteMode === "light" ? t.lightHex : t.darkHex;
              const oklch = paletteMode === "light" ? t.lightOklch : t.darkOklch;
              return (
                <button
                  key={t.varName}
                  type="button"
                  onClick={() => copyText(`tok-${t.varName}`, `${t.varName}: ${hex}; /* ${oklch} */`)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg border bg-card p-2 text-left hover:bg-muted/50"
                >
                  <span className="size-8 shrink-0 rounded-md border" style={{ backgroundColor: hex }} />
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-mono text-[11px] font-semibold">{t.varName}</span>
                      {copiedKey === `tok-${t.varName}` && <Check className="size-3 shrink-0 text-emerald-600" />}
                    </div>
                    <div className="truncate text-[10px] text-muted-foreground">{t.label}</div>
                    <div className="mt-0.5 truncate font-mono text-[9.5px] text-muted-foreground">
                      {hex} · {oklch}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {view === "contrast" && (
        <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
          <div className="mb-3.5 grid grid-cols-1 gap-3 rounded-xl border bg-muted/25 p-3 lg:grid-cols-[1.2fr_1fr]">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <SlidersHorizontal className="size-3.5" />
                  实时 WCAG 2.1 配对测算器
                </div>
                <div className="inline-flex rounded-md border bg-background p-0.5 text-[11px]">
                  {(["light", "dark"] as Mode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPairMode(m)}
                      className={cn(
                        "cursor-pointer rounded px-2 py-0.5 font-medium",
                        pairMode === m ? "bg-foreground text-background" : "text-muted-foreground",
                      )}
                    >
                      {m === "light" ? "Dawn" : "Main"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <label className="space-y-1">
                  <span className="text-[10px] text-muted-foreground">前景 Token</span>
                  <select
                    value={pairFg}
                    onChange={(e) => setPairFg(e.target.value)}
                    className="w-full rounded-md border bg-background px-2 py-1 font-mono text-[11px]"
                  >
                    {TOKENS.map((t) => (
                      <option key={t.varName} value={t.varName}>
                        {t.varName} ({pairMode === "light" ? t.lightHex : t.darkHex})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-muted-foreground">背景 Token</span>
                  <select
                    value={pairBg}
                    onChange={(e) => setPairBg(e.target.value)}
                    className="w-full rounded-md border bg-background px-2 py-1 font-mono text-[11px]"
                  >
                    {TOKENS.map((t) => (
                      <option key={t.varName} value={t.varName}>
                        {t.varName} ({pairMode === "light" ? t.lightHex : t.darkHex})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div
              className="flex items-center justify-between rounded-lg border px-3.5 py-2.5"
              style={{ backgroundColor: customPair.bgHex, color: customPair.fgHex }}
            >
              <div>
                <div className="text-sm font-semibold">Aa 雾粉松绿对比度样本</div>
                <div className="mt-0.5 font-mono text-[10px] opacity-85">
                  {customPair.fgHex} on {customPair.bgHex}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-lg font-bold tabular-nums">{customPair.ratio.toFixed(2)}:1</div>
                <div className="text-[10px] font-semibold">
                  {wcagLevel(customPair.ratio)} · {customPair.ratio >= 4.5 ? "正文通过" : customPair.ratio >= 3 ? "仅大字/图标" : "未达标"}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {AUDIT_PAIRS.map((pair) => {
              const f = TOKEN_MAP[pair.fg];
              const b = TOKEN_MAP[pair.bg];
              const lRatio = contrastRatio(f.lightHex, b.lightHex);
              const dRatio = contrastRatio(f.darkHex, b.darkHex);
              return (
                <div key={pair.label} className="flex items-center justify-between gap-2 rounded-lg border bg-card px-2.5 py-2">
                  <div className="min-w-0">
                    <div className="text-xs font-medium">{pair.label}</div>
                    <div className="truncate font-mono text-[10px] text-muted-foreground">
                      {pair.fg} / {pair.bg}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="inline-flex h-6 w-8 items-center justify-center rounded border text-[11px] font-semibold"
                        style={{ backgroundColor: b.lightHex, color: f.lightHex }}
                      >
                        Aa
                      </span>
                      <WcagBadge ratio={lRatio} />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="inline-flex h-6 w-8 items-center justify-center rounded border text-[11px] font-semibold"
                        style={{ backgroundColor: b.darkHex, color: f.darkHex }}
                      >
                        Aa
                      </span>
                      <WcagBadge ratio={dRatio} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
