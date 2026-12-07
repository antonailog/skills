// 来源：https://m3.material.io/styles/color/roles ｜ 许可证：Apache-2.0（https://github.com/material-components/material-web/blob/main/LICENSE）
// 移植说明：自建 560px 色彩样张迷你应用框；提取 Google Material 3 v0.192 官方 HCT 音调色阶（_md-ref-palette.scss / _md-sys-color.scss），展示 5 级 Surface Container 海拔、浅/深双模同一界面与 WCAG 2.1 实时对比度审计。

import { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Moon,
  Palette,
  Sparkles,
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
  { key: "scale", label: "HCT Tonal 与表面阶" },
  { key: "contrast", label: "WCAG 对比度" },
] as const;

// 来自官方 v0.192 _md-ref-palette.scss 的精确音调值
const M3_PRIMARY_TONES = [
  { tone: "T10", hex: "#21005D", oklch: "oklch(0.242 0.140 286.1)", role: "On-Container L" },
  { tone: "T20", hex: "#381E72", oklch: "oklch(0.325 0.135 291.2)", role: "On-Primary D" },
  { tone: "T30", hex: "#4F378B", oklch: "oklch(0.410 0.134 292.7)", role: "Container D" },
  { tone: "T40", hex: "#6750A4", oklch: "oklch(0.496 0.130 293.7)", role: "Primary L" },
  { tone: "T50", hex: "#7F67BE", oklch: "oklch(0.580 0.129 294.7)", role: "Mid" },
  { tone: "T60", hex: "#9A82DB", oklch: "oklch(0.668 0.126 295.6)", role: "Mid+" },
  { tone: "T70", hex: "#B69DF8", oklch: "oklch(0.754 0.121 296.4)", role: "High" },
  { tone: "T80", hex: "#D0BCFF", oklch: "oklch(0.835 0.095 298.0)", role: "Primary D" },
  { tone: "T90", hex: "#EADDFF", oklch: "oklch(0.918 0.048 302.8)", role: "Container L" },
  { tone: "T95", hex: "#F6EDFF", oklch: "oklch(0.958 0.024 303.6)", role: "Tint" },
];

const M3_SURFACE_ELEVATION = {
  light: [
    { name: "Lowest", tone: "N100", hex: "#FFFFFF", oklch: "oklch(1.000 0 0)" },
    { name: "Surface", tone: "N98", hex: "#FEF7FF", oklch: "oklch(0.984 0.013 321.9)" },
    { name: "Low", tone: "N96", hex: "#F7F2FA", oklch: "oklch(0.967 0.012 313.2)" },
    { name: "Container", tone: "N94", hex: "#F3EDF7", oklch: "oklch(0.954 0.015 312.2)" },
    { name: "High", tone: "N92", hex: "#ECE6F0", oklch: "oklch(0.933 0.015 312.2)" },
    { name: "Highest", tone: "N90", hex: "#E6E0E9", oklch: "oklch(0.914 0.014 314.8)" },
  ],
  dark: [
    { name: "Lowest", tone: "N4", hex: "#0F0D13", oklch: "oklch(0.163 0.011 300.2)" },
    { name: "Surface", tone: "N6", hex: "#141218", oklch: "oklch(0.187 0.012 300.4)" },
    { name: "Low", tone: "N10", hex: "#1D1B20", oklch: "oklch(0.227 0.010 303.7)" },
    { name: "Container", tone: "N12", hex: "#211F26", oklch: "oklch(0.245 0.013 298.5)" },
    { name: "High", tone: "N17", hex: "#2B2930", oklch: "oklch(0.286 0.013 298.6)" },
    { name: "Highest", tone: "N22", hex: "#36343B", oklch: "oklch(0.328 0.014 299.1)" },
  ],
};

