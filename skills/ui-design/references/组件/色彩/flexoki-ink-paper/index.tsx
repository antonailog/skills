// 来源：https://stephango.com/flexoki （kepano/flexoki）｜许可证：MIT
// 移植说明：隔离 Flexoki 暖纸墨水长文阅读双模变量到容器作用域；呈现官方 Paper→Black 暖灰阶与天然颜料色、知识库/长文阅读台浅深双模对照、实时 WCAG 2.1 对比度计算与自由配对测算。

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
  { key: "palette", label: "纸墨色阶与颜料" },
  { key: "contrast", label: "WCAG 对比度矩阵" },
] as const;

const FLEXOKI_BASE = [
  { step: "paper", hex: "#fffcf0", oklch: "oklch(0.990 0.016 95.2)" },
  { step: "50", hex: "#f2f0e5", oklch: "oklch(0.954 0.015 98.3)" },
  { step: "100", hex: "#e6e4d9", oklch: "oklch(0.917 0.015 98.3)" },
  { step: "150", hex: "#dad8ce", oklch: "oklch(0.881 0.014 97.5)" },
  { step: "200", hex: "#cecdc3", oklch: "oklch(0.846 0.014 102.1)" },
  { step: "500", hex: "#878580", oklch: "oklch(0.617 0.008 88.7)" },
  { step: "600", hex: "#6f6e69", oklch: "oklch(0.538 0.008 97.4)" },
  { step: "800", hex: "#403e3c", oklch: "oklch(0.365 0.004 67.7)" },
  { step: "850", hex: "#343331", oklch: "oklch(0.321 0.004 84.6)" },
  { step: "900", hex: "#282726", oklch: "oklch(0.273 0.002 67.7)" },
  { step: "950", hex: "#1c1b1a", oklch: "oklch(0.223 0.002 67.7)" },
  { step: "black", hex: "#100f0f", oklch: "oklch(0.170 0.002 17.3)" },
];

const FLEXOKI_PIGMENTS = [
  { name: "Cyan", lightHex: "#1c6c66", darkHex: "#3aa99f" },
  { name: "Green", lightHex: "#536907", darkHex: "#879a39" },
  { name: "Yellow", lightHex: "#8e6b01", darkHex: "#d0a215" },
  { name: "Orange", lightHex: "#bc5215", darkHex: "#da702c" },
  { name: "Red", lightHex: "#af3029", darkHex: "#e8705f" },
  { name: "Blue", lightHex: "#205ea6", darkHex: "#4385be" },
  { name: "Purple", lightHex: "#5e409d", darkHex: "#8b7ec8" },
];

