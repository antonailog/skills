// 来源：https://fonts.google.com/specimen/Fraunces ｜ 许可证：SIL OFL 1.1（@fontsource-variable/fraunces@5.3.0）
// 移植说明：自建 1500×560 四轴可变字体样张框；引入 full.css / full-italic.css 解锁 wght / opsz / SOFT / WONK 全四轴，仅作用于 Demo 容器内。

import { useState, type CSSProperties } from "react";
import { BookOpen, Check, Copy, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./fonts";

const FONT_FAMILY = "'Fraunces Variable', serif";
const SANS_FALLBACK = "ui-sans-serif, system-ui, -apple-system, sans-serif";
const MONO_FALLBACK = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const VIEWS = [
  { key: "playground", label: "四轴互动样张" },
  { key: "presets", label: "轴向对比与字重" },
  { key: "editorial", label: "编辑部与品牌界面" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

const PRESETS = [
  { key: "classical", label: "古典锋利", wght: 500, opsz: 72, soft: 0, wonk: 0, italic: false },
  { key: "editorial", label: "编辑部暖调", wght: 600, opsz: 96, soft: 50, wonk: 1, italic: false },
  { key: "soft", label: "柔和软衬线", wght: 700, opsz: 120, soft: 100, wonk: 1, italic: false },
  { key: "calligraphic", label: "流动斜体", wght: 500, opsz: 110, soft: 80, wonk: 1, italic: true },
] as const;

const WEIGHTS = [100, 300, 400, 500, 600, 700, 800, 900] as const;

const ISSUE_TABLE = [
  { issue: "No. 42", title: "Craft & Softness", words: "4,820", date: "Nov 2026" },
  { issue: "No. 41", title: "Letters in Motion", words: "6,150", date: "Oct 2026" },
  { issue: "No. 40", title: "The Optical Scale", words: "5,390", date: "Sep 2026" },
];

export default function FontFrauncesDemo() {
  const [view, setView] = useState<ViewKey>("playground");
  const [sampleText, setSampleText] = useState("Soft serifs with warm, editorial soul — 复古软衬线大标题");
  const [wght, setWght] = useState(600);
  const [opsz, setOpsz] = useState(96);
  const [soft, setSoft] = useState(75);
  const [wonk, setWonk] = useState(1);
  const [italic, setItalic] = useState(false);
  const [copied, setCopied] = useState(false);

  const variationStr = `"wght" ${wght}, "opsz" ${opsz}, "SOFT" ${soft}, "WONK" ${wonk}`;

  const heroStyle: CSSProperties = {
    fontWeight: wght,
    fontStyle: italic ? "italic" : "normal",
    fontOpticalSizing: "none",
    fontVariationSettings: variationStr,
  };

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setWght(p.wght);
    setOpsz(p.opsz);
    setSoft(p.soft);
    setWonk(p.wonk);
    setItalic(p.italic);
  };

  const resetControls = () => {
    setSampleText("Soft serifs with warm, editorial soul — 复古软衬线大标题");
    setWght(600);
    setOpsz(96);
    setSoft(75);
    setWonk(1);
    setItalic(false);
  };

  const copyCss = async () => {
    try {
      await navigator.clipboard.writeText(
        `font-family: ${FONT_FAMILY};\nfont-variation-settings: ${variationStr};`,
      );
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
              className="inline-flex size-6 items-center justify-center rounded-md bg-amber-900 text-sm font-bold text-amber-50 dark:bg-amber-200 dark:text-amber-950"
              style={{ fontFamily: FONT_FAMILY, fontVariationSettings: '"SOFT" 100, "WONK" 1' }}
            >
              F
            </span>
            <div className="leading-tight">
              <div className="text-xs font-semibold">Fraunces Variable</div>
              <div className="text-[11px] text-muted-foreground">4 Axes: wght · opsz · SOFT · WONK</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Fraunces 样张视图" />
        </div>

        <div className="flex items-center gap-1.5">
          {PRESETS.map((p) => {
            const active = wght === p.wght && opsz === p.opsz && soft === p.soft && wonk === p.wonk && italic === p.italic;
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => applyPreset(p)}
                className={cn(
                  "hidden h-7 cursor-pointer items-center rounded-md border px-2 text-[11px] font-medium transition-colors lg:inline-flex",
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                {p.label}
              </button>
            );
          })}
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
            title="重置四轴"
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
        {view === "playground" && (
          <div className="grid h-full grid-cols-12 gap-4">
            {/* Left: Interactive 4-axis hero + sliders */}
            <div className="col-span-7 flex min-w-0 flex-col justify-between gap-3 rounded-lg border bg-card p-4">
              <div className="space-y-2">
                <div
                  className="flex items-center justify-between text-[11px] text-muted-foreground"
                  style={{ fontFamily: SANS_FALLBACK }}
                >
                  <span className="font-medium uppercase tracking-wider">4-Axis Variable Serif · 实时试打</span>
                  <span className="tabular-nums">
                    wght {wght} · opsz {opsz} · SOFT {soft} · WONK {wonk}
                  </span>
                </div>

                <input
                  type="text"
                  aria-label="编辑 Fraunces 试打文本"
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value)}
                  style={heroStyle}
                  className="w-full rounded-md border border-transparent bg-transparent px-1 py-0.5 text-[34px] leading-[1.15] tracking-[-0.02em] text-foreground outline-none transition-colors hover:border-border focus:border-ring focus:bg-muted/30"
                />

                {/* Expressive glyph specimen highlighting WONK (h, n, m, a, d) and SOFT */}
                <div className="flex items-baseline justify-between gap-3 border-t pt-2">
                  <div className="truncate text-[22px]" style={heroStyle}>
                    hambon · Q&amp;A · 0123456789 · “软衬线韵味”
                  </div>
                  <span
                    className="shrink-0 text-[11px] text-muted-foreground"
                    style={{ fontFamily: SANS_FALLBACK }}
                  >
                    观察 h/n/b/a 倾斜与圆角
                  </span>
                </div>
              </div>

              {/* 4-Axis sliders */}
              <div
                className="grid grid-cols-2 gap-x-5 gap-y-2.5 rounded-md border bg-muted/30 p-3"
                style={{ fontFamily: SANS_FALLBACK }}
              >
                <label className="flex flex-col gap-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-muted-foreground">Weight (wght)</span>
                    <span className="font-semibold tabular-nums">{wght}</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={900}
                    step={10}
                    value={wght}
                    onChange={(e) => setWght(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-amber-800 dark:accent-amber-400"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-muted-foreground">Optical Size (opsz)</span>
                    <span className="font-semibold tabular-nums">{opsz}</span>
                  </div>
                  <input
                    type="range"
                    min={9}
                    max={144}
                    step={1}
                    value={opsz}
                    onChange={(e) => setOpsz(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-amber-800 dark:accent-amber-400"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-muted-foreground">Softness (SOFT)</span>
                    <span className="font-semibold tabular-nums">{soft}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={soft}
                    onChange={(e) => setSoft(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-amber-800 dark:accent-amber-400"
                  />
                </label>

                <div className="flex flex-col justify-between gap-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-muted-foreground">Wonky (WONK)</span>
                    <span className="font-semibold tabular-nums">{wonk}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[0, 1].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setWonk(v)}
                        className={cn(
                          "h-6 flex-1 cursor-pointer rounded border text-[11px] font-medium transition-colors",
                          wonk === v
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-background text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {v === 0 ? "0 · 规整古典" : "1 · 俏皮微倾"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bilingual editorial blurb */}
              <div className="grid grid-cols-2 gap-3 border-t pt-2.5 text-[13.5px] leading-[1.6]">
                <p style={{ fontOpticalSizing: "none", fontVariationSettings: '"wght" 400, "opsz" 14, "SOFT" 40, "WONK" 0' }}>
                  Inspired by early 20th-century old-style soft serifs, Fraunces shifts from razor-sharp classical headlines
                  to lush, organic display lettering.
                </p>
                <p className="text-muted-foreground" style={{ fontWeight: 400 }}>
                  调低 SOFT 偏古典锋利，拉高 SOFT + WONK 立即呈现手工温度与复古刊物辨识度，非常适合品牌 Hero、专栏大标题与引语卡。
                </p>
              </div>
            </div>

            {/* Right: Pull quote + Editorial badge/buttons + Table + CSS */}
            <div className="col-span-5 flex min-w-0 flex-col justify-between gap-3">
              {/* Pull Quote card */}
              <div className="rounded-lg border border-amber-200/80 bg-amber-50/50 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
                <div
                  className="mb-1.5 flex items-center justify-between text-[11px] text-amber-900/75 dark:text-amber-300/80"
                  style={{ fontFamily: SANS_FALLBACK }}
                >
                  <span className="inline-flex items-center gap-1 font-medium">
                    <BookOpen className="size-3" /> Pull Quote · 流动感斜体
                  </span>
                  <span>SOFT 100 · Italic</span>
                </div>
                <blockquote
                  className="text-[21px] leading-[1.3] italic"
                  style={{
                    fontOpticalSizing: "none",
                    fontVariationSettings: '"wght" 500, "opsz" 72, "SOFT" 100, "WONK" 1',
                  }}
                >
                  “Good typography speaks before a single sentence is read.”
                </blockquote>
                <div className="mt-2.5 flex items-center gap-2" style={{ fontFamily: SANS_FALLBACK }}>
                  <button
                    type="button"
                    className="inline-flex h-7 items-center rounded-full bg-foreground px-3.5 text-xs font-medium text-background"
                  >
                    Subscribe Issue
                  </button>
                  <span
                    className="rounded-full border border-amber-800/30 bg-background px-2.5 py-0.5 text-xs font-semibold"
                    style={{ fontFamily: FONT_FAMILY, fontVariationSettings: '"SOFT" 80, "WONK" 1' }}
                  >
                    Autumn ’26
                  </span>
                </div>
              </div>

              {/* Editorial archive table */}
              <div className="flex-1 rounded-lg border bg-card p-3.5">
                <div
                  className="mb-2 flex items-center justify-between text-xs font-semibold"
                  style={{ fontFamily: SANS_FALLBACK }}
                >
                  <span>Journal Archive · 目录样张</span>
                  <span className="text-[11px] font-normal text-muted-foreground">opsz 14 / 32</span>
                </div>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b text-[10.5px] text-muted-foreground" style={{ fontFamily: SANS_FALLBACK }}>
                      <th className="pb-1.5 font-medium">Issue</th>
                      <th className="pb-1.5 font-medium">Essay</th>
                      <th className="pb-1.5 text-right font-medium">Words</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {ISSUE_TABLE.map((row) => (
                      <tr key={row.issue}>
                        <td className="py-1.5 italic text-muted-foreground">{row.issue}</td>
                        <td className="py-1.5 font-semibold">{row.title}</td>
                        <td className="py-1.5 text-right tabular-nums text-muted-foreground">{row.words}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Code snippet */}
              <div className="rounded-lg border bg-muted/40 px-3 py-2 text-[11px]">
                <pre className="overflow-x-auto leading-relaxed" style={{ fontFamily: MONO_FALLBACK }}>
{`import '@fontsource-variable/fraunces/full.css';
font-variation-settings: ${variationStr};`}
                </pre>
              </div>
            </div>
          </div>
        )}

        {view === "presets" && (
          <div className="grid h-full grid-cols-12 gap-4">
            {/* SOFT & WONK visual comparison */}
            <div className="col-span-6 flex flex-col justify-between rounded-lg border bg-card p-4">
              <div className="space-y-3">
                <div className="text-xs font-semibold" style={{ fontFamily: SANS_FALLBACK }}>
                  SOFT（锐利 → 圆润）与 WONK（规整 → 俏皮）同字号对照
                </div>
                {[
                  { label: "SOFT 0 · WONK 0（古典锐利）", settings: '"wght" 700, "opsz" 96, "SOFT" 0, "WONK" 0', it: false },
                  { label: "SOFT 50 · WONK 1（温和编辑）", settings: '"wght" 700, "opsz" 96, "SOFT" 50, "WONK" 1', it: false },
                  { label: "SOFT 100 · WONK 1（饱满软衬线）", settings: '"wght" 700, "opsz" 96, "SOFT" 100, "WONK" 1', it: false },
                  { label: "SOFT 100 · WONK 1 · Italic（流动斜体）", settings: '"wght" 600, "opsz" 96, "SOFT" 100, "WONK" 1', it: true },
                ].map((row) => (
                  <div key={row.label} className="rounded-md border bg-muted/20 px-3 py-2">
                    <div className="mb-0.5 text-[10.5px] text-muted-foreground" style={{ fontFamily: SANS_FALLBACK }}>
                      {row.label}
                    </div>
                    <div
                      className="truncate text-[28px] leading-tight"
                      style={{
                        fontOpticalSizing: "none",
                        fontVariationSettings: row.settings,
                        fontStyle: row.it ? "italic" : "normal",
                      }}
                    >
                      Hamburger &amp; Wonky 0123
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Weight 100-900 ramp */}
            <div className="col-span-6 flex flex-col justify-between rounded-lg border bg-card p-4">
              <div>
                <div
                  className="mb-2 flex items-center justify-between text-xs font-semibold"
                  style={{ fontFamily: SANS_FALLBACK }}
                >
                  <span>字重阶梯 100 – 900（当前 SOFT {soft} / WONK {wonk}）</span>
                  <span className="text-[11px] font-normal text-muted-foreground">{italic ? "Italic" : "Roman"}</span>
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
                        className="min-w-0 flex-1 truncate text-[19px]"
                        style={{
                          fontWeight: w,
                          fontStyle: italic ? "italic" : "normal",
                          fontOpticalSizing: "none",
                          fontVariationSettings: `"wght" ${w}, "opsz" ${opsz}, "SOFT" ${soft}, "WONK" ${wonk}`,
                        }}
                      >
                        Fraunces Soft Serif — 刊物大标题与品牌印记
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {view === "editorial" && (
          <div className="grid h-full grid-cols-12 gap-4 rounded-lg border bg-card p-5">
            <div className="col-span-8 flex flex-col justify-between border-r pr-5">
              <div className="space-y-3">
                <div
                  className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-muted-foreground"
                  style={{ fontFamily: SANS_FALLBACK }}
                >
                  <span>The Sunday Monograph</span>
                  <span>·</span>
                  <span>Issue 42</span>
                  <span>·</span>
                  <span>Typography</span>
                </div>
                <h1
                  className="text-[44px] leading-[1.06] tracking-[-0.025em]"
                  style={{
                    fontOpticalSizing: "none",
                    fontVariationSettings: `"wght" ${Math.max(wght, 600)}, "opsz" 144, "SOFT" ${soft}, "WONK" ${wonk}`,
                  }}
                >
                  Why <span className="italic">warmth</span> returned to digital publishing.
                </h1>
                <p className="text-[15px] leading-[1.65] text-foreground/90">
                  在千篇一律的无衬线界面浪潮之后，带有手工曲线与光学变化的软衬线重新成为独立出版物、AI 研究专栏与生活方式品牌的辨识度锚点。Fraunces 的四条连续轴让同一套字库既能撑起 48px 杂志封面，也能柔化引文与品牌徽章。
                </p>
              </div>

              <div className="flex items-center justify-between border-t pt-3" style={{ fontFamily: SANS_FALLBACK }}>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex h-8 items-center rounded-full bg-foreground px-4 text-xs font-medium text-background"
                  >
                    Read Full Essay
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-8 items-center rounded-full border px-3.5 text-xs font-medium"
                  >
                    收藏本期样张
                  </button>
                </div>
                <span className="text-xs text-muted-foreground">8 min read · 1,840 words</span>
              </div>
            </div>

            <div className="col-span-4 flex flex-col justify-between pl-1">
              <div className="rounded-lg border bg-muted/25 p-4 text-center">
                <div
                  className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
                  style={{ fontFamily: SANS_FALLBACK }}
                >
                  Brand Crest
                </div>
                <div
                  className="mt-2 text-[34px] leading-none"
                  style={{
                    fontOpticalSizing: "none",
                    fontVariationSettings: '"wght" 800, "opsz" 144, "SOFT" 100, "WONK" 1',
                  }}
                >
                  Atelier &amp; Co.
                </div>
                <div className="mt-1 text-sm italic text-muted-foreground">Est. 2026 · San Francisco</div>
              </div>

              <div className="space-y-1.5 rounded-lg border bg-muted/20 p-3 text-xs">
                <div className="font-semibold" style={{ fontFamily: SANS_FALLBACK }}>
                  推荐字号与轴配置
                </div>
                <div className="flex justify-between text-muted-foreground" style={{ fontFamily: SANS_FALLBACK }}>
                  <span>Hero 封面</span>
                  <span className="font-medium text-foreground">44–72px · SOFT 80</span>
                </div>
                <div className="flex justify-between text-muted-foreground" style={{ fontFamily: SANS_FALLBACK }}>
                  <span>引文卡片</span>
                  <span className="font-medium text-foreground">20–28px · Italic</span>
                </div>
                <div className="flex justify-between text-muted-foreground" style={{ fontFamily: SANS_FALLBACK }}>
                  <span>正文配合</span>
                  <span className="font-medium text-foreground">Newsreader / 思源宋体</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
