// 来源：https://github.com/TrionesType/zhuque | 许可证：SIL OFL 1.1（字体本体，西文含 Alegreya）/ MIT（@chinese-fonts/zqfs 切片包）
// 朱雀仿宋（Zhuque Fangsong）交互式样张卡：展示开源现代仿宋在文学标题、书评引文、诗词目录、内置 Alegreya 西文混排及界面片段中的书卷气质。

import "./fonts";
import { useState } from "react";
import { Bookmark, Check, Copy, Feather, Moon, RotateCcw, Sun } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

const FONT_FAMILY = "'Zhuque Fangsong (technical preview)', serif";

const TABS = [
  { key: "overview", label: "综合样张" },
  { key: "literary", label: "诗词与目录" },
  { key: "scale", label: "字阶与西文混排" },
  { key: "playground", label: "实时试打" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const TOC_ITEMS = [
  { ch: "卷一", title: "仿宋源流与铅活字风骨", page: "012" },
  { ch: "卷二", title: "撇捺顿笔间的书卷气息", page: "048" },
  { ch: "卷三", title: "Alegreya 与汉字的中西混排", page: "089" },
  { ch: "卷四", title: "数字阅读中的行距与留白", page: "126" },
];

const PRESETS = [
  {
    label: "文学书评引文",
    text: "“仿宋体的妙处，在于既有楷书起笔收锋的骨力，又不失宋体的秀挺整齐。”在电子阅读器与书评专栏里，朱雀仿宋自带一缕清雅纸香。",
  },
  {
    label: "古诗词排版",
    text: "《山居秋暝》· 王维\n空山新雨后，天气晚来秋。\n明月松间照，清泉石上流。\n竹喧归浣女，莲动下渔舟。",
  },
  {
    label: "中西混排（内置 Alegreya）",
    text: "Zhuque Fangsong embeds Alegreya (SIL OFL 1.1) for Latin glyphs: 在 18px 引文与目录里，The Quick Brown Fox 与「朱雀仿宋」2026 年版自然融合，无需额外配西文字体。",
  },
];

export default function FontZhuqueFangsongDemo() {
  const [tab, setTab] = useState<TabKey>("overview");
  const [inkMode, setInkMode] = useState(false);
  const [heroSize, setHeroSize] = useState(38);
  const [copied, setCopied] = useState(false);
  const [showNote, setShowNote] = useState(true);
  const [savedQuote, setSavedQuote] = useState(false);

  // Playground state
  const [sampleText, setSampleText] = useState(PRESETS[0].text);
  const [playSize, setPlaySize] = useState(22);
  const [playLeading, setPlayLeading] = useState(1.95);
  const [playTracking, setPlayTracking] = useState(0.03);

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
            className="inline-flex size-5 items-center justify-center rounded border border-red-700/40 bg-red-700/10 text-[11px] font-medium text-red-700 dark:border-red-400/40 dark:text-red-300"
            style={{ fontFamily: FONT_FAMILY }}
          >
            朱
          </span>
          <span className="text-sm font-semibold text-foreground" style={{ fontFamily: FONT_FAMILY }}>
            朱雀仿宋 · Zhuque Fangsong
          </span>
          <span className="hidden rounded-md border bg-background px-2 py-0.5 text-[11px] text-muted-foreground sm:inline-flex">
            Regular 400 · 内嵌 Alegreya 西文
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
            onClick={() => setInkMode((v) => !v)}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            title="切换宣纸底与墨色底"
          >
            {inkMode ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
            <span className="hidden sm:inline">{inkMode ? "宣纸底" : "深墨夜读"}</span>
          </button>
          <VariantTabs items={TABS} value={tab} onChange={setTab} ariaLabel="朱雀仿宋样张视图" />
        </div>
      </header>

      {/* Main Content */}
      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto transition-colors",
          inkMode
            ? "bg-[#181615] text-[#ebe5db]"
            : "bg-[#fbf9f5] text-[#1f1c18] dark:bg-neutral-950 dark:text-neutral-100",
        )}
        style={{ fontFamily: FONT_FAMILY }}
      >
        {tab === "overview" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Literary Feature Headline + Blockquote + Numerals */}
            <div className="flex flex-col justify-between gap-4 p-5 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 font-sans text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-red-700/12 px-2 py-0.5 text-[11px] font-medium text-red-800 dark:bg-red-500/15 dark:text-red-300">
                      璇玑造字 TrionesType · SIL OFL 1.1
                    </span>
                    <span className="opacity-65">开源现代仿宋</span>
                  </div>
                  <label className="flex items-center gap-2 opacity-75">
                    <span>标题字号</span>
                    <input
                      type="range"
                      min={28}
                      max={48}
                      value={heroSize}
                      onChange={(e) => setHeroSize(Number(e.target.value))}
                      className="h-1.5 w-24 cursor-pointer accent-red-700"
                    />
                    <span className="w-10 font-mono tabular-nums">{heroSize}px</span>
                  </label>
                </div>

                <h1
                  className="leading-[1.28] tracking-[0.02em]"
                  style={{ fontSize: `${heroSize}px` }}
                >
                  瘦劲清秀，纸上生风
                  <span className="mt-1 block text-[0.52em] opacity-75">
                    Zhuque Fangsong · Literary Chinese &amp; Alegreya Latin
                  </span>
                </h1>

                <blockquote
                  className={cn(
                    "border-l-2 border-red-700/70 py-1 pl-4 text-[17px] leading-[1.85]",
                    inkMode ? "text-[#e5ddd0]" : "text-current/90",
                  )}
                >
                  朱雀仿宋填补了「宋黑仿楷」开源字库中仿宋体的长期空白：笔画纤挺匀称、起收保留楷意顿笔，自带书卷与人文气息，做书评引语、诗词注疏与文化专题页极具格调。
                </blockquote>
              </div>

              {/* Embedded Alegreya + Numerals & Punctuation */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div
                  className={cn(
                    "rounded-lg border p-3",
                    inkMode ? "border-stone-800 bg-stone-900/60" : "border-stone-200/90 bg-white/75 dark:border-neutral-800 dark:bg-neutral-900/60",
                  )}
                >
                  <div className="mb-1 font-sans text-[11px] opacity-65">数字与典籍标点</div>
                  <div className="text-[19px] tracking-wider tabular-nums">
                    0123456789 · 二〇二六
                  </div>
                  <div className="mt-1 text-sm opacity-80">
                    《朱雀集》「仿宋风骨」『卷一』——……！？：；
                  </div>
                </div>

                <div
                  className={cn(
                    "rounded-lg border p-3",
                    inkMode ? "border-stone-800 bg-stone-900/60" : "border-stone-200/90 bg-white/75 dark:border-neutral-800 dark:bg-neutral-900/60",
                  )}
                >
                  <div className="mb-1 font-sans text-[11px] opacity-65">内嵌 Alegreya 西文混排</div>
                  <div className="text-[17px] leading-snug">
                    Alegreya Serif &amp; 汉字混排 18px
                  </div>
                  <div className="mt-1 text-xs opacity-75">
                    Aa Bb Cc Dd Ee Ff Gg · Humanities &amp; Poetics 2026
                  </div>
                </div>
              </div>
            </div>

            {/* Right: UI Fragment (Book Catalog Table, Buttons, Usage Note, Code) */}
            <div
              className={cn(
                "flex flex-col justify-between gap-3.5 p-5 lg:col-span-5",
                inkMode ? "bg-stone-900/35" : "bg-stone-100/50 dark:bg-neutral-900/40",
              )}
            >
              <div className="space-y-3">
                {/* Action Row */}
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm">
                    <Feather className="size-3.5 text-red-700 dark:text-red-400" />
                    书摘与卷目样张
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSavedQuote((v) => !v)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-xs transition-colors",
                        savedQuote
                          ? "border-red-700 bg-red-700 text-white"
                          : inkMode
                            ? "border-stone-700 bg-stone-900 text-stone-200"
                            : "bg-white text-stone-800 hover:bg-stone-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
                      )}
                    >
                      <Bookmark className="size-3" />
                      {savedQuote ? "已收书签" : "摘录此句"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("literary")}
                      className="cursor-pointer rounded-md bg-stone-900 px-2.5 py-1 text-xs text-stone-50 hover:opacity-90 dark:bg-stone-100 dark:text-stone-950"
                    >
                      展开全卷
                    </button>
                  </div>
                </div>

                {/* Edition Table */}
                <div
                  className={cn(
                    "overflow-hidden rounded-lg border",
                    inkMode ? "border-stone-800 bg-stone-900/70" : "border-stone-200/90 bg-white dark:border-neutral-800 dark:bg-neutral-900",
                  )}
                >
                  <table className="w-full text-left text-xs">
                    <thead
                      className={cn(
                        "border-b font-sans text-[11px] opacity-70",
                        inkMode ? "border-stone-800 bg-stone-950/50" : "bg-stone-50 dark:border-neutral-800 dark:bg-neutral-800/50",
                      )}
                    >
                      <tr>
                        <th className="px-3 py-2">卷次</th>
                        <th className="px-2 py-2">篇目</th>
                        <th className="px-3 py-2 text-right">页码</th>
                      </tr>
                    </thead>
                    <tbody className={cn("divide-y", inkMode ? "divide-stone-800" : "divide-stone-200/70 dark:divide-neutral-800")}>
                      {TOC_ITEMS.slice(0, 3).map((item) => (
                        <tr key={item.ch}>
                          <td className="px-3 py-2 text-red-700 dark:text-red-400">{item.ch}</td>
                          <td className="px-2 py-2 text-[13.5px]">{item.title}</td>
                          <td className="px-3 py-2 text-right font-mono text-[11px] opacity-70 tabular-nums">
                            P.{item.page}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Single-weight Usage Tip */}
                <div className="rounded-lg border border-red-700/25 bg-red-700/6 px-3 py-2 font-sans text-[11.5px] leading-relaxed opacity-90">
                  <strong className="font-semibold text-red-800 dark:text-red-300">选型建议：</strong>
                  仅含 Regular 400 单字重，最适合 16–20px 阅读正文、引文块、诗词批注与人文标题；不建议用于需要多档加粗的密集 B 端表格。
                </div>
              </div>

              {/* Code Snippet */}
              <div className="rounded-lg border border-stone-800 bg-neutral-950 p-3 text-neutral-100">
                <div className="mb-1 flex items-center justify-between font-sans text-[10px] text-neutral-400">
                  <span>CSS 字体声明（来自 @chinese-fonts/zqfs）</span>
                  <span className="font-mono">quote.css</span>
                </div>
                <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-neutral-200">
                  <code>{`font-family: 'Zhuque Fangsong (technical preview)', serif;`}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {tab === "literary" && (
          <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12">
            {/* Left: Classical Poetry + Commentary */}
            <div
              className={cn(
                "flex flex-col justify-between rounded-xl border p-5 lg:col-span-6",
                inkMode ? "border-stone-800 bg-stone-900/50" : "border-stone-200/90 bg-white dark:border-neutral-800 dark:bg-neutral-900/60",
              )}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs tracking-[0.25em] text-red-700 dark:text-red-400">
                      唐诗选读 · 五言律诗
                    </div>
                    <h2 className="mt-1 text-3xl tracking-wider">山居秋暝</h2>
                  </div>
                  <span className="rounded border border-red-700/40 px-2 py-0.5 text-xs text-red-700 dark:text-red-300">
                    王维
                  </span>
                </div>

                <div className="space-y-2 border-y border-dashed py-4 text-[21px] leading-[1.9] tracking-[0.08em]">
                  <p>空山新雨后，天气晚来秋。</p>
                  <p>明月松间照，清泉石上流。</p>
                  <p>竹喧归浣女，莲动下渔舟。</p>
                  <p>随意春芳歇，王孙自可留。</p>
                </div>

                {showNote && (
                  <p className="text-[14.5px] leading-[1.85] opacity-80">
                    【按】仿宋体横画略微右上仰的笔势，使诗句在横排时亦具行云流水之韵；辅以适当字距（0.08em），静气自生。
                  </p>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between pt-2 font-sans text-xs">
                <button
                  type="button"
                  onClick={() => setShowNote((v) => !v)}
                  className="cursor-pointer rounded-md border px-2.5 py-1 hover:bg-muted/40"
                >
                  {showNote ? "隐藏笺注" : "显示笺注"}
                </button>
                <span className="opacity-60">字号 21px · 行高 1.9</span>
              </div>
            </div>

            {/* Right: Book Table of Contents & Review Quote */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-6">
              <div
                className={cn(
                  "rounded-xl border p-5",
                  inkMode ? "border-stone-800 bg-stone-900/50" : "border-stone-200/90 bg-white dark:border-neutral-800 dark:bg-neutral-900/60",
                )}
              >
                <div className="mb-3 flex items-baseline justify-between border-b pb-2">
                  <h3 className="text-xl tracking-widest">目 录</h3>
                  <span className="text-xs italic opacity-65">Table of Contents · 2026</span>
                </div>
                <ol className="space-y-3">
                  {TOC_ITEMS.map((item) => (
                    <li key={item.ch} className="flex items-baseline gap-2 text-[16px]">
                      <span className="shrink-0 text-sm text-red-700 dark:text-red-400">
                        {item.ch}
                      </span>
                      <span className="shrink-0">{item.title}</span>
                      <span className="mx-1 flex-1 border-b border-dotted border-current/30" />
                      <span className="shrink-0 font-mono text-xs opacity-70 tabular-nums">
                        {item.page}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div
                className={cn(
                  "rounded-xl border p-5",
                  inkMode ? "border-stone-800 bg-stone-900/50" : "border-stone-200/90 bg-white dark:border-neutral-800 dark:bg-neutral-900/60",
                )}
              >
                <div className="mb-1.5 text-xs tracking-widest opacity-65">书评摘录 · BOOK REVIEW</div>
                <p className="text-[16.5px] leading-[1.9] opacity-90">
                  “相比传统公文仿宋的拘谨，朱雀仿宋把字怀放得更舒展。在 <span className="underline decoration-red-700/40 underline-offset-4">16px 至 20px</span> 的阅读区间里，连同西文 Alegreya 一并排印，既有旧书的温雅，又有现代网页的清晰。”
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === "scale" && (
          <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-7">
              <div className="flex items-center justify-between border-b pb-2 font-sans">
                <h2 className="text-xs font-semibold tracking-wider opacity-70 uppercase">
                  14px–48px 字号阶梯（Regular 400）
                </h2>
                <span className="text-[11px] opacity-65">推荐正文 16–20px / 标题 32–48px</span>
              </div>
              <div
                className={cn(
                  "divide-y rounded-xl border",
                  inkMode
                    ? "divide-stone-800 border-stone-800 bg-stone-900/50"
                    : "divide-stone-200/80 border-stone-200/90 bg-white dark:divide-neutral-800 dark:border-neutral-800 dark:bg-neutral-900/60",
                )}
              >
                {[
                  { px: 44, text: "朱雀仿宋 · 文心雕龙" },
                  { px: 32, text: "文学专题与书香专栏主标题" },
                  { px: 22, text: "引文块与章节导语 · Literary Quote" },
                  { px: 18, text: "最佳长文阅读字号：瘦劲清秀，自带楷意顿笔。" },
                  { px: 15, text: "书评正文与中西混排：Zhuque Fangsong + Alegreya 2026。" },
                  { px: 13, text: "脚注与出处说明：璇玑造字 TrionesType · SIL Open Font License 1.1" },
                ].map((r) => (
                  <div key={r.px} className="flex items-baseline gap-3 px-4 py-2.5">
                    <span className="w-12 shrink-0 font-mono text-[11px] opacity-60">{r.px}px</span>
                    <div className="min-w-0 flex-1 truncate leading-snug" style={{ fontSize: r.px }}>
                      {r.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div
                className={cn(
                  "rounded-xl border p-4",
                  inkMode ? "border-stone-800 bg-stone-900/50" : "border-stone-200/90 bg-white dark:border-neutral-800 dark:bg-neutral-900/60",
                )}
              >
                <div className="mb-2 font-sans text-xs font-semibold opacity-70">
                  内嵌 Alegreya 西文字符集对照
                </div>
                <div className="text-xl leading-relaxed">
                  ABCDEFGHIJKLMNOPQRSTUVWXYZ
                  <br />
                  abcdefghijklmnopqrstuvwxyz
                </div>
                <div className="mt-2 border-t pt-2 text-lg leading-relaxed">
                  人文书香 Humanities · 卷一 Chapter I · 1924–2026
                </div>
              </div>

              <div
                className={cn(
                  "rounded-xl border p-4",
                  inkMode ? "border-stone-800 bg-stone-900/50" : "border-stone-200/90 bg-white dark:border-neutral-800 dark:bg-neutral-900/60",
                )}
              >
                <div className="mb-1.5 font-sans text-xs font-semibold opacity-70">数字与传统标点</div>
                <div className="text-xl tracking-wider tabular-nums">0123456789 · ¥$€%</div>
                <div className="mt-1 text-base leading-relaxed opacity-85">
                  《》〈〉「」『』【】（）——……！？：；、。·
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "playground" && (
          <div className="flex h-full flex-col gap-4 p-5">
            <div
              className={cn(
                "flex flex-wrap items-center gap-4 rounded-xl border px-4 py-3 font-sans text-xs",
                inkMode ? "border-stone-800 bg-stone-900/60" : "border-stone-200 bg-white/80 dark:border-neutral-800 dark:bg-neutral-900",
              )}
            >
              <label className="flex items-center gap-2">
                <span className="opacity-70">字号</span>
                <input
                  type="range"
                  min={14}
                  max={52}
                  value={playSize}
                  onChange={(e) => setPlaySize(Number(e.target.value))}
                  className="w-24 cursor-pointer accent-red-700"
                />
                <span className="w-10 font-mono tabular-nums">{playSize}px</span>
              </label>

              <label className="flex items-center gap-2">
                <span className="opacity-70">行高</span>
                <input
                  type="range"
                  min={1.45}
                  max={2.35}
                  step={0.05}
                  value={playLeading}
                  onChange={(e) => setPlayLeading(Number(e.target.value))}
                  className="w-20 cursor-pointer accent-red-700"
                />
                <span className="w-9 font-mono tabular-nums">{playLeading.toFixed(2)}</span>
              </label>

              <label className="flex items-center gap-2">
                <span className="opacity-70">字距</span>
                <input
                  type="range"
                  min={0}
                  max={0.16}
                  step={0.01}
                  value={playTracking}
                  onChange={(e) => setPlayTracking(Number(e.target.value))}
                  className="w-20 cursor-pointer accent-red-700"
                />
                <span className="w-12 font-mono tabular-nums">{playTracking.toFixed(2)}em</span>
              </label>

              <div className="ml-auto flex flex-wrap items-center gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setSampleText(p.text)}
                    className="cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-medium opacity-80 hover:opacity-100"
                  >
                    {p.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setPlaySize(22);
                    setPlayLeading(1.95);
                    setPlayTracking(0.03);
                    setSampleText(PRESETS[0].text);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[11px] opacity-80 hover:opacity-100"
                >
                  <RotateCcw className="size-3" />
                  重置
                </button>
              </div>
            </div>

            <textarea
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              aria-label="朱雀仿宋试打输入框"
              className={cn(
                "min-h-0 flex-1 resize-none rounded-xl border p-5 outline-none focus:border-red-700/50",
                inkMode
                  ? "border-stone-800 bg-stone-900/50 text-[#ebe5db]"
                  : "border-stone-200/90 bg-white text-[#1f1c18] dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100",
              )}
              style={{
                fontFamily: FONT_FAMILY,
                fontSize: `${playSize}px`,
                lineHeight: playLeading,
                letterSpacing: `${playTracking}em`,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
