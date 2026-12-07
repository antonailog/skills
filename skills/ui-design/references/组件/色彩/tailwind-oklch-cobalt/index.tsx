// 来源：https://tailwindcss.com/docs/colors ｜ 许可证：MIT（https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE）
// 移植说明：自建 560px 色彩样张迷你应用框；全量采用 Tailwind CSS v4 官方 OKLCH 坐标（Blue × Slate 50–950），作用域隔离在容器内，同时标出 OKLCH 与 sRGB HEX 并实时按 WCAG 2.1 公式核算对比度。

import { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Moon,
  Send,
  Sun,
  Wind,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./palette.css";

type Mode = "light" | "dark";
type ViewKey = "dual" | "scale" | "contrast";
type CopyFormat = "oklch" | "hex";

const VIEWS = [
  { key: "dual", label: "浅 / 深双模界面" },
  { key: "scale", label: "OKLCH 50–950 色阶" },
  { key: "contrast", label: "WCAG 对比度" },
] as const;

// 来自 Tailwind CSS v4 packages/tailwindcss/theme.css 的精确官方 OKLCH + sRGB HEX
const TW_BLUE_SCALE = [
  { step: "50", hex: "#EFF6FF", oklch: "oklch(97% 0.014 254.604)", use: "" },
  { step: "100", hex: "#DBEAFE", oklch: "oklch(93.2% 0.032 255.585)", use: "Accent L" },
  { step: "200", hex: "#BEDBFF", oklch: "oklch(88.2% 0.059 254.128)", use: "Accent FG D" },
  { step: "300", hex: "#8EC5FF", oklch: "oklch(80.9% 0.105 251.813)", use: "" },
  { step: "400", hex: "#51A2FF", oklch: "oklch(70.7% 0.165 254.624)", use: "Primary D" },
  { step: "500", hex: "#2B7FFF", oklch: "oklch(62.3% 0.214 259.815)", use: "" },
  { step: "600", hex: "#155DFC", oklch: "oklch(54.6% 0.245 262.881)", use: "Primary L" },
  { step: "700", hex: "#1447E6", oklch: "oklch(48.8% 0.243 264.376)", use: "" },
  { step: "800", hex: "#193CB8", oklch: "oklch(42.4% 0.199 265.638)", use: "" },
  { step: "900", hex: "#1C398E", oklch: "oklch(37.9% 0.146 265.522)", use: "Accent FG L" },
  { step: "950", hex: "#162456", oklch: "oklch(28.2% 0.091 267.935)", use: "Accent D" },
];

const TW_SLATE_SCALE = [
  { step: "50", hex: "#F8FAFC", oklch: "oklch(98.4% 0.003 247.858)", use: "Card L" },
  { step: "100", hex: "#F1F5F9", oklch: "oklch(96.8% 0.007 247.896)", use: "Muted L / FG D" },
  { step: "200", hex: "#E2E8F0", oklch: "oklch(92.9% 0.013 255.508)", use: "Border L" },
  { step: "300", hex: "#CAD5E2", oklch: "oklch(86.9% 0.022 252.894)", use: "Input L" },
  { step: "400", hex: "#90A1B9", oklch: "oklch(70.4% 0.04 256.788)", use: "Muted FG D" },
  { step: "500", hex: "#62748E", oklch: "oklch(55.4% 0.046 257.417)", use: "" },
  { step: "600", hex: "#45556C", oklch: "oklch(44.6% 0.043 257.281)", use: "Muted FG L" },
  { step: "700", hex: "#314158", oklch: "oklch(37.2% 0.044 257.287)", use: "Input D" },
  { step: "800", hex: "#1D293D", oklch: "oklch(27.9% 0.041 260.031)", use: "Border D" },
  { step: "900", hex: "#0F172B", oklch: "oklch(20.8% 0.042 265.755)", use: "FG L / Card D" },
  { step: "950", hex: "#020618", oklch: "oklch(12.9% 0.042 264.695)", use: "BG D" },
];

const SEMANTIC_TOKENS = [
  { key: "--background", label: "Background", light: "#FFFFFF", dark: "#020618", lOk: "oklch(1 0 0)", dOk: "oklch(12.9% 0.042 264.695)" },
  { key: "--foreground", label: "Foreground", light: "#0F172B", dark: "#F1F5F9", lOk: "oklch(20.8% 0.042 265.755)", dOk: "oklch(96.8% 0.007 247.896)" },
  { key: "--primary", label: "Primary Cobalt", light: "#155DFC", dark: "#51A2FF", lOk: "oklch(54.6% 0.245 262.881)", dOk: "oklch(70.7% 0.165 254.624)" },
  { key: "--primary-foreground", label: "On Primary", light: "#F8FAFC", dark: "#020618", lOk: "oklch(98.4% 0.003 247.858)", dOk: "oklch(12.9% 0.042 264.695)" },
  { key: "--muted-foreground", label: "Muted FG", light: "#45556C", dark: "#90A1B9", lOk: "oklch(44.6% 0.043 257.281)", dOk: "oklch(70.4% 0.04 256.788)" },
  { key: "--accent", label: "Accent", light: "#DBEAFE", dark: "#162456", lOk: "oklch(93.2% 0.032 255.585)", dOk: "oklch(28.2% 0.091 267.935)" },
  { key: "--accent-foreground", label: "Accent FG", light: "#1C398E", dark: "#BEDBFF", lOk: "oklch(37.9% 0.146 265.522)", dOk: "oklch(88.2% 0.059 254.128)" },
  { key: "--success", label: "Success (Emerald)", light: "#007A55", dark: "#00D492", lOk: "oklch(50.8% 0.118 165.612)", dOk: "oklch(76.5% 0.177 163.223)" },
  { key: "--warning", label: "Warning (Amber)", light: "#BB4D00", dark: "#FFB900", lOk: "oklch(55.5% 0.163 48.998)", dOk: "oklch(82.8% 0.189 84.429)" },
  { key: "--error", label: "Error (Red)", light: "#C10007", dark: "#FF6467", lOk: "oklch(50.5% 0.213 27.518)", dOk: "oklch(70.4% 0.191 22.216)" },
  { key: "--info", label: "Info (Sky)", light: "#0069A8", dark: "#00BCFF", lOk: "oklch(50% 0.134 242.749)", dOk: "oklch(74.6% 0.16 232.661)" },
];

const AUDIT_PAIRS = [
  { name: "Slate 900/100 正文 / 画布底", lFg: "#0F172B", lBg: "#FFFFFF", dFg: "#F1F5F9", dBg: "#020618" },
  { name: "Slate 600/400 次要字 / 底", lFg: "#45556C", lBg: "#FFFFFF", dFg: "#90A1B9", dBg: "#020618" },
  { name: "主按钮文字 / Blue 600·400", lFg: "#F8FAFC", lBg: "#155DFC", dFg: "#020618", dBg: "#51A2FF" },
  { name: "Cobalt 主色 / 画布底", lFg: "#155DFC", lBg: "#FFFFFF", dFg: "#51A2FF", dBg: "#020618" },
  { name: "Blue 900/200 强调容器", lFg: "#1C398E", lBg: "#DBEAFE", dFg: "#BEDBFF", dBg: "#162456" },
  { name: "Emerald 成功提示浅底", lFg: "#004F3B", lBg: "#D0FAE5", dFg: "#A4F4CF", dBg: "#002C22" },
  { name: "Amber 警告提示浅底", lFg: "#7B3306", lBg: "#FEF3C6", dFg: "#FEE685", dBg: "#461901" },
  { name: "Red 错误文字 / 错误实心", lFg: "#F8FAFC", lBg: "#C10007", dFg: "#020618", dBg: "#FF6467" },
  { name: "Sky 信息提示浅底", lFg: "#024A70", lBg: "#DFF2FE", dFg: "#B8E6FE", dBg: "#052F4A" },
];

const REVENUE_BARS = [
  { label: "Blue", v: 92, token: "--chart-1" },
  { label: "Sky", v: 78, token: "--chart-2" },
  { label: "Emer", v: 86, token: "--chart-3" },
  { label: "Ambr", v: 64, token: "--chart-4" },
  { label: "Red", v: 48, token: "--chart-5" },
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

function CobaltMiniSaaS({
  mode,
  email,
  onEmailChange,
  status,
  onStatusChange,
  p3Badge,
  onToggleP3,
  hovered,
  onHover,
  inviteCount,
  onInvite,
}: {
  mode: Mode;
  email: string;
  onEmailChange: (v: string) => void;
  status: "success" | "warning" | "error" | "info";
  onStatusChange: (s: "success" | "warning" | "error" | "info") => void;
  p3Badge: boolean;
  onToggleP3: () => void;
  hovered: number | null;
  onHover: (i: number | null) => void;
  inviteCount: number;
  onInvite: () => void;
}) {
  const cls = mode === "light" ? "tailwind-oklch-cobalt-light" : "tailwind-oklch-cobalt-dark";
  const banner = {
    success: { title: "Emerald · 邀请已发送", text: `成员已加入工作区（当前席位 ${18 + inviteCount}/25）`, Icon: CheckCircle2 },
    warning: { title: "Amber · 账单提醒", text: "企业版配额将于 5 天后自动续费", Icon: AlertTriangle },
    error: { title: "Red · 域名校验失败", text: "CNAME 记录尚未生效，请检查 DNS 解析", Icon: AlertCircle },
    info: { title: "Sky · 广色域 OKLCH", text: "blue-600/400 在 Display-P3 屏幕零色相偏移", Icon: Info },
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
            {mode === "light" ? "Light · blue-600" : "Dark · blue-400 / slate-950"}
          </span>
          <span
            className="rounded px-1.5 py-0.5 font-mono text-[10px]"
            style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
          >
            OKLCH P3
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onInvite}
            className="inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            <Send className="size-2.5" /> 邀请成员
          </button>
          <button
            type="button"
            onClick={onToggleP3}
            className="cursor-pointer rounded border px-2 py-1 text-[11px]"
            style={{
              backgroundColor: "var(--secondary)",
              color: "var(--secondary-foreground)",
              borderColor: "var(--border)",
            }}
          >
            {p3Badge ? "P3: 开" : "sRGB"}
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
              { k: "月活团队", v: `${18 + inviteCount}`, sub: "+14%" },
              { k: "转化率", v: "4.82%", sub: "blue-600" },
              { k: "净留存", v: "118%", sub: "NRR" },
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
                  {m.sub}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]" style={{ color: "var(--muted-foreground)" }}>
              <span>团队邀请表单（Cobalt 焦点环）</span>
              <span className="font-mono">C=0.245</span>
            </div>
            <div className="flex gap-1.5">
              <input
                type="email"
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                aria-label={`${mode} cobalt invite email`}
                className="tailwind-oklch-cobalt-input flex-1 rounded border px-2 py-1 text-[11px]"
                style={{
                  backgroundColor: "var(--background)",
                  color: "var(--foreground)",
                  borderColor: "var(--input)",
                }}
              />
              <button
                type="button"
                onClick={onInvite}
                className="cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium"
                style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
              >
                发送
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onStatusChange("info")}
              className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              Cobalt 主按钮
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
              Slate Secondary
            </button>
            <button
              type="button"
              onClick={() => onStatusChange("warning")}
              className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
            >
              Blue Tint
            </button>
            <button
              type="button"
              onClick={() => onStatusChange("error")}
              className="cursor-pointer rounded px-2 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--destructive)", color: "var(--destructive-foreground)" }}
            >
              删除
            </button>
          </div>
        </div>

        <div className="col-span-5 flex flex-col justify-between gap-2">
          <div
            className="flex flex-1 flex-col justify-between rounded-lg border p-2.5"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold">OKLCH 5 语义图表</span>
              <span className="font-mono text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                {hovered !== null ? `${REVENUE_BARS[hovered].label} ${REVENUE_BARS[hovered].v}%` : "v4 Chart"}
              </span>
            </div>
            <div className="mt-2 flex h-[92px] items-end gap-2 px-1">
              {REVENUE_BARS.map((b, i) => (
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

export default function TailwindOklchCobaltDemo() {
  const [view, setView] = useState<ViewKey>("dual");
  const [copyFormat, setCopyFormat] = useState<CopyFormat>("oklch");
  const [copied, setCopied] = useState<string | null>(null);

  const [email, setEmail] = useState("alex@acme-cloud.io");
  const [status, setStatus] = useState<"success" | "warning" | "error" | "info">("info");
  const [p3Badge, setP3Badge] = useState(true);
  const [hovered, setHovered] = useState<number | null>(null);
  const [inviteCount, setInviteCount] = useState(0);

  const [customMode, setCustomMode] = useState<Mode>("light");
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

  const lPri = useMemo(() => contrastRatio("#F8FAFC", "#155DFC"), []);
  const dPri = useMemo(() => contrastRatio("#020618", "#51A2FF"), []);

  const customAudit = useMemo(() => {
    const fg = SEMANTIC_TOKENS.find((t) => t.key === fgKey) ?? SEMANTIC_TOKENS[3];
    const bg = SEMANTIC_TOKENS.find((t) => t.key === bgKey) ?? SEMANTIC_TOKENS[2];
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
              className="inline-flex size-6 items-center justify-center rounded-md text-white"
              style={{ backgroundColor: "oklch(54.6% 0.245 262.881)" }}
            >
              <Wind className="size-3.5" />
            </span>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">
                Tailwind v4 OKLCH · 钴蓝高彩度品牌色
              </div>
              <div className="text-[11px] text-muted-foreground">
                blue-600 oklch(54.6% 0.245 262.881) × slate-50..950 · MIT
              </div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Tailwind OKLCH 视图" />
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
            <span className="font-semibold">L {lPri.toFixed(2)}:1 AA</span>
            <span className="text-muted-foreground">/</span>
            <span className="font-semibold">D {dPri.toFixed(2)}:1 AAA</span>
          </div>
        </div>
      </header>

      {view === "dual" && (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 p-3">
          {/* Blue 50-950 OKLCH Ribbon */}
          <div className="grid shrink-0 grid-cols-11 gap-1">
            {TW_BLUE_SCALE.map((c) => (
              <button
                key={c.step}
                type="button"
                onClick={() => copyVal(c.oklch)}
                title={`blue-${c.step}: ${c.oklch} (${c.hex})`}
                className="flex h-6 cursor-pointer items-center justify-center rounded border border-black/10 font-mono text-[9px] font-semibold transition-transform hover:scale-105"
                style={{
                  backgroundColor: c.oklch,
                  color: relativeLuminance(c.hex) < 0.35 ? "#FFFFFF" : "#162456",
                }}
              >
                {c.step}
              </button>
            ))}
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 md:grid-cols-2">
            <CobaltMiniSaaS
              mode="light"
              email={email}
              onEmailChange={setEmail}
              status={status}
              onStatusChange={setStatus}
              p3Badge={p3Badge}
              onToggleP3={() => setP3Badge((v) => !v)}
              hovered={hovered}
              onHover={setHovered}
              inviteCount={inviteCount}
              onInvite={() => {
                setInviteCount((c) => c + 1);
                setStatus("success");
              }}
            />
            <CobaltMiniSaaS
              mode="dark"
              email={email}
              onEmailChange={setEmail}
              status={status}
              onStatusChange={setStatus}
              p3Badge={p3Badge}
              onToggleP3={() => setP3Badge((v) => !v)}
              hovered={hovered}
              onHover={setHovered}
              inviteCount={inviteCount}
              onInvite={() => {
                setInviteCount((c) => c + 1);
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
              Tailwind v4 官方 OKLCH 50–950 色阶（Blue 钴蓝 + Slate 冷灰，点击复制）
            </span>
            <div className="inline-flex rounded-md border p-0.5">
              {(["oklch", "hex"] as const).map((f) => (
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

          {[
            { name: "Blue（钴蓝主品牌色 50–950）", list: TW_BLUE_SCALE },
            { name: "Slate（冷灰骨架 50–950）", list: TW_SLATE_SCALE },
          ].map((row) => (
            <div key={row.name} className="space-y-1">
              <div className="text-[11px] font-semibold">{row.name}</div>
              <div className="grid grid-cols-4 gap-1 sm:grid-cols-11">
                {row.list.map((c) => {
                  const isDark = relativeLuminance(c.hex) < 0.35;
                  const val = copyFormat === "oklch" ? c.oklch : c.hex;
                  return (
                    <button
                      key={`${row.name}-${c.step}`}
                      type="button"
                      onClick={() => copyVal(val)}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-md border text-left transition-transform hover:-translate-y-0.5"
                    >
                      <div
                        className="flex h-12 flex-col justify-between p-1.5"
                        style={{ backgroundColor: c.oklch, color: isDark ? "#F8FAFC" : "#0F172B" }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold">{c.step}</span>
                          <Copy className="size-2.5 opacity-0 group-hover:opacity-80" />
                        </div>
                        <span className="truncate text-[8px] opacity-85">{c.use || "\u00a0"}</span>
                      </div>
                      <div className="bg-card px-1 py-1">
                        <div className="font-mono text-[9px] font-medium">{c.hex}</div>
                        <div className="truncate font-mono text-[7.5px] text-muted-foreground">
                          {c.oklch}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* 4 Semantic Tokens */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SEMANTIC_TOKENS.slice(7).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => copyVal(copyFormat === "oklch" ? t.lOk : t.light)}
                className="flex cursor-pointer items-center gap-2 rounded-lg border bg-card p-1.5 text-left hover:bg-muted/60"
              >
                <span className="flex overflow-hidden rounded border border-black/10">
                  <span className="h-7 w-3.5" style={{ backgroundColor: t.lOk }} />
                  <span className="h-7 w-3.5" style={{ backgroundColor: t.dOk }} />
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="truncate text-[10.5px] font-semibold">{t.label}</div>
                  <div className="font-mono text-[9.5px]">
                    {t.light} / {t.dark}
                  </div>
                  <div className="truncate font-mono text-[8px] text-muted-foreground">{t.lOk}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {view === "contrast" && (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3.5 lg:grid-cols-12">
          <div className="flex flex-col gap-1.5 lg:col-span-8">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>WCAG 2.1 实时公式核算（Tailwind v4 OKLCH 全语义对）</span>
              <span className="font-mono text-[10px] font-normal text-muted-foreground">
                AA ≥ 4.5:1 · AAA ≥ 7.0:1
              </span>
            </div>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full border-collapse text-left text-[11px]">
                <thead className="bg-muted/60 text-[10px] text-muted-foreground">
                  <tr>
                    <th className="px-2.5 py-1.5 font-medium">色阶角色配对</th>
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
                <div className="text-base font-bold">Tailwind v4 OKLCH</div>
                <p className="mt-1 text-xs leading-relaxed opacity-90">
                  前景 {customAudit.fgHex} 与背景 {customAudit.bgHex} 实时组合，感知亮度均匀无紫偏。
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
