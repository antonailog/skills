// 来源：https://yeun.github.io/open-color/ （yeun/open-color open-color.css）｜许可证：MIT
// 移植说明：隔离 Open Color 均亮灰阶与功能蓝双模 CSS 变量到容器作用域；呈现原版 gray-0..9 与 blue-0..9 均亮色阶、白板/工具台双模迷你界面、实时 WCAG 2.1 对比度计算与自定义配对测算。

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
  { key: "palette", label: "均亮色阶与 Token" },
  { key: "contrast", label: "WCAG 对比度矩阵" },
] as const;

const OC_GRAY_SCALE = [
  { step: "gray-0", hex: "#f8f9fa", oklch: "oklch(0.982 0.002 247.8)" },
  { step: "gray-1", hex: "#f1f3f5", oklch: "oklch(0.963 0.003 247.9)" },
  { step: "gray-2", hex: "#e9ecef", oklch: "oklch(0.942 0.005 247.9)" },
  { step: "gray-3", hex: "#dee2e6", oklch: "oklch(0.911 0.007 247.9)" },
  { step: "gray-4", hex: "#ced4da", oklch: "oklch(0.867 0.011 247.9)" },
  { step: "gray-5", hex: "#adb5bd", oklch: "oklch(0.769 0.015 248.0)" },
  { step: "gray-6", hex: "#868e96", oklch: "oklch(0.640 0.016 248.1)" },
  { step: "gray-7", hex: "#495057", oklch: "oklch(0.428 0.015 248.2)" },
  { step: "gray-8", hex: "#343a40", oklch: "oklch(0.345 0.013 248.2)" },
  { step: "gray-9", hex: "#212529", oklch: "oklch(0.262 0.009 248.2)" },
];

const OC_BLUE_SCALE = [
  { step: "blue-0", hex: "#e7f5ff", oklch: "oklch(0.963 0.020 238.7)" },
  { step: "blue-1", hex: "#d0ebff", oklch: "oklch(0.927 0.039 240.0)" },
  { step: "blue-2", hex: "#a5d8ff", oklch: "oklch(0.858 0.078 242.1)" },
  { step: "blue-3", hex: "#74c0fc", oklch: "oklch(0.782 0.115 243.8)" },
  { step: "blue-4", hex: "#4dabf7", oklch: "oklch(0.718 0.145 246.5)" },
  { step: "blue-5", hex: "#339af0", oklch: "oklch(0.668 0.161 248.9)" },
  { step: "blue-6", hex: "#228be6", oklch: "oklch(0.626 0.164 250.3)" },
  { step: "blue-7", hex: "#1c7ed6", oklch: "oklch(0.586 0.159 251.3)" },
  { step: "blue-8", hex: "#1971c2", oklch: "oklch(0.543 0.149 251.7)" },
  { step: "blue-9", hex: "#1864ab", oklch: "oklch(0.497 0.133 251.6)" },
];