const TOKENS: TokenItem[] = [
  { varName: "--background", label: "Paper / Black", m3Role: "surface", lightHex: "#fffcf0", lightOklch: "oklch(0.990 0.016 95.2)", darkHex: "#100f0f", darkOklch: "oklch(0.170 0.002 17.3)" },
  { varName: "--foreground", label: "Ink / Base-200", m3Role: "on-surface", lightHex: "#100f0f", lightOklch: "oklch(0.170 0.002 17.3)", darkHex: "#cecdc3", darkOklch: "oklch(0.846 0.014 102.1)" },
  { varName: "--card", label: "Base-50 / 950", m3Role: "surface-container-low", lightHex: "#f2f0e5", lightOklch: "oklch(0.954 0.015 98.3)", darkHex: "#1c1b1a", darkOklch: "oklch(0.223 0.002 67.7)" },
  { varName: "--card-foreground", label: "Card Fg", m3Role: "on-surface", lightHex: "#100f0f", lightOklch: "oklch(0.170 0.002 17.3)", darkHex: "#cecdc3", darkOklch: "oklch(0.846 0.014 102.1)" },
  { varName: "--primary", label: "Cyan-700 / 400", m3Role: "primary", lightHex: "#1c6c66", lightOklch: "oklch(0.483 0.075 187.6)", darkHex: "#3aa99f", darkOklch: "oklch(0.670 0.100 186.6)" },
  { varName: "--primary-foreground", label: "Primary Fg", m3Role: "on-primary", lightHex: "#fffcf0", lightOklch: "oklch(0.990 0.016 95.2)", darkHex: "#100f0f", darkOklch: "oklch(0.170 0.002 17.3)" },
  { varName: "--secondary", label: "Base-100 / 900", m3Role: "secondary-container", lightHex: "#e6e4d9", lightOklch: "oklch(0.917 0.015 98.3)", darkHex: "#282726", darkOklch: "oklch(0.273 0.002 67.7)" },
  { varName: "--secondary-foreground", label: "Secondary Fg", m3Role: "on-secondary", lightHex: "#100f0f", lightOklch: "oklch(0.170 0.002 17.3)", darkHex: "#cecdc3", darkOklch: "oklch(0.846 0.014 102.1)" },
  { varName: "--muted", label: "Muted", m3Role: "surface-container-high", lightHex: "#f2f0e5", lightOklch: "oklch(0.954 0.015 98.3)", darkHex: "#1c1b1a", darkOklch: "oklch(0.223 0.002 67.7)" },
  { varName: "--muted-foreground", label: "Base-600 / 500", m3Role: "on-surface-variant", lightHex: "#6f6e69", lightOklch: "oklch(0.538 0.008 97.4)", darkHex: "#878580", darkOklch: "oklch(0.617 0.008 88.7)" },
  { varName: "--accent", label: "Cyan Tint", m3Role: "tertiary-container", lightHex: "#ddf1e4", lightOklch: "oklch(0.940 0.027 157.4)", darkHex: "#143f3c", darkOklch: "oklch(0.337 0.047 188.8)" },
  { varName: "--accent-foreground", label: "Accent Fg", m3Role: "on-tertiary", lightHex: "#164f4a", lightOklch: "oklch(0.390 0.058 186.7)", darkHex: "#a2dece", darkOklch: "oklch(0.855 0.065 176.4)" },
  { varName: "--border", label: "Border", m3Role: "outline-variant", lightHex: "#e6e4d9", lightOklch: "oklch(0.917 0.015 98.3)", darkHex: "#282726", darkOklch: "oklch(0.273 0.002 67.7)" },
  { varName: "--input", label: "Input", m3Role: "outline", lightHex: "#cecdc3", lightOklch: "oklch(0.846 0.014 102.1)", darkHex: "#403e3c", darkOklch: "oklch(0.365 0.004 67.7)" },
  { varName: "--ring", label: "Focus Ring", m3Role: "focus", lightHex: "#1c6c66", lightOklch: "oklch(0.483 0.075 187.6)", darkHex: "#3aa99f", darkOklch: "oklch(0.670 0.100 186.6)" },
  { varName: "--destructive", label: "Red-600 / 300", m3Role: "error", lightHex: "#af3029", lightOklch: "oklch(0.504 0.165 27.8)", darkHex: "#e8705f", darkOklch: "oklch(0.683 0.152 29.8)" },
  { varName: "--destructive-foreground", label: "Destructive Fg", m3Role: "on-error", lightHex: "#fffcf0", lightOklch: "oklch(0.990 0.016 95.2)", darkHex: "#100f0f", darkOklch: "oklch(0.170 0.002 17.3)" },
  { varName: "--success", label: "Green Pigment", m3Role: "semantic.success", lightHex: "#536907", lightOklch: "oklch(0.485 0.116 123.0)", darkHex: "#879a39", darkOklch: "oklch(0.651 0.124 119.4)" },
  { varName: "--success-subtle", label: "Success Subtle", m3Role: "success-container", lightHex: "#edeecf", lightOklch: "oklch(0.940 0.041 108.7)", darkHex: "#252d09", darkOklch: "oklch(0.281 0.056 120.9)" },
  { varName: "--success-subtle-foreground", label: "Success Subtle Fg", m3Role: "on-success-container", lightHex: "#3d4c07", lightOklch: "oklch(0.390 0.090 122.1)", darkHex: "#cdd597", darkOklch: "oklch(0.852 0.082 114.1)" },
  { varName: "--warning", label: "Yellow Pigment", m3Role: "semantic.warning", lightHex: "#8e6b01", lightOklch: "oklch(0.548 0.112 85.8)", darkHex: "#d0a215", darkOklch: "oklch(0.735 0.146 87.5)" },
  { varName: "--warning-subtle", label: "Warning Subtle", m3Role: "warning-container", lightHex: "#faeec6", lightOklch: "oklch(0.949 0.054 93.3)", darkHex: "#3a2d04", darkOklch: "oklch(0.304 0.058 90.1)" },
  { varName: "--warning-subtle-foreground", label: "Warning Subtle Fg", m3Role: "on-warning-container", lightHex: "#664d01", lightOklch: "oklch(0.435 0.088 86.9)", darkHex: "#f1d67e", darkOklch: "oklch(0.880 0.112 92.9)" },
  { varName: "--error-subtle", label: "Error Subtle", m3Role: "error-container", lightHex: "#ffe1d5", lightOklch: "oklch(0.931 0.037 43.1)", darkHex: "#3e1715", darkOklch: "oklch(0.264 0.062 25.1)" },
  { varName: "--error-subtle-foreground", label: "Error Subtle Fg", m3Role: "on-error-container", lightHex: "#6c201c", lightOklch: "oklch(0.363 0.109 27.0)", darkHex: "#f89a8a", darkOklch: "oklch(0.778 0.116 30.3)" },
  { varName: "--info", label: "Blue Pigment", m3Role: "semantic.info", lightHex: "#205ea6", lightOklch: "oklch(0.482 0.131 254.8)", darkHex: "#4385be", darkOklch: "oklch(0.599 0.110 247.0)" },
  { varName: "--info-subtle", label: "Info Subtle", m3Role: "info-container", lightHex: "#e1eceb", lightOklch: "oklch(0.935 0.012 190.4)", darkHex: "#12253b", darkOklch: "oklch(0.260 0.049 253.2)" },
  { varName: "--info-subtle-foreground", label: "Info Subtle Fg", m3Role: "on-info-container", lightHex: "#163b66", lightOklch: "oklch(0.350 0.086 254.2)", darkHex: "#abcfe2", darkOklch: "oklch(0.835 0.047 231.0)" },
  { varName: "--sidebar", label: "Sidebar", m3Role: "sidebar-surface", lightHex: "#f2f0e5", lightOklch: "oklch(0.954 0.015 98.3)", darkHex: "#1c1b1a", darkOklch: "oklch(0.223 0.002 67.7)" },
  { varName: "--chart-1", label: "Chart 1 (Cyan)", m3Role: "series-1", lightHex: "#24837b", lightOklch: "oklch(0.554 0.086 186.7)", darkHex: "#3aa99f", darkOklch: "oklch(0.670 0.100 186.6)" },
  { varName: "--chart-2", label: "Chart 2 (Orange)", m3Role: "series-2", lightHex: "#bc5215", lightOklch: "oklch(0.567 0.152 45.0)", darkHex: "#da702c", darkOklch: "oklch(0.658 0.154 49.3)" },
  { varName: "--chart-3", label: "Chart 3 (Blue)", m3Role: "series-3", lightHex: "#205ea6", lightOklch: "oklch(0.482 0.131 254.8)", darkHex: "#4385be", darkOklch: "oklch(0.599 0.110 247.0)" },
  { varName: "--chart-4", label: "Chart 4 (Green)", m3Role: "series-4", lightHex: "#66800b", lightOklch: "oklch(0.559 0.134 122.9)", darkHex: "#879a39", darkOklch: "oklch(0.651 0.124 119.4)" },
  { varName: "--chart-5", label: "Chart 5 (Purple)", m3Role: "series-5", lightHex: "#5e409d", lightOklch: "oklch(0.454 0.145 294.8)", darkHex: "#8b7ec8", darkOklch: "oklch(0.635 0.110 291.0)" },
];

