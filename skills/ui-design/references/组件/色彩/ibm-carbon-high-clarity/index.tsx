// 来源：https://carbondesignsystem.com/elements/color/tokens/ （@carbon/themes v11.86.0 white & g100）｜许可证：Apache-2.0
// 移植说明：将 IBM Carbon White / Gray 100 工业高清晰双模变量隔离在 Demo 容器作用域内（不改全局主题）；保留 Carbon 标志性直角几何（--radius: 0rem）、layer-01/02 分层表面、全量 WCAG AAA 7:1+ 对比度与企业集群控制台对照。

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
  { key: "palette", label: "Layer 阶与 Token" },
  { key: "contrast", label: "WCAG AAA 矩阵" },
] as const;

const SIGNATURE_SWATCHES = [
  { step: "White", hex: "#ffffff", oklch: "oklch(1.000 0 0)" },
  { step: "Layer 01", hex: "#f4f4f4", oklch: "oklch(0.967 0 0)" },
  { step: "Gray 50", hex: "#8d8d8d", oklch: "oklch(0.643 0 0)" },
  { step: "Gray 70", hex: "#525252", oklch: "oklch(0.439 0 0)" },
  { step: "Gray 80", hex: "#393939", oklch: "oklch(0.345 0 0)" },
  { step: "Gray 90", hex: "#262626", oklch: "oklch(0.269 0 0)" },
  { step: "Gray 100", hex: "#161616", oklch: "oklch(0.200 0 0)" },
  { step: "Blue 70", hex: "#0043ce", oklch: "oklch(0.454 0.221 262.6)" },
  { step: "Blue 40", hex: "#78a9ff", oklch: "oklch(0.736 0.136 261.1)" },
  { step: "Green 40", hex: "#42be65", oklch: "oklch(0.712 0.168 149.3)" },
  { step: "Yellow 30", hex: "#f1c21b", oklch: "oklch(0.832 0.166 90.4)" },
  { step: "Red 70", hex: "#a2191f", oklch: "oklch(0.460 0.171 25.6)" },
];

