// 来源：https://tweakcn.com/editor/theme ｜ 许可证：Apache-2.0（https://github.com/jnsahaj/tweakcn/blob/main/LICENSE）
// 移植说明：自建 560px 色彩样张迷你应用框；基于 TweakCN supabase 预设并保留 WCAG AA/AAA 校准说明（浅色主色 #147A4B、深色官方祖母绿 #3ECF8E），CSS 变量挂接于容器内，提供 Postgres 控制台浅深对照与实时对比度审计。

import { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Info,
  Moon,
  Play,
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
  { key: "scale", label: "色块与校准对照" },
  { key: "contrast", label: "WCAG 对比度" },
] as const;

const EMERALD_SCALE = [
  { name: "Mint Tint", role: "Light Accent", hex: "#E3F9EE", oklch: "oklch(0.963 0.027 164.4)" },
  { name: "Subtle FG D", role: "Dark Success FG", hex: "#8EF0C2", oklch: "oklch(0.882 0.114 162.5)" },
  { name: "Mint Glow", role: "TweakCN Raw L", hex: "#72E3AD", oklch: "oklch(0.835 0.130 160.9)" },
  { name: "Brand Green", role: "Dark Primary AAA", hex: "#3ECF8E", oklch: "oklch(0.762 0.154 159.4)" },
  { name: "Deep Emerald", role: "Light Primary AA", hex: "#147A4B", oklch: "oklch(0.513 0.116 156.9)" },
  { name: "Forest Text", role: "Light Accent FG", hex: "#0D4A2F", oklch: "oklch(0.364 0.076 159.0)" },
  { name: "Pine BG", role: "Dark Accent BG", hex: "#132D21", oklch: "oklch(0.272 0.040 162.2)" },
  { name: "Ink Emerald", role: "Dark On-Primary", hex: "#091F15", oklch: "oklch(0.218 0.035 161.8)" },
];

const CHARCOAL_SCALE = [
  { name: "Charcoal 0", role: "Dark BG", hex: "#121212", oklch: "oklch(0.182 0 0)" },
  { name: "Charcoal 1", role: "Dark Card", hex: "#171717", oklch: "oklch(0.205 0 0)" },
  { name: "Charcoal 2", role: "Dark Muted", hex: "#1F1F1F", oklch: "oklch(0.239 0 0)" },
  { name: "Charcoal 3", role: "Dark Secondary", hex: "#242424", oklch: "oklch(0.260 0 0)" },
  { name: "Hairline D", role: "Dark Border", hex: "#292929", oklch: "oklch(0.281 0 0)" },
  { name: "Muted FG L", role: "Light Subtext", hex: "#525252", oklch: "oklch(0.439 0 0)" },
  { name: "Muted FG D", role: "Dark Subtext", hex: "#A2A2A2", oklch: "oklch(0.712 0 0)" },
  { name: "Border L", role: "Light Border", hex: "#DFDFDF", oklch: "oklch(0.904 0 0)" },
  { name: "Canvas L", role: "Light BG", hex: "#FCFCFC", oklch: "oklch(0.991 0 0)" },
  { name: "Pure Card", role: "Light Card", hex: "#FFFFFF", oklch: "oklch(1.000 0 0)" },
];

