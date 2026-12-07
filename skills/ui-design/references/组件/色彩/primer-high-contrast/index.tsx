// 来源：https://primer.style/primitives/colors （@primer/primitives light-high-contrast.css & dark-high-contrast.css）｜许可证：MIT
// 移植说明：将 GitHub Primer 官方高对比无障碍双模变量隔离在 Demo 容器作用域内（不改全局主题）；重点呈现 WCAG AAA（≥7:1）核心对比度、显性高对比边框与代码评审台浅/深双模实时对照。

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
  { key: "palette", label: "高对比色阶与 Token" },
  { key: "contrast", label: "WCAG AAA 矩阵" },
] as const;

const SIGNATURE_SWATCHES = [
  { step: "L-Bg", hex: "#ffffff", oklch: "oklch(1.000 0 0)" },
  { step: "L-Muted", hex: "#eff2f5", oklch: "oklch(0.960 0.005 247.9)" },
  { step: "L-Border", hex: "#454c54", oklch: "oklch(0.413 0.016 251.7)" },
  { step: "L-Ink", hex: "#010409", oklch: "oklch(0.104 0.019 248.3)" },
  { step: "L-Blue", hex: "#0349b4", oklch: "oklch(0.441 0.181 260.4)" },
  { step: "L-Green", hex: "#055d20", oklch: "oklch(0.418 0.121 147.2)" },
  { step: "D-Bg", hex: "#010409", oklch: "oklch(0.104 0.019 248.3)" },
  { step: "D-Card", hex: "#0a0c10", oklch: "oklch(0.154 0.009 264.3)" },
  { step: "D-Border", hex: "#b7bdc8", oklch: "oklch(0.797 0.017 262.7)" },
  { step: "D-Blue", hex: "#74b9ff", oklch: "oklch(0.768 0.123 250.0)" },
  { step: "D-Green", hex: "#2bd853", oklch: "oklch(0.772 0.221 146.2)" },
  { step: "D-Red", hex: "#ff9492", oklch: "oklch(0.779 0.129 21.6)" },
];

