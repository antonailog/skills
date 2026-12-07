// 来源：https://fonts.google.com/specimen/Noto+Sans+SC | 许可证：SIL OFL 1.1（@fontsource-variable/noto-sans-sc）
// 思源黑体（Noto Sans SC Variable）交互式样张卡：涵盖 100–900 可变字重、字号阶梯、数字标点、生僻字及文章/按钮/表单/表格/代码真实界面实景。

import "./fonts";
import { useState } from "react";
import { Check, Copy, RotateCcw, Search, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

const FONT_FAMILY = "'Noto Sans SC Variable', sans-serif";

const TABS = [
  { key: "overview", label: "综合样张" },
  { key: "scale", label: "字重与字阶" },
  { key: "ui", label: "界面实景" },
  { key: "playground", label: "实时试打" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const WEIGHTS = [
  { value: 100, name: "Thin", zh: "极细" },
  { value: 200, name: "ExtraLight", zh: "特细" },
  { value: 300, name: "Light", zh: "细体" },
  { value: 400, name: "Regular", zh: "常规" },
  { value: 500, name: "Medium", zh: "中等" },
  { value: 600, name: "SemiBold", zh: "半粗" },
  { value: 700, name: "Bold", zh: "粗体" },
  { value: 800, name: "ExtraBold", zh: "特粗" },
  { value: 900, name: "Black", zh: "重黑" },
] as const;

const SIZE_RAMP = [
  { px: 40, label: "Display 40px", weight: 700, text: "思源黑体 · Pan-CJK 标准" },
  { px: 28, label: "H1 28px", weight: 600, text: "全平台一致的现代无衬线界面语言" },
  { px: 20, label: "H2 20px", weight: 600, text: "中英混排 Design Systems 与字重连续过渡" },
  { px: 16, label: "Body 16px", weight: 400, text: "字怀均衡、重心稳健，在 Retina 与普通屏上均清晰耐读。" },
  { px: 14, label: "UI 14px", weight: 500, text: "提交审核 · 导出报表 · 2026-11-25 18:30 · ¥12,480.00" },
  { px: 12, label: "Caption 12px", weight: 400, text: "标签说明 / unicode-range 按需切片加载 · SIL OFL 1.1 免费商用" },
];

const TABLE_ROWS = [
  { name: "设计系统规范 v4.2", owner: "林知夏", status: "已发布", tokens: "1,248", updated: "10 分钟前" },
  { name: "多语言排版基线检查", owner: "周明远", status: "评审中", tokens: "842", updated: "今天 14:20" },
  { name: "移动端暗色对比度校正", owner: "陈清禾", status: "待上线", tokens: "619", updated: "昨天 19:05" },
];

const PRESETS = [
  {
    label: "中英 UI 混排",
    text: "构建跨平台一致的数字体验：Noto Sans SC 在 12px 紧凑标签到 48px 标题间保持均衡中宫与清晰笔画，支持 100–900 连续可变字重。",
  },
  {
    label: "生僻字覆盖测试",
    text: "生僻字与冷僻地名检验：饕餮、喆、淼、犇、靐、躐、曦、穹、亳州、歙县、碛口、爨底下、猇亭、盱眙——字形统一不掉回系统默认字体。",
  },
  {
    label: "数字与标点混排",
    text: "2026年Q4营收 ¥8,492,310.50（同比 +18.6%），SLA 99.99%！参考《中文排版需求》「标点挤压」与“全角/半角”混排规范——耗时 14.2ms。",
  },
];

export default function FontNotoSansScDemo() {
  const [tab, setTab] = useState<TabKey>("overview");
  const [heroWeight, setHeroWeight] = useState(600);
  const [copied, setCopied] = useState(false);

  // Playground state
  const [sampleText, setSampleText] = useState(PRESETS[0].text);
  const [playWeight, setPlayWeight] = useState(500);
  const [playSize, setPlaySize] = useState(24);
  const [playTracking, setPlayTracking] = useState(0);
  const [playLeading, setPlayLeading] = useState(1.65);

  // Interactive UI state
  const [activeFilter, setActiveFilter] = useState<"全部" | "已发布" | "评审中">("全部");
  const [notifyEnabled, setNotifyEnabled] = useState(true);

  const handleCopy = () => {
    navigator.clipboard?.writeText(`font-family: ${FONT_FAMILY};`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const filteredRows =
    activeFilter === "全部" ? TABLE_ROWS : TABLE_ROWS.filter((r) => r.status === activeFilter);

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      {/* Top Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="text-sm font-semibold tracking-tight text-foreground"
            style={{ fontFamily: FONT_FAMILY }}
          >
            思源黑体 · Noto Sans SC
          </span>
          <span className="hidden rounded-md border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline-flex">
            Variable 100–900 · Pan-CJK
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            title="复制 CSS font-family"
          >
            <span className="max-w-[200px] truncate">{FONT_FAMILY}</span>
            {copied ? (
              <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3" />
            )}
          </button>
        </div>

        <VariantTabs items={TABS} value={tab} onChange={setTab} ariaLabel="思源黑体样张视图" />
      </header>

      {/* Main Content */}
      <div className="min-h-0 flex-1 overflow-y-auto" style={{ fontFamily: FONT_FAMILY }}>
        {tab === "overview" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Hero Specimen + Body + Numerals */}
            <div className="flex flex-col justify-between gap-4 p-5 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                      SIL OFL 1.1
                    </span>
                    <span>Google &amp; Adobe 同源 · unicode-range 分片按需加载</span>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>可变字重</span>
                    <input
                      type="range"
                      min={100}
                      max={900}
                      step={10}
                      value={heroWeight}
                      onChange={(e) => setHeroWeight(Number(e.target.value))}
                      className="h-1.5 w-24 cursor-pointer accent-foreground"
                      aria-label="调整思源黑体标题字重"
                    />
                    <span className="w-8 font-mono text-xs font-medium text-foreground tabular-nums">
                      {heroWeight}
                    </span>
                  </label>
                </div>

                <h1
                  className="text-[34px] leading-[1.2] tracking-[-0.02em] text-foreground transition-all sm:text-[40px]"
                  style={{ fontWeight: heroWeight }}
                >
                  清晰稳健的中文无衬线基准
                  <span className="block text-[22px] text-muted-foreground sm:text-[26px]" style={{ fontWeight: Math.max(200, heroWeight - 200) }}>
                    Industrial-Standard Pan-CJK Interface Sans
                  </span>
                </h1>

                <p className="max-w-[60ch] text-[15px] leading-[1.75] font-normal text-foreground/85">
                  思源黑体（Noto Sans SC / Source Han Sans）以均衡的中宫结构与克制的笔画收口著称。无论是
                  <strong className="font-semibold text-foreground">高密度后台表格、多语言协作文档</strong>，还是
                  12px 微小状态标签，它在 macOS、Windows 与 Linux 下都能维持极高的跨平台一致性与字形完整度。
                </p>
              </div>

              {/* Numerals, Punctuation & Rare Glyphs */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-lg border bg-muted/25 p-3">
                  <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                    <span>数字与全半角标点</span>
                    <span className="font-mono">0–9 · Punctuation</span>
                  </div>
                  <div className="text-[18px] leading-snug font-medium tracking-wide text-foreground tabular-nums">
                    0123456789 · ¥98,420.50
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    《思源黑体》「中文排版」【参数】！？：；——…（100% / +24.8%）
                  </div>
                </div>

                <div className="rounded-lg border bg-muted/25 p-3">
                  <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                    <span>生僻字全字库检验</span>
                    <span>GB18030 覆盖</span>
                  </div>
                  <div className="text-[18px] leading-snug font-medium tracking-wider text-foreground">
                    饕餮 · 喆 · 淼 · 犇 · 靐 · 曦 · 穹
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    亳州、歙县、盱眙、爨底下——笔画风格统一不回退系统字
                  </div>
                </div>
              </div>

              {/* Weight Strip Preview */}
              <div className="grid grid-cols-5 gap-1.5 rounded-lg border bg-card p-2.5">
                {[100, 300, 400, 600, 900].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setHeroWeight(w)}
                    className={cn(
                      "flex cursor-pointer flex-col items-start rounded-md px-2 py-1.5 text-left transition-colors",
                      heroWeight === w
                        ? "bg-foreground text-background"
                        : "hover:bg-muted/70 text-foreground",
                    )}
                  >
                    <span className="text-lg leading-none" style={{ fontWeight: w }}>
                      永字
                    </span>
                    <span
                      className={cn(
                        "mt-1 font-mono text-[10px] tabular-nums",
                        heroWeight === w ? "text-background/75" : "text-muted-foreground",
                      )}
                    >
                      {w}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Real UI Fragment (Buttons, Form, Table, Code) */}
            <div className="flex flex-col justify-between gap-3.5 bg-muted/15 p-5 lg:col-span-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wide text-muted-foreground">
                    真实界面片段预览
                  </span>
                  <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    ● 运行正常 · 14ms
                  </span>
                </div>

                {/* Buttons & Input */}
                <div className="rounded-lg border bg-card p-3 shadow-2xs">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        defaultValue="筛选组件规范或字重..."
                        aria-label="示例搜索框"
                        className="h-8 w-full rounded-md border bg-background pr-2.5 pl-8 text-xs text-foreground outline-none focus:border-foreground/40"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifyEnabled((v) => !v)}
                      className="h-8 shrink-0 cursor-pointer rounded-md bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90"
                    >
                      {notifyEnabled ? "已订阅更新" : "订阅变更"}
                    </button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {(["全部", "已发布", "评审中"] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setActiveFilter(status)}
                        className={cn(
                          "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                          activeFilter === status
                            ? "border-foreground bg-foreground text-background"
                            : "bg-background text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mini Table */}
                <div className="overflow-hidden rounded-lg border bg-card shadow-2xs">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b bg-muted/40 text-[11px] font-medium text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2">文档条目</th>
                        <th className="px-2 py-2">状态</th>
                        <th className="px-3 py-2 text-right">词元</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {filteredRows.map((row) => (
                        <tr key={row.name} className="hover:bg-muted/25">
                          <td className="px-3 py-2">
                            <div className="font-medium text-foreground">{row.name}</div>
                            <div className="text-[11px] text-muted-foreground">
                              {row.owner} · {row.updated}
                            </div>
                          </td>
                          <td className="px-2 py-2">
                            <span
                              className={cn(
                                "inline-flex rounded px-1.5 py-0.5 text-[11px] font-medium",
                                row.status === "已发布"
                                  ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                                  : row.status === "评审中"
                                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                    : "bg-neutral-500/12 text-neutral-600 dark:text-neutral-300",
                              )}
                            >
                              {row.status}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-[11px] text-foreground tabular-nums">
                            {row.tokens}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Code & CSS Snippet */}
              <div className="rounded-lg border bg-neutral-950 p-3 text-neutral-100 dark:bg-neutral-900">
                <div className="mb-1 flex items-center justify-between text-[10px] text-neutral-400">
                  <span>CSS 字体变量配置</span>
                  <span className="font-mono">globals.css</span>
                </div>
                <pre className="overflow-x-auto font-mono text-[11.5px] leading-relaxed text-neutral-200">
                  <code>
                    <span className="text-neutral-500">{"/* 思源黑体可变字重 100–900 */"}</span>
                    {"\n"}
                    <span className="text-sky-300">--font-sans</span>:{" "}
                    <span className="text-emerald-300">&apos;Noto Sans SC Variable&apos;</span>, sans-serif;
                  </code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {tab === "scale" && (
          <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12">
            {/* 100-900 Continuous Weight Ladder */}
            <div className="space-y-2 lg:col-span-6">
              <div className="flex items-center justify-between border-b pb-2">
                <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  100–900 连续可变字重阶梯
                </h2>
                <span className="font-mono text-[11px] text-muted-foreground">wght: 100 → 900</span>
              </div>
              <div className="divide-y rounded-lg border bg-card">
                {WEIGHTS.map((w) => (
                  <div key={w.value} className="flex items-baseline justify-between gap-4 px-3.5 py-2">
                    <div className="flex w-28 shrink-0 items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-mono font-semibold text-foreground tabular-nums">
                        {w.value}
                      </span>
                      <span>{w.zh}</span>
                    </div>
                    <div
                      className="min-w-0 flex-1 truncate text-[16px] text-foreground"
                      style={{ fontWeight: w.value }}
                    >
                      现代中文界面无衬线标准 · Variable Weight {w.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Size Ramp + Character Set */}
            <div className="space-y-4 lg:col-span-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b pb-2">
                  <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    12px–40px 字号阶梯
                  </h2>
                  <span className="text-[11px] text-muted-foreground">中英混排节奏</span>
                </div>
                <div className="space-y-2.5 rounded-lg border bg-card p-3.5">
                  {SIZE_RAMP.map((item) => (
                    <div key={item.label} className="space-y-0.5">
                      <div className="font-mono text-[10px] text-muted-foreground">{item.label}</div>
                      <div
                        className="truncate leading-snug text-foreground"
                        style={{ fontSize: item.px, fontWeight: item.weight }}
                      >
                        {item.text}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border bg-muted/25 p-3.5 text-xs">
                <div className="mb-1.5 font-semibold text-foreground">
                  字符与标点检验（拉丁 / 数字 / 全角符号）
                </div>
                <p className="leading-relaxed tracking-wide text-foreground/85">
                  ABCDEFGHIJKLMNOPQRSTUVWXYZ · abcdefghijklmnopqrstuvwxyz
                </p>
                <p className="mt-1 leading-relaxed tracking-wide text-foreground/85 tabular-nums">
                  0123456789 · ¥$€£%‰ · 《》「」『』【】（）——……！？：；、。
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === "ui" && (
          <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12">
            {/* Article & Editorial Card */}
            <article className="flex flex-col justify-between rounded-xl border bg-card p-5 lg:col-span-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="rounded bg-foreground px-1.5 py-0.5 text-[11px] font-medium text-background">
                    产品文档
                  </span>
                  <span>2026 年 11 月 25 日</span>
                  <span>·</span>
                  <span>预计阅读 4 分钟</span>
                </div>
                <h2 className="text-2xl leading-snug font-bold tracking-tight text-foreground">
                  为什么多端设计系统常以思源黑体作为中文兜底基准？
                </h2>
                <p className="text-sm leading-[1.8] text-foreground/85">
                  在同时覆盖 macOS、Windows 与 Linux 的产品矩阵中，系统默认黑体（苹方、微软雅黑、文泉驿）的字重阶梯与字面大小差异显著。通过自托管{" "}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                    @fontsource-variable/noto-sans-sc
                  </code>
                  ，页面按 <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">unicode-range</code>{" "}
                  自动分片加载常用汉字，无需一次性下载完整 CJK 字库即可实现 100–900 全字重精确排版。
                </p>
                <div className="rounded-lg border-l-2 border-foreground bg-muted/40 px-3.5 py-2.5 text-xs leading-relaxed text-foreground/80">
                  排版建议：正文优先使用 <strong>400 Regular</strong>（行高 1.7–1.8），导航与按钮用{" "}
                  <strong>500 Medium</strong>，大标题用 <strong>700 Bold</strong> 并收紧字距 -0.02em。
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3.5">
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-medium text-background hover:opacity-90"
                >
                  <Sparkles className="size-3.5" />
                  应用到设计系统
                </button>
                <button
                  type="button"
                  className="cursor-pointer rounded-lg border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                >
                  导出 Token 清单
                </button>
                <button
                  type="button"
                  className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  查看切片日志
                </button>
              </div>
            </article>

            {/* Right: Data Table + Code Snippet */}
            <div className="flex flex-col gap-4 lg:col-span-6">
              <div className="overflow-hidden rounded-xl border bg-card">
                <div className="flex items-center justify-between border-b px-4 py-2.5">
                  <span className="text-xs font-semibold text-foreground">排版参数对照表</span>
                  <span className="text-[11px] text-muted-foreground">3 项基准配置</span>
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="border-b bg-muted/40 text-[11px] text-muted-foreground">
                    <tr>
                      <th className="px-4 py-2 font-medium">场景</th>
                      <th className="px-3 py-2 font-medium">推荐字重</th>
                      <th className="px-3 py-2 font-medium">字号 / 行高</th>
                      <th className="px-4 py-2 text-right font-medium">字距</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    <tr>
                      <td className="px-4 py-2.5 font-medium">页面主标题 H1</td>
                      <td className="px-3 py-2.5">700 Bold</td>
                      <td className="px-3 py-2.5 font-mono tabular-nums">32px / 1.25</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">-0.02em</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">交互按钮与导航</td>
                      <td className="px-3 py-2.5">500 Medium</td>
                      <td className="px-3 py-2.5 font-mono tabular-nums">14px / 1.40</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">0em</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-medium">长段落说明正文</td>
                      <td className="px-3 py-2.5">400 Regular</td>
                      <td className="px-3 py-2.5 font-mono tabular-nums">15px / 1.75</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums">0.01em</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex-1 rounded-xl border bg-neutral-950 p-4 text-neutral-100 dark:bg-neutral-900">
                <div className="mb-2 flex items-center justify-between text-[11px] text-neutral-400">
                  <span>TSX 局部字体引入示例</span>
                  <span className="font-mono">Typography.tsx</span>
                </div>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-neutral-200">
                  <code>{`import "@fontsource-variable/noto-sans-sc";

// 在容器内局部指定，避免污染全局样式
export const ChineseCard = () => (
  <section style={{ fontFamily: "'Noto Sans SC Variable', sans-serif" }}>
    <h2 style={{ fontWeight: 700 }}>思源黑体 · 全字重平滑过渡</h2>
    <p style={{ fontWeight: 400 }}>按 unicode-range 切片加载，零外部请求。</p>
  </section>
);`}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {tab === "playground" && (
          <div className="flex h-full flex-col gap-4 p-5">
            {/* Controls Bar */}
            <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-muted/25 px-4 py-3 text-xs">
              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">字重</span>
                <input
                  type="range"
                  min={100}
                  max={900}
                  step={10}
                  value={playWeight}
                  onChange={(e) => setPlayWeight(Number(e.target.value))}
                  className="w-24 cursor-pointer accent-foreground"
                />
                <span className="w-8 font-mono tabular-nums">{playWeight}</span>
              </label>

              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">字号</span>
                <input
                  type="range"
                  min={12}
                  max={56}
                  value={playSize}
                  onChange={(e) => setPlaySize(Number(e.target.value))}
                  className="w-24 cursor-pointer accent-foreground"
                />
                <span className="w-10 font-mono tabular-nums">{playSize}px</span>
              </label>

              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">字距</span>
                <input
                  type="range"
                  min={-0.04}
                  max={0.16}
                  step={0.01}
                  value={playTracking}
                  onChange={(e) => setPlayTracking(Number(e.target.value))}
                  className="w-20 cursor-pointer accent-foreground"
                />
                <span className="w-12 font-mono tabular-nums">{playTracking.toFixed(2)}em</span>
              </label>

              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">行高</span>
                <input
                  type="range"
                  min={1.1}
                  max={2.2}
                  step={0.05}
                  value={playLeading}
                  onChange={(e) => setPlayLeading(Number(e.target.value))}
                  className="w-20 cursor-pointer accent-foreground"
                />
                <span className="w-9 font-mono tabular-nums">{playLeading.toFixed(2)}</span>
              </label>

              <div className="ml-auto flex flex-wrap items-center gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setSampleText(p.text)}
                    className="cursor-pointer rounded-md border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                  >
                    {p.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setPlayWeight(500);
                    setPlaySize(24);
                    setPlayTracking(0);
                    setPlayLeading(1.65);
                    setSampleText(PRESETS[0].text);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border bg-background px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground"
                  title="重置参数"
                >
                  <RotateCcw className="size-3" />
                  重置
                </button>
              </div>
            </div>

            {/* Editable Canvas */}
            <textarea
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              aria-label="思源黑体试打输入框"
              className="min-h-0 flex-1 resize-none rounded-xl border bg-card p-5 text-foreground outline-none focus:border-foreground/40"
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: playWeight,
                fontSize: `${playSize}px`,
                letterSpacing: `${playTracking}em`,
                lineHeight: playLeading,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