const SEMANTIC_TOKENS = [
  { key: "--background", label: "Background", light: "#FCFCFC", dark: "#121212", lOk: "oklch(0.991 0 0)", dOk: "oklch(0.182 0 0)" },
  { key: "--foreground", label: "Foreground", light: "#171717", dark: "#EDEDED", lOk: "oklch(0.205 0 0)", dOk: "oklch(0.946 0 0)" },
  { key: "--card", label: "Card", light: "#FFFFFF", dark: "#171717", lOk: "oklch(1.000 0 0)", dOk: "oklch(0.205 0 0)" },
  { key: "--primary", label: "Primary Emerald", light: "#147A4B", dark: "#3ECF8E", lOk: "oklch(0.513 0.116 156.9)", dOk: "oklch(0.762 0.154 159.4)" },
  { key: "--primary-foreground", label: "On Primary", light: "#FFFFFF", dark: "#091F15", lOk: "oklch(1.000 0 0)", dOk: "oklch(0.218 0.035 161.8)" },
  { key: "--muted-foreground", label: "Muted FG", light: "#525252", dark: "#A2A2A2", lOk: "oklch(0.439 0 0)", dOk: "oklch(0.712 0 0)" },
  { key: "--accent", label: "Accent", light: "#E3F9EE", dark: "#132D21", lOk: "oklch(0.963 0.027 164.4)", dOk: "oklch(0.272 0.040 162.2)" },
  { key: "--accent-foreground", label: "Accent FG", light: "#0D4A2F", dark: "#72E3AD", lOk: "oklch(0.364 0.076 159.0)", dOk: "oklch(0.835 0.130 160.9)" },
  { key: "--warning", label: "Warning", light: "#9A5800", dark: "#FBBF24", lOk: "oklch(0.525 0.120 62.7)", dOk: "oklch(0.837 0.164 84.4)" },
  { key: "--error", label: "Error", light: "#CA3214", dark: "#F06A5A", lOk: "oklch(0.552 0.193 32.7)", dOk: "oklch(0.686 0.169 29.0)" },
  { key: "--info", label: "Info", light: "#1D64D8", dark: "#60A5FA", lOk: "oklch(0.531 0.191 260.2)", dOk: "oklch(0.714 0.143 254.6)" },
];

const AUDIT_PAIRS = [
  { name: "正文 / 画布底", lFg: "#171717", lBg: "#FCFCFC", dFg: "#EDEDED", dBg: "#121212" },
  { name: "次要字 / 画布底", lFg: "#525252", lBg: "#FCFCFC", dFg: "#A2A2A2", dBg: "#121212" },
  { name: "主按钮文字 / 祖母绿", lFg: "#FFFFFF", lBg: "#147A4B", dFg: "#091F15", dBg: "#3ECF8E" },
  { name: "祖母绿主色 / 画布底", lFg: "#147A4B", lBg: "#FCFCFC", dFg: "#3ECF8E", dBg: "#121212" },
  { name: "强调字 / 祖母绿浅底", lFg: "#0D4A2F", lBg: "#E3F9EE", dFg: "#72E3AD", dBg: "#132D21" },
  { name: "警告字 / 警告浅底", lFg: "#6B3B00", lBg: "#FEF3DC", dFg: "#FDE08A", dBg: "#2E2208" },
  { name: "错误字 / 错误实心", lFg: "#FFFCFC", lBg: "#CA3214", dFg: "#1F0A08", dBg: "#F06A5A" },
  { name: "信息字 / 信息浅底", lFg: "#124294", lBg: "#E8F1FE", dFg: "#B3D4FC", dBg: "#14243B" },
];

