// 来源：https://m3.material.io/styles/color/roles （material-components/material-web tonal palette + M3 High Contrast 规范）｜许可证：Apache-2.0
// 移植说明：将 Material 3 High Contrast（contrastLevel = 1.0，Tone 20/95 主色与强轮廓线）双模变量隔离在 Demo 容器作用域内（不改全局主题）；保留 0.75rem 柔和圆角与胶囊按钮基因，展示 12:1–20:1 全量 WCAG AAA 无障碍效果。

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
  { key: "palette", label: "HCT 音阶与 Token" },
  { key: "contrast", label: "WCAG AAA 矩阵" },
] as const;

const SIGNATURE_SWATCHES = [
  { step: "L-Surf", hex: "#fef7ff", oklch: "oklch(0.984 0.013 321.9)" },
  { step: "L-High", hex: "#ece6f0", oklch: "oklch(0.933 0.015 312.2)" },
  { step: "L-Outl", hex: "#49454f", oklch: "oklch(0.398 0.017 303.7)" },
  { step: "Pri T20", hex: "#2b165e", oklch: "oklch(0.280 0.120 289.7)" },
  { step: "Sec-C", hex: "#e8def8", oklch: "oklch(0.916 0.037 303.1)" },
  { step: "Err T20", hex: "#601410", oklch: "oklch(0.325 0.109 28.0)" },
  { step: "D-Surf", hex: "#0f0d13", oklch: "oklch(0.164 0.013 300.2)" },
  { step: "D-Card", hex: "#1d1b20", oklch: "oklch(0.227 0.010 303.7)" },
  { step: "D-Outl", hex: "#cac4d0", oklch: "oklch(0.829 0.018 308.2)" },
  { step: "Pri T95", hex: "#f6edff", oklch: "oklch(0.958 0.026 308.2)" },
  { step: "Ter-C", hex: "#ffd8e4", oklch: "oklch(0.918 0.046 357.6)" },
  { step: "Suc T95", hex: "#c4f5d4", oklch: "oklch(0.927 0.067 155.4)" },
];