const TOKENS: TokenItem[] = [
  { varName: "--background", label: "Background", m3Role: "surface", lightHex: "#f8f9fa", lightOklch: "oklch(0.982 0.002 247.8)", darkHex: "#16191d", darkOklch: "oklch(0.212 0.009 255.6)" },
  { varName: "--foreground", label: "Foreground", m3Role: "on-surface", lightHex: "#212529", lightOklch: "oklch(0.262 0.009 248.2)", darkHex: "#f1f3f5", darkOklch: "oklch(0.963 0.003 247.9)" },
  { varName: "--card", label: "Card", m3Role: "surface-container-low", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#212529", darkOklch: "oklch(0.262 0.009 248.2)" },
  { varName: "--card-foreground", label: "Card Fg", m3Role: "on-surface", lightHex: "#212529", lightOklch: "oklch(0.262 0.009 248.2)", darkHex: "#f1f3f5", darkOklch: "oklch(0.963 0.003 247.9)" },
  { varName: "--primary", label: "Primary (blue-8/3)", m3Role: "primary", lightHex: "#1971c2", lightOklch: "oklch(0.543 0.149 251.7)", darkHex: "#74c0fc", darkOklch: "oklch(0.782 0.115 243.8)" },
  { varName: "--primary-foreground", label: "Primary Fg", m3Role: "on-primary", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#111820", darkOklch: "oklch(0.206 0.019 252.1)" },
  { varName: "--secondary", label: "Secondary", m3Role: "secondary-container", lightHex: "#e9ecef", lightOklch: "oklch(0.942 0.005 247.9)", darkHex: "#343a40", darkOklch: "oklch(0.345 0.013 248.2)" },
  { varName: "--secondary-foreground", label: "Secondary Fg", m3Role: "on-secondary", lightHex: "#212529", lightOklch: "oklch(0.262 0.009 248.2)", darkHex: "#f1f3f5", darkOklch: "oklch(0.963 0.003 247.9)" },
  { varName: "--muted", label: "Muted", m3Role: "surface-container-high", lightHex: "#f1f3f5", lightOklch: "oklch(0.963 0.003 247.9)", darkHex: "#2b3035", darkOklch: "oklch(0.306 0.011 248.2)" },
  { varName: "--muted-foreground", label: "Muted Fg", m3Role: "on-surface-variant", lightHex: "#495057", lightOklch: "oklch(0.428 0.015 248.2)", darkHex: "#adb5bd", darkOklch: "oklch(0.769 0.015 248.0)" },
  { varName: "--accent", label: "Accent", m3Role: "tertiary-container", lightHex: "#e7f5ff", lightOklch: "oklch(0.963 0.020 238.7)", darkHex: "#1c334a", darkOklch: "oklch(0.314 0.051 249.7)" },
  { varName: "--accent-foreground", label: "Accent Fg", m3Role: "on-tertiary", lightHex: "#1864ab", lightOklch: "oklch(0.497 0.133 251.6)", darkHex: "#d0ebff", darkOklch: "oklch(0.927 0.039 240.0)" },
  { varName: "--border", label: "Border", m3Role: "outline-variant", lightHex: "#dee2e6", lightOklch: "oklch(0.911 0.007 247.9)", darkHex: "#343a40", darkOklch: "oklch(0.345 0.013 248.2)" },
  { varName: "--input", label: "Input", m3Role: "outline", lightHex: "#ced4da", lightOklch: "oklch(0.867 0.011 247.9)", darkHex: "#495057", darkOklch: "oklch(0.428 0.015 248.2)" },
  { varName: "--ring", label: "Focus Ring", m3Role: "focus", lightHex: "#228be6", lightOklch: "oklch(0.626 0.164 250.3)", darkHex: "#74c0fc", darkOklch: "oklch(0.782 0.115 243.8)" },
  { varName: "--destructive", label: "Destructive", m3Role: "error", lightHex: "#c92a2a", lightOklch: "oklch(0.546 0.195 26.6)", darkHex: "#ff8787", darkOklch: "oklch(0.756 0.146 21.1)" },
  { varName: "--destructive-foreground", label: "Destructive Fg", m3Role: "on-error", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#1a0b0b", darkOklch: "oklch(0.172 0.026 20.1)" },
  { varName: "--success", label: "Success (teal-9)", m3Role: "semantic.success", lightHex: "#087f5b", lightOklch: "oklch(0.529 0.110 164.7)", darkHex: "#69db7c", darkOklch: "oklch(0.802 0.168 147.3)" },
  { varName: "--success-subtle", label: "Success Subtle", m3Role: "success-container", lightHex: "#e6fcf5", lightOklch: "oklch(0.973 0.025 174.8)", darkHex: "#172d1b", darkOklch: "oklch(0.273 0.044 148.7)" },
  { varName: "--success-subtle-foreground", label: "Success Subtle Fg", m3Role: "on-success-container", lightHex: "#087f5b", lightOklch: "oklch(0.529 0.110 164.7)", darkHex: "#b2f2bb", darkOklch: "oklch(0.904 0.099 148.4)" },
  { varName: "--warning", label: "Warning", m3Role: "semantic.warning", lightHex: "#9c5700", lightOklch: "oklch(0.526 0.122 61.0)", darkHex: "#ffd43b", darkOklch: "oklch(0.883 0.165 92.2)" },
  { varName: "--warning-subtle", label: "Warning Subtle", m3Role: "warning-container", lightHex: "#fff9db", lightOklch: "oklch(0.979 0.040 97.8)", darkHex: "#2e2408", darkOklch: "oklch(0.265 0.045 89.2)" },
  { varName: "--warning-subtle-foreground", label: "Warning Subtle Fg", m3Role: "on-warning-container", lightHex: "#804700", lightOklch: "oklch(0.457 0.106 61.6)", darkHex: "#ffec99", darkOklch: "oklch(0.940 0.105 96.8)" },
  { varName: "--error-subtle", label: "Error Subtle", m3Role: "error-container", lightHex: "#fff5f5", lightOklch: "oklch(0.978 0.011 17.3)", darkHex: "#331616", darkOklch: "oklch(0.243 0.047 21.1)" },
  { varName: "--error-subtle-foreground", label: "Error Subtle Fg", m3Role: "on-error-container", lightHex: "#c92a2a", lightOklch: "oklch(0.546 0.195 26.6)", darkHex: "#ffc9c9", darkOklch: "oklch(0.883 0.062 18.4)" },
  { varName: "--info", label: "Info", m3Role: "semantic.info", lightHex: "#1971c2", lightOklch: "oklch(0.543 0.149 251.7)", darkHex: "#74c0fc", darkOklch: "oklch(0.782 0.115 243.8)" },
  { varName: "--info-subtle", label: "Info Subtle", m3Role: "info-container", lightHex: "#e7f5ff", lightOklch: "oklch(0.963 0.020 238.7)", darkHex: "#14293d", darkOklch: "oklch(0.274 0.046 248.8)" },
  { varName: "--info-subtle-foreground", label: "Info Subtle Fg", m3Role: "on-info-container", lightHex: "#1864ab", lightOklch: "oklch(0.497 0.133 251.6)", darkHex: "#d0ebff", darkOklch: "oklch(0.927 0.039 240.0)" },
  { varName: "--sidebar", label: "Sidebar", m3Role: "sidebar-surface", lightHex: "#f1f3f5", lightOklch: "oklch(0.963 0.003 247.9)", darkHex: "#1b1f23", darkOklch: "oklch(0.237 0.010 248.2)" },
  { varName: "--chart-1", label: "Chart 1 (blue)", m3Role: "series-1", lightHex: "#1c7ed6", lightOklch: "oklch(0.586 0.159 251.3)", darkHex: "#74c0fc", darkOklch: "oklch(0.782 0.115 243.8)" },
  { varName: "--chart-2", label: "Chart 2 (teal)", m3Role: "series-2", lightHex: "#0ca678", lightOklch: "oklch(0.643 0.134 164.7)", darkHex: "#63e6be", darkOklch: "oklch(0.841 0.130 170.1)" },
  { varName: "--chart-3", label: "Chart 3 (yellow)", m3Role: "series-3", lightHex: "#f08c00", lightOklch: "oklch(0.731 0.167 62.6)", darkHex: "#ffd43b", darkOklch: "oklch(0.883 0.165 92.2)" },
  { varName: "--chart-4", label: "Chart 4 (grape)", m3Role: "series-4", lightHex: "#ae3ec9", lightOklch: "oklch(0.578 0.219 319.1)", darkHex: "#da77f2", darkOklch: "oklch(0.725 0.196 319.5)" },
  { varName: "--chart-5", label: "Chart 5 (red)", m3Role: "series-5", lightHex: "#f03e3e", lightOklch: "oklch(0.632 0.214 25.8)", darkHex: "#ff8787", darkOklch: "oklch(0.756 0.146 21.1)" },
];

const TOKEN_MAP = Object.fromEntries(TOKENS.map((t) => [t.varName, t])) as Record<string, TokenItem>;

const AUDIT_PAIRS: { label: string; fg: string; bg: string }[] = [
  { label: "正文 / 画布", fg: "--foreground", bg: "--background" },
  { label: "次要文字 / 画布", fg: "--muted-foreground", bg: "--background" },
  { label: "主按钮 / blue-8 & 3", fg: "--primary-foreground", bg: "--primary" },
  { label: "主色 / 画布", fg: "--primary", bg: "--background" },
  { label: "卡片正文 / 卡片底", fg: "--card-foreground", bg: "--card" },
  { label: "强调文字 / 强调底", fg: "--accent-foreground", bg: "--accent" },
  { label: "危险文字 / 危险色", fg: "--destructive-foreground", bg: "--destructive" },
  { label: "成功提示 / teal-9", fg: "--success-subtle-foreground", bg: "--success-subtle" },
  { label: "警告提示 / 浅底", fg: "--warning-subtle-foreground", bg: "--warning-subtle" },
  { label: "错误提示 / 浅底", fg: "--error-subtle-foreground", bg: "--error-subtle" },
  { label: "信息提示 / 浅底", fg: "--info-subtle-foreground", bg: "--info-subtle" },
];

const CHART_DATA = [
  { label: "Blue", value: 78, varName: "--chart-1" },
  { label: "Teal", value: 74, varName: "--chart-2" },
  { label: "Amber", value: 64, varName: "--chart-3" },
  { label: "Grape", value: 58, varName: "--chart-4" },
  { label: "Red", value: 49, varName: "--chart-5" },
];

const STATUS_META: Record<StatusKey, { label: string; title: string; detail: string; Icon: typeof CheckCircle2 }> = {
  success: { label: "Teal", title: "画布导出成功", detail: "teal-9 (#087f5b) 5.04:1，全量按钮达 AA 标准。", Icon: CheckCircle2 },
  warning: { label: "Yellow", title: "图层数量较多", detail: "当前白板含 142 个矢量节点，建议分组归档。", Icon: AlertTriangle },
  error: { label: "Red", title: "协作连接中断", detail: "本地草稿已缓存，恢复网络后将自动合并。", Icon: XCircle },
  info: { label: "Blue", title: "同级均亮对齐", detail: "13 个色相在 0–9 阶视觉重量均衡不刺眼。", Icon: Info },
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
  boardTitle: string;
  onBoardTitleChange: (v: string) => void;
  snapGrid: boolean;
  onSnapGridChange: (v: boolean) => void;
  exportCount: number;
  onExport: () => void;
}

function OpenColorWorkbenchMini({
  mode,
  activeNav,
  onNavChange,
  activeStatus,
  onStatusChange,
  activeBar,
  onBarChange,
  boardTitle,
  onBoardTitleChange,
  snapGrid,
  onSnapGridChange,
  exportCount,
  onExport,
}: MiniAppProps) {
  const status = STATUS_META[activeStatus];
  const StatusIcon = status.Icon;
  const navItems = ["白板", "组件", "调色"];

  return (
    <div
      className={cn(
        mode === "light" ? "pal-open-color-gray-blue-light" : "pal-open-color-gray-blue-dark",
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
            {mode === "light" ? "浅色 gray-0" : "深色 #16191D"}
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
            onClick={onExport}
            className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            导出 SVG
          </button>
          <button
            type="button"
            onClick={() => onStatusChange("error")}
            className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-medium"
            style={{ backgroundColor: "var(--destructive)", color: "var(--destructive-foreground)" }}
          >
            清空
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
                  跨色相均亮权重 · {navItems[activeNav]}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-lg font-semibold tracking-tight tabular-nums">13 Hues</span>
                  <span
                    className="rounded px-1 text-[10px] font-medium"
                    style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
                  >
                    0–9 阶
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
                      {d.value}
                    </span>
                    <div
                      className="w-full rounded-t transition-all"
                      style={{
                        height: `${Math.round((d.value / 85) * 60)}px`,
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
              <span className="text-[11px] font-semibold">画板属性</span>
              <span
                className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
              >
                Mantine 同源
              </span>
            </div>

            <label className="block space-y-1">
              <span className="text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                文档标题（blue-6 焦点环）
              </span>
              <input
                type="text"
                value={boardTitle}
                onChange={(e) => onBoardTitleChange(e.target.value)}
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
                <div className="text-[10px] font-medium">对齐像素网格</div>
                <div className="text-[9px]" style={{ color: "var(--muted-foreground)" }}>
                  微冷灰阶柔和不刺眼
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={snapGrid}
                onClick={() => onSnapGridChange(!snapGrid)}
                className="relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full transition-colors"
                style={{ backgroundColor: snapGrid ? "var(--primary)" : "var(--input)" }}
              >
                <span
                  className={cn(
                    "inline-block size-3 rounded-full transition-transform",
                    snapGrid ? "translate-x-3.5" : "translate-x-0.5",
                  )}
                  style={{ backgroundColor: snapGrid ? "var(--primary-foreground)" : "var(--background)" }}
                />
              </button>
            </div>
          </div>

          <div className="mt-2 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onExport}
                className="flex-1 cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
              >
                应用色板{exportCount > 0 ? ` (${exportCount})` : ""}
              </button>
              <button
                type="button"
                onClick={() => onBoardTitleChange("Architecture Diagram v2")}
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
                { k: "Bg", v: "--background" },
                { k: "Card", v: "--card" },
                { k: "Accent", v: "--accent" },
                { k: "Pri", v: "--primary" },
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

export default function OpenColorGrayBlueDemo() {
  const [view, setView] = useState<ViewKey>("dual");
  const [codeFmt, setCodeFmt] = useState<CodeFmt>("both");
  const [paletteMode, setPaletteMode] = useState<Mode>("light");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [activeNav, setActiveNav] = useState(0);
  const [activeStatus, setActiveStatus] = useState<StatusKey>("success");
  const [activeBar, setActiveBar] = useState(0);
  const [boardTitle, setBoardTitle] = useState("Architecture Diagram v2");
  const [snapGrid, setSnapGrid] = useState(true);
  const [exportCount, setExportCount] = useState(0);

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
      { label: "成功", fg: "--success-subtle-foreground", bg: "--success-subtle" },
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
              <span className="size-4 rounded-full border border-neutral-300 bg-[#f8f9fa]" />
              <span className="size-4 rounded-full border border-blue-400 bg-[#1971c2]" />
              <span className="size-4 rounded-full border border-teal-500 bg-[#087f5b]" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">Open Color · 均亮灰阶与功能蓝</div>
              <div className="text-[10px] text-muted-foreground">gray-0..9 × blue-8 · Mantine / Excalidraw 同源 · MIT</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Open Color 视图" />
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
              {[...OC_GRAY_SCALE.slice(0, 6), OC_GRAY_SCALE[9], OC_BLUE_SCALE[0], OC_BLUE_SCALE[3], OC_BLUE_SCALE[8]].map((sw) => {
                const isCopied = copiedKey === `sw-${sw.step}`;
                const val = codeFmt === "oklch" ? sw.oklch : sw.hex;
                return (
                  <button
                    key={sw.step}
                    type="button"
                    onClick={() => copyText(`sw-${sw.step}`, val)}
                    title={`点击复制 ${sw.step} ${sw.hex}`}
                    className="flex min-w-[72px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-md border bg-card text-left transition-transform hover:-translate-y-0.5"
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
            <OpenColorWorkbenchMini
              mode="light"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              boardTitle={boardTitle}
              onBoardTitleChange={setBoardTitle}
              snapGrid={snapGrid}
              onSnapGridChange={setSnapGrid}
              exportCount={exportCount}
              onExport={() => setExportCount((c) => c + 1)}
            />
            <OpenColorWorkbenchMini
              mode="dark"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              boardTitle={boardTitle}
              onBoardTitleChange={setBoardTitle}
              snapGrid={snapGrid}
              onSnapGridChange={setSnapGrid}
              exportCount={exportCount}
              onExport={() => setExportCount((c) => c + 1)}
            />
          </div>
        </div>
      )}

      {view === "palette" && (
        <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-muted-foreground" />
              <span className="text-xs font-semibold">Open Color 原生 gray-0..9 / blue-0..9 均亮色阶与双模映射</span>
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

          <div className="mb-2.5 grid grid-cols-5 gap-1.5 sm:grid-cols-10">
            {OC_GRAY_SCALE.map((sw) => (
              <button
                key={sw.step}
                type="button"
                onClick={() => copyText(`oc-${sw.step}`, `${sw.hex} /* ${sw.oklch} */`)}
                className="cursor-pointer overflow-hidden rounded-lg border bg-card text-left hover:shadow-sm"
              >
                <div className="h-7 w-full border-b" style={{ backgroundColor: sw.hex }} />
                <div className="p-1.5 leading-tight">
                  <div className="flex items-center justify-between text-[9.5px] font-semibold">
                    <span>{sw.step}</span>
                    {copiedKey === `oc-${sw.step}` && <Check className="size-2.5 text-emerald-600" />}
                  </div>
                  <div className="font-mono text-[9px] text-muted-foreground">{sw.hex}</div>
                </div>
              </button>
            ))}
          </div>
          <div className="mb-4 grid grid-cols-5 gap-1.5 sm:grid-cols-10">
            {OC_BLUE_SCALE.map((sw) => (
              <button
                key={sw.step}
                type="button"
                onClick={() => copyText(`oc-${sw.step}`, `${sw.hex} /* ${sw.oklch} */`)}
                className="cursor-pointer overflow-hidden rounded-lg border bg-card text-left hover:shadow-sm"
              >
                <div className="h-7 w-full border-b" style={{ backgroundColor: sw.hex }} />
                <div className="p-1.5 leading-tight">
                  <div className="flex items-center justify-between text-[9.5px] font-semibold">
                    <span>{sw.step}</span>
                    {copiedKey === `oc-${sw.step}` && <Check className="size-2.5 text-emerald-600" />}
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
                <div className="text-sm font-semibold">Aa 均亮冷灰与功能蓝</div>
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