const SEMANTIC_TOKENS = [
  { key: "--background", label: "Surface (N98/N6)", light: "#FEF7FF", dark: "#141218", lOk: "oklch(0.984 0.013 321.9)", dOk: "oklch(0.187 0.012 300.4)" },
  { key: "--foreground", label: "On-Surface (N10/N90)", light: "#1D1B20", dark: "#E6E0E9", lOk: "oklch(0.227 0.010 303.7)", dOk: "oklch(0.914 0.014 314.8)" },
  { key: "--primary", label: "Primary (P40/P80)", light: "#6750A4", dark: "#D0BCFF", lOk: "oklch(0.496 0.130 293.7)", dOk: "oklch(0.835 0.095 298.0)" },
  { key: "--primary-foreground", label: "On-Primary (P100/P20)", light: "#FFFFFF", dark: "#381E72", lOk: "oklch(1.000 0 0)", dOk: "oklch(0.325 0.135 291.2)" },
  { key: "--secondary", label: "Secondary Container", light: "#E8DEF8", dark: "#4A4458", lOk: "oklch(0.916 0.037 303.1)", dOk: "oklch(0.401 0.034 298.6)" },
  { key: "--secondary-foreground", label: "On-Secondary", light: "#1D192B", dark: "#E8DEF8", lOk: "oklch(0.227 0.035 293.7)", dOk: "oklch(0.916 0.037 303.1)" },
  { key: "--accent", label: "Tertiary Container", light: "#FFD8E4", dark: "#633B48", lOk: "oklch(0.918 0.046 357.6)", dOk: "oklch(0.404 0.059 359.1)" },
  { key: "--accent-foreground", label: "On-Tertiary", light: "#31111D", dark: "#FFD8E4", lOk: "oklch(0.232 0.054 358.6)", dOk: "oklch(0.918 0.046 357.6)" },
  { key: "--muted-foreground", label: "On-Surface Variant", light: "#49454F", dark: "#CAC4D0", lOk: "oklch(0.398 0.017 303.7)", dOk: "oklch(0.829 0.018 308.2)" },
  { key: "--error", label: "Error (E40/E80)", light: "#B3261E", dark: "#F2B8B5", lOk: "oklch(0.501 0.178 28.7)", dOk: "oklch(0.834 0.068 22.0)" },
  { key: "--success", label: "Success (Ext)", light: "#1E6E3F", dark: "#8FD6A8", lOk: "oklch(0.478 0.107 153.2)", dOk: "oklch(0.817 0.097 155.2)" },
  { key: "--info", label: "Info (Ext)", light: "#295DA8", dark: "#A8C7FA", lOk: "oklch(0.484 0.133 258.0)", dOk: "oklch(0.825 0.080 260.3)" },
];

const AUDIT_PAIRS = [
  { name: "On-Surface / Surface（正文）", lFg: "#1D1B20", lBg: "#FEF7FF", dFg: "#E6E0E9", dBg: "#141218" },
  { name: "On-Surface-Variant / Surface", lFg: "#49454F", lBg: "#FEF7FF", dFg: "#CAC4D0", dBg: "#141218" },
  { name: "On-Primary / Primary（40/80）", lFg: "#FFFFFF", lBg: "#6750A4", dFg: "#381E72", dBg: "#D0BCFF" },
  { name: "On-Secondary / Secondary Cont.", lFg: "#1D192B", lBg: "#E8DEF8", dFg: "#E8DEF8", dBg: "#4A4458" },
  { name: "On-Tertiary / Tertiary Cont.", lFg: "#31111D", lBg: "#FFD8E4", dFg: "#FFD8E4", dBg: "#633B48" },
  { name: "On-Error / Error（40/80）", lFg: "#FFFFFF", lBg: "#B3261E", dFg: "#601410", dBg: "#F2B8B5" },
  { name: "On-Error-Cont. / Error-Cont.", lFg: "#410E0B", lBg: "#F9DEDC", dFg: "#F9DEDC", dBg: "#8C1D18" },
  { name: "Success Subtle 提示配对", lFg: "#0D3B20", lBg: "#D8F2E1", dFg: "#C8F3D6", dBg: "#173C26" },
];

