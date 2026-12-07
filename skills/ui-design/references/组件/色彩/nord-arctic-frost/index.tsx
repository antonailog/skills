// 来源：https://raw.githubusercontent.com/nordtheme/nord/develop/src/nord.css ｜ 许可证：MIT（https://github.com/nordtheme/nord）
// 移植说明：自建 560px 色彩样张迷你应用框；完整保留原版 Nord 16 色四象限（Polar Night / Snow Storm / Frost / Aurora）及 AA 校准双模语义变量（容器作用域隔离），附 WCAG 2.1 实时对比度计算。

import { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  GitBranch,
  Info,
  Moon,
  Snowflake,
  Sun,
  Terminal,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./palette.css";

type Mode = "light" | "dark";
type ViewKey = "dual" | "scale" | "contrast";
type CopyFormat = "hex" | "oklch";

interface NordSwatch {
  id: string;
  hex: string;
  oklch: string;
  use: string;
}

const VIEWS = [
  { key: "dual", label: "Snow Storm / Polar Night" },
  { key: "scale", label: "Nord 16 色与语义" },
  { key: "contrast", label: "WCAG 对比度" },
] as const;

// 原汁原味 upstream-nord.css 16 色四象限
const NORD_QUADRANTS: { title: string; subtitle: string; items: NordSwatch[] }[] = [
  {
    title: "Polar Night",
    subtitle: "深蓝灰基底（nord0–nord3）",
    items: [
      { id: "nord0", hex: "#2E3440", oklch: "oklch(0.324 0.023 264.2)", use: "Dark BG / Light FG" },
      { id: "nord1", hex: "#3B4252", oklch: "oklch(0.379 0.029 266.5)", use: "Dark Card / Status" },
      { id: "nord2", hex: "#434C5E", oklch: "oklch(0.416 0.032 264.1)", use: "Dark Selection" },
      { id: "nord3", hex: "#4C566A", oklch: "oklch(0.452 0.035 264.1)", use: "Comments / Border" },
    ],
  },
  {
    title: "Snow Storm",
    subtitle: "雪白灰基底（nord4–nord6）",
    items: [
      { id: "nord4", hex: "#D8DEE9", oklch: "oklch(0.899 0.016 262.7)", use: "Light Border" },
      { id: "nord5", hex: "#E5E9F0", oklch: "oklch(0.933 0.010 261.8)", use: "Light Sidebar / Muted" },
      { id: "nord6", hex: "#ECEFF4", oklch: "oklch(0.951 0.007 260.7)", use: "Light BG / Dark FG" },
    ],
  },
  {
    title: "Frost",
    subtitle: "冰霜青蓝主色（nord7–nord10）",
    items: [
      { id: "nord7", hex: "#8FBCBB", oklch: "oklch(0.766 0.044 194.8)", use: "Glacier Mint" },
      { id: "nord8", hex: "#88C0D0", oklch: "oklch(0.775 0.062 217.5)", use: "Primary Ice (Dark)" },
      { id: "nord9", hex: "#81A1C1", oklch: "oklch(0.697 0.059 248.7)", use: "Arctic Info" },
      { id: "nord10", hex: "#5E81AC", oklch: "oklch(0.594 0.077 254.0)", use: "Deep Frost / Ring" },
    ],
  },
  {
    title: "Aurora",
    subtitle: "极光语义五色（nord11–nord15）",
    items: [
      { id: "nord11", hex: "#BF616A", oklch: "oklch(0.588 0.114 14.8)", use: "Error / Deletion" },
      { id: "nord12", hex: "#D08770", oklch: "oklch(0.693 0.096 38.2)", use: "Annotation / Chart 5" },
      { id: "nord13", hex: "#EBCB8B", oklch: "oklch(0.855 0.089 84.1)", use: "Warning / RegExp" },
      { id: "nord14", hex: "#A3BE8C", oklch: "oklch(0.768 0.075 131.1)", use: "Success / Strings" },
      { id: "nord15", hex: "#B48EAD", oklch: "oklch(0.695 0.058 327.0)", use: "Numbers / Accent" },
    ],
  },
];

interface SemanticToken {
  key: string;
  label: string;
  light: { hex: string; oklch: string };
  dark: { hex: string; oklch: string };
}

const SEMANTIC_TOKENS: SemanticToken[] = [
  {
    key: "--background",
    label: "Background",
    light: { hex: "#ECEFF4", oklch: "oklch(0.951 0.007 260.7)" },
    dark: { hex: "#2E3440", oklch: "oklch(0.324 0.023 264.2)" },
  },
  {
    key: "--foreground",
    label: "Foreground",
    light: { hex: "#2E3440", oklch: "oklch(0.324 0.023 264.2)" },
    dark: { hex: "#ECEFF4", oklch: "oklch(0.951 0.007 260.7)" },
  },
  {
    key: "--card",
    label: "Card",
    light: { hex: "#F7F9FC", oklch: "oklch(0.981 0.005 258.3)" },
    dark: { hex: "#3B4252", oklch: "oklch(0.379 0.029 266.5)" },
  },
  {
    key: "--primary",
    label: "Primary (AA)",
    light: { hex: "#43638A", oklch: "oklch(0.492 0.073 254.0)" },
    dark: { hex: "#88C0D0", oklch: "oklch(0.775 0.062 217.5)" },
  },
  {
    key: "--primary-foreground",
    label: "On Primary",
    light: { hex: "#FFFFFF", oklch: "oklch(1.000 0 0)" },
    dark: { hex: "#1E242E", oklch: "oklch(0.259 0.021 260.6)" },
  },
  {
    key: "--secondary",
    label: "Secondary",
    light: { hex: "#E5E9F0", oklch: "oklch(0.933 0.010 261.8)" },
    dark: { hex: "#434C5E", oklch: "oklch(0.416 0.032 264.1)" },
  },
  {
    key: "--muted-foreground",
    label: "Muted FG",
    light: { hex: "#4C566A", oklch: "oklch(0.452 0.035 264.1)" },
    dark: { hex: "#B8C2D1", oklch: "oklch(0.811 0.024 258.4)" },
  },
  {
    key: "--accent",
    label: "Accent",
    light: { hex: "#D8E4EF", oklch: "oklch(0.913 0.020 245.7)" },
    dark: { hex: "#434C5E", oklch: "oklch(0.416 0.032 264.1)" },
  },
  {
    key: "--success",
    label: "Success",
    light: { hex: "#4D6E3A", oklch: "oklch(0.499 0.087 135.0)" },
    dark: { hex: "#A3BE8C", oklch: "oklch(0.768 0.075 131.1)" },
  },
  {
    key: "--warning",
    label: "Warning",
    light: { hex: "#8A5A18", oklch: "oklch(0.509 0.100 69.5)" },
    dark: { hex: "#EBCB8B", oklch: "oklch(0.855 0.089 84.1)" },
  },
  {
    key: "--error",
    label: "Error",
    light: { hex: "#A63D47", oklch: "oklch(0.509 0.138 17.9)" },
    dark: { hex: "#D97B84", oklch: "oklch(0.688 0.117 14.5)" },
  },
  {
    key: "--info",
    label: "Info",
    light: { hex: "#3C6882", oklch: "oklch(0.496 0.064 236.0)" },
    dark: { hex: "#81A1C1", oklch: "oklch(0.697 0.059 248.7)" },
  },
];

const AUDIT_PAIRS = [
  { name: "正文 / 画布底", fg: "--foreground", bg: "--background", lFg: "#2E3440", lBg: "#ECEFF4", dFg: "#ECEFF4", dBg: "#2E3440" },
  { name: "次要字 / 画布底", fg: "--muted-foreground", bg: "--background", lFg: "#4C566A", lBg: "#ECEFF4", dFg: "#B8C2D1", dBg: "#2E3440" },
  { name: "主按钮字 / 主色", fg: "--primary-foreground", bg: "--primary", lFg: "#FFFFFF", lBg: "#43638A", dFg: "#1E242E", dBg: "#88C0D0" },
  { name: "主色 / 画布底", fg: "--primary", bg: "--background", lFg: "#43638A", lBg: "#ECEFF4", dFg: "#88C0D0", dBg: "#2E3440" },
  { name: "成功提示字 / 浅底", fg: "--success-subtle-fg", bg: "--success-subtle", lFg: "#344D26", lBg: "#E6EFE0", dFg: "#C8DEB5", dBg: "#343F35" },
  { name: "警告提示字 / 浅底", fg: "--warning-subtle-fg", bg: "--warning-subtle", lFg: "#633F0D", lBg: "#F8F0DC", dFg: "#F4DFA8", dBg: "#433D32" },
  { name: "错误字 / 错误实心", fg: "--error-foreground", bg: "--error", lFg: "#FFFFFF", lBg: "#A63D47", dFg: "#241013", dBg: "#D97B84" },
  { name: "信息提示字 / 浅底", fg: "--info-subtle-fg", bg: "--info-subtle", lFg: "#27475A", lBg: "#E2EEF5", dFg: "#BFD5EB", dBg: "#333F50" },
];

const CHART_SERIES = [
  { label: "Frost1", v: 78, token: "--chart-1" },
  { label: "Frost2", v: 64, token: "--chart-2" },
  { label: "Green", v: 92, token: "--chart-3" },
  { label: "Yellow", v: 54, token: "--chart-4" },
  { label: "Orange", v: 70, token: "--chart-5" },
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

function NordMiniApp({
  mode,
  branchName,
  onBranchChange,
  status,
  onStatusChange,
  strictLint,
  onToggleLint,
  activeBar,
  onActiveBar,
  buildCount,
  onTriggerBuild,
}: {
  mode: Mode;
  branchName: string;
  onBranchChange: (v: string) => void;
  status: "success" | "warning" | "error" | "info";
  onStatusChange: (s: "success" | "warning" | "error" | "info") => void;
  strictLint: boolean;
  onToggleLint: () => void;
  activeBar: number | null;
  onActiveBar: (i: number | null) => void;
  buildCount: number;
  onTriggerBuild: () => void;
}) {
  const cls = mode === "light" ? "nord-arctic-frost-light" : "nord-arctic-frost-dark";
  const msgMap = {
    success: { title: "Aurora Green · Pass", body: `构建 #${812 + buildCount} 全部 148 项测试通过`, Icon: CheckCircle2 },
    warning: { title: "Aurora Yellow · Warn", body: "nord10 #5E81AC 浅底按钮已自动校准至 #43638A", Icon: AlertTriangle },
    error: { title: "Aurora Red · Failed", body: "arctic-worker 节点心跳超时（3000ms）", Icon: AlertCircle },
    info: { title: "Frost Ice · Sync", body: "Polar Night 与 Snow Storm 对比度对称 10.84:1", Icon: Info },
  }[status];
  const StatusIcon = msgMap.Icon;

  return (
    <div
      className={cn(cls, "flex h-full min-w-0 flex-col overflow-hidden rounded-lg border text-[12px]")}
      style={{
        backgroundColor: "var(--background)",
        color: "var(--foreground)",
        borderColor: "var(--border)",
      }}
    >
      {/* Top Bar */}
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
            {mode === "light" ? "Snow Storm · 浅雪底" : "Polar Night · 极夜底"}
          </span>
          <span
            className="rounded px-1.5 py-0.5 font-mono text-[10px]"
            style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
          >
            {mode === "light" ? "nord6 #ECEFF4" : "nord0 #2E3440"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onTriggerBuild}
            className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--primary)",
              color: "var(--primary-foreground)",
              borderRadius: "var(--radius)",
            }}
          >
            触发构建
          </button>
          <button
            type="button"
            onClick={onToggleLint}
            className="cursor-pointer rounded border px-2 py-1 text-[11px]"
            style={{
              backgroundColor: "var(--secondary)",
              color: "var(--secondary-foreground)",
              borderColor: "var(--border)",
              borderRadius: "var(--radius)",
            }}
          >
            {strictLint ? "严检:开" : "严检:关"}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid min-h-0 flex-1 grid-cols-12 gap-2.5 p-2.5">
        {/* Card + Form + Buttons */}
        <div
          className="col-span-7 flex flex-col justify-between gap-2 rounded-md border p-2.5"
          style={{
            backgroundColor: "var(--card)",
            color: "var(--card-foreground)",
            borderColor: "var(--border)",
            borderRadius: "var(--radius)",
          }}
        >
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { k: "构建序号", v: `#${812 + buildCount}`, sub: "Polar CI" },
              { k: "代码覆盖", v: "94.2%", sub: "nord14" },
              { k: "镜像体积", v: "38 MB", sub: "Alpine" },
            ].map((item) => (
              <div
                key={item.k}
                className="rounded border px-2 py-1.5"
                style={{ backgroundColor: "var(--muted)", borderColor: "var(--border)" }}
              >
                <div className="text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                  {item.k}
                </div>
                <div className="mt-0.5 font-mono text-sm font-semibold">{item.v}</div>
                <div className="font-mono text-[9px]" style={{ color: "var(--primary)" }}>
                  {item.sub}
                </div>
              </div>
            ))}
          </div>

          {/* Branch Form */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]" style={{ color: "var(--muted-foreground)" }}>
              <span className="inline-flex items-center gap-1">
                <GitBranch className="size-3" /> 目标分支与命令
              </span>
              <span className="font-mono">radius: 6px</span>
            </div>
            <div className="flex gap-1.5">
              <div className="relative flex-1">
                <Terminal
                  className="pointer-events-none absolute top-1/2 left-2 size-3 -translate-y-1/2"
                  style={{ color: "var(--muted-foreground)" }}
                />
                <input
                  type="text"
                  value={branchName}
                  onChange={(e) => onBranchChange(e.target.value)}
                  aria-label={`${mode} nord branch`}
                  className="nord-arctic-frost-input w-full rounded border py-1 pr-2 pl-6 font-mono text-[11px]"
                  style={{
                    backgroundColor: "var(--background)",
                    color: "var(--foreground)",
                    borderColor: "var(--input)",
                    borderRadius: "var(--radius)",
                  }}
                />
              </div>
              <button
                type="button"
                onClick={onTriggerBuild}
                className="cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--accent-foreground)",
                  borderRadius: "var(--radius)",
                }}
              >
                运行
              </button>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onStatusChange("info")}
              className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              Frost 主操作
            </button>
            <button
              type="button"
              onClick={() => onStatusChange("success")}
              className="cursor-pointer rounded border px-2 py-1 text-[11px]"
              style={{
                backgroundColor: "var(--secondary)",
                color: "var(--secondary-foreground)",
                borderColor: "var(--border)",
              }}
            >
              次要操作
            </button>
            <button
              type="button"
              onClick={() => onStatusChange("warning")}
              className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--warning)", color: "var(--warning-foreground)" }}
            >
              警告
            </button>
            <button
              type="button"
              onClick={() => onStatusChange("error")}
              className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--destructive)", color: "var(--destructive-foreground)" }}
            >
              回滚
            </button>
          </div>
        </div>

        {/* Right: Chart + Aurora Alert */}
        <div className="col-span-5 flex flex-col justify-between gap-2">
          <div
            className="flex flex-1 flex-col justify-between rounded-md border p-2.5"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold">Frost &amp; Aurora 指标</span>
              <span className="font-mono text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                {activeBar !== null ? `${CHART_SERIES[activeBar].label}: ${CHART_SERIES[activeBar].v}%` : "5 色图"}
              </span>
            </div>
            <div className="mt-2 flex h-[92px] items-end gap-2 px-1">
              {CHART_SERIES.map((b, idx) => (
                <button
                  key={b.label}
                  type="button"
                  onMouseEnter={() => onActiveBar(idx)}
                  onMouseLeave={() => onActiveBar(null)}
                  onClick={() => onActiveBar(idx)}
                  className="flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-1"
                >
                  <div
                    className="w-full rounded-t transition-all"
                    style={{
                      height: `${b.v}%`,
                      backgroundColor: `var(${b.token})`,
                      opacity: activeBar === null || activeBar === idx ? 1 : 0.45,
                    }}
                  />
                  <span className="font-mono text-[9px]" style={{ color: "var(--muted-foreground)" }}>
                    {b.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div
            className="rounded-md border p-2"
            style={{
              backgroundColor: `var(--${status}-subtle)`,
              color: `var(--${status}-subtle-foreground)`,
              borderColor: `var(--${status})`,
            }}
          >
            <div className="flex items-start gap-1.5">
              <StatusIcon className="mt-0.5 size-3.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold">{msgMap.title}</span>
                  <div className="flex gap-1">
                    {(["success", "warning", "error", "info"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onStatusChange(s)}
                        className="size-2.5 cursor-pointer rounded-full"
                        style={{
                          backgroundColor: `var(--${s})`,
                          outline: status === s ? "1.5px solid currentColor" : "none",
                          outlineOffset: "1px",
                        }}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-0.5 truncate text-[10px] opacity-90">{msgMap.body}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NordArcticFrostDemo() {
  const [view, setView] = useState<ViewKey>("dual");
  const [copyFormat, setCopyFormat] = useState<CopyFormat>("hex");
  const [copied, setCopied] = useState<string | null>(null);

  const [branchName, setBranchName] = useState("release/arctic-2.4");
  const [status, setStatus] = useState<"success" | "warning" | "error" | "info">("success");
  const [strictLint, setStrictLint] = useState(true);
  const [activeBar, setActiveBar] = useState<number | null>(null);
  const [buildCount, setBuildCount] = useState(0);

  const [customMode, setCustomMode] = useState<Mode>("dark");
  const [fgKey, setFgKey] = useState("--primary-foreground");
  const [bgKey, setBgKey] = useState("--primary");

  const copyVal = async (v: string) => {
    try {
      await navigator.clipboard.writeText(v);
    } catch {
      // ignore
    }
    setCopied(v);
    window.setTimeout(() => setCopied((p) => (p === v ? null : p)), 1400);
  };

  const fgBgRatio = useMemo(() => contrastRatio("#2E3440", "#ECEFF4"), []);

  const customAudit = useMemo(() => {
    const fg = SEMANTIC_TOKENS.find((t) => t.key === fgKey) ?? SEMANTIC_TOKENS[1];
    const bg = SEMANTIC_TOKENS.find((t) => t.key === bgKey) ?? SEMANTIC_TOKENS[0];
    const fgHex = customMode === "light" ? fg.light.hex : fg.dark.hex;
    const bgHex = customMode === "light" ? bg.light.hex : bg.dark.hex;
    const ratio = contrastRatio(fgHex, bgHex);
    return { fgHex, bgHex, ratio, grade: wcagBadge(ratio) };
  }, [customMode, fgKey, bgKey]);

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-4 py-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex size-6 items-center justify-center rounded-md text-[#1E242E]"
              style={{ backgroundColor: "#88C0D0" }}
            >
              <Snowflake className="size-3.5" />
            </span>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">Nord · 极地冷灰与冰霜青蓝</div>
              <div className="text-[11px] text-muted-foreground">
                Polar Night #2E3440 · Snow Storm #ECEFF4 · Frost #88C0D0 · MIT
              </div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Nord 配色视图" />
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          {copied && (
            <span className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1 font-mono text-[10px]">
              <Check className="size-3 text-emerald-600" />
              {copied}
            </span>
          )}
          <div className="hidden items-center gap-1.5 rounded-md border bg-background px-2 py-1 font-mono text-[10px] sm:inline-flex">
            <span className="text-muted-foreground">nord0 ↔ nord6</span>
            <span className="font-semibold">{fgBgRatio.toFixed(2)}:1</span>
            <span className="rounded bg-emerald-500/15 px-1 text-emerald-700 dark:text-emerald-300">
              AAA
            </span>
          </div>
        </div>
      </header>

      {view === "dual" && (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 p-3">
          {/* 16-Color Strip */}
          <div className="flex shrink-0 items-center gap-1 overflow-x-auto pb-0.5">
            {NORD_QUADRANTS.flatMap((q) => q.items).map((sw) => (
              <button
                key={sw.id}
                type="button"
                onClick={() => copyVal(sw.hex)}
                title={`${sw.id} ${sw.hex} (${sw.oklch})`}
                className="group flex shrink-0 cursor-pointer items-center gap-1 rounded border bg-card px-1.5 py-1 text-[10px] hover:bg-muted"
              >
                <span
                  className="size-3.5 rounded-xs border border-black/15"
                  style={{ backgroundColor: sw.hex }}
                />
                <span className="font-mono font-medium">{sw.id.replace("nord", "n")}</span>
              </button>
            ))}
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 md:grid-cols-2">
            <NordMiniApp
              mode="light"
              branchName={branchName}
              onBranchChange={setBranchName}
              status={status}
              onStatusChange={setStatus}
              strictLint={strictLint}
              onToggleLint={() => setStrictLint((v) => !v)}
              activeBar={activeBar}
              onActiveBar={setActiveBar}
              buildCount={buildCount}
              onTriggerBuild={() => {
                setBuildCount((c) => c + 1);
                setStatus("success");
              }}
            />
            <NordMiniApp
              mode="dark"
              branchName={branchName}
              onBranchChange={setBranchName}
              status={status}
              onStatusChange={setStatus}
              strictLint={strictLint}
              onToggleLint={() => setStrictLint((v) => !v)}
              activeBar={activeBar}
              onActiveBar={setActiveBar}
              buildCount={buildCount}
              onTriggerBuild={() => {
                setBuildCount((c) => c + 1);
                setStatus("success");
              }}
            />
          </div>
        </div>
      )}

      {view === "scale" && (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold">
              原版 nord.css 16 色四象限（点击复制 HEX 或 OKLCH）
            </span>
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

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {NORD_QUADRANTS.map((quad) => (
              <div key={quad.title} className="rounded-lg border bg-card p-2.5">
                <div className="mb-2 flex items-baseline justify-between">
                  <span className="text-xs font-semibold">{quad.title}</span>
                  <span className="text-[10px] text-muted-foreground">{quad.subtitle}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {quad.items.map((sw) => {
                    const isDark = relativeLuminance(sw.hex) < 0.35;
                    const text = copyFormat === "hex" ? sw.hex : sw.oklch;
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        onClick={() => copyVal(text)}
                        className="group flex cursor-pointer flex-col overflow-hidden rounded-md border text-left transition-transform hover:-translate-y-0.5"
                      >
                        <div
                          className="flex h-11 items-end justify-between px-2 py-1"
                          style={{ backgroundColor: sw.hex, color: isDark ? "#ECEFF4" : "#2E3440" }}
                        >
                          <span className="font-mono text-[10px] font-semibold">{sw.id}</span>
                          <Copy className="size-2.5 opacity-0 group-hover:opacity-80" />
                        </div>
                        <div className="bg-background px-1.5 py-1">
                          <div className="font-mono text-[10px] font-medium">{sw.hex}</div>
                          <div className="truncate font-mono text-[8.5px] text-muted-foreground">
                            {sw.oklch}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* AA Calibrated Note */}
          <div className="rounded-lg border bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
            <span className="font-semibold text-foreground">AA 明度校准说明：</span>
            原始 Frost <code className="font-mono">#5E81AC</code> 配白字对比度约{" "}
            <span className="font-mono font-semibold text-foreground">
              {contrastRatio("#FFFFFF", "#5E81AC").toFixed(2)}:1
            </span>
            ，浅色主题主按钮在保持极地蓝灰色相的前提下加深为{" "}
            <code className="font-mono">#43638A</code>（
            <span className="font-mono font-semibold text-foreground">
              {contrastRatio("#FFFFFF", "#43638A").toFixed(2)}:1 AA
            </span>
            ）。
          </div>
        </div>
      )}

      {view === "contrast" && (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3.5 lg:grid-cols-12">
          <div className="flex flex-col gap-1.5 lg:col-span-8">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>WCAG 2.1 实时公式核算（Snow Storm vs Polar Night）</span>
              <span className="font-mono text-[10px] font-normal text-muted-foreground">
                AA ≥ 4.5:1 · AAA ≥ 7.0:1
              </span>
            </div>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full border-collapse text-left text-[11px]">
                <thead className="bg-muted/60 text-[10px] text-muted-foreground">
                  <tr>
                    <th className="px-2.5 py-1.5 font-medium">角色配对</th>
                    <th className="px-2.5 py-1.5 font-medium">Light (Snow Storm)</th>
                    <th className="px-2.5 py-1.5 font-medium">Dark (Polar Night)</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {AUDIT_PAIRS.map((p) => {
                    const lr = contrastRatio(p.lFg, p.lBg);
                    const dr = contrastRatio(p.dFg, p.dBg);
                    const lg = wcagBadge(lr);
                    const dg = wcagBadge(dr);
                    return (
                      <tr key={p.name} className="bg-card">
                        <td className="px-2.5 py-1.5">
                          <div className="font-medium">{p.name}</div>
                          <div className="font-mono text-[9px] text-muted-foreground">
                            {p.fg} / {p.bg}
                          </div>
                        </td>
                        <td className="px-2.5 py-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-flex h-6 min-w-[66px] items-center justify-center rounded border px-1.5 font-mono text-[10px] font-semibold"
                              style={{ backgroundColor: p.lBg, color: p.lFg, borderColor: "rgba(0,0,0,0.12)" }}
                            >
                              Aa 极地
                            </span>
                            <span className="font-mono font-semibold tabular-nums">{lr.toFixed(2)}:1</span>
                            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                              {lg}
                            </span>
                          </div>
                        </td>
                        <td className="px-2.5 py-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-flex h-6 min-w-[66px] items-center justify-center rounded border px-1.5 font-mono text-[10px] font-semibold"
                              style={{ backgroundColor: p.dBg, color: p.dFg, borderColor: "rgba(255,255,255,0.15)" }}
                            >
                              Aa 极地
                            </span>
                            <span className="font-mono font-semibold tabular-nums">{dr.toFixed(2)}:1</span>
                            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                              {dg}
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
              <span className="text-xs font-semibold">自定义配对检测器</span>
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
                <span className="text-[10px] text-muted-foreground">前景色</span>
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
                <span className="text-[10px] text-muted-foreground">背景色</span>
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
                <div className="text-base font-bold">Arctic Clean Focus</div>
                <p className="mt-1 text-xs leading-relaxed opacity-90">
                  前景 {customAudit.fgHex} 与背景 {customAudit.bgHex} 实时组合效果，适合长时间代码与文档阅读。
                </p>
              </div>
              <div className="mt-4 flex items-end justify-between border-t border-current/20 pt-2.5">
                <div>
                  <div className="text-[10px] opacity-75">WCAG 2.1 Ratio</div>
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