const TOKENS: TokenItem[] = [
  { varName: "--background", label: "Background (Surface)", m3Role: "surface", lightHex: "#fef7ff", lightOklch: "oklch(0.984 0.013 321.9)", darkHex: "#0f0d13", darkOklch: "oklch(0.164 0.013 300.2)" },
  { varName: "--foreground", label: "Foreground (T0 / T100)", m3Role: "on-surface", lightHex: "#000000", lightOklch: "oklch(0.000 0 0)", darkHex: "#ffffff", darkOklch: "oklch(1.000 0 0)" },
  { varName: "--card", label: "Card (Container Low)", m3Role: "surface-container-low", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#1d1b20", darkOklch: "oklch(0.227 0.010 303.7)" },
  { varName: "--card-foreground", label: "Card Fg", m3Role: "on-surface", lightHex: "#000000", lightOklch: "oklch(0.000 0 0)", darkHex: "#ffffff", darkOklch: "oklch(1.000 0 0)" },
  { varName: "--primary", label: "Primary (Tone 20 / 95)", m3Role: "primary", lightHex: "#2b165e", lightOklch: "oklch(0.280 0.120 289.7)", darkHex: "#f6edff", darkOklch: "oklch(0.958 0.026 308.2)" },
  { varName: "--primary-foreground", label: "Primary Fg", m3Role: "on-primary", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#21005d", darkOklch: "oklch(0.242 0.140 286.1)" },
  { varName: "--secondary", label: "Secondary Container", m3Role: "secondary-container", lightHex: "#e8def8", lightOklch: "oklch(0.916 0.037 303.1)", darkHex: "#322f35", darkOklch: "oklch(0.311 0.011 308.1)" },
  { varName: "--secondary-foreground", label: "Secondary Fg", m3Role: "on-secondary", lightHex: "#160d29", lightOklch: "oklch(0.189 0.055 295.5)", darkHex: "#ffffff", darkOklch: "oklch(1.000 0 0)" },
  { varName: "--muted", label: "Muted (Container High)", m3Role: "surface-container-high", lightHex: "#ece6f0", lightOklch: "oklch(0.933 0.015 312.2)", darkHex: "#211f26", darkOklch: "oklch(0.245 0.013 298.5)" },
  { varName: "--muted-foreground", label: "Muted Fg (On-Variant)", m3Role: "on-surface-variant", lightHex: "#322f37", lightOklch: "oklch(0.311 0.015 302.6)", darkHex: "#e6e0e9", darkOklch: "oklch(0.914 0.014 314.8)" },
  { varName: "--accent", label: "Accent (Tertiary)", m3Role: "tertiary-container", lightHex: "#ffd8e4", lightOklch: "oklch(0.918 0.046 357.6)", darkHex: "#492532", darkOklch: "oklch(0.317 0.057 357.8)" },
  { varName: "--accent-foreground", label: "Accent Fg", m3Role: "on-tertiary", lightHex: "#2c0d19", lightOklch: "oklch(0.214 0.054 358.4)", darkHex: "#ffd8e4", darkOklch: "oklch(0.918 0.046 357.6)" },
  { varName: "--border", label: "Border (Outline T30/80)", m3Role: "outline-variant", lightHex: "#49454f", lightOklch: "oklch(0.398 0.017 303.7)", darkHex: "#cac4d0", darkOklch: "oklch(0.829 0.018 308.2)" },
  { varName: "--input", label: "Input (Strong Outline)", m3Role: "outline", lightHex: "#322f37", lightOklch: "oklch(0.311 0.015 302.6)", darkHex: "#e6e0e9", darkOklch: "oklch(0.914 0.014 314.8)" },
  { varName: "--ring", label: "Focus Ring", m3Role: "focus", lightHex: "#2b165e", lightOklch: "oklch(0.280 0.120 289.7)", darkHex: "#f6edff", darkOklch: "oklch(0.958 0.026 308.2)" },
  { varName: "--destructive", label: "Destructive (Error)", m3Role: "error", lightHex: "#601410", lightOklch: "oklch(0.325 0.109 28.0)", darkHex: "#f9dedc", darkOklch: "oklch(0.922 0.030 22.8)" },
  { varName: "--destructive-foreground", label: "Destructive Fg", m3Role: "on-error", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#410e0b", darkOklch: "oklch(0.254 0.079 27.6)" },
  { varName: "--success", label: "Success (AAA)", m3Role: "semantic.success", lightHex: "#0d4f28", lightOklch: "oklch(0.378 0.091 152.0)", darkHex: "#c4f5d4", darkOklch: "oklch(0.927 0.067 155.4)" },
  { varName: "--success-subtle", label: "Success Subtle", m3Role: "success-container", lightHex: "#dcf5e5", lightOklch: "oklch(0.948 0.034 157.6)", darkHex: "#113620", darkOklch: "oklch(0.299 0.058 154.5)" },
  { varName: "--success-subtle-foreground", label: "Success Subtle Fg", m3Role: "on-success-container", lightHex: "#07361a", lightOklch: "oklch(0.294 0.070 152.2)", darkHex: "#e0fce9", darkOklch: "oklch(0.966 0.039 155.9)" },
  { varName: "--warning", label: "Warning (AAA)", m3Role: "semantic.warning", lightHex: "#663a00", lightOklch: "oklch(0.394 0.089 64.5)", darkHex: "#ffe3a3", darkOklch: "oklch(0.924 0.087 87.0)" },
  { varName: "--warning-subtle", label: "Warning Subtle", m3Role: "warning-container", lightHex: "#fff0cc", lightOklch: "oklch(0.958 0.050 88.1)", darkHex: "#3d2605", darkOklch: "oklch(0.291 0.057 71.3)" },
  { varName: "--warning-subtle-foreground", label: "Warning Subtle Fg", m3Role: "on-warning-container", lightHex: "#472700", lightOklch: "oklch(0.308 0.069 64.9)", darkHex: "#fff0cc", darkOklch: "oklch(0.958 0.050 88.1)" },
  { varName: "--error-subtle", label: "Error Subtle", m3Role: "error-container", lightHex: "#fceeee", lightOklch: "oklch(0.960 0.015 17.4)", darkHex: "#601410", darkOklch: "oklch(0.325 0.109 28.0)" },
  { varName: "--error-subtle-foreground", label: "Error Subtle Fg", m3Role: "on-error-container", lightHex: "#410e0b", lightOklch: "oklch(0.254 0.079 27.6)", darkHex: "#fffbf9", darkOklch: "oklch(0.991 0.005 48.7)" },
  { varName: "--info", label: "Info (AAA)", m3Role: "semantic.info", lightHex: "#133d7a", lightOklch: "oklch(0.369 0.114 258.4)", darkHex: "#d6e6ff", darkOklch: "oklch(0.921 0.038 259.3)" },
  { varName: "--info-subtle", label: "Info Subtle", m3Role: "info-container", lightHex: "#e3eeff", lightOklch: "oklch(0.946 0.026 259.0)", darkHex: "#122b52", darkOklch: "oklch(0.293 0.078 259.1)" },
  { varName: "--info-subtle-foreground", label: "Info Subtle Fg", m3Role: "on-info-container", lightHex: "#0a2752", lightOklch: "oklch(0.279 0.086 258.6)", darkHex: "#eef5ff", darkOklch: "oklch(0.968 0.015 257.2)" },
  { varName: "--sidebar", label: "Sidebar (Container)", m3Role: "sidebar-surface", lightHex: "#f3edf7", lightOklch: "oklch(0.954 0.015 312.2)", darkHex: "#141218", darkOklch: "oklch(0.187 0.012 300.4)" },
  { varName: "--chart-1", label: "Chart 1 (Primary)", m3Role: "series-1", lightHex: "#2b165e", lightOklch: "oklch(0.280 0.120 289.7)", darkHex: "#f6edff", darkOklch: "oklch(0.958 0.026 308.2)" },
  { varName: "--chart-2", label: "Chart 2 (Tertiary)", m3Role: "series-2", lightHex: "#492532", lightOklch: "oklch(0.317 0.057 357.8)", darkHex: "#ffd8e4", darkOklch: "oklch(0.918 0.046 357.6)" },
  { varName: "--chart-3", label: "Chart 3 (Info)", m3Role: "series-3", lightHex: "#133d7a", lightOklch: "oklch(0.369 0.114 258.4)", darkHex: "#d6e6ff", darkOklch: "oklch(0.921 0.038 259.3)" },
  { varName: "--chart-4", label: "Chart 4 (Success)", m3Role: "series-4", lightHex: "#0d4f28", lightOklch: "oklch(0.378 0.091 152.0)", darkHex: "#c4f5d4", darkOklch: "oklch(0.927 0.067 155.4)" },
  { varName: "--chart-5", label: "Chart 5 (Error)", m3Role: "series-5", lightHex: "#601410", lightOklch: "oklch(0.325 0.109 28.0)", darkHex: "#f9dedc", darkOklch: "oklch(0.922 0.030 22.8)" },
];

const TOKEN_MAP = Object.fromEntries(TOKENS.map((t) => [t.varName, t])) as Record<string, TokenItem>;

const AUDIT_PAIRS: { label: string; fg: string; bg: string }[] = [
  { label: "正文 / Surface (19:1+)", fg: "--foreground", bg: "--background" },
  { label: "次要文字 / Surface (AAA)", fg: "--muted-foreground", bg: "--background" },
  { label: "主按钮 / Primary T20·95", fg: "--primary-foreground", bg: "--primary" },
  { label: "Primary / Surface", fg: "--primary", bg: "--background" },
  { label: "卡片正文 / Container", fg: "--card-foreground", bg: "--card" },
  { label: "强调文字 / Tertiary", fg: "--accent-foreground", bg: "--accent" },
  { label: "危险文字 / Error", fg: "--destructive-foreground", bg: "--destructive" },
  { label: "成功提示 / Success-C", fg: "--success-subtle-foreground", bg: "--success-subtle" },
  { label: "警告提示 / Warning-C", fg: "--warning-subtle-foreground", bg: "--warning-subtle" },
  { label: "错误提示 / Error-C", fg: "--error-subtle-foreground", bg: "--error-subtle" },
  { label: "信息提示 / Info-C", fg: "--info-subtle-foreground", bg: "--info-subtle" },
];

const CHART_DATA = [
  { label: "Pri", value: 96, varName: "--chart-1" },
  { label: "Ter", value: 84, varName: "--chart-2" },
  { label: "Info", value: 78, varName: "--chart-3" },
  { label: "Suc", value: 88, varName: "--chart-4" },
  { label: "Err", value: 91, varName: "--chart-5" },
];

const STATUS_META: Record<StatusKey, { label: string; title: string; detail: string; Icon: typeof CheckCircle2 }> = {
  success: { label: "极高", title: "HCT contrastLevel = 1.0 全通过", detail: "主按钮 15.2:1 / 15.1:1、正文 19.9:1 / 19.3:1 全达 AAA。", Icon: CheckCircle2 },
  warning: { label: "提醒", title: "检测到非标准音阶覆盖", detail: "部分自定义卡片仍使用 Tone 40，建议切换至 Tone 20。", Icon: AlertTriangle },
  error: { label: "阻断", title: "无障碍轮廓线缺失", detail: "高对比模式下卡片与按钮必须保留 Tone 30/80 强轮廓。", Icon: XCircle },
  info: { label: "音阶", title: "保留品牌紫基因的极端对比", detail: "与 Baseline 同源色相，Tone 20/95 兼顾品牌识别与可读性。", Icon: Info },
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
  schemeName: string;
  onSchemeNameChange: (v: string) => void;
  hctMax: boolean;
  onHctMaxChange: (v: boolean) => void;
  exportCount: number;
  onExport: () => void;
}

function Material3HcMini({
  mode,
  activeNav,
  onNavChange,
  activeStatus,
  onStatusChange,
  activeBar,
  onBarChange,
  schemeName,
  onSchemeNameChange,
  hctMax,
  onHctMaxChange,
  exportCount,
  onExport,
}: MiniAppProps) {
  const status = STATUS_META[activeStatus];
  const StatusIcon = status.Icon;
  const navItems = ["角色", "音阶", "校验"];

  return (
    <div
      className={cn(
        mode === "light" ? "pal-material3-high-contrast-light" : "pal-material3-high-contrast-dark",
        "flex h-full min-w-0 flex-col bg-background text-foreground",
      )}
    >
      <div
        className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-1.5"
        style={{ backgroundColor: "var(--sidebar)", borderColor: "var(--sidebar-border)" }}
      >
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            {mode === "light" ? <Sun className="size-2.5" /> : <Moon className="size-2.5" />}
            {mode === "light" ? "Light HC" : "Dark HC"}
          </span>
          <div className="flex items-center gap-0.5">
            {navItems.map((item, idx) => (
              <button
                key={item}
                type="button"
                onClick={() => onNavChange(idx)}
                className="cursor-pointer rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-colors"
                style={{
                  backgroundColor: activeNav === idx ? "var(--secondary)" : "transparent",
                  borderColor: activeNav === idx ? "var(--border)" : "transparent",
                  color: activeNav === idx ? "var(--secondary-foreground)" : "var(--muted-foreground)",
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
            className="cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            导出角色
          </button>
          <button
            type="button"
            onClick={() => onStatusChange("error")}
            className="cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            style={{ backgroundColor: "var(--destructive)", color: "var(--destructive-foreground)" }}
          >
            警告
          </button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[1.12fr_0.88fr] gap-2.5 p-2.5">
        <div className="flex min-h-0 flex-col gap-2">
          <div
            className="flex flex-1 flex-col justify-between rounded-xl border p-2.5"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--card-foreground)" }}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[10px] font-semibold" style={{ color: "var(--muted-foreground)" }}>
                  HCT 高对比覆盖 · {navItems[activeNav]}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-lg font-bold tracking-tight tabular-nums">15.2:1</span>
                  <span
                    className="rounded-full border px-1.5 text-[10px] font-bold"
                    style={{
                      backgroundColor: "var(--success-subtle)",
                      borderColor: "var(--success)",
                      color: "var(--success-subtle-foreground)",
                    }}
                  >
                    Contrast 1.0
                  </span>
                </div>
              </div>
              <span
                className="rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold"
                style={{ backgroundColor: "var(--muted)", borderColor: "var(--border)", color: "var(--foreground)" }}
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
                      className="text-[9px] font-semibold tabular-nums"
                      style={{ color: selected ? "var(--foreground)" : "var(--muted-foreground)" }}
                    >
                      {d.value}%
                    </span>
                    <div
                      className="w-full rounded-t-md transition-all"
                      style={{
                        height: `${Math.round((d.value / 100) * 60)}px`,
                        backgroundColor: `var(${d.varName})`,
                        outline: selected ? "2px solid var(--ring)" : "none",
                        outlineOffset: "1px",
                      }}
                    />
                    <span className="text-[9px] font-medium" style={{ color: "var(--muted-foreground)" }}>
                      {d.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="rounded-xl border p-2"
            style={{
              backgroundColor: `var(--${activeStatus}-subtle)`,
              borderColor: `var(--${activeStatus})`,
              color: `var(--${activeStatus}-subtle-foreground)`,
            }}
          >
            <div className="flex items-start gap-2">
              <StatusIcon className="mt-0.5 size-3.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold leading-tight">{status.title}</div>
                <div className="mt-0.5 text-[10px] leading-snug">{status.detail}</div>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {(["success", "warning", "error", "info"] as StatusKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => onStatusChange(k)}
                  className="cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-semibold"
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
          className="flex flex-col justify-between rounded-xl border p-2.5"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--card-foreground)" }}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold">M3 角色音阶设置</span>
              <span
                className="rounded-full border px-1.5 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: "var(--accent)",
                  borderColor: "var(--border)",
                  color: "var(--accent-foreground)",
                }}
              >
                0.75rem
              </span>
            </div>

            <label className="block space-y-1">
              <span className="text-[10px] font-medium" style={{ color: "var(--muted-foreground)" }}>
                方案标识（强轮廓线 --input）
              </span>
              <input
                type="text"
                value={schemeName}
                onChange={(e) => onSchemeNameChange(e.target.value)}
                className="w-full rounded-lg border px-2 py-1 text-[11px] font-medium outline-none focus:ring-2"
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
              className="flex items-center justify-between rounded-lg border px-2 py-1.5"
              style={{ backgroundColor: "var(--muted)", borderColor: "var(--border)" }}
            >
              <div className="leading-tight">
                <div className="text-[10px] font-semibold">极端音调 T20 / T95</div>
                <div className="text-[9px]" style={{ color: "var(--muted-foreground)" }}>
                  12:1–20:1 全量 AAA 达标
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={hctMax}
                onClick={() => onHctMaxChange(!hctMax)}
                className="relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full border transition-colors"
                style={{
                  backgroundColor: hctMax ? "var(--primary)" : "var(--secondary)",
                  borderColor: "var(--border)",
                }}
              >
                <span
                  className={cn(
                    "inline-block size-2.5 rounded-full transition-transform",
                    hctMax ? "translate-x-3.5" : "translate-x-0.5",
                  )}
                  style={{ backgroundColor: hctMax ? "var(--primary-foreground)" : "var(--foreground)" }}
                />
              </button>
            </div>
          </div>

          <div className="mt-2 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onExport}
                className="flex-1 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
              >
                生成令牌{exportCount > 0 ? ` (${exportCount})` : ""}
              </button>
              <button
                type="button"
                onClick={() => onSchemeNameChange("m3-hc-purple-1.0")}
                className="cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold"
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
                { k: "Surf", v: "--background" },
                { k: "Pri", v: "--primary" },
                { k: "Ter", v: "--accent" },
                { k: "Out", v: "--border" },
              ].map((s) => (
                <div
                  key={s.k}
                  className="flex items-center gap-1 rounded-md border px-1 py-0.5 text-[9px] font-medium"
                  style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
                >
                  <span
                    className="size-2 shrink-0 rounded-full border"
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

export default function Material3HighContrastDemo() {
  const [view, setView] = useState<ViewKey>("dual");
  const [codeFmt, setCodeFmt] = useState<CodeFmt>("both");
  const [paletteMode, setPaletteMode] = useState<Mode>("light");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [activeNav, setActiveNav] = useState(0);
  const [activeStatus, setActiveStatus] = useState<StatusKey>("success");
  const [activeBar, setActiveBar] = useState(0);
  const [schemeName, setSchemeName] = useState("m3-hc-purple-1.0");
  const [hctMax, setHctMax] = useState(true);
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
      "  --radius: 0.75rem;",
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
              <span className="size-4 rounded-full border border-purple-300 bg-[#fef7ff]" />
              <span className="size-4 rounded-full border border-purple-700 bg-[#2b165e]" />
              <span className="size-4 rounded-full border border-purple-200 bg-[#f6edff]" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">Material 3 · High Contrast (HCT 1.0)</div>
              <div className="text-[10px] text-muted-foreground">Tone 20/95 极高对比角色 · 12:1–20:1 AAA · Apache-2.0</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Material 3 High Contrast 视图" />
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
                WCAG 2.1 实算（12:1+ AAA）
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
            <Material3HcMini
              mode="light"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              schemeName={schemeName}
              onSchemeNameChange={setSchemeName}
              hctMax={hctMax}
              onHctMaxChange={setHctMax}
              exportCount={exportCount}
              onExport={() => setExportCount((c) => c + 1)}
            />
            <Material3HcMini
              mode="dark"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              schemeName={schemeName}
              onSchemeNameChange={setSchemeName}
              hctMax={hctMax}
              onHctMaxChange={setHctMax}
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
              <span className="text-xs font-semibold">Material 3 High Contrast（主色 Tone 20/95、文字 Tone 0/100、轮廓 Tone 30/80）</span>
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
                  {m === "light" ? "Light HC" : "Dark HC"}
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
                      {m === "light" ? "Light HC" : "Dark HC"}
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
              className="flex items-center justify-between rounded-xl border px-3.5 py-2.5"
              style={{ backgroundColor: customPair.bgHex, color: customPair.fgHex }}
            >
              <div>
                <div className="text-sm font-semibold">Aa Material 3 高对比样本</div>
                <div className="mt-0.5 font-mono text-[10px] opacity-85">
                  {customPair.fgHex} on {customPair.bgHex}
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-lg font-bold tabular-nums">{customPair.ratio.toFixed(2)}:1</div>
                <div className="text-[10px] font-semibold">
                  {wcagLevel(customPair.ratio)} · {customPair.ratio >= 7 ? "AAA 无障碍达标" : customPair.ratio >= 4.5 ? "AA 正文通过" : customPair.ratio >= 3 ? "仅大字/图标" : "未达标"}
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
                        className="inline-flex h-6 w-8 items-center justify-center rounded-md border text-[11px] font-semibold"
                        style={{ backgroundColor: b.lightHex, color: f.lightHex }}
                      >
                        Aa
                      </span>
                      <WcagBadge ratio={lRatio} />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="inline-flex h-6 w-8 items-center justify-center rounded-md border text-[11px] font-semibold"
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
