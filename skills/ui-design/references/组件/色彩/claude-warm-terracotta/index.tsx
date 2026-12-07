// 来源：https://tweakcn.com/editor/theme （jnsahaj/tweakcn claude 预设，对照 Anthropic Claude UI）｜许可证：Apache-2.0
// 移植说明：隔离 Claude 暖白纸面与赤陶橙双模变量到 Demo 容器作用域（采用经 WCAG AA 4.5:1 明度校准后的 theme.css 色值）；呈现暖石表面阶、赤陶橙校准说明、人文 AI 写作台浅/深双模对照与实时对比度审计。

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
  { key: "palette", label: "暖石阶与 Token" },
  { key: "contrast", label: "WCAG 对比度矩阵" },
] as const;

const SIGNATURE_SWATCHES = [
  { step: "Paper", hex: "#faf9f5", oklch: "oklch(0.982 0.005 95.1)" },
  { step: "Sidebar", hex: "#f5f4ee", oklch: "oklch(0.966 0.008 98.9)" },
  { step: "Stone", hex: "#e9e6dc", oklch: "oklch(0.925 0.014 93.0)" },
  { step: "Border", hex: "#dad9d4", oklch: "oklch(0.885 0.007 97.4)" },
  { step: "Muted", hex: "#66635a", oklch: "oklch(0.500 0.014 91.6)" },
  { step: "Ink", hex: "#3d3929", oklch: "oklch(0.344 0.027 95.7)" },
  { step: "Charcoal", hex: "#262624", oklch: "oklch(0.268 0.004 106.6)" },
  { step: "Clay AA", hex: "#ad4f2f", oklch: "oklch(0.541 0.132 39.0)" },
  { step: "Ring", hex: "#c96442", oklch: "oklch(0.617 0.138 39.0)" },
  { step: "Clay Dark", hex: "#e08666", oklch: "oklch(0.709 0.120 40.2)" },
];