const TOKENS: TokenItem[] = [
  { varName: "--background", label: "Background (White / G100)", m3Role: "surface", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#161616", darkOklch: "oklch(0.200 0 0)" },
  { varName: "--foreground", label: "Foreground (Text Primary)", m3Role: "on-surface", lightHex: "#161616", lightOklch: "oklch(0.200 0 0)", darkHex: "#f4f4f4", darkOklch: "oklch(0.967 0 0)" },
  { varName: "--card", label: "Card (Layer 01)", m3Role: "surface-container-low", lightHex: "#f4f4f4", lightOklch: "oklch(0.967 0 0)", darkHex: "#262626", darkOklch: "oklch(0.269 0 0)" },
  { varName: "--card-foreground", label: "Card Fg", m3Role: "on-surface", lightHex: "#161616", lightOklch: "oklch(0.200 0 0)", darkHex: "#f4f4f4", darkOklch: "oklch(0.967 0 0)" },
  { varName: "--primary", label: "Primary (IBM Blue 70/40)", m3Role: "primary", lightHex: "#0043ce", lightOklch: "oklch(0.454 0.221 262.6)", darkHex: "#78a9ff", darkOklch: "oklch(0.736 0.136 261.1)" },
  { varName: "--primary-foreground", label: "Primary Fg", m3Role: "on-primary", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#161616", darkOklch: "oklch(0.200 0 0)" },
  { varName: "--secondary", label: "Secondary (Gray 80)", m3Role: "secondary-container", lightHex: "#393939", lightOklch: "oklch(0.345 0 0)", darkHex: "#393939", darkOklch: "oklch(0.345 0 0)" },
  { varName: "--secondary-foreground", label: "Secondary Fg", m3Role: "on-secondary", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#f4f4f4", darkOklch: "oklch(0.967 0 0)" },
  { varName: "--muted", label: "Muted (Layer 01)", m3Role: "surface-container-high", lightHex: "#f4f4f4", lightOklch: "oklch(0.967 0 0)", darkHex: "#262626", darkOklch: "oklch(0.269 0 0)" },
  { varName: "--muted-foreground", label: "Muted Fg (Text Secondary)", m3Role: "on-surface-variant", lightHex: "#525252", lightOklch: "oklch(0.439 0 0)", darkHex: "#c6c6c6", darkOklch: "oklch(0.827 0 0)" },
  { varName: "--accent", label: "Accent (Blue Container)", m3Role: "tertiary-container", lightHex: "#edf5ff", lightOklch: "oklch(0.967 0.016 253.9)", darkHex: "#002d9c", darkOklch: "oklch(0.363 0.184 263.1)" },
  { varName: "--accent-foreground", label: "Accent Fg", m3Role: "on-tertiary", lightHex: "#002d9c", lightOklch: "oklch(0.363 0.184 263.1)", darkHex: "#d0e2ff", darkOklch: "oklch(0.908 0.044 260.0)" },
  { varName: "--border", label: "Border (Strong 01)", m3Role: "outline-variant", lightHex: "#8d8d8d", lightOklch: "oklch(0.643 0 0)", darkHex: "#6f6f6f", darkOklch: "oklch(0.542 0 0)" },
  { varName: "--input", label: "Input (Field Border)", m3Role: "outline", lightHex: "#525252", lightOklch: "oklch(0.439 0 0)", darkHex: "#8d8d8d", darkOklch: "oklch(0.643 0 0)" },
  { varName: "--ring", label: "Focus Ring", m3Role: "focus", lightHex: "#0043ce", lightOklch: "oklch(0.454 0.221 262.6)", darkHex: "#ffffff", darkOklch: "oklch(1.000 0 0)" },
  { varName: "--destructive", label: "Destructive (Red 70/40)", m3Role: "error", lightHex: "#a2191f", lightOklch: "oklch(0.460 0.171 25.6)", darkHex: "#ff8389", darkOklch: "oklch(0.751 0.151 18.4)" },
  { varName: "--destructive-foreground", label: "Destructive Fg", m3Role: "on-error", lightHex: "#ffffff", lightOklch: "oklch(1.000 0 0)", darkHex: "#161616", darkOklch: "oklch(0.200 0 0)" },
  { varName: "--success", label: "Support Success", m3Role: "semantic.success", lightHex: "#0e6027", lightOklch: "oklch(0.429 0.117 148.1)", darkHex: "#42be65", darkOklch: "oklch(0.712 0.168 149.3)" },
  { varName: "--success-subtle", label: "Success Subtle", m3Role: "success-container", lightHex: "#defbe6", lightOklch: "oklch(0.961 0.041 154.1)", darkHex: "#072e14", darkOklch: "oklch(0.267 0.064 150.4)" },
  { varName: "--success-subtle-foreground", label: "Success Subtle Fg", m3Role: "on-success-container", lightHex: "#044317", lightOklch: "oklch(0.335 0.094 147.8)", darkHex: "#a7f0ba", darkOklch: "oklch(0.893 0.104 152.0)" },
  { varName: "--warning", label: "Support Warning", m3Role: "semantic.warning", lightHex: "#684e00", lightOklch: "oklch(0.439 0.090 86.4)", darkHex: "#f1c21b", darkOklch: "oklch(0.832 0.166 90.4)" },
  { varName: "--warning-subtle", label: "Warning Subtle", m3Role: "warning-container", lightHex: "#fcf4d6", lightOklch: "oklch(0.966 0.040 94.7)", darkHex: "#302400", darkOklch: "oklch(0.267 0.055 89.9)" },
  { varName: "--warning-subtle-foreground", label: "Warning Subtle Fg", m3Role: "on-warning-container", lightHex: "#483700", lightOklch: "oklch(0.346 0.071 89.4)", darkHex: "#fddc69", darkOklch: "oklch(0.900 0.138 93.4)" },
  { varName: "--error-subtle", label: "Error Subtle", m3Role: "error-container", lightHex: "#fff1f1", lightOklch: "oklch(0.969 0.015 17.4)", darkHex: "#3b0a0e", darkOklch: "oklch(0.237 0.076 20.9)" },
  { varName: "--error-subtle-foreground", label: "Error Subtle Fg", m3Role: "on-error-container", lightHex: "#750e13", lightOklch: "oklch(0.363 0.136 25.5)", darkHex: "#ffd7d9", darkOklch: "oklch(0.913 0.045 14.6)" },
  { varName: "--info", label: "Support Info", m3Role: "semantic.info", lightHex: "#0043ce", lightOklch: "oklch(0.454 0.221 262.6)", darkHex: "#78a9ff", darkOklch: "oklch(0.736 0.136 261.1)" },
  { varName: "--info-subtle", label: "Info Subtle", m3Role: "info-container", lightHex: "#edf5ff", lightOklch: "oklch(0.967 0.016 253.9)", darkHex: "#001d6c", darkOklch: "oklch(0.280 0.140 263.0)" },
  { varName: "--info-subtle-foreground", label: "Info Subtle Fg", m3Role: "on-info-container", lightHex: "#002d9c", lightOklch: "oklch(0.363 0.184 263.1)", darkHex: "#d0e2ff", darkOklch: "oklch(0.908 0.044 260.0)" },
  { varName: "--sidebar", label: "Sidebar (UI Shell)", m3Role: "sidebar-surface", lightHex: "#f4f4f4", lightOklch: "oklch(0.967 0 0)", darkHex: "#161616", darkOklch: "oklch(0.200 0 0)" },
  { varName: "--chart-1", label: "Chart 1 (Blue)", m3Role: "series-1", lightHex: "#0043ce", lightOklch: "oklch(0.454 0.221 262.6)", darkHex: "#78a9ff", darkOklch: "oklch(0.736 0.136 261.1)" },
  { varName: "--chart-2", label: "Chart 2 (Purple)", m3Role: "series-2", lightHex: "#6929c4", lightOklch: "oklch(0.468 0.219 295.1)", darkHex: "#be95ff", darkOklch: "oklch(0.749 0.153 300.6)" },
  { varName: "--chart-3", label: "Chart 3 (Teal)", m3Role: "series-3", lightHex: "#007d79", lightOklch: "oklch(0.532 0.092 190.8)", darkHex: "#3ddbd9", darkOklch: "oklch(0.813 0.126 193.7)" },
  { varName: "--chart-4", label: "Chart 4 (Yellow)", m3Role: "series-4", lightHex: "#8e6a00", lightOklch: "oklch(0.546 0.112 85.0)", darkHex: "#f1c21b", darkOklch: "oklch(0.832 0.166 90.4)" },
  { varName: "--chart-5", label: "Chart 5 (Red)", m3Role: "series-5", lightHex: "#a2191f", lightOklch: "oklch(0.460 0.171 25.6)", darkHex: "#ff8389", darkOklch: "oklch(0.751 0.151 18.4)" },
];

const TOKEN_MAP = Object.fromEntries(TOKENS.map((t) => [t.varName, t])) as Record<string, TokenItem>;

const AUDIT_PAIRS: { label: string; fg: string; bg: string }[] = [
  { label: "正文 / 画布 (AAA)", fg: "--foreground", bg: "--background" },
  { label: "次要文字 / 画布 (AAA)", fg: "--muted-foreground", bg: "--background" },
  { label: "主按钮 / IBM Blue", fg: "--primary-foreground", bg: "--primary" },
  { label: "IBM Blue / 画布", fg: "--primary", bg: "--background" },
  { label: "卡片正文 / Layer 01", fg: "--card-foreground", bg: "--card" },
  { label: "次按钮 / Gray 80", fg: "--secondary-foreground", bg: "--secondary" },
  { label: "危险文字 / Red 70·40", fg: "--destructive-foreground", bg: "--destructive" },
  { label: "成功提示 / 工业绿浅底", fg: "--success-subtle-foreground", bg: "--success-subtle" },
  { label: "警告提示 / 工业黄浅底", fg: "--warning-subtle-foreground", bg: "--warning-subtle" },
  { label: "错误提示 / 工业红浅底", fg: "--error-subtle-foreground", bg: "--error-subtle" },
  { label: "信息提示 / 工业蓝浅底", fg: "--info-subtle-foreground", bg: "--info-subtle" },
];

const CHART_DATA = [
  { label: "US-E", value: 92, varName: "--chart-1" },
  { label: "EU-C", value: 81, varName: "--chart-2" },
  { label: "AP-S", value: 74, varName: "--chart-3" },
  { label: "JP-E", value: 60, varName: "--chart-4" },
  { label: "CN-N", value: 48, varName: "--chart-5" },
];

const STATUS_META: Record<StatusKey, { label: string; title: string; detail: string; Icon: typeof CheckCircle2 }> = {
  success: { label: "正常", title: "全集群 SLA 99.99% 达标", detail: "White / G100 双模全量正文、按钮与错误色达 AAA 7:1+。", Icon: CheckCircle2 },
  warning: { label: "预警", title: "亚太区节点内存水位 84%", detail: "已触发弹性扩容队列，预计 90 秒内完成均衡。", Icon: AlertTriangle },
  error: { label: "告警", title: "备份链路校验失败", detail: "检测到跨区同步延迟超阈值，已切换至主用通道。", Icon: XCircle },
  info: { label: "层级", title: "Layer 01–02 直角几何分层", detail: "0rem 锐利边界搭配高清晰工业灰阶，适合高密度后台。", Icon: Info },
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
  policyId: string;
  onPolicyIdChange: (v: string) => void;
  auditLog: boolean;
  onAuditLogChange: (v: boolean) => void;
  deployCount: number;
  onDeploy: () => void;
}

function CarbonMini({
  mode,
  activeNav,
  onNavChange,
  activeStatus,
  onStatusChange,
  activeBar,
  onBarChange,
  policyId,
  onPolicyIdChange,
  auditLog,
  onAuditLogChange,
  deployCount,
  onDeploy,
}: MiniAppProps) {
  const status = STATUS_META[activeStatus];
  const StatusIcon = status.Icon;
  const navItems = ["集群", "审计", "合规"];

  return (
    <div
      className={cn(
        mode === "light" ? "pal-ibm-carbon-high-clarity-light" : "pal-ibm-carbon-high-clarity-dark",
        "flex h-full min-w-0 flex-col bg-background text-foreground",
      )}
    >
      {/* Sharp 0rem Carbon UI Shell header */}
      <div
        className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-1.5"
        style={{ backgroundColor: "var(--sidebar)", borderColor: "var(--sidebar-border)" }}
      >
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1 rounded-none px-1.5 py-0.5 text-[10px] font-semibold"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            {mode === "light" ? <Sun className="size-2.5" /> : <Moon className="size-2.5" />}
            {mode === "light" ? "White #FFF" : "G100 #161616"}
          </span>
          <div className="flex items-center gap-0.5">
            {navItems.map((item, idx) => (
              <button
                key={item}
                type="button"
                onClick={() => onNavChange(idx)}
                className="cursor-pointer rounded-none border-b-2 px-2 py-0.5 text-[11px] font-medium transition-colors"
                style={{
                  backgroundColor: activeNav === idx ? "var(--accent)" : "transparent",
                  borderColor: activeNav === idx ? "var(--primary)" : "transparent",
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
            onClick={onDeploy}
            className="cursor-pointer rounded-none px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            下发策略
          </button>
          <button
            type="button"
            onClick={() => onStatusChange("error")}
            className="cursor-pointer rounded-none px-2 py-0.5 text-[11px] font-medium"
            style={{ backgroundColor: "var(--destructive)", color: "var(--destructive-foreground)" }}
          >
            隔离
          </button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[1.12fr_0.88fr] gap-2.5 p-2.5">
        <div className="flex min-h-0 flex-col gap-2">
          <div
            className="flex flex-1 flex-col justify-between rounded-none border p-2.5"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--card-foreground)" }}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[10px] font-medium" style={{ color: "var(--muted-foreground)" }}>
                  区域算力负载 · {navItems[activeNav]}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1.5">
                  <span className="text-lg font-semibold tracking-tight tabular-nums">99.99%</span>
                  <span
                    className="rounded-none px-1 text-[10px] font-semibold"
                    style={{ backgroundColor: "var(--success-subtle)", color: "var(--success-subtle-foreground)" }}
                  >
                    Layer 01
                  </span>
                </div>
              </div>
              <span
                className="rounded-none border px-1.5 py-0.5 font-mono text-[10px]"
                style={{ backgroundColor: "var(--background)", borderColor: "var(--border)", color: "var(--foreground)" }}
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
                      className="w-full rounded-none transition-all"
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
            className="rounded-none border border-l-4 p-2"
            style={{
              backgroundColor: `var(--${activeStatus}-subtle)`,
              borderColor: "var(--border)",
              borderLeftColor: `var(--${activeStatus})`,
              color: `var(--${activeStatus}-subtle-foreground)`,
            }}
          >
            <div className="flex items-start gap-2">
              <StatusIcon className="mt-0.5 size-3.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold leading-tight">{status.title}</div>
                <div className="mt-0.5 text-[10px] leading-snug opacity-95">{status.detail}</div>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {(["success", "warning", "error", "info"] as StatusKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => onStatusChange(k)}
                  className="cursor-pointer rounded-none px-1.5 py-0.5 text-[10px] font-medium"
                  style={{
                    backgroundColor: activeStatus === k ? `var(--${k})` : "var(--background)",
                    color: activeStatus === k ? `var(--${k}-foreground)` : "var(--foreground)",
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
          className="flex flex-col justify-between rounded-none border p-2.5"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--card-foreground)" }}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold">集群合规策略</span>
              <span
                className="rounded-none px-1.5 py-0.5 font-mono text-[10px] font-medium"
                style={{ backgroundColor: "var(--secondary)", color: "var(--secondary-foreground)" }}
              >
                0rem
              </span>
            </div>

            <label className="block space-y-1">
              <span className="text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                策略编号（底部边框强调 --input）
              </span>
              <input
                type="text"
                value={policyId}
                onChange={(e) => onPolicyIdChange(e.target.value)}
                className="w-full rounded-none border-b-2 px-2 py-1 text-[11px] outline-none focus:ring-2"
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
              className="flex items-center justify-between rounded-none border px-2 py-1.5"
              style={{ backgroundColor: "var(--background)", borderColor: "var(--border)" }}
            >
              <div className="leading-tight">
                <div className="text-[10px] font-medium">不可变合规日志</div>
                <div className="text-[9px]" style={{ color: "var(--muted-foreground)" }}>
                  全量 AAA · 焦点白/蓝环
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={auditLog}
                onClick={() => onAuditLogChange(!auditLog)}
                className="relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full transition-colors"
                style={{ backgroundColor: auditLog ? "var(--success)" : "var(--border)" }}
              >
                <span
                  className={cn(
                    "inline-block size-3 rounded-full transition-transform",
                    auditLog ? "translate-x-3.5" : "translate-x-0.5",
                  )}
                  style={{ backgroundColor: auditLog ? "var(--success-foreground)" : "var(--background)" }}
                />
              </button>
            </div>
          </div>

          <div className="mt-2 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onDeploy}
                className="flex-1 cursor-pointer rounded-none px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
              >
                应用更改{deployCount > 0 ? ` (${deployCount})` : ""}
              </button>
              <button
                type="button"
                onClick={() => onPolicyIdChange("carbon-g100-prod-01")}
                className="cursor-pointer rounded-none px-2 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: "var(--secondary)",
                  color: "var(--secondary-foreground)",
                }}
              >
                重置
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1 pt-1">
              {[
                { k: "Bg", v: "--background" },
                { k: "L01", v: "--card" },
                { k: "Sec", v: "--secondary" },
                { k: "Blue", v: "--primary" },
              ].map((s) => (
                <div
                  key={s.k}
                  className="flex items-center gap-1 rounded-none border px-1 py-0.5 text-[9px]"
                  style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
                >
                  <span
                    className="size-2 shrink-0 rounded-none border"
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

export default function IbmCarbonHighClarityDemo() {
  const [view, setView] = useState<ViewKey>("dual");
  const [codeFmt, setCodeFmt] = useState<CodeFmt>("both");
  const [paletteMode, setPaletteMode] = useState<Mode>("light");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [activeNav, setActiveNav] = useState(0);
  const [activeStatus, setActiveStatus] = useState<StatusKey>("success");
  const [activeBar, setActiveBar] = useState(0);
  const [policyId, setPolicyId] = useState("carbon-g100-prod-01");
  const [auditLog, setAuditLog] = useState(true);
  const [deployCount, setDeployCount] = useState(0);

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
      "  --radius: 0rem;",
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
              <span className="size-4 rounded-none border border-neutral-400 bg-[#ffffff]" />
              <span className="size-4 rounded-none border border-blue-500 bg-[#0043ce]" />
              <span className="size-4 rounded-none border border-neutral-600 bg-[#161616]" />
            </div>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">IBM Carbon · White / Gray 100 工业高清晰</div>
              <div className="text-[10px] text-muted-foreground">@carbon/themes v11.86.0 · 直角 Layer · AAA · Apache-2.0</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="IBM Carbon 配色视图" />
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
                    className="flex min-w-[70px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-none border bg-card text-left transition-transform hover:-translate-y-0.5"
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
            <CarbonMini
              mode="light"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              policyId={policyId}
              onPolicyIdChange={setPolicyId}
              auditLog={auditLog}
              onAuditLogChange={setAuditLog}
              deployCount={deployCount}
              onDeploy={() => setDeployCount((c) => c + 1)}
            />
            <CarbonMini
              mode="dark"
              activeNav={activeNav}
              onNavChange={setActiveNav}
              activeStatus={activeStatus}
              onStatusChange={setActiveStatus}
              activeBar={activeBar}
              onBarChange={setActiveBar}
              policyId={policyId}
              onPolicyIdChange={setPolicyId}
              auditLog={auditLog}
              onAuditLogChange={setAuditLog}
              deployCount={deployCount}
              onDeploy={() => setDeployCount((c) => c + 1)}
            />
          </div>
        </div>
      )}

      {view === "palette" && (
        <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-muted-foreground" />
              <span className="text-xs font-semibold">Carbon White / Gray 100 工业灰阶与 IBM Blue 70/40（点击复制）</span>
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
                  {m === "light" ? "White 浅色" : "Gray 100 深色"}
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
                className="cursor-pointer overflow-hidden rounded-none border bg-card text-left hover:shadow-sm"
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
                  className="flex cursor-pointer items-center gap-2.5 rounded-none border bg-card p-2 text-left hover:bg-muted/50"
                >
                  <span className="size-8 shrink-0 rounded-none border" style={{ backgroundColor: hex }} />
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
                      {m === "light" ? "White" : "Gray 100"}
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
              className="flex items-center justify-between rounded-none border px-3.5 py-2.5"
              style={{ backgroundColor: customPair.bgHex, color: customPair.fgHex }}
            >
              <div>
                <div className="text-sm font-semibold">Aa Carbon 工业高清晰样本</div>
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
                        className="inline-flex h-6 w-8 items-center justify-center rounded-none border text-[11px] font-semibold"
                        style={{ backgroundColor: b.lightHex, color: f.lightHex }}
                      >
                        Aa
                      </span>
                      <WcagBadge ratio={lRatio} />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="inline-flex h-6 w-8 items-center justify-center rounded-none border text-[11px] font-semibold"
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
