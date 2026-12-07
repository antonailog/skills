// 来源：https://fonts.google.com/specimen/Ma+Shan+Zheng ｜ 许可证：SIL OFL 1.1（@fontsource/ma-shan-zheng@5.3.1）
// 移植说明：自建 1500×560 字体样张迷你应用框；通过 @fontsource/ma-shan-zheng 离线加载 Regular 400 毛笔楷书，仅作用于 Demo 容器内，并搭配清晰现代无衬线展示标题与正文反差。

import "./fonts";
import { useState } from "react";
import { AlertTriangle, BookMarked, Check, Copy, Feather, RotateCcw, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

const FONT_BRUSH = "'Ma Shan Zheng', cursive";
const FONT_UI = "ui-sans-serif, system-ui, -apple-system, 'PingFang SC', sans-serif";
const FONT_MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

const VIEWS = [
  { key: "overview", label: "综合样张" },
  { key: "poster", label: "竖排题跋与封面" },
  { key: "scale", label: "字号与混排界限" },
  { key: "playground", label: "手书试写" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

const POSTER_THEMES = [
  {
    key: "winter",
    tag: "节气特辑",
    seal: "冬藏",
    headline: "山河初雪，围炉煮茶",
    subhead: "SOLAR TERM · LIDONG EDITION",
    quote: "晚来天欲雪，能饮一杯无？",
    body: "以毛笔行楷写就主标题与落款，正文与时间信息退回克制的现代无衬线，一动一静之间拉出极强的中式专题质感。",
    author: "丙午初冬 · 书于山居",
    date: "2026.11.07",
  },
  {
    key: "reading",
    tag: "书摘海报",
    seal: "清欢",
    headline: "人间有味是清欢",
    subhead: "ESSAY & POETRY COLLECTION",
    quote: "竹杖芒鞋轻胜马，谁怕？一蓑烟雨任平生。",
    body: "在播客专题封面、年度书单或独立出版物开篇页中，单句手书大字配一枚朱红印章，只需寥寥数语便能定住整屏气韵。",
    author: "东坡词选 · 卷三",
    date: "2026.11.25",
  },
  {
    key: "design",
    tag: "策展邀请",
    seal: "墨韵",
    headline: "东方字形与当代器物",
    subhead: "EAST ASIAN TYPOGRAPHY EXHIBITION",
    quote: "笔墨随时代，器物见日常。",
    body: "马善政毛笔楷书起笔含锋、转折带气，适合 32px–64px 情绪标题、品牌签名与活动主视觉，不宜用于 14px 以下界面正文。",
    author: "上海 · 西岸美术馆",
    date: "2026.12.01",
  },
] as const;

const SCALE_ITEMS = [
  { px: 56, badge: "封面主视觉", ok: true, text: "墨韵风骨 · 笔走龙蛇" },
  { px: 40, badge: "专题大标题", ok: true, text: "节气茶事与东方生活志" },
  { px: 30, badge: "卡片点睛标", ok: true, text: "写意手书 · 2026 年度特刊" },
  { px: 22, badge: "引语 / 落款", ok: true, text: "“留白处见意境”—— 丙午冬月题记" },
  { px: 14, badge: "不建议正文", ok: false, text: "小字号密排时毛笔起收锋会削弱扫描效率，正文请交由黑体或宋体承担。" },
];

const SCHEDULE_ROWS = [
  { seal: "雅集", title: "冬季手抄诗集与活字体验", time: "11/28 14:00", seats: "18 / 24" },
  { seal: "茶话", title: "中文书法字体在 Web 端的留白课", time: "12/03 19:30", seats: "32 / 40" },
  { seal: "对谈", title: "独立播客封面视觉体系拆解", time: "12/10 20:00", seats: "50 / 50" },
];

const PLAY_PRESETS = [
  { label: "节气题词", text: "山河远阔，人间烟火\n岁月清浅，落笔生香" },
  { label: "书摘落款", text: "行到水穷处，坐看云起时。\n—— 二〇二六年冬月记" },
  { label: "中英混排", text: "墨韵新声 · Ink & Rhythm\n0123456789「写意手书」" },
];

export default function FontMaShanZhengDemo() {
  const [view, setView] = useState<ViewKey>("overview");
  const [heroSize, setHeroSize] = useState(48);
  const [copied, setCopied] = useState(false);

  // Poster view state
  const [themeKey, setThemeKey] = useState<(typeof POSTER_THEMES)[number]["key"]>("winter");
  const [vertical, setVertical] = useState(true);
  const [inkMode, setInkMode] = useState<"paper" | "ink">("paper");

  // Playground state
  const [sampleText, setSampleText] = useState(PLAY_PRESETS[0].text);
  const [playSize, setPlaySize] = useState(44);
  const [playTracking, setPlayTracking] = useState(0.06);
  const [playVertical, setPlayVertical] = useState(false);

  const activePoster = POSTER_THEMES.find((t) => t.key === themeKey) ?? POSTER_THEMES[0];

  const handleCopy = () => {
    navigator.clipboard?.writeText(`font-family: ${FONT_BRUSH};`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground"
      style={{ fontFamily: FONT_UI }}
    >
      {/* Top Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm bg-red-700 text-sm text-white shadow-xs dark:bg-red-600"
            style={{ fontFamily: FONT_BRUSH }}
          >
            墨
          </span>
          <div className="min-w-0 leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-sm" style={{ fontFamily: FONT_BRUSH }}>
                马善政毛笔楷书
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">Ma Shan Zheng</span>
            </div>
            <div className="text-[11px] text-muted-foreground">
              Regular 400 单字重 · 写意手书展示体 · SIL OFL 1.1
            </div>
          </div>

          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="马善政毛笔楷书样张视图" />
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border bg-background px-2.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
          title="复制 CSS font-family"
        >
          {copied ? (
            <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="size-3" />
          )}
          <span>{copied ? "已复制" : "'Ma Shan Zheng'"}</span>
        </button>
      </header>

      {/* Main Content */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {view === "overview" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Rice-paper calligraphy hero + contrast body + numerals */}
            <div className="flex flex-col justify-between gap-4 bg-stone-50/80 p-5 dark:bg-stone-950/60 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex items-center rounded-sm border border-red-700/80 bg-red-700 px-1.5 py-0.5 text-xs leading-none text-red-50"
                      style={{ fontFamily: FONT_BRUSH }}
                    >
                      手书
                    </span>
                    <span className="text-xs text-muted-foreground">
                      起承转合带真实墨韵 · 适合 32px–64px 点睛标题
                    </span>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>标题字号</span>
                    <input
                      type="range"
                      min={32}
                      max={64}
                      step={2}
                      value={heroSize}
                      onChange={(e) => setHeroSize(Number(e.target.value))}
                      className="h-1.5 w-24 cursor-pointer accent-red-700 dark:accent-red-500"
                    />
                    <span className="w-9 font-mono text-foreground tabular-nums">{heroSize}px</span>
                  </label>
                </div>

                {/* Main Calligraphy Display */}
                <div className="relative rounded-xl border border-stone-200/90 bg-white/85 px-5 py-4 shadow-xs dark:border-stone-800 dark:bg-stone-900/70">
                  <div
                    className="leading-[1.18] tracking-[0.04em] text-stone-900 dark:text-stone-100"
                    style={{ fontFamily: FONT_BRUSH, fontSize: `${heroSize}px` }}
                  >
                    落笔生风，墨韵留白
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200/70 pt-2 dark:border-stone-800">
                    <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                      Brush Calligraphy Display · Paired with Modern UI Sans
                    </span>
                    <span
                      className="text-lg text-red-700 dark:text-red-400"
                      style={{ fontFamily: FONT_BRUSH }}
                    >
                      丙午冬月 · 题签
                    </span>
                  </div>
                </div>

                {/* Bilingual Body Contrast */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border bg-card p-3">
                    <div className="mb-1 text-[11px] font-medium text-muted-foreground">
                      与现代无衬线正文混排反差
                    </div>
                    <p className="text-[13px] leading-[1.7] text-foreground/85">
                      马善政毛笔楷书具有强烈的行楷手书情绪。实际界面里将它限定在大标题、印章徽标或引语落款，正文则交由冷静的无衬线或宋体承接，能迅速拉开文化层次。
                    </p>
                  </div>
                  <div className="rounded-lg border bg-card p-3">
                    <div className="mb-1 text-[11px] font-medium text-muted-foreground">
                      English &amp; Editorial Pairing
                    </div>
                    <p className="text-[13px] leading-[1.65] text-foreground/85">
                      Expressive Chinese brush strokes create instant focal gravity on seasonal covers, podcast posters,
                      and editorial hero cards while clean sans-serif body text keeps reading effortless.
                    </p>
                  </div>
                </div>
              </div>

              {/* Numerals, Punctuation & Seal Showcase */}
              <div className="rounded-lg border bg-card px-4 py-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[24px] leading-snug text-foreground" style={{ fontFamily: FONT_BRUSH }}>
                    〇一二三四五六七八九 · 0123456789 · 「书香」《清欢》！？
                  </span>
                  <span className="text-[11px] text-muted-foreground">手书数字与标点</span>
                </div>
              </div>
            </div>

            {/* Right: Cover Card, Schedule Table & Usage Rules + Code */}
            <div className="flex flex-col justify-between gap-3 p-4 lg:col-span-5">
              {/* Feature Cover Card */}
              <div className="relative overflow-hidden rounded-lg border border-stone-300/80 bg-gradient-to-br from-stone-100 via-amber-50/50 to-stone-200/60 p-4 dark:border-stone-700 dark:from-stone-900 dark:via-stone-900 dark:to-amber-950/30">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium tracking-widest text-muted-foreground uppercase">
                      SPECIAL FEATURE · 第 12 期
                    </div>
                    <div
                      className="mt-1 text-[28px] leading-tight text-foreground"
                      style={{ fontFamily: FONT_BRUSH }}
                    >
                      一盏清茶，半日闲书
                    </div>
                  </div>
                  <div
                    className="flex size-9 shrink-0 items-center justify-center rounded-sm border-2 border-red-700/85 text-sm leading-none text-red-700 dark:border-red-400 dark:text-red-400"
                    style={{ fontFamily: FONT_BRUSH }}
                  >
                    茶事
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  节气专题卡片示范：手书标题 + 朱红印章标签 + 现代 UI 按钮，兼具温度与清晰交互。
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setView("poster")}
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md bg-stone-900 px-3 text-xs font-medium text-white transition-opacity hover:opacity-90 dark:bg-stone-100 dark:text-stone-900"
                  >
                    <BookMarked className="size-3.5" />
                    查看竖排海报
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("playground")}
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border bg-background/80 px-2.5 text-xs font-medium text-foreground hover:bg-background"
                  >
                    <Feather className="size-3.5" />
                    手书试写
                  </button>
                </div>
              </div>

              {/* Mini Event Table */}
              <div className="overflow-hidden rounded-lg border bg-card">
                <div className="flex items-center justify-between border-b bg-muted/40 px-3 py-1.5 text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">文化活动排期（印章徽标混排）</span>
                  <span>2026 冬</span>
                </div>
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y">
                    {SCHEDULE_ROWS.map((row) => (
                      <tr key={row.title} className="hover:bg-muted/30">
                        <td className="w-12 px-2.5 py-1.5">
                          <span
                            className="inline-block rounded-sm bg-red-700/12 px-1.5 py-0.5 text-sm leading-none text-red-700 dark:bg-red-500/20 dark:text-red-300"
                            style={{ fontFamily: FONT_BRUSH }}
                          >
                            {row.seal}
                          </span>
                        </td>
                        <td className="px-2 py-1.5 font-medium text-foreground">{row.title}</td>
                        <td className="px-2.5 py-1.5 text-right font-mono text-[11px] text-muted-foreground tabular-nums">
                          {row.time}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Usage Guidance & Code Snippet */}
              <div className="rounded-lg border bg-muted/35 p-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="size-3.5" />
                    点睛专用，避免小字正文
                  </span>
                  <span className="text-muted-foreground">Regular 400</span>
                </div>
                <pre
                  className="mt-1.5 overflow-x-auto text-[11.5px] leading-relaxed text-foreground/90"
                  style={{ fontFamily: FONT_MONO }}
                >
{`.hero-calligraphy { font-family: 'Ma Shan Zheng', cursive; font-size: 48px; }`}
                </pre>
              </div>
            </div>
          </div>
        )}

        {view === "poster" && (
          <div className="grid h-full grid-cols-1 divide-y md:grid-cols-12 md:divide-x md:divide-y-0">
            {/* Left Controls */}
            <aside className="flex flex-col justify-between gap-4 bg-muted/20 p-4 md:col-span-4">
              <div className="space-y-3">
                <div className="text-xs font-semibold text-foreground">专题封面预设</div>
                <div className="space-y-1.5">
                  {POSTER_THEMES.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setThemeKey(item.key)}
                      className={cn(
                        "w-full cursor-pointer rounded-lg border p-2.5 text-left transition-colors",
                        themeKey === item.key
                          ? "border-foreground/30 bg-card shadow-xs"
                          : "border-transparent hover:bg-muted/60",
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xl leading-none" style={{ fontFamily: FONT_BRUSH }}>
                          {item.headline}
                        </span>
                        <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                          {item.tag}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-muted-foreground">{item.subhead}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 rounded-lg border bg-card p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">排布方向</span>
                  <div className="inline-flex rounded-md border p-0.5">
                    <button
                      type="button"
                      onClick={() => setVertical(true)}
                      className={cn(
                        "cursor-pointer rounded px-2 py-0.5 text-[11px]",
                        vertical ? "bg-foreground text-background" : "text-muted-foreground",
                      )}
                    >
                      竖排题跋
                    </button>
                    <button
                      type="button"
                      onClick={() => setVertical(false)}
                      className={cn(
                        "cursor-pointer rounded px-2 py-0.5 text-[11px]",
                        !vertical ? "bg-foreground text-background" : "text-muted-foreground",
                      )}
                    >
                      横排封面
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">画面纸底</span>
                  <div className="inline-flex rounded-md border p-0.5">
                    <button
                      type="button"
                      onClick={() => setInkMode("paper")}
                      className={cn(
                        "cursor-pointer rounded px-2 py-0.5 text-[11px]",
                        inkMode === "paper" ? "bg-foreground text-background" : "text-muted-foreground",
                      )}
                    >
                      宣纸素底
                    </button>
                    <button
                      type="button"
                      onClick={() => setInkMode("ink")}
                      className={cn(
                        "cursor-pointer rounded px-2 py-0.5 text-[11px]",
                        inkMode === "ink" ? "bg-foreground text-background" : "text-muted-foreground",
                      )}
                    >
                      松烟墨底
                    </button>
                  </div>
                </div>
              </div>
            </aside>

            {/* Right Poster Stage */}
            <div className="flex items-center justify-center p-4 md:col-span-8">
              <div
                className={cn(
                  "relative flex h-full w-full flex-col justify-between rounded-xl border px-6 py-4 transition-colors",
                  inkMode === "ink"
                    ? "border-stone-700 bg-stone-950 text-stone-100"
                    : "border-stone-300/80 bg-[#faf7f0] text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100",
                )}
              >
                <div className="flex shrink-0 items-center justify-between text-[11px] opacity-70">
                  <span className="tracking-widest uppercase">{activePoster.subhead}</span>
                  <span className="font-mono">{activePoster.date}</span>
                </div>

                {vertical ? (
                  <div className="my-auto flex min-h-0 items-center justify-between gap-6 px-2">
                    <div className="max-w-sm space-y-3">
                      <span className="inline-flex items-center gap-1 rounded-full border border-current/20 px-2.5 py-0.5 text-[11px]">
                        <Sparkles className="size-3" />
                        {activePoster.tag}
                      </span>
                      <p className="text-sm leading-[1.8] opacity-85">{activePoster.body}</p>
                      <div className="pt-1 text-xs opacity-65">{activePoster.author}</div>
                    </div>

                    <div className="flex max-h-[340px] shrink-0 items-start gap-4">
                      <div
                        className="text-[17px] leading-relaxed tracking-[0.14em] opacity-75"
                        style={{ fontFamily: FONT_BRUSH, writingMode: "vertical-rl" }}
                      >
                        {activePoster.quote}
                      </div>
                      <div
                        className="text-[32px] leading-none tracking-[0.08em]"
                        style={{ fontFamily: FONT_BRUSH, writingMode: "vertical-rl" }}
                      >
                        {activePoster.headline}
                      </div>
                      <div
                        className="mt-1 flex h-12 w-7 items-center justify-center rounded-sm bg-red-700 text-sm text-red-50"
                        style={{ fontFamily: FONT_BRUSH, writingMode: "vertical-rl" }}
                      >
                        {activePoster.seal}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="my-auto space-y-4 px-2">
                    <div className="flex items-center gap-3">
                      <span
                        className="rounded-sm bg-red-700 px-2 py-1 text-base leading-none text-red-50"
                        style={{ fontFamily: FONT_BRUSH }}
                      >
                        {activePoster.seal}
                      </span>
                      <span className="text-xs opacity-70">{activePoster.tag}</span>
                    </div>
                    <div
                      className="text-[52px] leading-[1.15] tracking-[0.04em]"
                      style={{ fontFamily: FONT_BRUSH }}
                    >
                      {activePoster.headline}
                    </div>
                    <div className="text-[24px] opacity-80" style={{ fontFamily: FONT_BRUSH }}>
                      {activePoster.quote}
                    </div>
                    <p className="max-w-xl text-sm leading-[1.8] opacity-80">{activePoster.body}</p>
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-current/15 pt-3 text-xs opacity-75">
                  <span>{activePoster.author}</span>
                  <span style={{ fontFamily: FONT_BRUSH }} className="text-lg leading-none">
                    马善政楷书样张
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === "scale" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <div className="space-y-2.5 p-5 lg:col-span-8">
              <div className="text-xs font-semibold text-muted-foreground">
                字号阶梯与适用边界（仅 400 单字重）
              </div>
              <div className="divide-y rounded-lg border bg-card">
                {SCALE_ITEMS.map((item) => (
                  <div key={item.px} className="flex items-center justify-between gap-4 px-4 py-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-2 text-[11px]">
                        <span className="font-mono font-semibold text-foreground">{item.px}px</span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-medium",
                            item.ok
                              ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                              : "bg-amber-500/15 text-amber-800 dark:text-amber-300",
                          )}
                        >
                          {item.badge}
                        </span>
                      </div>
                      <div
                        className="truncate text-foreground"
                        style={{ fontFamily: FONT_BRUSH, fontSize: `${item.px}px`, lineHeight: 1.25 }}
                      >
                        {item.text}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 p-5 lg:col-span-4">
              <div className="space-y-3">
                <div className="text-xs font-semibold text-muted-foreground">最佳搭配策略</div>
                <div className="rounded-lg border bg-card p-3.5 space-y-2">
                  <div className="text-[28px] leading-tight text-foreground" style={{ fontFamily: FONT_BRUSH }}>
                    大字写意，小字克制
                  </div>
                  <p className="text-xs leading-[1.75] text-muted-foreground">
                    将 Ma Shan Zheng 仅用于 10% 以内的视觉焦点（封面大标题、印章、落款），其余 90% 的正文、表格与按钮交给思源黑体或思源宋体，既出彩又不损可读性。
                  </p>
                </div>
                <div className="rounded-lg border bg-muted/35 p-3">
                  <div className="mb-1 text-[11px] font-semibold text-foreground">字形信息</div>
                  <dl className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">字重</dt>
                      <dd className="font-mono">400 Regular</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">字族回退</dt>
                      <dd className="font-mono">cursive</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">许可证</dt>
                      <dd className="font-mono">SIL OFL 1.1</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="rounded-lg border border-amber-500/30 bg-amber-500/8 p-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                提示：英文与数字虽自带手写风格，但在高密度 UI 指标或代码中建议改用等宽字体展示。
              </div>
            </div>
          </div>
        )}

        {view === "playground" && (
          <div className="flex h-full flex-col gap-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3.5 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {PLAY_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setSampleText(p.text)}
                    className="cursor-pointer rounded-md border bg-background px-2.5 py-1 text-xs hover:bg-muted"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPlayVertical((v) => !v)}
                  className={cn(
                    "cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors",
                    playVertical
                      ? "border-foreground bg-foreground text-background"
                      : "bg-background text-muted-foreground hover:text-foreground",
                  )}
                >
                  {playVertical ? "竖排模式" : "横排模式"}
                </button>

                <label className="flex items-center gap-1.5 text-muted-foreground">
                  <span>字号</span>
                  <input
                    type="range"
                    min={24}
                    max={72}
                    step={2}
                    value={playSize}
                    onChange={(e) => setPlaySize(Number(e.target.value))}
                    className="h-1.5 w-20 cursor-pointer accent-red-700"
                  />
                  <span className="w-8 font-mono text-foreground tabular-nums">{playSize}px</span>
                </label>

                <label className="flex items-center gap-1.5 text-muted-foreground">
                  <span>字距</span>
                  <input
                    type="range"
                    min={0}
                    max={0.25}
                    step={0.01}
                    value={playTracking}
                    onChange={(e) => setPlayTracking(Number(e.target.value))}
                    className="h-1.5 w-16 cursor-pointer accent-red-700"
                  />
                  <span className="w-10 font-mono text-foreground tabular-nums">{playTracking.toFixed(2)}em</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setSampleText(PLAY_PRESETS[0].text);
                    setPlaySize(44);
                    setPlayTracking(0.06);
                    setPlayVertical(false);
                  }}
                  title="重置"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border bg-background text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="size-3.5" />
                </button>
              </div>
            </div>

            <textarea
              aria-label="马善政毛笔楷书试写区"
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="min-h-0 flex-1 resize-none rounded-xl border bg-[#faf7f0] p-6 text-stone-900 outline-none focus:border-red-700/50 dark:bg-stone-900/70 dark:text-stone-100"
              style={{
                fontFamily: FONT_BRUSH,
                fontSize: `${playSize}px`,
                letterSpacing: `${playTracking}em`,
                lineHeight: 1.45,
                writingMode: playVertical ? "vertical-rl" : "horizontal-tb",
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