const TOKEN_MAP = Object.fromEntries(TOKENS.map((t) => [t.varName, t])) as Record<string, TokenItem>;

const AUDIT_PAIRS: { label: string; fg: string; bg: string }[] = [
  { label: "墨水正文 / 日光纸", fg: "--foreground", bg: "--background" },
  { label: "次要标注 / 画布", fg: "--muted-foreground", bg: "--background" },
  { label: "主按钮 / 墨青 Cyan", fg: "--primary-foreground", bg: "--primary" },
  { label: "主色 / 画布", fg: "--primary", bg: "--background" },
  { label: "卡片正文 / 纸阶卡片", fg: "--card-foreground", bg: "--card" },
  { label: "强调文字 / 青底", fg: "--accent-foreground", bg: "--accent" },
  { label: "危险文字 / 颜料红", fg: "--destructive-foreground", bg: "--destructive" },
  { label: "成功提示 / 苔绿浅底", fg: "--success-subtle-foreground", bg: "--success-subtle" },
  { label: "警告提示 / 赭黄浅底", fg: "--warning-subtle-foreground", bg: "--warning-subtle" },
  { label: "错误提示 / 朱红浅底", fg: "--error-subtle-foreground", bg: "--error-subtle" },
  { label: "信息提示 / 靛蓝浅底", fg: "--info-subtle-foreground", bg: "--info-subtle" },
];

const CHART_DATA = [
  { label: "读书", value: 90, varName: "--chart-1" },
  { label: "摘录", value: 72, varName: "--chart-2" },
  { label: "双链", value: 65, varName: "--chart-3" },
  { label: "复习", value: 54, varName: "--chart-4" },
  { label: "归档", value: 42, varName: "--chart-5" },
];