const TOKENS: TokenItem[] = [
  { varName: "--background", label: "Background", m3Role: "surface", lightHex: "#faf9f5", lightOklch: "oklch(0.982 0.005 95.1)", darkHex: "#262624", darkOklch: "oklch(0.268 0.004 106.6)" },
  { varName: "--foreground", label: "Foreground", m3Role: "on-surface", lightHex: "#3d3929", lightOklch: "oklch(0.344 0.027 95.7)", darkHex: "#edece6", darkOklch: "oklch(0.942 0.008 98.9)" },
  { varName: "--card", label: "Card", m3Role: "surface-container-low", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#2f2f2c", darkOklch: "oklch(0.304 0.005 106.7)" },
  { varName: "--card-foreground", label: "Card Fg", m3Role: "on-surface", lightHex: "#141413", lightOklch: "oklch(0.191 0.002 106.6)", darkHex: "#faf9f5", darkOklch: "oklch(0.982 0.005 95.1)" },
  { varName: "--primary", label: "Primary (赤陶橙)", m3Role: "primary", lightHex: "#ad4f2f", lightOklch: "oklch(0.541 0.132 39.0)", darkHex: "#e08666", darkOklch: "oklch(0.709 0.120 40.2)" },
  { varName: "--primary-foreground", label: "Primary Fg", m3Role: "on-primary", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#1c1613", darkOklch: "oklch(0.206 0.011 48.1)" },
  { varName: "--secondary", label: "Secondary", m3Role: "secondary-container", lightHex: "#e9e6dc", lightOklch: "oklch(0.925 0.014 93.0)", darkHex: "#383834", darkOklch: "oklch(0.339 0.007 106.8)" },
  { varName: "--secondary-foreground", label: "Secondary Fg", m3Role: "on-secondary", lightHex: "#3d3929", lightOklch: "oklch(0.344 0.027 95.7)", darkHex: "#edece6", darkOklch: "oklch(0.942 0.008 98.9)" },
  { varName: "--muted", label: "Muted", m3Role: "surface-container-high", lightHex: "#ede9de", lightOklch: "oklch(0.934 0.015 90.2)", darkHex: "#1f1f1d", darkOklch: "oklch(0.239 0.004 106.7)" },
  { varName: "--muted-foreground", label: "Muted Fg", m3Role: "on-surface-variant", lightHex: "#66635a", lightOklch: "oklch(0.500 0.014 91.6)", darkHex: "#b7b5a9", darkOklch: "oklch(0.771 0.017 99.1)" },
  { varName: "--accent", label: "Accent", m3Role: "tertiary-container", lightHex: "#e9e6dc", lightOklch: "oklch(0.925 0.014 93.0)", darkHex: "#3a3833", darkOklch: "oklch(0.341 0.009 88.7)" },
  { varName: "--accent-foreground", label: "Accent Fg", m3Role: "on-tertiary", lightHex: "#28261b", lightOklch: "oklch(0.267 0.020 98.9)", darkHex: "#faf9f5", darkOklch: "oklch(0.982 0.005 95.1)" },
  { varName: "--border", label: "Border", m3Role: "outline-variant", lightHex: "#dad9d4", lightOklch: "oklch(0.885 0.007 97.4)", darkHex: "#3e3e38", darkOklch: "oklch(0.362 0.010 106.9)" },
  { varName: "--input", label: "Input", m3Role: "outline", lightHex: "#b4b2a7", lightOklch: "oklch(0.762 0.016 98.4)", darkHex: "#52514a", darkOklch: "oklch(0.434 0.011 100.2)" },
  { varName: "--ring", label: "Focus Ring", m3Role: "focus", lightHex: "#c96442", lightOklch: "oklch(0.617 0.138 39.0)", darkHex: "#d97757", darkOklch: "oklch(0.672 0.131 38.8)" },
  { varName: "--destructive", label: "Destructive", m3Role: "error", lightHex: "#b42318", lightOklch: "oklch(0.500 0.182 29.5)", darkHex: "#f07167", darkOklch: "oklch(0.697 0.159 26.5)" },
  { varName: "--destructive-foreground", label: "Destructive Fg", m3Role: "on-error", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#1c1211", darkOklch: "oklch(0.195 0.017 25.2)" },
  { varName: "--success", label: "Success", m3Role: "semantic.success", lightHex: "#2e6b46", lightOklch: "oklch(0.477 0.088 154.5)", darkHex: "#6ec28e", darkOklch: "oklch(0.747 0.112 155.3)" },
  { varName: "--success-subtle", label: "Success Subtle", m3Role: "success-container", lightHex: "#eaf4ed", lightOklch: "oklch(0.958 0.014 155.6)", darkHex: "#1e3026", darkOklch: "oklch(0.290 0.030 159.5)" },
  { varName: "--success-subtle-foreground", label: "Success Subtle Fg", m3Role: "on-success-container", lightHex: "#225235", lightOklch: "oklch(0.396 0.072 154.7)", darkHex: "#a5e0bb", darkOklch: "oklch(0.856 0.079 156.8)" },
  { varName: "--warning", label: "Warning", m3Role: "semantic.warning", lightHex: "#9a5b13", lightOklch: "oklch(0.532 0.114 62.6)", darkHex: "#e6b450", darkOklch: "oklch(0.797 0.130 82.2)" },
  { varName: "--warning-subtle", label: "Warning Subtle", m3Role: "warning-container", lightHex: "#fbf3e4", lightOklch: "oklch(0.966 0.022 83.3)", darkHex: "#332814", darkOklch: "oklch(0.284 0.036 81.4)" },
  { varName: "--warning-subtle-foreground", label: "Warning Subtle Fg", m3Role: "on-warning-container", lightHex: "#73420c", lightOklch: "oklch(0.429 0.093 61.7)", darkHex: "#f5d796", darkOklch: "oklch(0.889 0.089 85.9)" },
  { varName: "--error-subtle", label: "Error Subtle", m3Role: "error-container", lightHex: "#fcece9", lightOklch: "oklch(0.955 0.018 30.3)", darkHex: "#3a1e1c", darkOklch: "oklch(0.272 0.044 24.7)" },
  { varName: "--error-subtle-foreground", label: "Error Subtle Fg", m3Role: "on-error-container", lightHex: "#8f1b13", lightOklch: "oklch(0.424 0.152 29.2)", darkHex: "#f8b4ae", darkOklch: "oklch(0.832 0.080 24.6)" },
  { varName: "--info", label: "Info", m3Role: "semantic.info", lightHex: "#2c5f8a", lightOklch: "oklch(0.471 0.089 246.6)", darkHex: "#7db4e0", darkOklch: "oklch(0.748 0.086 243.4)" },
  { varName: "--info-subtle", label: "Info Subtle", m3Role: "info-container", lightHex: "#edf3f8", lightOklch: "oklch(0.961 0.009 242.8)", darkHex: "#1d2d3b", darkOklch: "oklch(0.290 0.033 245.7)" },
  { varName: "--info-subtle-foreground", label: "Info Subtle Fg", m3Role: "on-info-container", lightHex: "#1f4769", lightOklch: "oklch(0.386 0.074 246.8)", darkHex: "#b6d8f2", darkOklch: "oklch(0.866 0.051 241.1)" },
  { varName: "--sidebar", label: "Sidebar", m3Role: "sidebar-surface", lightHex: "#f5f4ee", lightOklch: "oklch(0.966 0.008 98.9)", darkHex: "#1f1e1d", darkOklch: "oklch(0.236 0.002 67.7)" },
  { varName: "--chart-1", label: "Chart 1 (陶橙)", m3Role: "series-1", lightHex: "#c96442", lightOklch: "oklch(0.617 0.138 39.0)", darkHex: "#d97757", darkOklch: "oklch(0.672 0.131 38.8)" },
  { varName: "--chart-2", label: "Chart 2 (藕紫)", m3Role: "series-2", lightHex: "#7c6b9c", lightOklch: "oklch(0.563 0.077 299.9)", darkHex: "#b09cf5", darkOklch: "oklch(0.745 0.127 293.4)" },
  { varName: "--chart-3", label: "Chart 3 (松青)", m3Role: "series-3", lightHex: "#52796f", lightOklch: "oklch(0.544 0.047 176.7)", darkHex: "#6ec28e", darkOklch: "oklch(0.747 0.112 155.3)" },
  { varName: "--chart-4", label: "Chart 4 (赭黄)", m3Role: "series-4", lightHex: "#b5832e", lightOklch: "oklch(0.644 0.116 76.8)", darkHex: "#e6b450", darkOklch: "oklch(0.797 0.130 82.2)" },
  { varName: "--chart-5", label: "Chart 5 (棕陶)", m3Role: "series-5", lightHex: "#8b5a3c", lightOklch: "oklch(0.515 0.078 51.7)", darkHex: "#7db4e0", darkOklch: "oklch(0.748 0.086 243.4)" },
];

const TOKEN_MAP = Object.fromEntries(TOKENS.map((t) => [t.varName, t])) as Record<string, TokenItem>;

const AUDIT_PAIRS: { label: string; fg: string; bg: string }[] = [
  { label: "正文 / 象牙纸面", fg: "--foreground", bg: "--background" },
  { label: "次要文字 / 画布", fg: "--muted-foreground", bg: "--background" },
  { label: "主按钮 / 赤陶校准 AA", fg: "--primary-foreground", bg: "--primary" },
  { label: "主色 / 画布", fg: "--primary", bg: "--background" },
  { label: "卡片正文 / 卡片底", fg: "--card-foreground", bg: "--card" },
  { label: "强调文字 / 暖石底", fg: "--accent-foreground", bg: "--accent" },
  { label: "危险文字 / 危险色", fg: "--destructive-foreground", bg: "--destructive" },
  { label: "成功提示 / 暖绿浅底", fg: "--success-subtle-foreground", bg: "--success-subtle" },
  { label: "警告提示 / 暖琥珀浅底", fg: "--warning-subtle-foreground", bg: "--warning-subtle" },
  { label: "错误提示 / 暖红浅底", fg: "--error-subtle-foreground", bg: "--error-subtle" },
  { label: "信息提示 / 暖蓝浅底", fg: "--info-subtle-foreground", bg: "--info-subtle" },
];

const CHART_DATA = [
  { label: "Opus", value: 88, varName: "--chart-1" },
  { label: "Sonnet", value: 76, varName: "--chart-2" },
  { label: "Haiku", value: 64, varName: "--chart-3" },
  { label: "Tools", value: 51, varName: "--chart-4" },
  { label: "Vision", value: 39, varName: "--chart-5" },
];

const STATUS_META: Record<StatusKey, { label: string; title: string; detail: string; Icon: typeof CheckCircle2 }> = {
  success: { label: "通过", title: "赤陶主色已通过 AA 校准", detail: "浅色 #ad4f2f (5.33:1)、深色 #e08666 (6.62:1)。", Icon: CheckCircle2 },
  warning: { label: "提醒", title: "上下文窗口接近 80%", detail: "已使用 162K / 200K tokens，建议压缩早期对话。", Icon: AlertTriangle },
  error: { label: "拦截", title: "内容策略校验未通过", detail: "检测到敏感字段，已阻止外部工具调用。", Icon: XCircle },
  info: { label: "人文", title: "象牙纸面 × 暖炭深色", detail: "柔和暖石阶梯消解 AI 工具的冰冷机械感。", Icon: Info },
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
  promptTitle: string;
  onPromptTitleChange: (v: string) => void;
  extendedThink: boolean;
  onExtendedThinkChange: (v: boolean) => void;
  runCount: number;
  onRun: () => void;
}

function ClaudeStudioMini({
  mode,
  activeNav,
  onNavChange,
  activeStatus,
  onStatusChange,
  activeBar,
  onBarChange,
  promptTitle,
  onPromptTitleChange,
  extendedThink,
  onExtendedThinkChange,
  runCount,
  onRun,
}: MiniAppProps) {
  const status = STATUS_META[activeStatus];
  const StatusIcon = status.Icon;
  const navItems = ["对话", "Artifacts", "评估"];

  return (
    <div
      className={cn(
        mode === "light" ? "pal-claude-warm-terracotta-light" : "pal-claude-warm-terracotta-dark",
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
            {mode === "light" ? "暖纸 #FAF9F5" : "暖炭 #262624"}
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
            onClick={onRun}
            className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            运行草稿
          </button>
          <button
            type="button"
            onClick={() => onStatusChange("error")}
            className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium"
            style={{ backgroundColor: "var(--destructive)", color: "var(--destructive-foreground)" }}
          >
            中止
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
                  Token 吞吐分布 · {navItems[activeNav]}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-lg font-semibold tracking-tight tabular-nums">48.2K</span>
                  <span
                    className="rounded px-1 text-[10px] font-medium"
                    style={{ backgroundColor: "var(--success-subtle)", color: "var(--success-subtle-foreground)" }}
                  >
                    1.2s TTFT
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
              <span className="text-[11px] font-semibold">写作会话设置</span>
              <span
                className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                style={{ backgroundColor: "var(--secondary)", color: "var(--secondary-foreground)" }}
              >
                赤陶克制
              </span>
            </div>

            <label className="block space-y-1">
              <span className="text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                系统角色（赤陶焦点环 --ring）
              </span>
              <input
                type="text"
                value={promptTitle}
                onChange={(e) => onPromptTitleChange(e.target.value)}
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
                <div className="text-[10px] font-medium">深度思考模式</div>
                <div className="text-[9px]" style={{ color: "var(--muted-foreground)" }}>
                  长文推演 · 柔和低眩光
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={extendedThink}
                onClick={() => onExtendedThinkChange(!extendedThink)}
                className="relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full transition-colors"
                style={{ backgroundColor: extendedThink ? "var(--primary)" : "var(--input)" }}
              >
                <span
                  className={cn(
                    "inline-block size-3 rounded-full transition-transform",
                    extendedThink ? "translate-x-3.5" : "translate-x-0.5",
                  )}
                  style={{ backgroundColor: extendedThink ? "var(--primary-foreground)" : "var(--background)" }}
                />
              </button>
            </div>
          </div>

          <div className="mt-2 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onRun}
                className="flex-1 cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
              >
                发送提示{runCount > 0 ? ` (${runCount})` : ""}
              </button>
              <button
                type="button"
                onClick={() => onPromptTitleChange("人文编辑与研究助理")}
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
                { k: "Paper", v: "--background" },
                { k: "Card", v: "--card" },
                { k: "Stone", v: "--secondary" },
                { k: "Clay", v: "--primary" },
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

export default function ClaudeWarmTerracottaDemo() {
  const [view, setView] = useState<ViewKey>("dual");
  const [codeFmt, setCodeFmt] = useState<CodeFmt>("both");
  const [paletteMode, setPaletteMode] = useState<Mode>("light");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [activeNav, setActiveNav] = useState(0);
  const [activeStatus, setActiveStatus] = useState<StatusKey>("success");
  const [activeBar, setActiveBar] = useState(0);
  const [promptTitle, setPromptTitle] = useState("人文编辑与研究助理");
  const [extendedThink, setExtendedThink] = useState(true);
  const [runCount, setRunCount] = useState(0);

  const [pairMode, setPairMode] = useState<Mode>("light");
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
              <span className="size-4 rounded-full border border-stone-300 bg-[#faf9f5]" />
              <span className="size-4 rounded-full border border-orange-300 bg-[#ad4f2f]" />
              <span className="size-4 rounded-full border border-stone-600 bg-[#262624]" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">Claude · 暖白纸面与赤陶橙</div>
              <div className="text-[10px] text-muted-foreground">TweakCN 预设 · 赤陶 AA 校准 · Apache-2.0</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Claude 配色视图" />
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
                    className="flex min-w-[74px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-md border bg-card text-left transition-transform hover:-translate-y-0.5"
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
                WCAG 2.1 实算（AA 校准）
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
            <ClaudeStudioMini
              mode="light"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              promptTitle={promptTitle}
              onPromptTitleChange={setPromptTitle}
              extendedThink={extendedThink}
              onExtendedThinkChange={setExtendedThink}
              runCount={runCount}
              onRun={() => setRunCount((c) => c + 1)}
            />
            <ClaudeStudioMini
              mode="dark"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              promptTitle={promptTitle}
              onPromptTitleChange={setPromptTitle}
              extendedThink={extendedThink}
              onExtendedThinkChange={setExtendedThink}
              runCount={runCount}
              onRun={() => setRunCount((c) => c + 1)}
            />
          </div>
        </div>
      )}

      {view === "palette" && (
        <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-muted-foreground" />
              <span className="text-xs font-semibold">暖白纸面 / 暖石阶 / 赤陶橙（原预设 #c96442 3.63:1 → 校准 #ad4f2f 5.33:1 AA）</span>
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
                  {m === "light" ? "浅色暖纸" : "深色暖炭"}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4 grid grid-cols-5 gap-2 sm:grid-cols-10">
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
                <div className="text-sm font-semibold">Aa 暖纸与赤陶橙校准样本</div>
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