const QUERY_BARS = [
  { label: "PG", v: 90, token: "--chart-1" },
  { label: "Auth", v: 74, token: "--chart-2" },
  { label: "Edge", v: 64, token: "--chart-3" },
  { label: "RT", v: 82, token: "--chart-4" },
  { label: "Err", v: 34, token: "--chart-5" },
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

function SupabaseMiniStudio({
  mode,
  sqlText,
  onSqlChange,
  status,
  onStatusChange,
  rlsEnabled,
  onToggleRls,
  hovered,
  onHover,
  runCount,
  onRunQuery,
}: {
  mode: Mode;
  sqlText: string;
  onSqlChange: (v: string) => void;
  status: "success" | "warning" | "error" | "info";
  onStatusChange: (s: "success" | "warning" | "error" | "info") => void;
  rlsEnabled: boolean;
  onToggleRls: () => void;
  hovered: number | null;
  onHover: (i: number | null) => void;
  runCount: number;
  onRunQuery: () => void;
}) {
  const cls = mode === "light" ? "supabase-emerald-dark-light" : "supabase-emerald-dark-dark";
  const banner = {
    success: { title: "200 OK · Query Executed", text: `返回 ${42 + runCount * 3} 行 · 耗时 6.4ms (RLS ${rlsEnabled ? "ON" : "OFF"})`, Icon: CheckCircle2 },
    warning: { title: "连接池水位 78%", text: "PgBouncer 活跃连接接近阈值，建议启用事务模式", Icon: AlertTriangle },
    error: { title: "RLS Policy Rejected", text: "anon 角色缺少 profiles 表 UPDATE 策略", Icon: AlertCircle },
    info: { title: "Emerald 品牌聚焦", text: "纯炭 #121212 降噪，仅主按钮与焦点点亮祖母绿", Icon: Info },
  }[status];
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
      {/* Studio Top Bar */}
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
            {mode === "light" ? "Light · #FCFCFC" : "Dark · #121212 Charcoal"}
          </span>
          <span
            className="rounded px-1.5 py-0.5 font-mono text-[10px]"
            style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
          >
            Postgres 16
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onRunQuery}
            className="inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            <Play className="size-2.5 fill-current" /> Run SQL
          </button>
          <button
            type="button"
            onClick={onToggleRls}
            className="cursor-pointer rounded border px-2 py-1 text-[11px]"
            style={{
              backgroundColor: "var(--secondary)",
              color: "var(--secondary-foreground)",
              borderColor: "var(--border)",
            }}
          >
            RLS: {rlsEnabled ? "开" : "关"}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid min-h-0 flex-1 grid-cols-12 gap-2.5 p-2.5">
        <div
          className="col-span-7 flex flex-col justify-between gap-2 rounded-lg border p-2.5"
          style={{
            backgroundColor: "var(--card)",
            color: "var(--card-foreground)",
            borderColor: "var(--border)",
          }}
        >
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { k: "执行次数", v: `${128 + runCount}`, tag: "Emerald" },
              { k: "连接池", v: "32/60", tag: "Healthy" },
              { k: "存储占用", v: "1.4 GB", tag: "NVMe" },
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
                  {m.tag}
                </div>
              </div>
            ))}
          </div>

          {/* SQL Form */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]" style={{ color: "var(--muted-foreground)" }}>
              <span>SQL 控制台输入（焦点祖母绿环）</span>
              <span className="font-mono">public.users</span>
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={sqlText}
                onChange={(e) => onSqlChange(e.target.value)}
                aria-label={`${mode} sql query`}
                className="supabase-emerald-dark-input flex-1 rounded border px-2 py-1 font-mono text-[11px]"
                style={{
                  backgroundColor: "var(--background)",
                  color: "var(--foreground)",
                  borderColor: "var(--input)",
                }}
              />
              <button
                type="button"
                onClick={onRunQuery}
                className="cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium"
                style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
              >
                执行
              </button>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onStatusChange("success")}
              className="cursor-pointer rounded px-2 py-1 text-[11px] font-semibold"
              style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              Emerald CTA
            </button>
            <button
              type="button"
              onClick={() => onStatusChange("info")}
              className="cursor-pointer rounded border px-2 py-1 text-[11px]"
              style={{
                backgroundColor: "var(--secondary)",
                color: "var(--secondary-foreground)",
                borderColor: "var(--border)",
              }}
            >
              Secondary
            </button>
            <button
              type="button"
              onClick={() => onStatusChange("warning")}
              className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
            >
              Subtle
            </button>
            <button
              type="button"
              onClick={() => onStatusChange("error")}
              className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--destructive)", color: "var(--destructive-foreground)" }}
            >
              Drop Table
            </button>
          </div>
        </div>

        <div className="col-span-5 flex flex-col justify-between gap-2">
          <div
            className="flex flex-1 flex-col justify-between rounded-lg border p-2.5"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold">服务吞吐 · 5 级图表色</span>
              <span className="font-mono text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                {hovered !== null ? `${QUERY_BARS[hovered].label}: ${QUERY_BARS[hovered].v}k` : "QPS"}
              </span>
            </div>
            <div className="mt-2 flex h-[92px] items-end gap-2 px-1">
              {QUERY_BARS.map((b, i) => (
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
                    {b.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div
            className="rounded-lg border p-2"
            style={{
              backgroundColor: `var(--${status}-subtle)`,
              color: `var(--${status}-subtle-foreground)`,
              borderColor: `var(--${status})`,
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
                <p className="mt-0.5 truncate text-[10px] opacity-90">{banner.text}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SupabaseEmeraldDarkDemo() {
  const [view, setView] = useState<ViewKey>("dual");
  const [copyFormat, setCopyFormat] = useState<CopyFormat>("hex");
  const [copied, setCopied] = useState<string | null>(null);

  const [sqlText, setSqlText] = useState("select id, plan from accounts limit 50;");
  const [status, setStatus] = useState<"success" | "warning" | "error" | "info">("success");
  const [rlsEnabled, setRlsEnabled] = useState(true);
  const [hovered, setHovered] = useState<number | null>(null);
  const [runCount, setRunCount] = useState(0);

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

  const darkPriRatio = useMemo(() => contrastRatio("#091F15", "#3ECF8E"), []);
  const lightPriRatio = useMemo(() => contrastRatio("#FFFFFF", "#147A4B"), []);

  const customAudit = useMemo(() => {
    const fg = SEMANTIC_TOKENS.find((t) => t.key === fgKey) ?? SEMANTIC_TOKENS[4];
    const bg = SEMANTIC_TOKENS.find((t) => t.key === bgKey) ?? SEMANTIC_TOKENS[3];
    const fgHex = customMode === "light" ? fg.light : fg.dark;
    const bgHex = customMode === "light" ? bg.light : bg.dark;
    const ratio = contrastRatio(fgHex, bgHex);
    return { fgHex, bgHex, ratio, grade: wcagBadge(ratio) };
  }, [customMode, fgKey, bgKey]);

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-4 py-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex size-6 items-center justify-center rounded-md text-[#091F15]"
              style={{ backgroundColor: "#3ECF8E" }}
            >
              <Database className="size-3.5" />
            </span>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">
                Supabase · 祖母绿与深炭极客品牌色
              </div>
              <div className="text-[11px] text-muted-foreground">
                Charcoal #121212 · Emerald #3ECF8E / #147A4B · TweakCN Apache-2.0
              </div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Supabase 配色视图" />
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          {copied && (
            <span className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1 font-mono text-[10px]">
              <Check className="size-3 text-emerald-600" />
              {copied}
            </span>
          )}
          <div className="hidden items-center gap-1.5 rounded-md border bg-background px-2 py-1 font-mono text-[10px] sm:inline-flex">
            <span className="text-muted-foreground">主按钮</span>
            <span className="font-semibold">L {lightPriRatio.toFixed(2)}:1 AA</span>
            <span className="text-muted-foreground">/</span>
            <span className="font-semibold">D {darkPriRatio.toFixed(2)}:1 AAA</span>
          </div>
        </div>
      </header>

      {view === "dual" && (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 p-3">
          <div className="flex shrink-0 items-center gap-1.5 overflow-x-auto pb-0.5">
            {EMERALD_SCALE.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => copyVal(c.hex)}
                className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border bg-card px-2 py-1 text-[10px] hover:bg-muted"
              >
                <span className="size-3.5 rounded-xs border border-black/15" style={{ backgroundColor: c.hex }} />
                <span className="font-medium">{c.name}</span>
                <span className="font-mono text-muted-foreground">{c.hex}</span>
              </button>
            ))}
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 md:grid-cols-2">
            <SupabaseMiniStudio
              mode="light"
              sqlText={sqlText}
              onSqlChange={setSqlText}
              status={status}
              onStatusChange={setStatus}
              rlsEnabled={rlsEnabled}
              onToggleRls={() => setRlsEnabled((v) => !v)}
              hovered={hovered}
              onHover={setHovered}
              runCount={runCount}
              onRunQuery={() => {
                setRunCount((c) => c + 1);
                setStatus("success");
              }}
            />
            <SupabaseMiniStudio
              mode="dark"
              sqlText={sqlText}
              onSqlChange={setSqlText}
              status={status}
              onStatusChange={setStatus}
              rlsEnabled={rlsEnabled}
              onToggleRls={() => setRlsEnabled((v) => !v)}
              hovered={hovered}
              onHover={setHovered}
              runCount={runCount}
              onRunQuery={() => {
                setRunCount((c) => c + 1);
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
              祖母绿品牌阶 + 纯炭黑灰阶（含 TweakCN 原始值 vs WCAG 校准对照）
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

          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
            {EMERALD_SCALE.map((c) => {
              const isDark = relativeLuminance(c.hex) < 0.35;
              const val = copyFormat === "hex" ? c.hex : c.oklch;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => copyVal(val)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-lg border text-left transition-transform hover:-translate-y-0.5"
                >
                  <div
                    className="flex h-12 flex-col justify-between p-1.5"
                    style={{ backgroundColor: c.hex, color: isDark ? "#FFFFFF" : "#091F15" }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="truncate text-[10px] font-semibold">{c.name}</span>
                      <Copy className="size-2.5 opacity-0 group-hover:opacity-80" />
                    </div>
                    <span className="truncate text-[8px] opacity-85">{c.role}</span>
                  </div>
                  <div className="bg-card px-1.5 py-1">
                    <div className="font-mono text-[10px] font-medium">{c.hex}</div>
                    <div className="truncate font-mono text-[8px] text-muted-foreground">{c.oklch}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
            {CHARCOAL_SCALE.map((c) => {
              const isDark = relativeLuminance(c.hex) < 0.35;
              const val = copyFormat === "hex" ? c.hex : c.oklch;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => copyVal(val)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-lg border text-left"
                >
                  <div
                    className="flex h-10 items-end justify-between px-1.5 py-1"
                    style={{ backgroundColor: c.hex, color: isDark ? "#EDEDED" : "#171717" }}
                  >
                    <span className="truncate text-[9px] font-semibold">{c.name}</span>
                  </div>
                  <div className="bg-card px-1.5 py-1">
                    <div className="font-mono text-[9.5px]">{c.hex}</div>
                    <div className="truncate font-mono text-[8px] text-muted-foreground">{c.oklch}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Upstream vs Calibrated Comparison */}
          <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/40 p-2.5 text-[11px] sm:grid-cols-2">
            <div className="flex items-center justify-between gap-2 rounded-md border bg-card px-2.5 py-2">
              <div>
                <div className="font-semibold">Light 主色校准（对比 #FCFCFC）</div>
                <div className="text-[10px] text-muted-foreground">
                  原始 TweakCN #72E3AD 仅 {contrastRatio("#72E3AD", "#FCFCFC").toFixed(2)}:1 → 校准 #147A4B 达{" "}
                  {contrastRatio("#147A4B", "#FCFCFC").toFixed(2)}:1
                </div>
              </div>
              <div className="flex gap-1">
                <span className="h-6 w-6 rounded border" style={{ backgroundColor: "#72E3AD" }} />
                <span className="h-6 w-6 rounded border" style={{ backgroundColor: "#147A4B" }} />
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-md border bg-card px-2.5 py-2">
              <div>
                <div className="font-semibold">Dark 主色校准（对比 #121212）</div>
                <div className="text-[10px] text-muted-foreground">
                  原始 TweakCN #006239 仅 {contrastRatio("#006239", "#121212").toFixed(2)}:1 → 官方 #3ECF8E 达{" "}
                  {contrastRatio("#3ECF8E", "#121212").toFixed(2)}:1
                </div>
              </div>
              <div className="flex gap-1">
                <span className="h-6 w-6 rounded border" style={{ backgroundColor: "#006239" }} />
                <span className="h-6 w-6 rounded border" style={{ backgroundColor: "#3ECF8E" }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {view === "contrast" && (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3.5 lg:grid-cols-12">
          <div className="flex flex-col gap-1.5 lg:col-span-8">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>WCAG 2.1 实时公式核算（祖母绿主色满足 3:1 UI 与 4.5:1 正文双门槛）</span>
              <span className="font-mono text-[10px] font-normal text-muted-foreground">
                AA ≥ 4.5:1 · AAA ≥ 7.0:1
              </span>
            </div>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full border-collapse text-left text-[11px]">
                <thead className="bg-muted/60 text-[10px] text-muted-foreground">
                  <tr>
                    <th className="px-2.5 py-1.5 font-medium">角色配对</th>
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
              <span className="text-xs font-semibold">自定义配对校验</span>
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
                <div className="text-base font-bold">Build in a weekend</div>
                <p className="mt-1 text-xs leading-relaxed opacity-90">
                  前景 {customAudit.fgHex} 落在背景 {customAudit.bgHex} 上，实时验证高辨识度祖母绿可读性。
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