const STATUS_META: Record<StatusKey, { label: string; title: string; detail: string; Icon: typeof CheckCircle2 }> = {
  success: { label: "苔绿", title: "双链索引已同步", detail: "1,284 篇 Markdown 笔记完成全文倒排索引。", Icon: CheckCircle2 },
  warning: { label: "赭黄", title: "3 条孤立卡片待关联", detail: "建议补充主题 MOC 链接以便长期回溯。", Icon: AlertTriangle },
  error: { label: "朱红", title: "附件路径失效", detail: "未找到 attachments/fig-04.png，请检查相对路径。", Icon: XCircle },
  info: { label: "靛蓝", title: "零眩光纸墨对比", detail: "浅色正文 18.6:1、深色 12.0:1，适合长时间读写。", Icon: Info },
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
  noteTag: string;
  onNoteTagChange: (v: string) => void;
  sepiaFocus: boolean;
  onSepiaFocusChange: (v: boolean) => void;
  savedCount: number;
  onSave: () => void;
}

function FlexokiVaultMini({
  mode,
  activeNav,
  onNavChange,
  activeStatus,
  onStatusChange,
  activeBar,
  onBarChange,
  noteTag,
  onNoteTagChange,
  sepiaFocus,
  onSepiaFocusChange,
  savedCount,
  onSave,
}: MiniAppProps) {
  const status = STATUS_META[activeStatus];
  const StatusIcon = status.Icon;
  const navItems = ["长文", "卡片盒", "图谱"];

  return (
    <div
      className={cn(
        mode === "light" ? "pal-flexoki-ink-paper-light" : "pal-flexoki-ink-paper-dark",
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
            {mode === "light" ? "日光纸 #FFFCF0" : "墨黑 #100F0F"}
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
            新建笔记
          </button>
          <button
            type="button"
            onClick={() => onStatusChange("error")}
            className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium"
            style={{ backgroundColor: "var(--destructive)", color: "var(--destructive-foreground)" }}
          >
            移除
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
                  本周阅读沉淀 · {navItems[activeNav]}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-lg font-semibold tracking-tight tabular-nums">14.6h</span>
                  <span
                    className="rounded px-1 text-[10px] font-medium"
                    style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
                  >
                    8 颜料色
                  </span>
                </div>
              </div>
              <span
                className="rounded border px-1.5 py-0.5 font-mono text-[10px]"
                style={{ backgroundColor: "var(--background)", borderColor: "var(--border)", color: "var(--muted-foreground)" }}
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
                      {d.value}m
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
              <span className="text-[11px] font-semibold">知识库归档</span>
              <span
                className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                style={{ backgroundColor: "var(--secondary)", color: "var(--secondary-foreground)" }}
              >
                Obsidian 风
              </span>
            </div>

            <label className="block space-y-1">
              <span className="text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                标签与双链（墨青焦点环）
              </span>
              <input
                type="text"
                value={noteTag}
                onChange={(e) => onNoteTagChange(e.target.value)}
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
              style={{ backgroundColor: "var(--background)", borderColor: "var(--border)" }}
            >
              <div className="leading-tight">
                <div className="text-[10px] font-medium">沉浸护眼阅读</div>
                <div className="text-[9px]" style={{ color: "var(--muted-foreground)" }}>
                  纸感底色 · 降低高光疲劳
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={sepiaFocus}
                onClick={() => onSepiaFocusChange(!sepiaFocus)}
                className="relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full transition-colors"
                style={{ backgroundColor: sepiaFocus ? "var(--primary)" : "var(--input)" }}
              >
                <span
                  className={cn(
                    "inline-block size-3 rounded-full transition-transform",
                    sepiaFocus ? "translate-x-3.5" : "translate-x-0.5",
                  )}
                  style={{ backgroundColor: sepiaFocus ? "var(--primary-foreground)" : "var(--background)" }}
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
                存入卡片盒{savedCount > 0 ? ` (${savedCount})` : ""}
              </button>
              <button
                type="button"
                onClick={() => onNoteTagChange("#reading/flexoki-ink")}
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
                { k: "Accent", v: "--accent" },
                { k: "Cyan", v: "--primary" },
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

export default function FlexokiInkPaperDemo() {
  const [view, setView] = useState<ViewKey>("dual");
  const [codeFmt, setCodeFmt] = useState<CodeFmt>("both");
  const [paletteMode, setPaletteMode] = useState<Mode>("light");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [activeNav, setActiveNav] = useState(0);
  const [activeStatus, setActiveStatus] = useState<StatusKey>("info");
  const [activeBar, setActiveBar] = useState(0);
  const [noteTag, setNoteTag] = useState("#reading/flexoki-ink");
  const [sepiaFocus, setSepiaFocus] = useState(true);
  const [savedCount, setSavedCount] = useState(0);

  const [pairMode, setPairMode] = useState<Mode>("light");
  const [pairFg, setPairFg] = useState("--foreground");
  const [pairBg, setPairBg] = useState("--background");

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
              <span className="size-4 rounded-full border border-stone-300 bg-[#fffcf0]" />
              <span className="size-4 rounded-full border border-teal-700 bg-[#1c6c66]" />
              <span className="size-4 rounded-full border border-stone-700 bg-[#100f0f]" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">Flexoki · 暖纸墨水长文阅读色系</div>
              <div className="text-[10px] text-muted-foreground">kepano/flexoki · 纸墨 18.6:1 · MIT</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Flexoki 视图" />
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
              {FLEXOKI_BASE.map((sw) => {
                const isCopied = copiedKey === `sw-${sw.step}`;
                const val = codeFmt === "oklch" ? sw.oklch : sw.hex;
                return (
                  <button
                    key={sw.step}
                    type="button"
                    onClick={() => copyText(`sw-${sw.step}`, val)}
                    title={`点击复制 base-${sw.step} ${sw.hex}`}
                    className="flex min-w-[68px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-md border bg-card text-left transition-transform hover:-translate-y-0.5"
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

          <div className="grid min-h-0 flex-1 grid-cols-2 divide-x overflow-hidden">
            <FlexokiVaultMini
              mode="light"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              noteTag={noteTag}
              onNoteTagChange={setNoteTag}
              sepiaFocus={sepiaFocus}
              onSepiaFocusChange={setSepiaFocus}
              savedCount={savedCount}
              onSave={() => setSavedCount((c) => c + 1)}
            />
            <FlexokiVaultMini
              mode="dark"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              noteTag={noteTag}
              onNoteTagChange={setNoteTag}
              sepiaFocus={sepiaFocus}
              onSepiaFocusChange={setSepiaFocus}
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
              <span className="text-xs font-semibold">Flexoki Paper→Black 暖灰阶 + 天然颜料色（点击复制）</span>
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
                  {m === "light" ? "浅色纸面" : "深色墨黑"}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-2.5 grid grid-cols-6 gap-1.5 sm:grid-cols-12">
            {FLEXOKI_BASE.map((sw) => (
              <button
                key={sw.step}
                type="button"
                onClick={() => copyText(`fx-${sw.step}`, `${sw.hex} /* ${sw.oklch} */`)}
                className="cursor-pointer overflow-hidden rounded-lg border bg-card text-left hover:shadow-sm"
              >
                <div className="h-7 w-full border-b" style={{ backgroundColor: sw.hex }} />
                <div className="p-1.5 leading-tight">
                  <div className="flex items-center justify-between text-[9px] font-semibold">
                    <span>{sw.step}</span>
                    {copiedKey === `fx-${sw.step}` && <Check className="size-2.5 text-emerald-600" />}
                  </div>
                  <div className="font-mono text-[8.5px] text-muted-foreground">{sw.hex}</div>
                </div>
              </button>
            ))}
          </div>

          <div className="mb-4 grid grid-cols-7 gap-2">
            {FLEXOKI_PIGMENTS.map((p) => {
              const hex = paletteMode === "light" ? p.lightHex : p.darkHex;
              return (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => copyText(`pig-${p.name}`, hex)}
                  className="cursor-pointer overflow-hidden rounded-lg border bg-card text-left hover:shadow-sm"
                >
                  <div className="grid h-6 grid-cols-2 border-b">
                    <span style={{ backgroundColor: p.lightHex }} />
                    <span style={{ backgroundColor: p.darkHex }} />
                  </div>
                  <div className="px-1.5 py-1 leading-tight">
                    <div className="flex items-center justify-between text-[9.5px] font-semibold">
                      <span>{p.name}</span>
                      {copiedKey === `pig-${p.name}` && <Check className="size-2.5 text-emerald-600" />}
                    </div>
                    <div className="font-mono text-[9px] text-muted-foreground">{hex}</div>
                  </div>
                </button>
              );
            })}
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
                <div className="text-sm font-semibold">Aa 纸墨长文阅读样本</div>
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
