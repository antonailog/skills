// 来源：https://ui.shadcn.com/themes （shadcn-ui/ui apps/v4/registry/themes.ts + Tailwind CSS v4 OKLCH）｜许可证：MIT
// 移植说明：将原始 Neutral OKLCH 双模 CSS 变量隔离在 Demo 容器作用域内（不修改全局主题）；提供浅/深双模迷你应用对照、色阶与 Token 复制、实时 WCAG 2.1 对比度计算与自定义配对测算。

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

interface ScaleSwatch {
  step: string;
  hex: string;
  oklch: string;
  role?: string;
}

const VIEWS = [
  { key: "dual", label: "浅/深双模对照" },
  { key: "palette", label: "色阶与 Token" },
  { key: "contrast", label: "WCAG 对比度矩阵" },
] as const;

const NEUTRAL_SCALE: ScaleSwatch[] = [
  { step: "0", hex: "#ffffff", oklch: "oklch(1 0 0)", role: "Light bg" },
  { step: "50", hex: "#fafafa", oklch: "oklch(0.985 0 0)", role: "Sidebar" },
  { step: "100", hex: "#f5f5f5", oklch: "oklch(0.97 0 0)", role: "Muted" },
  { step: "200", hex: "#e5e5e5", oklch: "oklch(0.922 0 0)", role: "Border / D-Pri" },
  { step: "300", hex: "#d4d4d4", oklch: "oklch(0.87 0 0)", role: "Input" },
  { step: "400", hex: "#a1a1a1", oklch: "oklch(0.708 0 0)", role: "D-MutedFg" },
  { step: "500", hex: "#737373", oklch: "oklch(0.556 0 0)", role: "Ring" },
  { step: "600", hex: "#606060", oklch: "oklch(0.49 0 0)", role: "L-MutedFg" },
  { step: "700", hex: "#525252", oklch: "oklch(0.439 0 0)", role: "Chart 2" },
  { step: "800", hex: "#262626", oklch: "oklch(0.269 0 0)", role: "D-Muted" },
  { step: "900", hex: "#171717", oklch: "oklch(0.205 0 0)", role: "L-Pri / D-Card" },
  { step: "950", hex: "#0a0a0a", oklch: "oklch(0.145 0 0)", role: "L-Fg / D-Bg" },
];

