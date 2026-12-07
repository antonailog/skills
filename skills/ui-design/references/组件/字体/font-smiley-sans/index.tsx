// 来源：https://github.com/atelier-anchor/smiley-sans | 许可证：SIL OFL 1.1（字体本体）/ MIT（@chinese-fonts/dyh 切片包）
// 得意黑（Smiley Sans Oblique）交互式样张卡：展示 6° 微斜窄体美术黑在 Hero 标题、数据指标、活动卡片与强调态中的张力，并附正文慎用对照。

import "./fonts";
import { useState } from "react";
import { AlertTriangle, ArrowUpRight, Check, Copy, Flame, Moon, RotateCcw, Sun, Zap } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

const FONT_FAMILY = "'Smiley Sans Oblique', sans-serif";

const TABS = [
  { key: "overview", label: "展示样张" },
  { key: "poster", label: "发布页与大屏" },
  { key: "scale", label: "字阶与标点" },
  { key: "playground", label: "标题试打台" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const SURFACES = [
  { key: "light", label: "极简白", box: "bg-white text-neutral-950 border-neutral-200" },
  { key: "dark", label: "暗夜黑", box: "bg-neutral-950 text-white border-neutral-800" },
  { key: "amber", label: "竞速橙", box: "bg-orange-500 text-neutral-950 border-orange-600" },
  { key: "cobalt", label: "电光蓝", box: "bg-blue-600 text-white border-blue-700" },
] as const;

type SurfaceKey = (typeof SURFACES)[number]["key"];

const LEADERBOARD = [
  { rank: "01", title: "春季硬件发布会 · 主题视觉", metric: "142.8W", tag: "热门封面" },
  { rank: "02", title: "播客 Vol.48：字体的速度感", metric: "86.4W", tag: "音频专栏" },
  { rank: "03", title: "开源组件库 2026 年度榜单", metric: "63.9W", tag: "活动专题" },
];

export default function FontSmileySansDemo() {
  const [tab, setTab] = useState<TabKey>("overview");
  const [darkStage, setDarkStage] = useState(false);
  const [heroSize, setHeroSize] = useState(48);
  const [copied, setCopied] = useState(false);
  const [rsvpJoined, setRsvpJoined] = useState(false);

  // Playground state
  const [headline, setHeadline] = useState("得意忘形，速度与锋芒 · 2026 新品发布");
  const [subline, setSubline] = useState("6° 微斜人文美术黑体 · 8,335+ 汉字 / 假名 / 拉丁字符");
  const [playSize, setPlaySize] = useState(52);
  const [playTracking, setPlayTracking] = useState(0.03);
  const [surface, setSurface] = useState<SurfaceKey>("dark");

  const handleCopy = () => {
    navigator.clipboard?.writeText(`font-family: ${FONT_FAMILY};`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      {/* Top Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="text-base tracking-wide text-foreground"
            style={{ fontFamily: FONT_FAMILY }}
          >
            得意黑 · Smiley Sans
          </span>
          <span className="hidden rounded-md border border-orange-500/30 bg-orange-500/10 px-2 py-0.5 text-[11px] font-medium text-orange-700 sm:inline-flex dark:text-orange-300">
            单字重 400 · 6° 微斜展示体
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            title="复制 CSS font-family"
          >
            <span className="max-w-[180px] truncate">{FONT_FAMILY}</span>
            {copied ? (
              <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3" />
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDarkStage((v) => !v)}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            title="切换海报舞台明暗底"
          >
            {darkStage ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
            <span className="hidden sm:inline">{darkStage ? "亮色底" : "暗黑海报底"}</span>
          </button>
          <VariantTabs items={TABS} value={tab} onChange={setTab} ariaLabel="得意黑样张视图" />
        </div>
      </header>

      {/* Main Content */}
      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto transition-colors",
          darkStage ? "bg-neutral-950 text-neutral-50" : "bg-background text-foreground",
        )}
      >
        {tab === "overview" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Expressive Hero + Numerals + Usage Contrast */}
            <div className="flex flex-col justify-between gap-4 p-5 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-2.5 py-0.5 text-xs font-medium text-orange-600 dark:text-orange-300">
                    <Flame className="size-3.5" />
                    Atelier Anchor · 窄体微斜人文美术黑
                  </div>
                  <label className="flex items-center gap-2 text-xs opacity-75">
                    <span>主标题字号</span>
                    <input
                      type="range"
                      min={28}
                      max={62}
                      value={heroSize}
                      onChange={(e) => setHeroSize(Number(e.target.value))}
                      className="h-1.5 w-24 cursor-pointer accent-orange-500"
                    />
                    <span className="w-10 font-mono tabular-nums">{heroSize}px</span>
                  </label>
                </div>

                <h1
                  className="leading-[1.12] tracking-[0.02em]"
                  style={{ fontFamily: FONT_FAMILY, fontSize: `${heroSize}px` }}
                >
                  打破沉闷，自带速度感！
                  <span className="mt-1 block text-[0.54em] opacity-75">
                    SMILEY SANS OBLIQUE · 2026 DISPLAY SPECIMEN
                  </span>
                </h1>

                <p className="max-w-[58ch] text-sm leading-relaxed opacity-80">
                  得意黑将手绘美术字灵动弧线与现代窄黑体骨架融合，自带 6° 倾角，在产品发布页 Hero、视频/播客封面、数据大屏 KPI 与徽标按钮里能瞬间拉高视觉辨识度。
                </p>
              </div>

              {/* Numerals, Symbols & Kana */}
              <div
                className={cn(
                  "rounded-xl border p-3.5",
                  darkStage ? "border-neutral-800 bg-neutral-900/70" : "bg-muted/25",
                )}
              >
                <div className="mb-1 flex items-center justify-between text-[11px] opacity-65">
                  <span>大号数字 · 符号 · 假名</span>
                  <span className="font-mono">8,335+ Glyphs</span>
                </div>
                <div
                  className="text-[26px] leading-snug tracking-wider"
                  style={{ fontFamily: FONT_FAMILY }}
                >
                  0123456789 · ¥299 · +184% · 「限量首发」！？→★
                </div>
                <div className="mt-1 text-sm opacity-75" style={{ fontFamily: FONT_FAMILY }}>
                  ABCDEFGHIJKLMNOPQRSTUVWXYZ · abcdefghijklmnopqrstuvwxyz · あいうえお カタカナ
                </div>
              </div>

              {/* Clear Usage Guidance: Do vs Don't */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/8 p-3">
                  <div className="mb-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    ✓ 推荐场景（24px+ 标题、指标、徽标）
                  </div>
                  <div className="text-[22px] leading-tight" style={{ fontFamily: FONT_FAMILY }}>
                    年度新品 · 限时 48 小时
                  </div>
                </div>
                <div className="rounded-lg border border-amber-500/35 bg-amber-500/8 p-3">
                  <div className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="size-3" />
                    慎用提示（不宜密排 12px 长正文）
                  </div>
                  <p className="text-[12px] leading-snug opacity-80" style={{ fontFamily: FONT_FAMILY }}>
                    窄斜结构在小号密集段落里易造成视觉疲劳，正文建议搭配思源黑体或系统无衬线。
                  </p>
                </div>
              </div>
            </div>

            {/* Right: KPI Cards + Event CTA + Mini Table + Code */}
            <div
              className={cn(
                "flex flex-col justify-between gap-3.5 p-5 lg:col-span-5",
                darkStage ? "bg-neutral-900/40" : "bg-muted/15",
              )}
            >
              <div className="space-y-3">
                {/* Big Screen KPI Tiles */}
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { k: "峰值并发", v: "99.4%", accent: "text-orange-500" },
                    { k: "开源星标", v: "12,840+", accent: darkStage ? "text-white" : "text-foreground" },
                    { k: "早鸟票价", v: "¥299", accent: "text-emerald-500" },
                  ].map((m) => (
                    <div
                      key={m.k}
                      className={cn(
                        "rounded-xl border px-3 py-2.5",
                        darkStage ? "border-neutral-800 bg-neutral-900" : "bg-card",
                      )}
                    >
                      <div className="text-[11px] opacity-65">{m.k}</div>
                      <div
                        className={cn("mt-1 text-2xl leading-none tracking-wide", m.accent)}
                        style={{ fontFamily: FONT_FAMILY }}
                      >
                        {m.v}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Accent Buttons & Event Card */}
                <div
                  className={cn(
                    "rounded-xl border p-3.5",
                    darkStage ? "border-neutral-800 bg-neutral-900" : "bg-card",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded bg-orange-500 px-1.5 py-0.5 text-[10px] font-bold text-neutral-950">
                        <Zap className="size-3" /> LIVE 2026
                      </span>
                      <div className="mt-1.5 text-xl leading-tight" style={{ fontFamily: FONT_FAMILY }}>
                        独立开发者设计之夜 · 上海站
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRsvpJoined((v) => !v)}
                      className={cn(
                        "inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-sm tracking-wide transition-colors",
                        rsvpJoined
                          ? "bg-emerald-500 text-neutral-950"
                          : "bg-orange-500 text-neutral-950 hover:bg-orange-400",
                      )}
                      style={{ fontFamily: FONT_FAMILY }}
                    >
                      {rsvpJoined ? "已锁定席位" : "立即报名"}
                      <ArrowUpRight className="size-3.5" />
                    </button>
                  </div>
                </div>

                {/* Mini Table (Smiley headings + clean UI values) */}
                <div
                  className={cn(
                    "overflow-hidden rounded-xl border",
                    darkStage ? "border-neutral-800 bg-neutral-900" : "bg-card",
                  )}
                >
                  <table className="w-full text-left text-xs">
                    <thead
                      className={cn(
                        "border-b text-[11px] opacity-70",
                        darkStage ? "border-neutral-800 bg-neutral-950/60" : "bg-muted/40",
                      )}
                    >
                      <tr>
                        <th className="px-3 py-2">#</th>
                        <th className="px-2 py-2">专题标题（得意黑）</th>
                        <th className="px-3 py-2 text-right">热度</th>
                      </tr>
                    </thead>
                    <tbody className={cn("divide-y", darkStage ? "divide-neutral-800" : "")}>
                      {LEADERBOARD.map((item) => (
                        <tr key={item.rank}>
                          <td
                            className="px-3 py-2 text-base text-orange-500"
                            style={{ fontFamily: FONT_FAMILY }}
                          >
                            {item.rank}
                          </td>
                          <td className="px-2 py-2">
                            <div className="text-[15px] leading-tight" style={{ fontFamily: FONT_FAMILY }}>
                              {item.title}
                            </div>
                          </td>
                          <td
                            className="px-3 py-2 text-right text-sm tracking-wide"
                            style={{ fontFamily: FONT_FAMILY }}
                          >
                            {item.metric}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Code / CSS Snippet */}
              <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-neutral-100">
                <div className="mb-1 flex items-center justify-between text-[10px] text-neutral-400">
                  <span>标题强调变量</span>
                  <span className="font-mono">@chinese-fonts/dyh</span>
                </div>
                <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-neutral-200">
                  <code>{`--font-display: 'Smiley Sans Oblique', sans-serif;
/* 仅用于 h1 / KPI 数字 / 徽标，正文回退标准无衬线 */`}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {tab === "poster" && (
          <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-12">
            {/* Hero Launch Poster */}
            <div className="flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-950 p-6 text-white lg:col-span-7">
              <div className="flex items-center justify-between">
                <span
                  className="rounded-full bg-orange-500 px-3 py-0.5 text-sm text-neutral-950"
                  style={{ fontFamily: FONT_FAMILY }}
                >
                  2026 AUTUMN LAUNCH
                </span>
                <span className="font-mono text-xs text-neutral-400">NO. 042 · SHANGHAI</span>
              </div>

              <div className="my-5 space-y-2">
                <h2
                  className="text-4xl leading-[1.08] tracking-wide sm:text-5xl"
                  style={{ fontFamily: FONT_FAMILY }}
                >
                  用一款有情绪的字体
                  <span className="block text-orange-400">点燃整张产品发布页</span>
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-neutral-300">
                  正文保持中性无衬线确保阅读效率，所有核心数字、主标题、活动角标与 CTA 按钮交给得意黑制造锋利动感。
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setRsvpJoined((v) => !v)}
                  className="cursor-pointer rounded-lg bg-orange-500 px-4 py-2 text-base tracking-wide text-neutral-950 hover:bg-orange-400"
                  style={{ fontFamily: FONT_FAMILY }}
                >
                  {rsvpJoined ? "✓ 预约提醒已开启" : "预约发布会直播 →"}
                </button>
                <code className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 font-mono text-xs text-neutral-300">
                  npm i @chinese-fonts/dyh
                </code>
              </div>
            </div>

            {/* Right: Podcast Card + Data Screen */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              <div className="rounded-2xl border border-orange-500/30 bg-gradient-to-br from-orange-500 to-amber-400 p-5 text-neutral-950">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>PODCAST EP.108</span>
                  <span>54 MIN</span>
                </div>
                <div className="mt-3 text-3xl leading-tight" style={{ fontFamily: FONT_FAMILY }}>
                  从零做一款开源中文字体有多难？
                </div>
                <div className="mt-3 flex items-center justify-between text-xs font-medium">
                  <span>嘉宾：锚坞字体团队</span>
                  <span className="rounded bg-neutral-950 px-2 py-0.5 text-white">立即收听</span>
                </div>
              </div>

              <div
                className={cn(
                  "flex-1 rounded-2xl border p-4",
                  darkStage ? "border-neutral-800 bg-neutral-900" : "bg-card",
                )}
              >
                <div className="mb-3 text-xs font-semibold opacity-70">实时大屏指标卡</div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "今日新增访问", num: "248,910", delta: "+32.4%" },
                    { label: "平均首屏耗时", num: "0.42s", delta: "-18.0%" },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className={cn(
                        "rounded-xl border p-3",
                        darkStage ? "border-neutral-800 bg-neutral-950" : "bg-muted/30",
                      )}
                    >
                      <div className="text-[11px] opacity-65">{s.label}</div>
                      <div className="mt-1 text-3xl leading-none" style={{ fontFamily: FONT_FAMILY }}>
                        {s.num}
                      </div>
                      <div className="mt-1 text-xs text-emerald-500" style={{ fontFamily: FONT_FAMILY }}>
                        {s.delta}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "scale" && (
          <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-7">
              <div className="flex items-center justify-between border-b pb-2">
                <h2 className="text-xs font-semibold tracking-wider opacity-70 uppercase">
                  14px–60px 展示字号阶梯
                </h2>
                <span className="text-[11px] opacity-70">推荐 24px 以上使用</span>
              </div>
              <div
                className={cn(
                  "divide-y rounded-xl border",
                  darkStage ? "divide-neutral-800 border-neutral-800 bg-neutral-900" : "bg-card",
                )}
              >
                {[
                  { px: 56, badge: "推荐", ok: true, text: "得意黑 · 锋芒毕露" },
                  { px: 40, badge: "推荐", ok: true, text: "SPEED & PERSONALITY 2026" },
                  { px: 28, badge: "推荐", ok: true, text: "活动封面、大屏指标与短标语" },
                  { px: 20, badge: "可用", ok: true, text: "卡片副标题 · 按钮强调文案 · ¥1,299" },
                  { px: 14, badge: "慎用", ok: false, text: "14px 密排正文行间略紧，建议改用标准无衬线正文体搭配。" },
                ].map((row) => (
                  <div key={row.px} className="flex items-baseline gap-3 px-4 py-2.5">
                    <div className="flex w-20 shrink-0 items-center gap-1.5">
                      <span className="font-mono text-xs opacity-70">{row.px}px</span>
                      <span
                        className={cn(
                          "rounded px-1 py-0.5 text-[10px] font-medium",
                          row.ok
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                            : "bg-amber-500/15 text-amber-600 dark:text-amber-300",
                        )}
                      >
                        {row.badge}
                      </span>
                    </div>
                    <div
                      className="min-w-0 flex-1 truncate leading-tight"
                      style={{ fontFamily: FONT_FAMILY, fontSize: row.px }}
                    >
                      {row.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div
                className={cn(
                  "rounded-xl border p-4",
                  darkStage ? "border-neutral-800 bg-neutral-900" : "bg-card",
                )}
              >
                <div className="mb-2 text-xs font-semibold opacity-70">数字与标点检验</div>
                <div className="text-3xl leading-relaxed tracking-wider" style={{ fontFamily: FONT_FAMILY }}>
                  0 1 2 3 4 5 6 7 8 9
                </div>
                <div className="mt-2 text-xl leading-relaxed tracking-wide opacity-85" style={{ fontFamily: FONT_FAMILY }}>
                  ¥ $ € % # @ &amp; + − × ÷ = ≠ → ← ★ ♥
                  <br />
                  《得意黑》「窄斜体」【2026】！？：；——…
                </div>
              </div>

              <div
                className={cn(
                  "rounded-xl border p-4 text-xs leading-relaxed",
                  darkStage ? "border-neutral-800 bg-neutral-900" : "bg-muted/25",
                )}
              >
                <div className="mb-1 font-semibold">字库规格</div>
                <ul className="space-y-1 opacity-80">
                  <li>• 字重：单字重 Regular 400（6° 天然倾斜，无需 CSS italic）</li>
                  <li>• 字符覆盖：8,335+ 汉字、拉丁字母、日文假名与常用符号</li>
                  <li>• 加载方式：@chinese-fonts/dyh 按 unicode-range 分片 WOFF2</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {tab === "playground" && (
          <div className="flex h-full flex-col gap-4 p-5">
            <div
              className={cn(
                "flex flex-wrap items-center gap-4 rounded-xl border px-4 py-3 text-xs",
                darkStage ? "border-neutral-800 bg-neutral-900" : "bg-muted/25",
              )}
            >
              <label className="flex items-center gap-2">
                <span className="opacity-70">字号</span>
                <input
                  type="range"
                  min={22}
                  max={72}
                  value={playSize}
                  onChange={(e) => setPlaySize(Number(e.target.value))}
                  className="w-24 cursor-pointer accent-orange-500"
                />
                <span className="w-10 font-mono tabular-nums">{playSize}px</span>
              </label>

              <label className="flex items-center gap-2">
                <span className="opacity-70">字距</span>
                <input
                  type="range"
                  min={-0.02}
                  max={0.18}
                  step={0.01}
                  value={playTracking}
                  onChange={(e) => setPlayTracking(Number(e.target.value))}
                  className="w-20 cursor-pointer accent-orange-500"
                />
                <span className="w-12 font-mono tabular-nums">{playTracking.toFixed(2)}em</span>
              </label>

              <div className="flex items-center gap-1.5">
                <span className="opacity-70">舞台底色</span>
                {SURFACES.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setSurface(s.key)}
                    className={cn(
                      "cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
                      surface === s.key
                        ? "border-orange-500 bg-orange-500 text-neutral-950"
                        : "border-border bg-background text-foreground",
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setHeadline("得意忘形，速度与锋芒 · 2026 新品发布");
                  setSubline("6° 微斜人文美术黑体 · 8,335+ 汉字 / 假名 / 拉丁字符");
                  setPlaySize(52);
                  setPlayTracking(0.03);
                  setSurface("dark");
                }}
                className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-md border bg-background px-2 py-1 text-[11px] text-foreground"
              >
                <RotateCcw className="size-3" />
                重置
              </button>
            </div>

            <div
              className={cn(
                "flex min-h-0 flex-1 flex-col justify-center gap-3 rounded-2xl border p-6 transition-colors",
                SURFACES.find((s) => s.key === surface)?.box,
              )}
            >
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                aria-label="得意黑主标题试打"
                className="w-full bg-transparent leading-[1.15] outline-none"
                style={{
                  fontFamily: FONT_FAMILY,
                  fontSize: `${playSize}px`,
                  letterSpacing: `${playTracking}em`,
                }}
              />
              <input
                type="text"
                value={subline}
                onChange={(e) => setSubline(e.target.value)}
                aria-label="得意黑副标语试打"
                className="w-full bg-transparent text-lg opacity-80 outline-none"
                style={{ fontFamily: FONT_FAMILY, letterSpacing: `${playTracking}em` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