const TOKENS: TokenItem[] = [
  { varName: "--background", label: "Background", m3Role: "surface", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#010409", darkOklch: "oklch(0.104 0.019 248.3)" },
  { varName: "--foreground", label: "Foreground", m3Role: "on-surface", lightHex: "#010409", lightOklch: "oklch(0.104 0.019 248.3)", darkHex: "#ffffff", darkOklch: "oklch(1.000 0 0)" },
  { varName: "--card", label: "Card", m3Role: "surface-container-low", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#0a0c10", darkOklch: "oklch(0.154 0.009 264.3)" },
  { varName: "--card-foreground", label: "Card Fg", m3Role: "on-surface", lightHex: "#010409", lightOklch: "oklch(0.104 0.019 248.3)", darkHex: "#ffffff", darkOklch: "oklch(1.000 0 0)" },
  { varName: "--primary", label: "Primary (Primer Blue)", m3Role: "primary", lightHex: "#0349b4", lightOklch: "oklch(0.441 0.181 260.4)", darkHex: "#74b9ff", darkOklch: "oklch(0.768 0.123 250.0)" },
  { varName: "--primary-foreground", label: "Primary Fg", m3Role: "on-primary", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#010409", darkOklch: "oklch(0.104 0.019 248.3)" },
  { varName: "--secondary", label: "Secondary", m3Role: "secondary-container", lightHex: "#e6eaef", lightOklch: "oklch(0.935 0.008 253.9)", darkHex: "#151b23", darkOklch: "oklch(0.220 0.018 255.7)" },
  { varName: "--secondary-foreground", label: "Secondary Fg", m3Role: "on-secondary", lightHex: "#010409", lightOklch: "oklch(0.104 0.019 248.3)", darkHex: "#ffffff", darkOklch: "oklch(1.000 0 0)" },
  { varName: "--muted", label: "Muted", m3Role: "surface-container-high", lightHex: "#eff2f5", lightOklch: "oklch(0.960 0.005 247.9)", darkHex: "#151b23", darkOklch: "oklch(0.220 0.018 255.7)" },
  { varName: "--muted-foreground", label: "Muted Fg (AAA)", m3Role: "on-surface-variant", lightHex: "#454c54", lightOklch: "oklch(0.413 0.016 251.7)", darkHex: "#d0d7de", darkOklch: "oklch(0.876 0.012 248.0)" },
  { varName: "--accent", label: "Accent", m3Role: "tertiary-container", lightHex: "#dff7ff", lightOklch: "oklch(0.961 0.027 219.8)", darkHex: "#132a4a", darkOklch: "oklch(0.285 0.066 257.1)" },
  { varName: "--accent-foreground", label: "Accent Fg", m3Role: "on-tertiary", lightHex: "#023b95", lightOklch: "oklch(0.383 0.158 260.5)", darkHex: "#b8dcff", darkOklch: "oklch(0.880 0.062 247.8)" },
  { varName: "--border", label: "Border (显性边框)", m3Role: "outline-variant", lightHex: "#454c54", lightOklch: "oklch(0.413 0.016 251.7)", darkHex: "#b7bdc8", darkOklch: "oklch(0.797 0.017 262.7)" },
  { varName: "--input", label: "Input (强轮廓)", m3Role: "outline", lightHex: "#25292e", lightOklch: "oklch(0.279 0.011 254.0)", darkHex: "#d0d7de", darkOklch: "oklch(0.876 0.012 248.0)" },
  { varName: "--ring", label: "Focus Ring", m3Role: "focus", lightHex: "#0349b4", lightOklch: "oklch(0.441 0.181 260.4)", darkHex: "#74b9ff", darkOklch: "oklch(0.768 0.123 250.0)" },
  { varName: "--destructive", label: "Destructive (Danger)", m3Role: "error", lightHex: "#a0111f", lightOklch: "oklch(0.452 0.173 24.3)", darkHex: "#ff9492", darkOklch: "oklch(0.779 0.129 21.6)" },
  { varName: "--destructive-foreground", label: "Destructive Fg", m3Role: "on-error", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#010409", darkOklch: "oklch(0.104 0.019 248.3)" },
  { varName: "--success", label: "Success (AAA)", m3Role: "semantic.success", lightHex: "#055d20", lightOklch: "oklch(0.418 0.121 147.2)", darkHex: "#2bd853", darkOklch: "oklch(0.772 0.221 146.2)" },
  { varName: "--success-subtle", label: "Success Subtle", m3Role: "success-container", lightHex: "#d2fedb", lightOklch: "oklch(0.957 0.065 151.1)", darkHex: "#0c2e16", darkOklch: "oklch(0.269 0.059 150.2)" },
  { varName: "--success-subtle-foreground", label: "Success Subtle Fg", m3Role: "on-success-container", lightHex: "#024c1a", lightOklch: "oklch(0.364 0.104 147.8)", darkHex: "#8df5a6", darkOklch: "oklch(0.887 0.146 150.3)" },
  { varName: "--warning", label: "Warning (AAA)", m3Role: "semantic.warning", lightHex: "#744500", lightOklch: "oklch(0.436 0.096 66.9)", darkHex: "#f0b72f", darkOklch: "oklch(0.811 0.154 83.8)" },
  { varName: "--warning-subtle", label: "Warning Subtle", m3Role: "warning-container", lightHex: "#fcf7be", lightOklch: "oklch(0.966 0.073 103.5)", darkHex: "#332200", darkOklch: "oklch(0.266 0.055 80.9)" },
  { varName: "--warning-subtle-foreground", label: "Warning Subtle Fg", m3Role: "on-warning-container", lightHex: "#593300", lightOklch: "oklch(0.360 0.080 65.9)", darkHex: "#fae17d", darkOklch: "oklch(0.910 0.123 95.7)" },
  { varName: "--error-subtle", label: "Error Subtle", m3Role: "error-container", lightHex: "#fff0ee", lightOklch: "oklch(0.966 0.016 26.6)", darkHex: "#3d0f14", darkOklch: "oklch(0.249 0.072 17.8)" },
  { varName: "--error-subtle-foreground", label: "Error Subtle Fg", m3Role: "on-error-container", lightHex: "#86061d", lightOklch: "oklch(0.395 0.155 21.6)", darkHex: "#ffd1cf", darkOklch: "oklch(0.900 0.052 21.1)" },
  { varName: "--info", label: "Info (AAA)", m3Role: "semantic.info", lightHex: "#0349b4", lightOklch: "oklch(0.441 0.181 260.4)", darkHex: "#74b9ff", darkOklch: "oklch(0.768 0.123 250.0)" },
  { varName: "--info-subtle", label: "Info Subtle", m3Role: "info-container", lightHex: "#dff7ff", lightOklch: "oklch(0.961 0.027 219.8)", darkHex: "#0e2645", darkOklch: "oklch(0.268 0.065 255.9)" },
  { varName: "--info-subtle-foreground", label: "Info Subtle Fg", m3Role: "on-info-container", lightHex: "#023b95", lightOklch: "oklch(0.383 0.158 260.5)", darkHex: "#cae4ff", darkOklch: "oklch(0.908 0.046 249.3)" },
  { varName: "--sidebar", label: "Sidebar", m3Role: "sidebar-surface", lightHex: "#eff2f5", lightOklch: "oklch(0.960 0.005 247.9)", darkHex: "#0a0c10", darkOklch: "oklch(0.154 0.009 264.3)" },
  { varName: "--chart-1", label: "Chart 1 (Blue)", m3Role: "series-1", lightHex: "#0349b4", lightOklch: "oklch(0.441 0.181 260.4)", darkHex: "#74b9ff", darkOklch: "oklch(0.768 0.123 250.0)" },
  { varName: "--chart-2", label: "Chart 2 (Green)", m3Role: "series-2", lightHex: "#055d20", lightOklch: "oklch(0.418 0.121 147.2)", darkHex: "#2bd853", darkOklch: "oklch(0.772 0.221 146.2)" },
  { varName: "--chart-3", label: "Chart 3 (Amber)", m3Role: "series-3", lightHex: "#744500", lightOklch: "oklch(0.436 0.096 66.9)", darkHex: "#f0b72f", darkOklch: "oklch(0.811 0.154 83.8)" },
  { varName: "--chart-4", label: "Chart 4 (Red)", m3Role: "series-4", lightHex: "#a0111f", lightOklch: "oklch(0.452 0.173 24.3)", darkHex: "#ff9492", darkOklch: "oklch(0.779 0.129 21.6)" },
  { varName: "--chart-5", label: "Chart 5 (Done)", m3Role: "series-5", lightHex: "#622cbc", lightOklch: "oklch(0.456 0.207 293.4)", darkHex: "#dbb7ff", darkOklch: "oklch(0.835 0.105 307.0)" },
];

const TOKEN_MAP = Object.fromEntries(TOKENS.map((t) => [t.varName, t])) as Record<string, TokenItem>;

const AUDIT_PAIRS: { label: string; fg: string; bg: string }[] = [
  { label: "正文 / 画布 (20.5:1)", fg: "--foreground", bg: "--background" },
  { label: "次要文字 / 画布 (AAA)", fg: "--muted-foreground", bg: "--background" },
  { label: "主按钮 / Primer Blue", fg: "--primary-foreground", bg: "--primary" },
  { label: "Primer Blue / 画布", fg: "--primary", bg: "--background" },
  { label: "卡片正文 / 卡片底", fg: "--card-foreground", bg: "--card" },
  { label: "强调文字 / 强调底", fg: "--accent-foreground", bg: "--accent" },
  { label: "危险文字 / Danger", fg: "--destructive-foreground", bg: "--destructive" },
  { label: "成功提示 / 浅底", fg: "--success-subtle-foreground", bg: "--success-subtle" },
  { label: "警告提示 / 浅底", fg: "--warning-subtle-foreground", bg: "--warning-subtle" },
  { label: "错误提示 / 浅底", fg: "--error-subtle-foreground", bg: "--error-subtle" },
  { label: "信息提示 / 浅底", fg: "--info-subtle-foreground", bg: "--info-subtle" },
];

const CHART_DATA = [
  { label: "A11y", value: 100, varName: "--chart-1" },
  { label: "Unit", value: 94, varName: "--chart-2" },
  { label: "Lint", value: 88, varName: "--chart-3" },
  { label: "Sec", value: 76, varName: "--chart-4" },
  { label: "Perf", value: 84, varName: "--chart-5" },
];

const STATUS_META: Record<StatusKey, { label: string; title: string; detail: string; Icon: typeof CheckCircle2 }> = {
  success: { label: "通过", title: "全部 AAA 7:1+ 门禁通过", detail: "正文 20.54:1、主按钮 8.03:1 / 9.90:1、边界清晰可见。", Icon: CheckCircle2 },
  warning: { label: "复核", title: "检测到 1 处待审代码差异", detail: "变更涉及表单聚焦环，请确认键盘 Tab 导航可达。", Icon: AlertTriangle },
  error: { label: "阻断", title: "无障碍自动扫描失败", detail: "检测到低对比度自定义徽章，已阻止 PR 合并。", Icon: XCircle },
  info: { label: "规范", title: "显性边框与强光可读性", detail: "边框加深至 #454C54 / #B7BDC8，满足弱视与代码评审场景。", Icon: Info },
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
  branchRule: string;
  onBranchRuleChange: (v: string) => void;
  aaaGate: boolean;
  onAaaGateChange: (v: boolean) => void;
  mergeCount: number;
  onMerge: () => void;
}

function PrimerHighContrastMini({
  mode,
  activeNav,
  onNavChange,
  activeStatus,
  onStatusChange,
  activeBar,
  onBarChange,
  branchRule,
  onBranchRuleChange,
  aaaGate,
  onAaaGateChange,
  mergeCount,
  onMerge,
}: MiniAppProps) {
  const status = STATUS_META[activeStatus];
  const StatusIcon = status.Icon;
  const navItems = ["PR 评审", "检查", "规则"];

  return (
    <div
      className={cn(
        mode === "light" ? "pal-primer-high-contrast-light" : "pal-primer-high-contrast-dark",
        "flex h-full min-w-0 flex-col bg-background text-foreground",
      )}
    >
      <div
        className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-1.5"
        style={{ backgroundColor: "var(--sidebar)", borderColor: "var(--sidebar-border)" }}
      >
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold"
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
                className="cursor-pointer rounded border px-2 py-0.5 text-[11px] font-semibold transition-colors"
                style={{
                  backgroundColor: activeNav === idx ? "var(--accent)" : "transparent",
                  borderColor: activeNav === idx ? "var(--border)" : "transparent",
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
            onClick={onMerge}
            className="cursor-pointer rounded px-2 py-0.5 text-[11px] font-semibold transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            批准合并
          </button>
          <button
            type="button"
            onClick={() => onStatusChange("error")}
            className="cursor-pointer rounded px-2 py-0.5 text-[11px] font-semibold"
            style={{ backgroundColor: "var(--destructive)", color: "var(--destructive-foreground)" }}
          >
            打回
          </button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[1.12fr_0.88fr] gap-2.5 p-2.5">
        <div className="flex min-h-0 flex-col gap-2">
          <div
            className="flex flex-1 flex-col justify-between rounded-md border p-2.5"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--card-foreground)" }}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[10px] font-semibold" style={{ color: "var(--muted-foreground)" }}>
                  CI 检查通过率 · {navItems[activeNav]}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-lg font-bold tracking-tight tabular-nums">20.5:1</span>
                  <span
                    className="rounded border px-1 text-[10px] font-bold"
                    style={{
                      backgroundColor: "var(--success-subtle)",
                      borderColor: "var(--success)",
                      color: "var(--success-subtle-foreground)",
                    }}
                  >
                    全量 AAA
                  </span>
                </div>
              </div>
              <span
                className="rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold"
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
                      className="w-full rounded-t transition-all"
                      style={{
                        height: `${Math.round((d.value / 105) * 60)}px`,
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
            className="rounded-md border p-2"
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
                  className="cursor-pointer rounded px-1.5 py-0.5 text-[10px] font-semibold"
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
          className="flex flex-col justify-between rounded-md border p-2.5"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--card-foreground)" }}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold">分支保护与无障碍</span>
              <span
                className="rounded border px-1.5 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: "var(--secondary)",
                  borderColor: "var(--border)",
                  color: "var(--secondary-foreground)",
                }}
              >
                7:1+
              </span>
            </div>

            <label className="block space-y-1">
              <span className="text-[10px] font-medium" style={{ color: "var(--muted-foreground)" }}>
                受保护分支（高对比边框 --input）
              </span>
              <input
                type="text"
                value={branchRule}
                onChange={(e) => onBranchRuleChange(e.target.value)}
                className="w-full rounded border px-2 py-1 text-[11px] font-medium outline-none focus:ring-2"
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
              className="flex items-center justify-between rounded border px-2 py-1.5"
              style={{ backgroundColor: "var(--muted)", borderColor: "var(--border)" }}
            >
              <div className="leading-tight">
                <div className="text-[10px] font-semibold">强制 AAA 文本门禁</div>
                <div className="text-[9px]" style={{ color: "var(--muted-foreground)" }}>
                  文本 ≥ 7:1 · 显性轮廓线
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={aaaGate}
                onClick={() => onAaaGateChange(!aaaGate)}
                className="relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full border transition-colors"
                style={{
                  backgroundColor: aaaGate ? "var(--primary)" : "var(--secondary)",
                  borderColor: "var(--border)",
                }}
              >
                <span
                  className={cn(
                    "inline-block size-2.5 rounded-full transition-transform",
                    aaaGate ? "translate-x-3.5" : "translate-x-0.5",
                  )}
                  style={{ backgroundColor: aaaGate ? "var(--primary-foreground)" : "var(--foreground)" }}
                />
              </button>
            </div>
          </div>

          <div className="mt-2 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onMerge}
                className="flex-1 cursor-pointer rounded px-2.5 py-1 text-[11px] font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
              >
                提交评审{mergeCount > 0 ? ` (${mergeCount})` : ""}
              </button>
              <button
                type="button"
                onClick={() => onBranchRuleChange("main · a11y-aaa-required")}
                className="cursor-pointer rounded border px-2 py-1 text-[11px] font-semibold"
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
                { k: "Bdr", v: "--border" },
                { k: "Blue", v: "--primary" },
                { k: "Ok", v: "--success" },
              ].map((s) => (
                <div
                  key={s.k}
                  className="flex items-center gap-1 rounded border px-1 py-0.5 text-[9px] font-medium"
                  style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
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

export default function PrimerHighContrastDemo() {
  const [view, setView] = useState<ViewKey>("dual");
  const [codeFmt, setCodeFmt] = useState<CodeFmt>("both");
  const [paletteMode, setPaletteMode] = useState<Mode>("light");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [activeNav, setActiveNav] = useState(0);
  const [activeStatus, setActiveStatus] = useState<StatusKey>("success");
  const [activeBar, setActiveBar] = useState(0);
  const [branchRule, setBranchRule] = useState("main · a11y-aaa-required");
  const [aaaGate, setAaaGate] = useState(true);
  const [mergeCount, setMergeCount] = useState(0);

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
              <span className="size-4 rounded-full border border-slate-600 bg-[#ffffff]" />
              <span className="size-4 rounded-full border border-blue-400 bg-[#0349b4]" />
              <span className="size-4 rounded-full border border-slate-400 bg-[#010409]" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">GitHub Primer · High Contrast</div>
              <div className="text-[10px] text-muted-foreground">@primer/primitives · 全量 WCAG AAA 7:1+ · MIT</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Primer High Contrast 视图" />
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
                WCAG 2.1 实算（全量 AAA）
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
            <PrimerHighContrastMini
              mode="light"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              branchRule={branchRule}
              onBranchRuleChange={setBranchRule}
              aaaGate={aaaGate}
              onAaaGateChange={setAaaGate}
              mergeCount={mergeCount}
              onMerge={() => setMergeCount((c) => c + 1)}
            />
            <PrimerHighContrastMini
              mode="dark"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              branchRule={branchRule}
              onBranchRuleChange={setBranchRule}
              aaaGate={aaaGate}
              onAaaGateChange={setAaaGate}
              mergeCount={mergeCount}
              onMerge={() => setMergeCount((c) => c + 1)}
            />
          </div>
        </div>
      )}

      {view === "palette" && (
        <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-muted-foreground" />
              <span className="text-xs font-semibold">Primer High Contrast 显性边框（#454C54 / #B7BDC8）与 AAA 语义令牌</span>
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
              className="flex items-center justify-between rounded-lg border px-3.5 py-2.5"
              style={{ backgroundColor: customPair.bgHex, color: customPair.fgHex }}
            >
              <div>
                <div className="text-sm font-semibold">Aa Primer 高对比实时样本</div>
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