const TOKENS: TokenItem[] = [
  { varName: "--background", label: "Background", m3Role: "surface", lightHex: "#ffffff", lightOklch: "oklch(1 0 0)", darkHex: "#0a0a0a", darkOklch: "oklch(0.145 0 0)" },
  { varName: "--foreground", label: "Foreground", m3Role: "on-surface", lightHex: "#0a0a0a", lightOklch: "oklch(0.145 0 0)", darkHex: "#fafafa", darkOklch: "oklch(0.985 0 0)" },
  { varName: "--card", label: "Card", m3Role: "surface-container-low", lightHex: "#ffffff", lightOklch: "oklch(1 0 0)", darkHex: "#171717", darkOklch: "oklch(0.205 0 0)" },
  { varName: "--card-foreground", label: "Card Foreground", m3Role: "on-surface", lightHex: "#0a0a0a", lightOklch: "oklch(0.145 0 0)", darkHex: "#fafafa", darkOklch: "oklch(0.985 0 0)" },
  { varName: "--primary", label: "Primary", m3Role: "primary", lightHex: "#171717", lightOklch: "oklch(0.205 0 0)", darkHex: "#e5e5e5", darkOklch: "oklch(0.922 0 0)" },
  { varName: "--primary-foreground", label: "Primary Fg", m3Role: "on-primary", lightHex: "#fafafa", lightOklch: "oklch(0.985 0 0)", darkHex: "#171717", darkOklch: "oklch(0.205 0 0)" },
  { varName: "--secondary", label: "Secondary", m3Role: "secondary-container", lightHex: "#f5f5f5", lightOklch: "oklch(0.97 0 0)", darkHex: "#262626", darkOklch: "oklch(0.269 0 0)" },
  { varName: "--secondary-foreground", label: "Secondary Fg", m3Role: "on-secondary", lightHex: "#171717", lightOklch: "oklch(0.205 0 0)", darkHex: "#fafafa", darkOklch: "oklch(0.985 0 0)" },
  { varName: "--muted", label: "Muted", m3Role: "surface-container-high", lightHex: "#f5f5f5", lightOklch: "oklch(0.97 0 0)", darkHex: "#262626", darkOklch: "oklch(0.269 0 0)" },
  { varName: "--muted-foreground", label: "Muted Fg", m3Role: "on-surface-variant", lightHex: "#606060", lightOklch: "oklch(0.49 0 0)", darkHex: "#a1a1a1", darkOklch: "oklch(0.708 0 0)" },
  { varName: "--accent", label: "Accent", m3Role: "tertiary-container", lightHex: "#f0f0f0", lightOklch: "oklch(0.955 0 0)", darkHex: "#262626", darkOklch: "oklch(0.269 0 0)" },
  { varName: "--accent-foreground", label: "Accent Fg", m3Role: "on-tertiary", lightHex: "#171717", lightOklch: "oklch(0.205 0 0)", darkHex: "#fafafa", darkOklch: "oklch(0.985 0 0)" },
  { varName: "--border", label: "Border", m3Role: "outline-variant", lightHex: "#e5e5e5", lightOklch: "oklch(0.922 0 0)", darkHex: "#2b2b2b", darkOklch: "oklch(0.29 0 0)" },
  { varName: "--input", label: "Input", m3Role: "outline", lightHex: "#d4d4d4", lightOklch: "oklch(0.87 0 0)", darkHex: "#333333", darkOklch: "oklch(0.32 0 0)" },
  { varName: "--ring", label: "Focus Ring", m3Role: "focus", lightHex: "#737373", lightOklch: "oklch(0.556 0 0)", darkHex: "#737373", darkOklch: "oklch(0.556 0 0)" },
  { varName: "--destructive", label: "Destructive", m3Role: "error", lightHex: "#c10007", lightOklch: "oklch(0.505 0.213 27.518)", darkHex: "#ff6467", darkOklch: "oklch(0.704 0.191 22.216)" },
  { varName: "--destructive-foreground", label: "Destructive Fg", m3Role: "on-error", lightHex: "#fafafa", lightOklch: "oklch(0.985 0 0)", darkHex: "#0a0a0a", darkOklch: "oklch(0.145 0 0)" },
  { varName: "--success", label: "Success", m3Role: "semantic.success", lightHex: "#007a55", lightOklch: "oklch(0.508 0.118 165.612)", darkHex: "#00d492", darkOklch: "oklch(0.765 0.177 163.223)" },
  { varName: "--success-subtle", label: "Success Subtle", m3Role: "success-container", lightHex: "#d0fae5", lightOklch: "oklch(0.95 0.052 163.051)", darkHex: "#002c22", darkOklch: "oklch(0.262 0.051 172.552)" },
  { varName: "--success-subtle-foreground", label: "Success Subtle Fg", m3Role: "on-success-container", lightHex: "#004f3b", lightOklch: "oklch(0.378 0.077 168.94)", darkHex: "#a4f4cf", darkOklch: "oklch(0.905 0.093 164.15)" },
  { varName: "--warning", label: "Warning", m3Role: "semantic.warning", lightHex: "#bb4d00", lightOklch: "oklch(0.555 0.163 48.998)", darkHex: "#ffb900", darkOklch: "oklch(0.828 0.189 84.429)" },
  { varName: "--warning-subtle", label: "Warning Subtle", m3Role: "warning-container", lightHex: "#fef3c6", lightOklch: "oklch(0.962 0.059 95.617)", darkHex: "#461901", darkOklch: "oklch(0.279 0.077 45.635)" },
  { varName: "--warning-subtle-foreground", label: "Warning Subtle Fg", m3Role: "on-warning-container", lightHex: "#7b3306", lightOklch: "oklch(0.414 0.112 45.904)", darkHex: "#fee685", darkOklch: "oklch(0.924 0.12 95.746)" },
  { varName: "--error-subtle", label: "Error Subtle", m3Role: "error-container", lightHex: "#ffe2e2", lightOklch: "oklch(0.936 0.032 17.717)", darkHex: "#460809", darkOklch: "oklch(0.258 0.092 26.042)" },
  { varName: "--error-subtle-foreground", label: "Error Subtle Fg", m3Role: "on-error-container", lightHex: "#9f0712", lightOklch: "oklch(0.444 0.177 26.899)", darkHex: "#ffc9c9", darkOklch: "oklch(0.885 0.062 18.334)" },
  { varName: "--info", label: "Info", m3Role: "semantic.info", lightHex: "#155dfc", lightOklch: "oklch(0.546 0.245 262.881)", darkHex: "#51a2ff", darkOklch: "oklch(0.707 0.165 254.624)" },
  { varName: "--info-subtle", label: "Info Subtle", m3Role: "info-container", lightHex: "#dbeafe", lightOklch: "oklch(0.932 0.032 255.585)", darkHex: "#162456", darkOklch: "oklch(0.282 0.091 267.935)" },
  { varName: "--info-subtle-foreground", label: "Info Subtle Fg", m3Role: "on-info-container", lightHex: "#1c398e", lightOklch: "oklch(0.379 0.146 265.522)", darkHex: "#bedbff", darkOklch: "oklch(0.882 0.059 254.128)" },
  { varName: "--sidebar", label: "Sidebar", m3Role: "sidebar-surface", lightHex: "#fafafa", lightOklch: "oklch(0.985 0 0)", darkHex: "#171717", darkOklch: "oklch(0.205 0 0)" },
  { varName: "--chart-1", label: "Chart 1", m3Role: "series-1", lightHex: "#171717", lightOklch: "oklch(0.205 0 0)", darkHex: "#d4d4d4", darkOklch: "oklch(0.87 0 0)" },
  { varName: "--chart-2", label: "Chart 2", m3Role: "series-2", lightHex: "#525252", lightOklch: "oklch(0.439 0 0)", darkHex: "#a1a1a1", darkOklch: "oklch(0.708 0 0)" },
  { varName: "--chart-3", label: "Chart 3", m3Role: "series-3", lightHex: "#737373", lightOklch: "oklch(0.556 0 0)", darkHex: "#737373", darkOklch: "oklch(0.556 0 0)" },
  { varName: "--chart-4", label: "Chart 4", m3Role: "series-4", lightHex: "#a1a1a1", lightOklch: "oklch(0.708 0 0)", darkHex: "#525252", darkOklch: "oklch(0.439 0 0)" },
  { varName: "--chart-5", label: "Chart 5", m3Role: "series-5", lightHex: "#d4d4d4", lightOklch: "oklch(0.87 0 0)", darkHex: "#333333", darkOklch: "oklch(0.32 0 0)" },
];