const CHART_DATA = [
  { label: "Pri", v: 88, token: "--chart-1" },
  { label: "Ter", v: 62, token: "--chart-2" },
  { label: "Inf", v: 76, token: "--chart-3" },
  { label: "Suc", v: 94, token: "--chart-4" },
  { label: "Err", v: 42, token: "--chart-5" },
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

function M3MiniApp({
  mode,
  noteTitle,
  onNoteChange,
  alertKey,
  onAlertChange,
  tonalChip,
  onToggleChip,
  hovered,
  onHover,
  savedCount,
  onSave,
}: {
  mode: Mode;
  noteTitle: string;
  onNoteChange: (v: string) => void;
  alertKey: "success" | "warning" | "error" | "info";
  onAlertChange: (k: "success" | "warning" | "error" | "info") => void;
  tonalChip: boolean;
  onToggleChip: () => void;
  hovered: number | null;
  onHover: (i: number | null) => void;
  savedCount: number;
  onSave: () => void;
}) {
  const cls = mode === "light" ? "material3-baseline-purple-light" : "material3-baseline-purple-dark";
  const banner = {
    success: { title: "Success Container", text: `已保存方案 #${12 + savedCount} 到 M3 Tonal 令牌集`, Icon: CheckCircle2 },
    warning: { title: "Warning Container", text: "Outline 边框在深色模式自动切至 Neutral-Variant 60", Icon: AlertTriangle },
    error: { title: "Error Container", text: "检测到未配对的 HCT 角色，建议回到 Tone 40/80", Icon: AlertCircle },
    info: { title: "Surface Container 海拔", text: "5 级表面明度替代传统投影，层级柔和清晰", Icon: Info },
  }[alertKey];
  const BannerIcon = banner.Icon;

  return (
    <div
      className={cn(cls, "flex h-full min-w-0 flex-col overflow-hidden rounded-xl border text-[12px]")}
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
            className="inline-flex size-5 items-center justify-center rounded-full"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            {mode === "light" ? <Sun className="size-3" /> : <Moon className="size-3" />}
          </span>
          <span className="font-semibold">
            {mode === "light" ? "Light · Tone 40 / 98" : "Dark · Tone 80 / 6"}
          </span>
          <span
            className="rounded-full px-2 py-0.5 font-mono text-[10px] font-medium"
            style={{ backgroundColor: "var(--secondary)", color: "var(--secondary-foreground)" }}
          >
            M3 v0.192
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onSave}
            className="cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium"
            style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            Filled 主按钮
          </button>
          <button
            type="button"
            onClick={onToggleChip}
            className="cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium"
            style={{ backgroundColor: "var(--secondary)", color: "var(--secondary-foreground)" }}
          >
            {tonalChip ? "Tonal: 开" : "Tonal: 关"}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="grid min-h-0 flex-1 grid-cols-12 gap-2.5 p-2.5">
        <div
          className="col-span-7 flex flex-col justify-between gap-2 rounded-xl border p-2.5"
          style={{
            backgroundColor: "var(--card)",
            color: "var(--card-foreground)",
            borderColor: "var(--border)",
            borderRadius: "var(--radius)",
          }}
        >
          {/* Surface Container Layers */}
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { k: "Surface Low", v: `${12 + savedCount}`, sub: "Card" },
              { k: "Container High", v: "5 级", sub: "Muted" },
              { k: "Tertiary 强调", v: "Rose", sub: "Accent" },
            ].map((item, idx) => (
              <div
                key={item.k}
                className="rounded-lg border px-2 py-1.5"
                style={{
                  backgroundColor: idx === 2 ? "var(--accent)" : "var(--muted)",
                  color: idx === 2 ? "var(--accent-foreground)" : "var(--foreground)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="text-[10px] opacity-80">{item.k}</div>
                <div className="mt-0.5 text-sm font-semibold">{item.v}</div>
                <div className="font-mono text-[9px] opacity-75">{item.sub}</div>
              </div>
            ))}
          </div>

          {/* Outlined TextField */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]" style={{ color: "var(--muted-foreground)" }}>
              <span>Material Outlined 表单输入</span>
              <span className="font-mono">radius: 12px</span>
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => onNoteChange(e.target.value)}
                aria-label={`${mode} m3 scheme title`}
                className="material3-baseline-purple-input flex-1 rounded-lg border px-2.5 py-1 text-[11px]"
                style={{
                  backgroundColor: "var(--background)",
                  color: "var(--foreground)",
                  borderColor: "var(--input)",
                }}
              />
              <button
                type="button"
                onClick={onSave}
                className="cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium"
                style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
              >
                应用
              </button>
            </div>
          </div>

          {/* M3 Pill Buttons */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onAlertChange("info")}
              className="cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              Primary
            </button>
            <button
              type="button"
              onClick={() => onAlertChange("success")}
              className="cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--secondary)", color: "var(--secondary-foreground)" }}
            >
              Tonal
            </button>
            <button
              type="button"
              onClick={() => onAlertChange("warning")}
              className="cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }}
            >
              Tertiary
            </button>
            <button
              type="button"
              onClick={() => onAlertChange("error")}
              className="cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium"
              style={{ backgroundColor: "var(--destructive)", color: "var(--destructive-foreground)" }}
            >
              Error
            </button>
          </div>
        </div>

        {/* Right: Chart + Container Alert */}
        <div className="col-span-5 flex flex-col justify-between gap-2">
          <div
            className="flex flex-1 flex-col justify-between rounded-xl border p-2.5"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)", borderRadius: "var(--radius)" }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold">角色对比度分布</span>
              <span className="font-mono text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                {hovered !== null ? `${CHART_DATA[hovered].label} ${CHART_DATA[hovered].v}` : "M3 5 色"}
              </span>
            </div>
            <div className="mt-2 flex h-[92px] items-end gap-2 px-1">
              {CHART_DATA.map((b, i) => (
                <button
                  key={b.label}
                  type="button"
                  onMouseEnter={() => onHover(i)}
                  onMouseLeave={() => onHover(null)}
                  onClick={() => onHover(i)}
                  className="flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-1"
                >
                  <div
                    className="w-full rounded-t-md transition-all"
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
            className="rounded-xl border p-2"
            style={{
              backgroundColor: `var(--${alertKey}-subtle)`,
              color: `var(--${alertKey}-subtle-foreground)`,
              borderColor: `var(--${alertKey})`,
              borderRadius: "var(--radius)",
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
                          outline: alertKey === s ? "1.5px solid currentColor" : "none",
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

export default function Material3BaselinePurpleDemo() {
  const [view, setView] = useState<ViewKey>("dual");
  const [scaleMode, setScaleMode] = useState<Mode>("light");
  const [copyFormat, setCopyFormat] = useState<CopyFormat>("hex");
  const [copied, setCopied] = useState<string | null>(null);

  const [noteTitle, setNoteTitle] = useState("Material 3 Baseline Purple 主题配置");
  const [alertKey, setAlertKey] = useState<"success" | "warning" | "error" | "info">("info");
  const [tonalChip, setTonalChip] = useState(true);
  const [hovered, setHovered] = useState<number | null>(null);
  const [savedCount, setSavedCount] = useState(0);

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

  const lightPriRatio = useMemo(() => contrastRatio("#FFFFFF", "#6750A4"), []);
  const darkPriRatio = useMemo(() => contrastRatio("#381E72", "#D0BCFF"), []);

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
              className="inline-flex size-6 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: "#6750A4" }}
            >
              <Palette className="size-3.5" />
            </span>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">
                Material 3 · Baseline 品牌紫与 Tonal 色阶
              </div>
              <div className="text-[11px] text-muted-foreground">
                HCT Tone 40 #6750A4 / Tone 80 #D0BCFF · 5 级 Surface Container · Apache-2.0
              </div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="M3 配色视图" />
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
            <span className="font-semibold">L {lightPriRatio.toFixed(2)}:1</span>
            <span className="text-muted-foreground">/</span>
            <span className="font-semibold">D {darkPriRatio.toFixed(2)}:1</span>
          </div>
        </div>
      </header>

      {view === "dual" && (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 p-3">
          {/* Primary Tonal Strip */}
          <div className="grid shrink-0 grid-cols-10 gap-1">
            {M3_PRIMARY_TONES.map((t) => (
              <button
                key={t.tone}
                type="button"
                onClick={() => copyVal(t.hex)}
                title={`${t.tone} ${t.hex} (${t.oklch})`}
                className="flex h-6 cursor-pointer items-center justify-center rounded-md border border-black/10 font-mono text-[9px] font-semibold transition-transform hover:scale-105"
                style={{
                  backgroundColor: t.hex,
                  color: relativeLuminance(t.hex) < 0.35 ? "#FFFFFF" : "#21005D",
                }}
              >
                {t.tone}
              </button>
            ))}
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 md:grid-cols-2">
            <M3MiniApp
              mode="light"
              noteTitle={noteTitle}
              onNoteChange={setNoteTitle}
              alertKey={alertKey}
              onAlertChange={setAlertKey}
              tonalChip={tonalChip}
              onToggleChip={() => setTonalChip((v) => !v)}
              hovered={hovered}
              onHover={setHovered}
              savedCount={savedCount}
              onSave={() => {
                setSavedCount((c) => c + 1);
                setAlertKey("success");
              }}
            />
            <M3MiniApp
              mode="dark"
              noteTitle={noteTitle}
              onNoteChange={setNoteTitle}
              alertKey={alertKey}
              onAlertChange={setAlertKey}
              tonalChip={tonalChip}
              onToggleChip={() => setTonalChip((v) => !v)}
              hovered={hovered}
              onHover={setHovered}
              savedCount={savedCount}
              onSave={() => {
                setSavedCount((c) => c + 1);
                setAlertKey("success");
              }}
            />
          </div>
        </div>
      )}

      {view === "scale" && (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <Sparkles className="size-3.5 text-muted-foreground" />
              <span>Primary HCT Tonal 10–95 &amp; 5 级 Surface Container 海拔（点击复制）</span>
            </div>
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
                    {m === "light" ? "Light 表面" : "Dark 表面"}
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

          {/* Primary Tonal 10-95 */}
          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
            {M3_PRIMARY_TONES.map((t) => {
              const isDark = relativeLuminance(t.hex) < 0.35;
              const val = copyFormat === "hex" ? t.hex : t.oklch;
              return (
                <button
                  key={t.tone}
                  type="button"
                  onClick={() => copyVal(val)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-lg border text-left transition-transform hover:-translate-y-0.5"
                >
                  <div
                    className="flex h-12 flex-col justify-between p-1.5"
                    style={{ backgroundColor: t.hex, color: isDark ? "#FFFFFF" : "#21005D" }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold">{t.tone}</span>
                      <Copy className="size-2.5 opacity-0 group-hover:opacity-80" />
                    </div>
                    <span className="truncate text-[8px] opacity-85">{t.role}</span>
                  </div>
                  <div className="bg-card px-1.5 py-1">
                    <div className="font-mono text-[9.5px] font-medium">{t.hex}</div>
                    <div className="truncate font-mono text-[8px] text-muted-foreground">
                      {t.oklch}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 5-Level Surface Container Elevation */}
          <div className="space-y-1">
            <div className="text-[11px] font-semibold">
              Surface Container 5 级海拔（{scaleMode === "light" ? "Light N100→N90" : "Dark N4→N22"}）
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {M3_SURFACE_ELEVATION[scaleMode].map((s) => {
                const isDark = relativeLuminance(s.hex) < 0.35;
                const val = copyFormat === "hex" ? s.hex : s.oklch;
                return (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => copyVal(val)}
                    className="flex cursor-pointer flex-col overflow-hidden rounded-lg border text-left hover:opacity-90"
                  >
                    <div
                      className="flex h-11 items-end justify-between px-2 py-1"
                      style={{ backgroundColor: s.hex, color: isDark ? "#E6E0E9" : "#1D1B20" }}
                    >
                      <span className="text-[10px] font-semibold">{s.name}</span>
                      <span className="font-mono text-[9px] opacity-75">{s.tone}</span>
                    </div>
                    <div className="bg-card px-2 py-1">
                      <div className="font-mono text-[10px]">{s.hex}</div>
                      <div className="truncate font-mono text-[8.5px] text-muted-foreground">
                        {s.oklch}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core M3 Roles */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SEMANTIC_TOKENS.slice(4).map((t) => {
              const hex = scaleMode === "light" ? t.light : t.dark;
              const ok = scaleMode === "light" ? t.lOk : t.dOk;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => copyVal(copyFormat === "hex" ? hex : ok)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border bg-card p-1.5 text-left hover:bg-muted/60"
                >
                  <span className="size-7 shrink-0 rounded-md border border-black/10" style={{ backgroundColor: hex }} />
                  <div className="min-w-0 leading-tight">
                    <div className="truncate text-[10.5px] font-semibold">{t.label}</div>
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
              <span>WCAG 2.1 实时公式核算（Material 3 Tonal Role 配对）</span>
              <span className="font-mono text-[10px] font-normal text-muted-foreground">
                AA ≥ 4.5:1 · AAA ≥ 7.0:1
              </span>
            </div>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full border-collapse text-left text-[11px]">
                <thead className="bg-muted/60 text-[10px] text-muted-foreground">
                  <tr>
                    <th className="px-2.5 py-1.5 font-medium">M3 角色配对</th>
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
                              className="inline-flex h-6 min-w-[64px] items-center justify-center rounded-full border px-2 font-mono text-[10px] font-semibold"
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
                              className="inline-flex h-6 min-w-[64px] items-center justify-center rounded-full border px-2 font-mono text-[10px] font-semibold"
                              style={{ backgroundColor: p.dBg, color: p.dFg, borderColor: "rgba(255,255,255,0.15)" }}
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
              <span className="text-xs font-semibold">自定义角色检测</span>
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
              className="flex flex-1 flex-col justify-between rounded-xl border p-3.5"
              style={{ backgroundColor: customAudit.bgHex, color: customAudit.fgHex }}
            >
              <div>
                <div className="text-base font-bold">Material 3 Tonal Roles</div>
                <p className="mt-1 text-xs leading-relaxed opacity-90">
                  前景 {customAudit.fgHex} 落在背景 {customAudit.bgHex} 上，验证 HCT 音调差是否满足可读标准。
                </p>
              </div>
              <div className="mt-4 flex items-end justify-between border-t border-current/20 pt-2.5">
                <div>
                  <div className="text-[10px] opacity-75">WCAG 2.1 Contrast</div>
                  <div className="font-mono text-2xl font-bold tabular-nums">
                    {customAudit.ratio.toFixed(2)}:1
                  </div>
                </div>
                <span className="rounded-full border border-current/30 px-2.5 py-1 font-mono text-xs font-bold">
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
