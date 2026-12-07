// 来源：https://www.radix-ui.com/colors ｜ 许可证：MIT（https://github.com/radix-ui/colors/blob/main/LICENSE）
// 移植说明：自建 560px 色彩样张迷你应用框；展示 Radix Colors 官方 12 级功能位配对（Slate × Indigo）与浅/深双模同一界面对照，CSS 变量隔离在容器作用域内，WCAG 2.1 对比度实时核算。

import { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Grid,
  Info,
  KeyRound,
  Moon,
  Sun,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./palette.css";

type Mode = "light" | "dark";
type ViewKey = "dual" | "scale" | "contrast";
type CopyFormat = "hex" | "oklch";

const VIEWS = [
  { key: "dual", label: "浅 / 深双模界面" },
  { key: "scale", label: "12 级功能色阶" },
  { key: "contrast", label: "WCAG 对比度" },
] as const;

const STEP_ROLES = [
  { step: 1, band: "底色", desc: "App BG" },
  { step: 2, band: "底色", desc: "Subtle BG" },
  { step: 3, band: "控件", desc: "UI BG" },
  { step: 4, band: "控件", desc: "Hover BG" },
  { step: 5, band: "控件", desc: "Active BG" },
  { step: 6, band: "边框", desc: "Subtle Border" },
  { step: 7, band: "边框", desc: "UI Border" },
  { step: 8, band: "边框", desc: "Hover Border" },
  { step: 9, band: "实心", desc: "Solid BG" },
  { step: 10, band: "实心", desc: "Solid Hover" },
  { step: 11, band: "文字", desc: "Low Text" },
  { step: 12, band: "文字", desc: "High Text" },
] as const;

// Radix Colors v3 官方 Slate & Indigo 12 级色阶（含 HEX + OKLCH）
const RADIX_SCALES = {
  light: {
    slate: [
      { hex: "#FCFCFD", oklch: "oklch(0.991 0.001 286.4)" },
      { hex: "#F9F9FB", oklch: "oklch(0.983 0.003 286.4)" },
      { hex: "#F0F0F3", oklch: "oklch(0.956 0.004 286.3)" },
      { hex: "#E8E8EC", oklch: "oklch(0.932 0.005 286.3)" },
      { hex: "#E0E1E6", oklch: "oklch(0.909 0.007 278.0)" },
      { hex: "#D9D9E0", oklch: "oklch(0.887 0.010 286.2)" },
      { hex: "#CDCED6", oklch: "oklch(0.853 0.011 280.4)" },
      { hex: "#B9BBC6", oklch: "oklch(0.793 0.016 277.9)" },
      { hex: "#8B8D98", oklch: "oklch(0.644 0.017 276.8)" },
      { hex: "#80838D", oklch: "oklch(0.608 0.017 271.5)" },
      { hex: "#60646C", oklch: "oklch(0.502 0.014 264.4)" },
      { hex: "#1C2024", oklch: "oklch(0.241 0.010 248.2)" },
    ],
    indigo: [
      { hex: "#FDFDFE", oklch: "oklch(0.994 0.002 286.3)" },
      { hex: "#F7F9FF", oklch: "oklch(0.981 0.009 268.2)" },
      { hex: "#EDF2FE", oklch: "oklch(0.961 0.017 267.8)" },
      { hex: "#E1E9FF", oklch: "oklch(0.935 0.030 269.1)" },
      { hex: "#D2DEFF", oklch: "oklch(0.904 0.046 269.8)" },
      { hex: "#C1D0FF", oklch: "oklch(0.865 0.066 270.4)" },
      { hex: "#ABBDF9", oklch: "oklch(0.807 0.091 271.1)" },
      { hex: "#8DA4EF", oklch: "oklch(0.728 0.123 271.2)" },
      { hex: "#3E63DD", oklch: "oklch(0.544 0.191 267.0)" },
      { hex: "#3358D4", oklch: "oklch(0.506 0.196 266.8)" },
      { hex: "#3A5BC7", oklch: "oklch(0.511 0.171 266.2)" },
      { hex: "#1F2D5C", oklch: "oklch(0.313 0.086 268.6)" },
    ],
  },
  dark: {
    slate: [
      { hex: "#111113", oklch: "oklch(0.179 0.004 286.0)" },
      { hex: "#18191B", oklch: "oklch(0.213 0.004 264.5)" },
      { hex: "#212225", oklch: "oklch(0.252 0.006 271.2)" },
      { hex: "#272A2D", oklch: "oklch(0.283 0.007 248.1)" },
      { hex: "#2E3135", oklch: "oklch(0.311 0.008 254.0)" },
      { hex: "#363A3F", oklch: "oklch(0.347 0.010 254.0)" },
      { hex: "#43484E", oklch: "oklch(0.399 0.012 252.9)" },
      { hex: "#5A6169", oklch: "oklch(0.487 0.015 251.7)" },
      { hex: "#696E77", oklch: "oklch(0.537 0.016 261.2)" },
      { hex: "#777B84", oklch: "oklch(0.583 0.015 264.5)" },
      { hex: "#B0B4BA", oklch: "oklch(0.769 0.010 258.3)" },
      { hex: "#EDEEF0", oklch: "oklch(0.949 0.003 264.5)" },
    ],
    indigo: [
      { hex: "#11131F", oklch: "oklch(0.191 0.025 276.5)" },
      { hex: "#141726", oklch: "oklch(0.209 0.031 275.4)" },
      { hex: "#182449", oklch: "oklch(0.272 0.071 268.0)" },
      { hex: "#1D2E62", oklch: "oklch(0.324 0.097 267.1)" },
      { hex: "#253974", oklch: "oklch(0.370 0.111 267.4)" },
      { hex: "#304384", oklch: "oklch(0.415 0.117 268.2)" },
      { hex: "#3A4F97", oklch: "oklch(0.464 0.126 268.1)" },
      { hex: "#435DB1", oklch: "oklch(0.517 0.141 267.9)" },
      { hex: "#3E63DD", oklch: "oklch(0.544 0.191 267.0)" },
      { hex: "#5472E4", oklch: "oklch(0.594 0.181 268.5)" },
      { hex: "#9EB1FF", oklch: "oklch(0.776 0.114 273.0)" },
      { hex: "#D6E1FF", oklch: "oklch(0.911 0.043 269.6)" },
    ],
  },
};

const SEMANTIC_TOKENS = [
  { key: "--background", label: "Background (Slate 1)", light: "#FCFCFD", dark: "#111113", lOk: "oklch(0.991 0.001 286.4)", dOk: "oklch(0.179 0.004 286.0)" },
  { key: "--foreground", label: "Foreground (Slate 12)", light: "#1C2024", dark: "#EDEEF0", lOk: "oklch(0.241 0.010 248.2)", dOk: "oklch(0.949 0.003 264.5)" },
  { key: "--muted-foreground", label: "Muted FG (Slate 11)", light: "#60646C", dark: "#B0B4BA", lOk: "oklch(0.502 0.014 264.4)", dOk: "oklch(0.769 0.010 258.3)" },
  { key: "--primary", label: "Primary (Indigo 9/11)", light: "#3E63DD", dark: "#9EB1FF", lOk: "oklch(0.544 0.191 267.0)", dOk: "oklch(0.776 0.114 273.0)" },
  { key: "--primary-foreground", label: "On Primary", light: "#FFFFFF", dark: "#11131F", lOk: "oklch(1.000 0 0)", dOk: "oklch(0.191 0.025 276.5)" },
  { key: "--accent", label: "Accent (Indigo 3)", light: "#EDF2FE", dark: "#182449", lOk: "oklch(0.961 0.017 267.8)", dOk: "oklch(0.272 0.071 268.0)" },
  { key: "--accent-foreground", label: "Accent FG (Indigo 12)", light: "#1F2D5C", dark: "#D6E1FF", lOk: "oklch(0.313 0.086 268.6)", dOk: "oklch(0.911 0.043 269.6)" },
  { key: "--success", label: "Success (Grass)", light: "#2A7E3B", dark: "#71D083", lOk: "oklch(0.526 0.129 147.2)", dOk: "oklch(0.780 0.142 148.5)" },
  { key: "--warning", label: "Warning (Amber)", light: "#9A5700", dark: "#FFC53D", lOk: "oklch(0.524 0.121 62.0)", dOk: "oklch(0.854 0.157 84.1)" },
  { key: "--error", label: "Error (Ruby)", light: "#CA244D", dark: "#FF949D", lOk: "oklch(0.549 0.199 13.9)", dOk: "oklch(0.781 0.129 15.1)" },
  { key: "--info", label: "Info (Blue)", light: "#0D74CE", dark: "#70B8FF", lOk: "oklch(0.556 0.162 252.2)", dOk: "oklch(0.764 0.126 249.5)" },
];

const AUDIT_PAIRS = [
  { name: "Slate 12 / Slate 1（正文）", lFg: "#1C2024", lBg: "#FCFCFD", dFg: "#EDEEF0", dBg: "#111113" },
  { name: "Slate 11 / Slate 1（次要字）", lFg: "#60646C", lBg: "#FCFCFD", dFg: "#B0B4BA", dBg: "#111113" },
  { name: "主按钮字 / Indigo Primary", lFg: "#FFFFFF", lBg: "#3E63DD", dFg: "#11131F", dBg: "#9EB1FF" },
  { name: "Indigo 12 / Indigo 3（强调容器）", lFg: "#1F2D5C", lBg: "#EDF2FE", dFg: "#D6E1FF", dBg: "#182449" },
  { name: "Grass 12 / Grass 3（成功提示）", lFg: "#203C25", lBg: "#E9F6E9", dFg: "#C2F0C2", dBg: "#1B2A1E" },
  { name: "Amber 12 / Amber 3（警告提示）", lFg: "#4F3422", lBg: "#FFF7C2", dFg: "#FFE7B3", dBg: "#302008" },
  { name: "Ruby On-Error / Ruby Error", lFg: "#FFFFFF", lBg: "#CA244D", dFg: "#191113", dBg: "#FF949D" },
  { name: "Blue 12 / Blue 3（信息提示）", lFg: "#113264", lBg: "#E6F4FE", dFg: "#C2E6FF", dBg: "#0D2847" },
];

const LATENCY_BARS = [
  { label: "Indigo", v: 84, token: "--chart-1" },
  { label: "Blue", v: 68, token: "--chart-2" },
  { label: "Grass", v: 92, token: "--chart-3" },
  { label: "Amber", v: 58, token: "--chart-4" },
  { label: "Ruby", v: 46, token: "--chart-5" },
];

function hexToRgb(hex: string): [number, number, number] {
  const c = hex.replace("#", "");
  const n = Number.parseInt(c, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function wcagBadge(ratio: number) {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA Large";
  return "Fail";
}

function RadixMiniConsole({
  mode,
  tokenName,
  onTokenNameChange,
  alertType,
  onAlertChange,
  readOnly,
  onToggleReadOnly,
  hovered,
  onHover,
  keyCount,
  onMintKey,
}: {
  mode: Mode;
  tokenName: string;
  onTokenNameChange: (v: string) => void;
  alertType: "success" | "warning" | "error" | "info";
  onAlertChange: (t: "success" | "warning" | "error" | "info") => void;
  readOnly: boolean;
  onToggleReadOnly: () => void;
  hovered: number | null;
  onHover: (i: number | null) => void;
  keyCount: number;
  onMintKey: () => void;
}) {
  const cls = mode === "light" ? "radix-slate-indigo-light" : "radix-slate-indigo-dark";
  const banner = {
    success: { title: "Grass · API 密钥已签发", text: `rdx_live_${1040 + keyCount} 权限校验通过`, Icon: CheckCircle2 },
    warning: { title: "Amber · 配额提醒", text: "本月调用量已达 82%，建议开启速率缓冲", Icon: AlertTriangle },
    error: { title: "Ruby · 吊销确认", text: "旧版密钥将在 15 分钟后强制失效", Icon: AlertCircle },
    info: { title: "Blue · Step 11/12 规则", text: "所有文字层级均天然通过 APCA 与 WCAG 门槛", Icon: Info },
  }[alertType];
  const BannerIcon = banner.Icon;

  return (
    <div
      className={cn(cls, "flex h-full min-w-0 flex-col overflow-hidden rounded-lg border text-[12px]")}
      style={{
        backgroundColor: "var(--background)",
        color: "var(--foreground)",
        borderColor: "var(--border)",
      }}
    >
      {/* Header */}
      <div
        className="flex shrink-0 items-center justify-between border-b px-3 py-2"
        style={{ backgroundColor: "var(--sidebar)", borderColor: "var(--sidebar-border)" }}
      >
        <div className="flex items-center gap-2">
          <span
            className="inline-flex size-5 items-center justify-center rounded"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            {mode === "light" ? <Sun className="size-3" /> : <Moon className="size-3" />}
          </span>
          <span className="font-semibold">
            {mode === "light" ? "Light · Slate 1–12" : "Dark · Slate 1–12"}
          </span>
          <span
            className="rounded px-1.5 py-0.5 font-mono text-[10px]"
            style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
          >
            Indigo Pair
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onMintKey}
            className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            签发密钥
          </button>
          <button
            type="button"
            onClick={onToggleReadOnly}
            className="cursor-pointer rounded border px-2 py-1 text-[11px]"
            style={{
              backgroundColor: "var(--secondary)",
              color: "var(--secondary-foreground)",
              borderColor: "var(--border)",
            }}
          >
            {readOnly ? "只读权限" : "读写权限"}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="grid min-h-0 flex-1 grid-cols-12 gap-2.5 p-2.5">
        <div
          className="col-span-7 flex flex-col justify-between gap-2 rounded-lg border p-2.5"
          style={{
            backgroundColor: "var(--card)",
            color: "var(--card-foreground)",
            borderColor: "var(--border)",
          }}
        >
          {/* Step Tagged KPI */}
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { k: "活跃密钥", v: `${6 + keyCount}`, step: "Step 3" },
              { k: "P95 延迟", v: "42ms", step: "Step 11" },
              { k: "可用性", v: "99.98%", step: "Step 12" },
            ].map((m) => (
              <div
                key={m.k}
                className="rounded border px-2 py-1.5"
                style={{ backgroundColor: "var(--muted)", borderColor: "var(--border)" }}
              >
                <div className="text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                  {m.k}
                </div>
                <div className="mt-0.5 font-mono text-sm font-semibold">{m.v}</div>
                <div className="font-mono text-[9px]" style={{ color: "var(--primary)" }}>
                  {m.step}
                </div>
              </div>
            ))}
          </div>

          {/* Form */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]" style={{ color: "var(--muted-foreground)" }}>
              <span className="inline-flex items-center gap-1">
                <KeyRound className="size-3" /> 密钥标识（Step 7 边框）
              </span>
              <span className="font-mono">{readOnly ? "scope:read" : "scope:write"}</span>
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={tokenName}
                onChange={(e) => onTokenNameChange(e.target.value)}
                aria-label={`${mode} radix key name`}
                className="radix-slate-indigo-input flex-1 rounded border px-2 py-1 font-mono text-[11px]"
                style={{
                  backgroundColor: "var(--background)",
                  color: "var(--foreground)",
                  borderColor: "var(--input)",
                }}
              />
              <button
                type="button"
                onClick={onMintKey}
                className="cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium"
                style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
              >
                创建
              </button>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onAlertChange("info")}
              className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              Indigo Solid
            </button>
            <button
              type="button"
              onClick={() => onAlertChange("success")}
              className="cursor-pointer rounded border px-2 py-1 text-[11px]"
              style={{
                backgroundColor: "var(--secondary)",
                color: "var(--secondary-foreground)",
                borderColor: "var(--border)",
              }}
            >
              Slate Step 3
            </button>
            <button
              type="button"
              onClick={() => onAlertChange("warning")}
              className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
            >
              Indigo Step 3
            </button>
            <button
              type="button"
              onClick={() => onAlertChange("error")}
              className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--destructive)", color: "var(--destructive-foreground)" }}
            >
              Ruby 吊销
            </button>
          </div>
        </div>

        {/* Right: Chart + Alert */}
        <div className="col-span-5 flex flex-col justify-between gap-2">
          <div
            className="flex flex-1 flex-col justify-between rounded-lg border p-2.5"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold">5 色通道负载</span>
              <span className="font-mono text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                {hovered !== null ? `${LATENCY_BARS[hovered].label} ${LATENCY_BARS[hovered].v}%` : "Radix 5"}
              </span>
            </div>
            <div className="mt-2 flex h-[92px] items-end gap-2 px-1">
              {LATENCY_BARS.map((b, i) => (
                <button
                  key={b.label}
                  type="button"
                  onMouseEnter={() => onHover(i)}
                  onMouseLeave={() => onHover(null)}
                  onClick={() => onHover(i)}
                  className="flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-1"
                >
                  <div
                    className="w-full rounded-t transition-all"
                    style={{
                      height: `${b.v}%`,
                      backgroundColor: `var(${b.token})`,
                      opacity: hovered === null || hovered === i ? 1 : 0.45,
                    }}
                  />
                  <span className="font-mono text-[9px]" style={{ color: "var(--muted-foreground)" }}>
                    {b.label.slice(0, 3)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div
            className="rounded-lg border p-2"
            style={{
              backgroundColor: `var(--${alertType}-subtle)`,
              color: `var(--${alertType}-subtle-foreground)`,
              borderColor: `var(--${alertType})`,
            }}
          >
            <div className="flex items-start gap-1.5">
              <BannerIcon className="mt-0.5 size-3.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold">{banner.title}</span>
                  <div className="flex gap-1">
                    {(["success", "warning", "error", "info"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onAlertChange(s)}
                        className="size-2.5 cursor-pointer rounded-full"
                        style={{
                          backgroundColor: `var(--${s})`,
                          outline: alertType === s ? "1.5px solid currentColor" : "none",
                          outlineOffset: "1px",
                        }}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-0.5 truncate text-[10px] opacity-90">{banner.text}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RadixSlateIndigoDemo() {
  const [view, setView] = useState<ViewKey>("dual");
  const [scaleMode, setScaleMode] = useState<Mode>("light");
  const [copyFormat, setCopyFormat] = useState<CopyFormat>("hex");
  const [copied, setCopied] = useState<string | null>(null);

  const [tokenName, setTokenName] = useState("prod-edge-gateway");
  const [alertType, setAlertType] = useState<"success" | "warning" | "error" | "info">("info");
  const [readOnly, setReadOnly] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [keyCount, setKeyCount] = useState(0);

  const [customMode, setCustomMode] = useState<Mode>("dark");
  const [fgKey, setFgKey] = useState("--foreground");
  const [bgKey, setBgKey] = useState("--background");

  const copyVal = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      // ignore
    }
    setCopied(val);
    window.setTimeout(() => setCopied((p) => (p === val ? null : p)), 1400);
  };

  const darkPrimaryRatio = useMemo(() => contrastRatio("#11131F", "#9EB1FF"), []);

  const customAudit = useMemo(() => {
    const fg = SEMANTIC_TOKENS.find((t) => t.key === fgKey) ?? SEMANTIC_TOKENS[1];
    const bg = SEMANTIC_TOKENS.find((t) => t.key === bgKey) ?? SEMANTIC_TOKENS[0];
    const fgHex = customMode === "light" ? fg.light : fg.dark;
    const bgHex = customMode === "light" ? bg.light : bg.dark;
    const ratio = contrastRatio(fgHex, bgHex);
    return { fgHex, bgHex, ratio, grade: wcagBadge(ratio) };
  }, [customMode, fgKey, bgKey]);

  const activeScale = RADIX_SCALES[scaleMode];

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-4 py-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex size-6 items-center justify-center rounded-md text-white"
              style={{ backgroundColor: "#3E63DD" }}
            >
              <Grid className="size-3.5" />
            </span>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">
                Radix Colors · Slate × Indigo 12 级功能色阶
              </div>
              <div className="text-[11px] text-muted-foreground">
                1–2 底色 · 3–5 控件 · 6–8 边框 · 9–10 实心 · 11–12 保底文字 · MIT
              </div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Radix 配色视图" />
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          {copied && (
            <span className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1 font-mono text-[10px]">
              <Check className="size-3 text-emerald-600" />
              {copied}
            </span>
          )}
          <div className="hidden items-center gap-1.5 rounded-md border bg-background px-2 py-1 font-mono text-[10px] sm:inline-flex">
            <span className="text-muted-foreground">Dark 主按钮</span>
            <span className="font-semibold">{darkPrimaryRatio.toFixed(2)}:1</span>
            <span className="rounded bg-emerald-500/15 px-1 text-emerald-700 dark:text-emerald-300">
              AAA
            </span>
          </div>
        </div>
      </header>

      {view === "dual" && (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 p-3">
          {/* 12-step Indigo strip preview */}
          <div className="grid shrink-0 grid-cols-12 gap-1">
            {RADIX_SCALES.light.indigo.map((s, idx) => (
              <button
                key={s.hex}
                type="button"
                onClick={() => copyVal(s.hex)}
                title={`Indigo ${idx + 1}: ${s.hex} / ${s.oklch}`}
                className="flex h-6 cursor-pointer items-center justify-center rounded border border-black/10 font-mono text-[9px] font-semibold transition-transform hover:scale-105"
                style={{
                  backgroundColor: s.hex,
                  color: relativeLuminance(s.hex) < 0.35 ? "#FFFFFF" : "#1F2D5C",
                }}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 md:grid-cols-2">
            <RadixMiniConsole
              mode="light"
              tokenName={tokenName}
              onTokenNameChange={setTokenName}
              alertType={alertType}
              onAlertChange={setAlertType}
              readOnly={readOnly}
              onToggleReadOnly={() => setReadOnly((v) => !v)}
              hovered={hovered}
              onHover={setHovered}
              keyCount={keyCount}
              onMintKey={() => {
                setKeyCount((c) => c + 1);
                setAlertType("success");
              }}
            />
            <RadixMiniConsole
              mode="dark"
              tokenName={tokenName}
              onTokenNameChange={setTokenName}
              alertType={alertType}
              onAlertChange={setAlertType}
              readOnly={readOnly}
              onToggleReadOnly={() => setReadOnly((v) => !v)}
              hovered={hovered}
              onHover={setHovered}
              keyCount={keyCount}
              onMintKey={() => {
                setKeyCount((c) => c + 1);
                setAlertType("success");
              }}
            />
          </div>
        </div>
      )}

      {view === "scale" && (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold">
              Radix 12 级功能位配对矩阵（自动灰阶 Slate + 主色 Indigo）
            </span>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-md border p-0.5">
                {(["light", "dark"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setScaleMode(m)}
                    className={cn(
                      "cursor-pointer rounded px-2 py-0.5 text-[11px] font-medium",
                      scaleMode === m ? "bg-foreground text-background" : "text-muted-foreground",
                    )}
                  >
                    {m === "light" ? "Light 12 级" : "Dark 12 级"}
                  </button>
                ))}
              </div>
              <div className="inline-flex rounded-md border p-0.5">
                {(["hex", "oklch"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setCopyFormat(f)}
                    className={cn(
                      "cursor-pointer rounded px-2 py-0.5 font-mono text-[10px] uppercase",
                      copyFormat === f ? "bg-foreground text-background" : "text-muted-foreground",
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Functional Band Headers */}
          <div className="grid grid-cols-12 gap-1 text-center font-mono text-[9px] text-muted-foreground">
            <div className="col-span-2 rounded bg-muted py-0.5">1–2 底色</div>
            <div className="col-span-3 rounded bg-muted py-0.5">3–5 控件态</div>
            <div className="col-span-3 rounded bg-muted py-0.5">6–8 边框</div>
            <div className="col-span-2 rounded bg-muted py-0.5">9–10 实心</div>
            <div className="col-span-2 rounded bg-muted py-0.5">11–12 文字</div>
          </div>

          {(["slate", "indigo"] as const).map((family) => (
            <div key={family} className="space-y-1">
              <div className="text-[11px] font-semibold capitalize">
                {family} ({scaleMode})
              </div>
              <div className="grid grid-cols-4 gap-1 sm:grid-cols-12">
                {activeScale[family].map((item, idx) => {
                  const isDark = relativeLuminance(item.hex) < 0.35;
                  const val = copyFormat === "hex" ? item.hex : item.oklch;
                  return (
                    <button
                      key={`${family}-${idx}`}
                      type="button"
                      onClick={() => copyVal(val)}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-md border text-left transition-transform hover:-translate-y-0.5"
                    >
                      <div
                        className="flex h-12 flex-col justify-between p-1.5"
                        style={{ backgroundColor: item.hex, color: isDark ? "#EDEEF0" : "#1C2024" }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold">{idx + 1}</span>
                          <Copy className="size-2.5 opacity-0 group-hover:opacity-80" />
                        </div>
                        <span className="truncate text-[8.5px] opacity-80">
                          {STEP_ROLES[idx].desc}
                        </span>
                      </div>
                      <div className="bg-card px-1 py-1">
                        <div className="font-mono text-[9px] font-medium">{item.hex}</div>
                        <div className="truncate font-mono text-[8px] text-muted-foreground">
                          {item.oklch}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Semantic 4-state chips */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SEMANTIC_TOKENS.slice(7).map((t) => {
              const hex = scaleMode === "light" ? t.light : t.dark;
              const ok = scaleMode === "light" ? t.lOk : t.dOk;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => copyVal(copyFormat === "hex" ? hex : ok)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border bg-card p-2 text-left hover:bg-muted/60"
                >
                  <span className="size-7 shrink-0 rounded" style={{ backgroundColor: hex }} />
                  <div className="min-w-0 leading-tight">
                    <div className="text-[11px] font-semibold">{t.label}</div>
                    <div className="font-mono text-[10px]">{hex}</div>
                    <div className="truncate font-mono text-[8.5px] text-muted-foreground">{ok}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {view === "contrast" && (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3.5 lg:grid-cols-12">
          <div className="flex flex-col gap-1.5 lg:col-span-8">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>WCAG 2.1 实时核算（Radix Step 11/12 天然高对比）</span>
              <span className="font-mono text-[10px] font-normal text-muted-foreground">
                AA ≥ 4.5:1 · AAA ≥ 7.0:1
              </span>
            </div>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full border-collapse text-left text-[11px]">
                <thead className="bg-muted/60 text-[10px] text-muted-foreground">
                  <tr>
                    <th className="px-2.5 py-1.5 font-medium">功能位配对</th>
                    <th className="px-2.5 py-1.5 font-medium">Light 对比度</th>
                    <th className="px-2.5 py-1.5 font-medium">Dark 对比度</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {AUDIT_PAIRS.map((p) => {
                    const lr = contrastRatio(p.lFg, p.lBg);
                    const dr = contrastRatio(p.dFg, p.dBg);
                    return (
                      <tr key={p.name} className="bg-card">
                        <td className="px-2.5 py-1.5 font-medium">{p.name}</td>
                        <td className="px-2.5 py-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-flex h-6 min-w-[64px] items-center justify-center rounded border px-1.5 font-mono text-[10px] font-semibold"
                              style={{ backgroundColor: p.lBg, color: p.lFg, borderColor: "rgba(0,0,0,0.12)" }}
                            >
                              Aa 样本
                            </span>
                            <span className="font-mono font-semibold tabular-nums">{lr.toFixed(2)}:1</span>
                            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                              {wcagBadge(lr)}
                            </span>
                          </div>
                        </td>
                        <td className="px-2.5 py-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-flex h-6 min-w-[64px] items-center justify-center rounded border px-1.5 font-mono text-[10px] font-semibold"
                              style={{ backgroundColor: p.dBg, color: p.dFg, borderColor: "rgba(255,255,255,0.14)" }}
                            >
                              Aa 样本
                            </span>
                            <span className="font-mono font-semibold tabular-nums">{dr.toFixed(2)}:1</span>
                            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                              {wcagBadge(dr)}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 rounded-lg border bg-card p-3 lg:col-span-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">自由配对校验</span>
              <div className="inline-flex rounded-md border p-0.5">
                {(["light", "dark"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCustomMode(m)}
                    className={cn(
                      "cursor-pointer rounded px-2 py-0.5 text-[10px] font-medium",
                      customMode === m ? "bg-foreground text-background" : "text-muted-foreground",
                    )}
                  >
                    {m === "light" ? "Light" : "Dark"}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <label className="space-y-1">
                <span className="text-[10px] text-muted-foreground">前景 Token</span>
                <select
                  value={fgKey}
                  onChange={(e) => setFgKey(e.target.value)}
                  className="w-full rounded-md border bg-background px-2 py-1 text-[11px]"
                >
                  {SEMANTIC_TOKENS.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-muted-foreground">背景 Token</span>
                <select
                  value={bgKey}
                  onChange={(e) => setBgKey(e.target.value)}
                  className="w-full rounded-md border bg-background px-2 py-1 text-[11px]"
                >
                  {SEMANTIC_TOKENS.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div
              className="flex flex-1 flex-col justify-between rounded-lg border p-3.5"
              style={{ backgroundColor: customAudit.bgHex, color: customAudit.fgHex }}
            >
              <div>
                <div className="text-base font-bold">Radix 12-Step Engineering</div>
                <p className="mt-1 text-xs leading-relaxed opacity-90">
                  前景 {customAudit.fgHex} / 背景 {customAudit.bgHex} 实时预览，检验任意功能位组合。
                </p>
              </div>
              <div className="mt-4 flex items-end justify-between border-t border-current/20 pt-2.5">
                <div>
                  <div className="text-[10px] opacity-75">WCAG 2.1 Contrast</div>
                  <div className="font-mono text-2xl font-bold tabular-nums">
                    {customAudit.ratio.toFixed(2)}:1
                  </div>
                </div>
                <span className="rounded border border-current/30 px-2 py-1 font-mono text-xs font-bold">
                  {customAudit.grade}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