const TOKEN_MAP = Object.fromEntries(TOKENS.map((t) => [t.varName, t])) as Record<string, TokenItem>;

const AUDIT_PAIRS: { label: string; fg: string; bg: string }[] = [
  { label: "正文 / 画布", fg: "--foreground", bg: "--background" },
  { label: "次要文字 / 画布", fg: "--muted-foreground", bg: "--background" },
  { label: "主按钮文字 / 主色", fg: "--primary-foreground", bg: "--primary" },
  { label: "主色 / 画布", fg: "--primary", bg: "--background" },
  { label: "卡片正文 / 卡片底", fg: "--card-foreground", bg: "--card" },
  { label: "次按钮 / 次容器", fg: "--secondary-foreground", bg: "--secondary" },
  { label: "危险文字 / 危险色", fg: "--destructive-foreground", bg: "--destructive" },
  { label: "成功提示 / 浅底", fg: "--success-subtle-foreground", bg: "--success-subtle" },
  { label: "警告提示 / 浅底", fg: "--warning-subtle-foreground", bg: "--warning-subtle" },
  { label: "错误提示 / 浅底", fg: "--error-subtle-foreground", bg: "--error-subtle" },
  { label: "信息提示 / 浅底", fg: "--info-subtle-foreground", bg: "--info-subtle" },
];

const CHART_DATA = [
  { label: "Mon", value: 84, varName: "--chart-1" },
  { label: "Tue", value: 66, varName: "--chart-2" },
  { label: "Wed", value: 52, varName: "--chart-3" },
  { label: "Thu", value: 41, varName: "--chart-4" },
  { label: "Fri", value: 29, varName: "--chart-5" },
];

const STATUS_META: Record<StatusKey, { label: string; title: string; detail: string; Icon: typeof CheckCircle2 }> = {
  success: { label: "成功", title: "Token 同步完成", detail: "零色度中性灰与 4 组语义色已通过校验。", Icon: CheckCircle2 },
  warning: { label: "警告", title: "配额接近上限", detail: "本月 API 调用已达 82%，建议开启自动扩容。", Icon: AlertTriangle },
  error: { label: "错误", title: "构建校验失败", detail: "检测到未声明的主题变量，请补充回退值。", Icon: XCircle },
  info: { label: "信息", title: "OKLCH 原生支持", detail: "色度 C=0 保证任意亮度下零色偏漂移。", Icon: Info },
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
  keyName: string;
  onKeyNameChange: (v: string) => void;
  strictMode: boolean;
  onStrictModeChange: (v: boolean) => void;
  savedCount: number;
  onSave: () => void;
}

