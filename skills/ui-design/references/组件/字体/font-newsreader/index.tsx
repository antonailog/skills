// 来源：https://fonts.google.com/specimen/Newsreader ｜ 许可证：SIL OFL 1.1（@fontsource-variable/newsreader@5.3.0）
// 移植说明：自建 1500×560 屏幕长文衬线样张框；加载 opsz.css / opsz-italic.css 解锁 opsz 6–72 光学尺寸与真斜体，仅作用于 Demo 容器内。

import { useState, type CSSProperties } from "react";
import { Bookmark, Check, Copy, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./fonts";

const FONT_FAMILY = "'Newsreader Variable', serif";
const SANS_FALLBACK = "ui-sans-serif, system-ui, -apple-system, sans-serif";
const MONO_FALLBACK = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const VIEWS = [
  { key: "reader", label: "长文阅读与旁注" },
  { key: "opsz", label: "光学尺寸与字重" },
  { key: "specimen", label: "综合样张与表格" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

const WEIGHTS = [200, 300, 400, 500, 600, 700, 800] as const;

const CITATIONS = [
  { year: "2026", source: "The Atlantic — Typography on Glass", opsz: "16pt", share: "41.2%" },
  { year: "2025", source: "Production Type — Newsreader Specimen", opsz: "14pt", share: "34.8%" },
  { year: "2024", source: "Journal of Screen Reading", opsz: "12pt", share: "24.0%" },
];

export default function FontNewsreaderDemo() {
  const [view, setView] = useState<ViewKey>("reader");
  const [sampleText, setSampleText] = useState("Built for thoughtful long-form reading on screen — 屏幕长文衬线标杆");
  const [wght, setWght] = useState(400);
  const [opsz, setOpsz] = useState(24);
  const [bodySize, setBodySize] = useState(16);
  const [italic, setItalic] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);

  const heroStyle: CSSProperties = {
    fontWeight: wght,
    fontStyle: italic ? "italic" : "normal",
    fontOpticalSizing: "none",
    fontVariationSettings: `"opsz" ${opsz}`,
  };

  const resetControls = () => {
    setSampleText("Built for thoughtful long-form reading on screen — 屏幕长文衬线标杆");
    setWght(400);
    setOpsz(24);
    setBodySize(16);
    setItalic(false);
  };

  const copyCss = async () => {
    try {
      await navigator.clipboard.writeText(`font-family: ${FONT_FAMILY};\nfont-optical-sizing: auto;`);
    } catch {
      // Clipboard may be unavailable
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground"
      style={{ fontFamily: FONT_FAMILY }}
    >
      {/* Top toolbar */}
      <header
        className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-2"
        style={{ fontFamily: SANS_FALLBACK }}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex size-6 items-center justify-center rounded-md bg-stone-900 text-sm font-medium italic text-stone-50 dark:bg-stone-100 dark:text-stone-950"
              style={{ fontFamily: FONT_FAMILY }}
            >
              N
            </span>
            <div className="leading-tight">
              <div className="text-xs font-semibold">Newsreader Variable</div>
              <div className="text-[11px] text-muted-foreground">Production Type · wght 200–800 · opsz 6–72</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Newsreader 样张视图" />
        </div>

        <div className="flex items-center gap-1.5">
          <div className="hidden items-center gap-1 rounded-md border bg-background px-2 py-0.5 text-[11px] sm:flex">
            <span className="text-muted-foreground">正文字号</span>
            {[15, 16, 18].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setBodySize(sz)}
                className={cn(
                  "cursor-pointer rounded px-1.5 py-0.5 font-medium tabular-nums transition-colors",
                  bodySize === sz ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {sz}px
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setItalic((v) => !v)}
            aria-pressed={italic}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center rounded-md border px-2.5 text-xs font-medium transition-colors",
              italic
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:bg-muted",
            )}
          >
            <span className="italic" style={{ fontFamily: FONT_FAMILY }}>
              Italic
            </span>
          </button>
          <button
            type="button"
            onClick={resetControls}
            title="重置参数"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={copyCss}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
          >
            {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5 text-muted-foreground" />}
            {copied ? "已复制" : "CSS"}
          </button>
        </div>
      </header>

      {/* Main body */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {view === "reader" && (
          <div className="grid h-full grid-cols-12 gap-5 rounded-lg border bg-card p-5">
            {/* Main 65ch long-form editorial column */}
            <article className="col-span-8 flex flex-col justify-between border-r pr-6">
              <div className="max-w-[65ch] space-y-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="italic">Essays on Digital Craft · Vol. IX</span>
                  <span style={{ fontFamily: SANS_FALLBACK }} className="text-[11px] tabular-nums">
                    65ch · line-height 1.65 · {bodySize}px
                  </span>
                </div>

                <h1
                  className="text-[34px] leading-[1.12] font-medium tracking-[-0.02em]"
                  style={{
                    fontOpticalSizing: "none",
                    fontVariationSettings: '"opsz" 60',
                    fontStyle: italic ? "italic" : "normal",
                  }}
                >
                  The Quiet Architecture of <span className="italic">Screen-First</span> Editorial Typography
                </h1>

                <p
                  className="leading-[1.65] text-foreground/92"
                  style={{
                    fontSize: bodySize,
                    fontOpticalSizing: "none",
                    fontVariationSettings: `"opsz" ${Math.min(bodySize, 18)}`,
                  }}
                >
                  Designed by Production Type specifically for continuous reading on luminous screens,{" "}
                  <em className="italic">Newsreader</em> adapts its stroke contrast automatically across optical sizes. At{" "}
                  <strong className="font-semibold">14–18px</strong>, serifs remain sturdy and open; at display scale,
                  hairlines sharpen into an unmistakable journalistic voice.
                </p>

                <p
                  className="leading-[1.7] text-foreground/85"
                  style={{
                    fontSize: Math.max(14, bodySize - 1),
                    fontOpticalSizing: "none",
                    fontVariationSettings: '"opsz" 14',
                  }}
                >
                  屏幕长文阅读最怕细笔画在普通显示器上发虚。Newsreader 通过 6–72pt 光学尺寸轴，让小号正文稳重不糊眼、大号标题纤巧克制；搭配中文宋体或思源宋体排调研报告、深度专栏与读书笔记，节奏极其从容。
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between border-t pt-3" style={{ fontFamily: SANS_FALLBACK }}>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBookmarked((b) => !b)}
                    className={cn(
                      "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors",
                      bookmarked
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background text-foreground hover:bg-muted",
                    )}
                  >
                    <Bookmark className="size-3.5" />
                    {bookmarked ? "已加入书签" : "收藏文章"}
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-7 items-center rounded-md border px-2.5 text-xs font-medium text-muted-foreground"
                  >
                    导出阅读稿
                  </button>
                </div>
                <span className="text-[11px] text-muted-foreground">0123456789 · “中文引号” · — § †</span>
              </div>
            </article>

            {/* Right margin notes (旁注) + true italic book titles + code */}
            <aside className="col-span-4 flex flex-col justify-between gap-3">
              <div className="space-y-2.5">
                <div
                  className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                  style={{ fontFamily: SANS_FALLBACK }}
                >
                  True Italic · 书名与旁注
                </div>
                <div className="rounded-md border bg-muted/25 p-3">
                  <p className="text-[15px] leading-[1.55] italic">
                    “A serif built for the daily rhythm of journalism — crisp in the headline, effortless at paragraph five
                    hundred.”
                  </p>
                  <div className="mt-1.5 text-xs text-muted-foreground">
                    — Quoted in <span className="italic text-foreground">The Elements of Screen Reading</span>, p. 142
                  </div>
                </div>
                <div className="border-l-2 border-foreground/30 pl-3 text-[13px] leading-[1.6] text-muted-foreground">
                  <span className="font-semibold text-foreground">旁注 ①：</span>
                  真斜体（True Italic）并非机械倾斜，注意小写 <em className="text-foreground italic">a、e、f、g</em>{" "}
                  的书写体造型变化。
                </div>
              </div>

              <div className="space-y-2">
                <div className="rounded-md border bg-card p-3">
                  <div className="mb-1.5 text-[11px] font-semibold" style={{ fontFamily: SANS_FALLBACK }}>
                    opsz 6 vs opsz 72 微距对比
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[10px] text-muted-foreground" style={{ fontFamily: SANS_FALLBACK }}>
                        opsz 6
                      </span>
                      <span
                        className="text-[22px] leading-none"
                        style={{ fontOpticalSizing: "none", fontVariationSettings: '"opsz" 6' }}
                      >
                        Editorial 1894
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[10px] text-muted-foreground" style={{ fontFamily: SANS_FALLBACK }}>
                        opsz 72
                      </span>
                      <span
                        className="text-[22px] leading-none"
                        style={{ fontOpticalSizing: "none", fontVariationSettings: '"opsz" 72' }}
                      >
                        Editorial 1894
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-md border bg-muted/40 px-3 py-2 text-[11px]">
                  <code className="block truncate" style={{ fontFamily: MONO_FALLBACK }}>
                    font-family: &apos;Newsreader Variable&apos;, serif;
                  </code>
                </div>
              </div>
            </aside>
          </div>
        )}

        {view === "opsz" && (
          <div className="grid h-full grid-cols-12 gap-4">
            {/* Left: Interactive opsz & wght sandbox */}
            <div className="col-span-6 flex flex-col justify-between gap-3 rounded-lg border bg-card p-4">
              <div className="space-y-2.5">
                <div
                  className="flex items-center justify-between text-[11px] text-muted-foreground"
                  style={{ fontFamily: SANS_FALLBACK }}
                >
                  <span>OPTICAL SIZE SANDBOX · 拖动观察笔画粗细反差</span>
                  <span className="tabular-nums">
                    wght {wght} · opsz {opsz}pt
                  </span>
                </div>
                <input
                  type="text"
                  aria-label="编辑 Newsreader 试打文本"
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value)}
                  style={heroStyle}
                  className="w-full rounded-md border border-transparent bg-transparent px-1 py-0.5 text-[30px] leading-[1.18] text-foreground outline-none hover:border-border focus:border-ring focus:bg-muted/30"
                />

                <div
                  className="grid grid-cols-2 gap-4 rounded-md border bg-muted/30 p-3"
                  style={{ fontFamily: SANS_FALLBACK }}
                >
                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-muted-foreground">Weight (200–800)</span>
                      <span className="font-semibold tabular-nums">{wght}</span>
                    </div>
                    <input
                      type="range"
                      min={200}
                      max={800}
                      step={10}
                      value={wght}
                      onChange={(e) => setWght(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-foreground"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-muted-foreground">Optical Size (6–72)</span>
                      <span className="font-semibold tabular-nums">{opsz}pt</span>
                    </div>
                    <input
                      type="range"
                      min={6}
                      max={72}
                      step={1}
                      value={opsz}
                      onChange={(e) => setOpsz(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-foreground"
                    />
                  </label>
                </div>
              </div>

              {/* 3-stop optical comparison */}
              <div className="space-y-2 border-t pt-3">
                {[
                  { pt: 6, note: "6pt 脚注/小字：笔画厚实、字距舒展" },
                  { pt: 16, note: "16pt 长文正文：均衡灰度与清晰衬线" },
                  { pt: 72, note: "72pt 大标题：高对比纤细发丝线" },
                ].map((item) => (
                  <div key={item.pt} className="rounded border bg-muted/20 px-3 py-1.5">
                    <div className="text-[10.5px] text-muted-foreground" style={{ fontFamily: SANS_FALLBACK }}>
                      {item.note}
                    </div>
                    <div
                      className="truncate text-[26px] leading-tight"
                      style={{
                        fontWeight: wght,
                        fontStyle: italic ? "italic" : "normal",
                        fontOpticalSizing: "none",
                        fontVariationSettings: `"opsz" ${item.pt}`,
                      }}
                    >
                      Hamburgefonstiv — 2026 Report
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Weight 200-800 ramp */}
            <div className="col-span-6 flex flex-col justify-between rounded-lg border bg-card p-4">
              <div>
                <div
                  className="mb-2.5 flex items-center justify-between text-xs font-semibold"
                  style={{ fontFamily: SANS_FALLBACK }}
                >
                  <span>字重阶梯 200 – 800（正体 / 真斜体）</span>
                  <span className="text-[11px] font-normal text-muted-foreground">opsz {opsz}pt</span>
                </div>
                <div className="space-y-2">
                  {WEIGHTS.map((w) => (
                    <div key={w} className="flex items-baseline gap-3 border-b border-border/50 pb-1.5 last:border-b-0">
                      <span
                        className="w-8 shrink-0 text-[11px] text-muted-foreground tabular-nums"
                        style={{ fontFamily: SANS_FALLBACK }}
                      >
                        {w}
                      </span>
                      <span
                        className="min-w-0 flex-1 truncate text-[18px]"
                        style={{
                          fontWeight: w,
                          fontStyle: italic ? "italic" : "normal",
                          fontOpticalSizing: "none",
                          fontVariationSettings: `"opsz" ${opsz}`,
                        }}
                      >
                        Newsreader Editorial Serif — 理性克制的屏幕衬线
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t pt-2 text-xs italic text-muted-foreground">
                a b c d e f g h i j k l m n o p q r s t u v w x y z · 0123456789
              </div>
            </div>
          </div>
        )}

        {view === "specimen" && (
          <div className="grid h-full grid-cols-12 gap-4">
            <div className="col-span-7 flex flex-col justify-between rounded-lg border bg-card p-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold" style={{ fontFamily: SANS_FALLBACK }}>
                  字号阶梯与中英混排
                </div>
                {[
                  { tag: "42px · opsz 60", size: 42, opszVal: 60, w: 500, text: "Sunday Financial Review" },
                  { tag: "26px · opsz 32 · Italic", size: 26, opszVal: 32, w: 400, it: true, text: "Notes on modern editorial journalism" },
                  { tag: "18px · opsz 18", size: 18, opszVal: 18, w: 500, text: "深度调研报告副标题 · Quarterly Briefing" },
                  { tag: "15px · opsz 14", size: 15, opszVal: 14, w: 400, text: "在 14–17px 的阅读黄金区间，Newsreader 的衬线与中文宋体拥有相似的灰度节奏。" },
                  { tag: "12px · opsz 8", size: 12, opszVal: 8, w: 400, text: "FOOTNOTE 01 — Published November 25, 2026 · Figures in USD ($1,420.50)." },
                ].map((s) => (
                  <div key={s.tag} className="border-b border-border/50 pb-2 last:border-b-0">
                    <div className="text-[10px] text-muted-foreground" style={{ fontFamily: SANS_FALLBACK }}>
                      {s.tag}
                    </div>
                    <div
                      className="truncate leading-tight"
                      style={{
                        fontSize: s.size,
                        fontWeight: s.w,
                        fontStyle: s.it ? "italic" : "normal",
                        fontOpticalSizing: "none",
                        fontVariationSettings: `"opsz" ${s.opszVal}`,
                      }}
                    >
                      {s.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-5 flex flex-col justify-between gap-3">
              <div className="flex-1 rounded-lg border bg-card p-4">
                <div className="mb-2 text-xs font-semibold" style={{ fontFamily: SANS_FALLBACK }}>
                  参考文献与数据表
                </div>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b text-[10.5px] text-muted-foreground" style={{ fontFamily: SANS_FALLBACK }}>
                      <th className="pb-1.5 font-medium">Year</th>
                      <th className="pb-1.5 font-medium">Reference</th>
                      <th className="pb-1.5 text-right font-medium">Share</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {CITATIONS.map((c) => (
                      <tr key={c.source}>
                        <td className="py-2 tabular-nums text-muted-foreground">{c.year}</td>
                        <td className="py-2 italic">{c.source}</td>
                        <td className="py-2 text-right font-semibold tabular-nums">{c.share}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-lg border bg-muted/40 p-3">
                <div className="mb-1 text-[10.5px] text-muted-foreground" style={{ fontFamily: SANS_FALLBACK }}>
                  引入方式（离线 Fontsource）
                </div>
                <pre className="overflow-x-auto text-[11px] leading-relaxed" style={{ fontFamily: MONO_FALLBACK }}>
{`import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/newsreader/opsz-italic.css';`}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