function MiniSurfaceApp({
  mode,
  activeNav,
  onNavChange,
  activeStatus,
  onStatusChange,
  activeBar,
  onBarChange,
  keyName,
  onKeyNameChange,
  strictMode,
  onStrictModeChange,
  savedCount,
  onSave,
}: MiniAppProps) {
  const status = STATUS_META[activeStatus];
  const StatusIcon = status.Icon;
  const navItems = ["概览", "密钥", "限流"];

  return (
    <div
      className={cn(
        mode === "light" ? "pal-shadcn-neutral-oklch-light" : "pal-shadcn-neutral-oklch-dark",
        "flex h-full min-w-0 flex-col bg-background text-foreground",
      )}
    >
      {/* Mode strip + mini top bar */}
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
            {mode === "light" ? "浅色 :root" : "深色 .dark"}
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
            onClick={onSave}
            className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            新建密钥
          </button>
          <button
            type="button"
            onClick={() => onStatusChange("error")}
            className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--destructive)", color: "var(--destructive-foreground)" }}
          >
            吊销
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="grid min-h-0 flex-1 grid-cols-[1.12fr_0.88fr] gap-2.5 p-2.5">
        {/* Left: KPI + Chart + Status Alert */}
        <div className="flex min-h-0 flex-col gap-2">
          {/* Card with KPI + 5-series bar chart */}
          <div
            className="flex flex-1 flex-col justify-between rounded-lg border p-2.5"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--card-foreground)" }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-medium" style={{ color: "var(--muted-foreground)" }}>
                  零色度请求分布 · {navItems[activeNav]}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-lg font-semibold tracking-tight tabular-nums">128,420</span>
                  <span
                    className="rounded px-1 py-0.2 text-[10px] font-medium tabular-nums"
                    style={{ backgroundColor: "var(--success-subtle)", color: "var(--success-subtle-foreground)" }}
                  >
                    +12.4%
                  </span>
                </div>
              </div>
              <span
                className="rounded-md border px-1.5 py-0.5 font-mono text-[10px]"
                style={{ backgroundColor: "var(--muted)", borderColor: "var(--border)", color: "var(--muted-foreground)" }}
              >
                {CHART_DATA[activeBar].varName}
              </span>
            </div>

            {/* Interactive Chart */}
            <div className="mt-2 flex h-[92px] items-end gap-2 pt-2">
              {CHART_DATA.map((d, i) => {
                const selected = i === activeBar;
                return (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() => onBarChange(i)}
                    className="group flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-1"
                  >
                    <span
                      className="text-[9px] tabular-nums transition-opacity"
                      style={{ color: selected ? "var(--foreground)" : "var(--muted-foreground)" }}
                    >
                      {d.value}k
                    </span>
                    <div
                      className="w-full rounded-t transition-all"
                      style={{
                        height: `${Math.round((d.value / 90) * 62)}px`,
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

          {/* Semantic Alert + Status Switcher */}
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
                  className="cursor-pointer rounded px-1.5 py-0.5 text-[10px] font-medium transition-opacity"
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

        {/* Right: Interactive Form + Controls Card */}
        <div className="flex min-h-0 flex-col gap-2">
          <div
            className="flex flex-1 flex-col justify-between rounded-lg border p-2.5"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--card-foreground)" }}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold">访问令牌配置</span>
                <span
                  className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                  style={{ backgroundColor: "var(--secondary)", color: "var(--secondary-foreground)" }}
                >
                  C = 0
                </span>
              </div>

              <label className="block space-y-1">
                <span className="text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                  令牌名称（焦点环 --ring）
                </span>
                <input
                  type="text"
                  value={keyName}
                  onChange={(e) => onKeyNameChange(e.target.value)}
                  className="w-full rounded-md border px-2 py-1 text-[11px] outline-none focus:ring-2"
                  style={{
                    backgroundColor: "var(--background)",
                    borderColor: "var(--input)",
                    color: "var(--foreground)",
                    // @ts-expect-error CSS custom property for Tailwind ring color
                    "--tw-ring-color": "var(--ring)",
                  }}
                />
              </label>

              <div
                className="flex items-center justify-between rounded-md border px-2 py-1.5"
                style={{ backgroundColor: "var(--muted)", borderColor: "var(--border)" }}
              >
                <div className="leading-tight">
                  <div className="text-[10px] font-medium">严格对比度校验</div>
                  <div className="text-[9px]" style={{ color: "var(--muted-foreground)" }}>
                    强制正文 ≥ 4.5:1
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={strictMode}
                  onClick={() => onStrictModeChange(!strictMode)}
                  className="relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full transition-colors"
                  style={{ backgroundColor: strictMode ? "var(--primary)" : "var(--input)" }}
                >
                  <span
                    className={cn(
                      "inline-block size-3 rounded-full transition-transform",
                      strictMode ? "translate-x-3.5" : "translate-x-0.5",
                    )}
                    style={{ backgroundColor: strictMode ? "var(--primary-foreground)" : "var(--background)" }}
                  />
                </button>
              </div>
            </div>

            <div className="mt-2 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onSave}
                  className="flex-1 cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
                >
                  保存配置{savedCount > 0 ? ` (${savedCount})` : ""}
                </button>
                <button
                  type="button"
                  onClick={() => onKeyNameChange("prod-neutral-v4")}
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

              {/* Surface layer chips */}
              <div className="grid grid-cols-4 gap-1 pt-1">
                {[
                  { k: "Bg", v: "--background" },
                  { k: "Card", v: "--card" },
                  { k: "Muted", v: "--muted" },
                  { k: "Accent", v: "--accent" },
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
    </div>
  );
}

export default function ShadcnNeutralOklchDemo() {
  const [view, setView] = useState<ViewKey>("dual");
  const [codeFmt, setCodeFmt] = useState<CodeFmt>("both");
  const [paletteMode, setPaletteMode] = useState<Mode>("light");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Interactive mini-app state (synchronized between Light & Dark panes)
  const [activeNav, setActiveNav] = useState(0);
  const [activeStatus, setActiveStatus] = useState<StatusKey>("success");
  const [activeBar, setActiveBar] = useState(0);
  const [keyName, setKeyName] = useState("prod-neutral-v4");
  const [strictMode, setStrictMode] = useState(true);
  const [savedCount, setSavedCount] = useState(0);

  // Interactive custom contrast tester state
  const [pairMode, setPairMode] = useState<Mode>("light");
  const [pairFg, setPairFg] = useState("--foreground");
  const [pairBg, setPairBg] = useState("--background");

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard errors in headless environments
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
    const fgOklch = pairMode === "light" ? f.lightOklch : f.darkOklch;
    const bgOklch = pairMode === "light" ? b.lightOklch : b.darkOklch;
    const ratio = contrastRatio(fgHex, bgHex);
    return { f, b, fgHex, bgHex, fgOklch, bgOklch, ratio };
  }, [pairMode, pairFg, pairBg]);

  const copyAllCss = () => {
    const lines = [
      ":root {",
      ...TOKENS.map((t) => `  ${t.varName}: ${t.lightOklch}; /* ${t.lightHex} */`),
      "}",
      ".dark {",
      ...TOKENS.map((t) => `  ${t.varName}: ${t.darkOklch}; /* ${t.darkHex} */`),
      "}",
    ].join("\n");
    void copyText("all-css", lines);
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      {/* Top Toolbar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-3.5 py-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-1">
              <span className="size-4 rounded-full border border-neutral-300 bg-[#ffffff]" />
              <span className="size-4 rounded-full border border-neutral-300 bg-[#737373]" />
              <span className="size-4 rounded-full border border-neutral-600 bg-[#171717]" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">shadcn/ui · Neutral OKLCH</div>
              <div className="text-[10px] text-muted-foreground">零色度 C=0 基准 · MIT</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="shadcn Neutral 视图" />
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

      {/* Body */}
      {view === "dual" && (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {/* Top Signature Scale + WCAG Quick Audit Strip */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b bg-background px-3.5 py-2">
            <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto no-scrollbar">
              {NEUTRAL_SCALE.slice(0, 12).map((sw) => {
                const isCopied = copiedKey === `sw-${sw.step}`;
                const val = codeFmt === "oklch" ? sw.oklch : sw.hex;
                return (
                  <button
                    key={sw.step}
                    type="button"
                    onClick={() => copyText(`sw-${sw.step}`, val)}
                    title={`点击复制 ${sw.hex} / ${sw.oklch}`}
                    className="group flex min-w-[66px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-md border bg-card text-left transition-transform hover:-translate-y-0.5"
                  >
                    <div className="h-5 w-full border-b" style={{ backgroundColor: sw.hex }} />
                    <div className="px-1.5 py-1 leading-tight">
                      <div className="flex items-center justify-between text-[9px] font-semibold">
                        <span>N-{sw.step}</span>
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

            {/* WCAG Quick Summary */}
            <button
              type="button"
              onClick={() => setView("contrast")}
              className="hidden shrink-0 cursor-pointer flex-col gap-1 rounded-lg border bg-muted/35 px-2.5 py-1.5 text-left transition-colors hover:bg-muted/60 lg:flex"
            >
              <div className="flex items-center gap-1 text-[10px] font-semibold">
                <ShieldCheck className="size-3 text-emerald-600" />
                WCAG 2.1 实算（点击查看矩阵）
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

          {/* Side-by-side Light & Dark Mini App */}
          <div className="grid min-h-0 flex-1 grid-cols-2 divide-x overflow-hidden">
            <MiniSurfaceApp
              mode="light"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              keyName={keyName}
              onKeyNameChange={setKeyName}
              strictMode={strictMode}
              onStrictModeChange={setStrictMode}
              savedCount={savedCount}
              onSave={() => setSavedCount((c) => c + 1)}
            />
            <MiniSurfaceApp
              mode="dark"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              keyName={keyName}
              onKeyNameChange={setKeyName}
              strictMode={strictMode}
              onStrictModeChange={setStrictMode}
              savedCount={savedCount}
              onSave={() => setSavedCount((c) => c + 1)}
            />
          </div>
        </div>
      )}

      {view === "palette" && (
        <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-muted-foreground" />
              <span className="text-xs font-semibold">中性 OKLCH 12 级灰阶与全部语义 Token（点击任意色块复制）</span>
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
                  {m === "light" ? "浅色 :root" : "深色 .dark"}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4 grid grid-cols-6 gap-2 sm:grid-cols-12">
            {NEUTRAL_SCALE.map((sw) => (
              <button
                key={sw.step}
                type="button"
                onClick={() => copyText(`scale-${sw.step}`, `${sw.hex} /* ${sw.oklch} */`)}
                className="cursor-pointer overflow-hidden rounded-lg border bg-card text-left transition-shadow hover:shadow-sm"
              >
                <div className="h-9 w-full border-b" style={{ backgroundColor: sw.hex }} />
                <div className="p-1.5 leading-tight">
                  <div className="flex items-center justify-between text-[10px] font-semibold">
                    <span>{sw.step}</span>
                    {copiedKey === `scale-${sw.step}` && <Check className="size-2.5 text-emerald-600" />}
                  </div>
                  <div className="font-mono text-[9px] text-muted-foreground">{sw.hex}</div>
                  <div className="truncate font-mono text-[8px] text-muted-foreground/80">{sw.oklch}</div>
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
            {TOKENS.map((t) => {
              const hex = paletteMode === "light" ? t.lightHex : t.darkHex;
              const oklch = paletteMode === "light" ? t.lightOklch : t.darkOklch;
              const isCopied = copiedKey === `tok-${t.varName}`;
              return (
                <button
                  key={t.varName}
                  type="button"
                  onClick={() => copyText(`tok-${t.varName}`, `${t.varName}: ${oklch}; /* ${hex} */`)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg border bg-card p-2 text-left transition-colors hover:bg-muted/50"
                >
                  <span
                    className="size-8 shrink-0 rounded-md border shadow-2xs"
                    style={{ backgroundColor: hex }}
                  />
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate font-mono text-[11px] font-semibold">{t.varName}</span>
                      {isCopied && <Check className="size-3 shrink-0 text-emerald-600" />}
                    </div>
                    <div className="truncate text-[10px] text-muted-foreground">M3: {t.m3Role}</div>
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
          {/* Interactive Pair Tester */}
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
                      {m === "light" ? "浅色" : "深色"}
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
                <div className="text-sm font-semibold">Aa 零色度可读性样本</div>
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

          {/* Audit Matrix */}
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
