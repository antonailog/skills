// 来源：https://fonts.google.com/specimen/ZCOOL+XiaoWei | 许可证：SIL OFL 1.1（@fontsource/zcool-xiaowei）
// 站酷小薇 LOGO 体（ZCOOL XiaoWei）交互式样张卡：展示轻盈装饰宋体在 28–60px 杂志封面、纸感浅底与画廊深底对比及品牌策展场景中的质感。

import "./fonts";
import { useState } from "react";
import { ArrowRight, Check, Copy, RotateCcw, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

const FONT_FAMILY = "'ZCOOL XiaoWei', serif";

const TABS = [
  { key: "overview", label: "封面样张" },
  { key: "gallery", label: "纸感底 vs 画廊底" },
  { key: "scale", label: "大字阶梯" },
  { key: "playground", label: "封面试打" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const CANVAS_THEMES = [
  { key: "paper", label: "宣纸白", cls: "bg-[#faf7f2] text-[#1f1b16] border-[#e7dfd3]" },
  { key: "cream", label: "暖米纸", cls: "bg-[#f3ece0] text-[#2c241b] border-[#dfd3be]" },
  { key: "gallery", label: "画廊黑", cls: "bg-[#121214] text-[#f5f1ea] border-[#29282c]" },
  { key: "indigo", label: "深靛青", cls: "bg-[#141c2b] text-[#f2eee7] border-[#26344d]" },
] as const;

type CanvasTheme = (typeof CANVAS_THEMES)[number]["key"];

const EXHIBITIONS = [
  { date: "11.28", title: "器物与光影 · 冬季陶瓷策展", hall: "西岸 A 馆" },
  { date: "12.06", title: "独立刊物封面设计主题展", hall: "愚园路空间" },
  { date: "12.14", title: "声音与纸页：播客现场对谈", hall: "衡山书局" },
];

export default function FontZcoolXiaoweiDemo() {
  const [tab, setTab] = useState<TabKey>("overview");
  const [heroSize, setHeroSize] = useState(46);
  const [heroTracking, setHeroTracking] = useState(0.06);
  const [copied, setCopied] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);

  // Playground state
  const [coverTitle, setCoverTitle] = useState("轻盈留白，柔美如诗");
  const [coverSub, setCoverSub] = useState("CURATED ISSUE NO.08 · 站酷小薇装饰宋体策展专刊");
  const [playSize, setPlaySize] = useState(54);
  const [playTracking, setPlayTracking] = useState(0.08);
  const [canvasTheme, setCanvasTheme] = useState<CanvasTheme>("paper");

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
          <span className="text-base tracking-wide text-foreground" style={{ fontFamily: FONT_FAMILY }}>
            站酷小薇 · ZCOOL XiaoWei
          </span>
          <span className="hidden rounded-md border bg-background px-2 py-0.5 text-[11px] text-muted-foreground sm:inline-flex">
            Regular 400 · 28–60px 轻盈展示宋体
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

        <VariantTabs items={TABS} value={tab} onChange={setTab} ariaLabel="站酷小薇样张视图" />
      </header>

      {/* Main Content */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {tab === "overview" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Magazine Cover Specimen with Generous Whitespace */}
            <div className="flex flex-col justify-between gap-4 bg-[#faf7f2] p-6 text-[#1e1a16] lg:col-span-7 dark:bg-[#141312] dark:text-[#f2ede6]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-current/25 px-2.5 py-0.5 text-[11px] tracking-widest uppercase">
                    CURATION · NO.08
                  </span>
                  <span className="opacity-65">SIL OFL 1.1 · 纤细喇叭口装饰宋体</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] opacity-80">
                  <label className="flex items-center gap-1.5">
                    <span>字号</span>
                    <input
                      type="range"
                      min={30}
                      max={60}
                      value={heroSize}
                      onChange={(e) => setHeroSize(Number(e.target.value))}
                      className="h-1.5 w-20 cursor-pointer accent-current"
                    />
                    <span className="w-9 font-mono tabular-nums">{heroSize}px</span>
                  </label>
                  <label className="hidden items-center gap-1.5 sm:flex">
                    <span>字距</span>
                    <input
                      type="range"
                      min={0}
                      max={0.2}
                      step={0.01}
                      value={heroTracking}
                      onChange={(e) => setHeroTracking(Number(e.target.value))}
                      className="h-1.5 w-16 cursor-pointer accent-current"
                    />
                  </label>
                </div>
              </div>

              <div className="my-2 space-y-3">
                <h1
                  className="leading-[1.2]"
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontSize: `${heroSize}px`,
                    letterSpacing: `${heroTracking}em`,
                  }}
                >
                  冬日纸页与微光
                  <span className="mt-1.5 block text-[0.46em] tracking-[0.12em] opacity-75">
                    DELICATE EDITORIAL SONG · BRAND STORY 2026
                  </span>
                </h1>

                <p className="max-w-[54ch] text-[13.5px] leading-[1.8] opacity-75">
                  站酷小薇体笔画轻盈柔和、起收笔带优雅喇叭口，在留白充裕的杂志封面、品牌故事 Banner、播客单集图与策展主视觉中独具空气感；正文则建议搭配思源宋体或思源黑体形成粗细反差。
                </p>
              </div>

              {/* Numerals, Punctuation & Pairing Banner */}
              <div className="space-y-2.5 border-t border-current/12 pt-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span
                    className="text-2xl tracking-[0.1em]"
                    style={{ fontFamily: FONT_FAMILY }}
                  >
                    0123456789 · NO.08 · ¥480
                  </span>
                  <span className="text-sm opacity-75" style={{ fontFamily: FONT_FAMILY }}>
                    《小薇体》「策展」——……！？
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setRsvpDone((v) => !v)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-opacity hover:opacity-90",
                      rsvpDone
                        ? "bg-emerald-700 text-white"
                        : "bg-[#1e1a16] text-[#faf7f2] dark:bg-[#f2ede6] dark:text-[#141312]",
                    )}
                  >
                    <Sparkles className="size-3.5" />
                    {rsvpDone ? "已预约展览开幕" : "预约策展预览"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("gallery")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-current/25 px-3.5 py-1.5 text-xs hover:bg-current/5"
                  >
                    对比浅底与深底
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Light vs Dark Mini Contrast + Exhibition Table + Code */}
            <div className="flex flex-col justify-between gap-3.5 bg-muted/15 p-5 lg:col-span-5">
              {/* Dual Surface Mini Preview */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-[#e6ddd0] bg-[#faf7f2] p-3.5 text-[#1f1b16]">
                  <div className="text-[10px] tracking-widest text-[#7c6f60] uppercase">
                    浅色纸感底
                  </div>
                  <div
                    className="mt-2 text-[22px] leading-snug tracking-wider"
                    style={{ fontFamily: FONT_FAMILY }}
                  >
                    风雅清扬
                  </div>
                  <div className="mt-1 text-[11px] text-[#6d6256]">2026 纸感画册</div>
                </div>
                <div className="rounded-xl border border-neutral-800 bg-[#111113] p-3.5 text-[#f5f0e8]">
                  <div className="text-[10px] tracking-widest text-neutral-400 uppercase">
                    深色画廊底
                  </div>
                  <div
                    className="mt-2 text-[22px] leading-snug tracking-wider"
                    style={{ fontFamily: FONT_FAMILY }}
                  >
                    夜幕策展
                  </div>
                  <div className="mt-1 text-[11px] text-neutral-400">纤细笔画高反差</div>
                </div>
              </div>

              {/* Exhibition Schedule Table */}
              <div className="overflow-hidden rounded-xl border bg-card">
                <div className="flex items-center justify-between border-b px-3.5 py-2">
                  <span className="text-sm tracking-wide text-foreground" style={{ fontFamily: FONT_FAMILY }}>
                    冬季展讯排期
                  </span>
                  <span className="text-[11px] text-muted-foreground">标题小薇 · 详情无衬线</span>
                </div>
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y">
                    {EXHIBITIONS.map((item) => (
                      <tr key={item.title} className="hover:bg-muted/25">
                        <td className="px-3.5 py-2 font-mono text-[11px] text-muted-foreground tabular-nums">
                          {item.date}
                        </td>
                        <td className="px-2 py-2 text-[14px] text-foreground" style={{ fontFamily: FONT_FAMILY }}>
                          {item.title}
                        </td>
                        <td className="px-3.5 py-2 text-right text-[11px] text-muted-foreground">
                          {item.hall}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Code & Pairing Spec */}
              <div className="rounded-xl border bg-neutral-950 p-3 text-neutral-100 dark:bg-neutral-900">
                <div className="mb-1 flex items-center justify-between text-[10px] text-neutral-400">
                  <span>封面展示字变量（单字重 400）</span>
                  <span className="font-mono">@fontsource/zcool-xiaowei</span>
                </div>
                <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-neutral-200">
                  <code>{`--font-cover: 'ZCOOL XiaoWei', serif;
/* 专用于 ≥28px 品牌标题与封面，正文回退思源宋体/黑体 */`}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {tab === "gallery" && (
          <div className="grid h-full min-h-[460px] grid-cols-1 md:grid-cols-2">
            {/* Warm Paper Light Surface */}
            <div className="flex flex-col justify-between bg-[#faf7f2] p-6 text-[#1e1a16]">
              <div className="flex items-center justify-between text-[11px] tracking-[0.2em] text-[#7a6d5e] uppercase">
                <span>LIGHT PAPER · 浅色纸感底</span>
                <span>#FAF7F2</span>
              </div>

              <div className="my-5 space-y-3">
                <div className="inline-block rounded-full border border-[#c8baa6] px-2.5 py-0.5 text-[11px] text-[#6a5d4e]">
                  播客专刊 · VOL.12
                </div>
                <h2
                  className="text-4xl leading-[1.22] tracking-[0.06em]"
                  style={{ fontFamily: FONT_FAMILY }}
                >
                  慢下来，听见纸页翻动的声音
                </h2>
                <p className="text-xs leading-[1.85] text-[#584e43]">
                  浅色暖纸底能最大程度衬托站酷小薇体柔和细腻的横竖笔比例，视觉轻盈不压迫，适合文艺品牌故事、咖啡/香氛电商与独立出版物。
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[#e5dccf] pt-3.5 text-xs">
                <span style={{ fontFamily: FONT_FAMILY }} className="text-lg tracking-wider">
                  2026 · 冬季号
                </span>
                <button
                  type="button"
                  className="cursor-pointer rounded-full bg-[#1e1a16] px-3.5 py-1.5 text-xs text-[#faf7f2]"
                >
                  阅读本期全文
                </button>
              </div>
            </div>

            {/* Obsidian Dark Gallery Surface */}
            <div className="flex flex-col justify-between bg-[#111113] p-6 text-[#f5f1ea]">
              <div className="flex items-center justify-between text-[11px] tracking-[0.2em] text-neutral-400 uppercase">
                <span>DARK GALLERY · 深色画廊底</span>
                <span>#111113</span>
              </div>

              <div className="my-5 space-y-3">
                <div className="inline-block rounded-full border border-neutral-700 px-2.5 py-0.5 text-[11px] text-neutral-300">
                  夜间展览 · GALLERY
                </div>
                <h2
                  className="text-4xl leading-[1.22] tracking-[0.06em]"
                  style={{ fontFamily: FONT_FAMILY }}
                >
                  慢下来，听见纸页翻动的声音
                </h2>
                <p className="text-xs leading-[1.85] text-neutral-400">
                  在深邃画廊黑底上，站酷小薇体纤细的喇叭口轮廓会浮现出银线般的策展光泽。建议配合 32px 以上大字号与稍宽字距（0.06em+）保证锐利度。
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-neutral-800 pt-3.5 text-xs">
                <span style={{ fontFamily: FONT_FAMILY }} className="text-lg tracking-wider text-amber-200/90">
                  2026 · 冬季号
                </span>
                <button
                  type="button"
                  className="cursor-pointer rounded-full bg-[#f5f1ea] px-3.5 py-1.5 text-xs font-medium text-[#111113]"
                >
                  预约夜场导览
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === "scale" && (
          <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-7">
              <div className="flex items-center justify-between border-b pb-2">
                <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  14px–60px 展示字阶（Single Weight 400）
                </h2>
                <span className="text-[11px] text-muted-foreground">黄金区间：28px–60px</span>
              </div>
              <div className="divide-y rounded-xl border bg-card">
                {[
                  { px: 56, tag: "封面主字", ok: true, text: "小薇轻盈宋体" },
                  { px: 42, tag: "专题标题", ok: true, text: "MAGAZINE COVER 2026" },
                  { px: 30, tag: "卡片大标", ok: true, text: "品牌故事与策展副标题" },
                  { px: 20, tag: "导语标签", ok: true, text: "冬季特辑 · NO.08 · 上海市徐汇区" },
                  { px: 14, tag: "慎用正文", ok: false, text: "14px 笔画偏细，长段正文请搭配思源宋体或思源黑体。" },
                ].map((r) => (
                  <div key={r.px} className="flex items-baseline gap-3 px-4 py-2.5">
                    <div className="flex w-24 shrink-0 items-center gap-1.5">
                      <span className="font-mono text-xs text-muted-foreground">{r.px}px</span>
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 text-[10px]",
                          r.ok
                            ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                            : "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                        )}
                      >
                        {r.tag}
                      </span>
                    </div>
                    <div
                      className="min-w-0 flex-1 truncate leading-snug text-foreground"
                      style={{ fontFamily: FONT_FAMILY, fontSize: r.px }}
                    >
                      {r.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-xl border bg-card p-4">
                <div className="mb-2 text-xs font-semibold text-muted-foreground">数字、拉丁与标点</div>
                <div className="text-3xl tracking-widest text-foreground" style={{ fontFamily: FONT_FAMILY }}>
                  0 1 2 3 4 5 6 7 8 9
                </div>
                <div className="mt-2 text-lg leading-relaxed text-foreground/85" style={{ fontFamily: FONT_FAMILY }}>
                  ABCDEFGHIJKLMNOPQRSTUVWXYZ
                  <br />
                  abcdefghijklmnopqrstuvwxyz
                  <br />
                  《》「」『』【】——……！？：；· ¥$€%
                </div>
              </div>

              <div className="rounded-xl border bg-muted/25 p-4 text-xs leading-relaxed text-muted-foreground">
                <div className="mb-1 font-semibold text-foreground">搭配法则</div>
                站酷小薇体仅提供 400 单字重且横画纤细，建议作为「标题展示字」配合宽字距（0.04–0.10em）与大面积留白使用，正文交给思源宋体（400）或思源黑体（400）。
              </div>
            </div>
          </div>
        )}

        {tab === "playground" && (
          <div className="flex h-full flex-col gap-4 p-5">
            <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-muted/25 px-4 py-3 text-xs">
              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">字号</span>
                <input
                  type="range"
                  min={24}
                  max={64}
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
                  min={0}
                  max={0.24}
                  step={0.01}
                  value={playTracking}
                  onChange={(e) => setPlayTracking(Number(e.target.value))}
                  className="w-20 cursor-pointer accent-foreground"
                />
                <span className="w-12 font-mono tabular-nums">{playTracking.toFixed(2)}em</span>
              </label>

              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">封面材质</span>
                {CANVAS_THEMES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setCanvasTheme(t.key)}
                    className={cn(
                      "cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors",
                      canvasTheme === t.key
                        ? "border-foreground bg-foreground text-background"
                        : "bg-background text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setCoverTitle("轻盈留白，柔美如诗");
                  setCoverSub("CURATED ISSUE NO.08 · 站酷小薇装饰宋体策展专刊");
                  setPlaySize(54);
                  setPlayTracking(0.08);
                  setCanvasTheme("paper");
                }}
                className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-md border bg-background px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3" />
                重置
              </button>
            </div>

            <div
              className={cn(
                "flex min-h-0 flex-1 flex-col items-center justify-center gap-4 rounded-2xl border p-8 text-center transition-colors",
                CANVAS_THEMES.find((t) => t.key === canvasTheme)?.cls,
              )}
            >
              <span className="text-[11px] tracking-[0.28em] opacity-60 uppercase">
                MAGAZINE COVER COMPOSER · ZCOOL XIAOWEI
              </span>
              <input
                type="text"
                value={coverTitle}
                onChange={(e) => setCoverTitle(e.target.value)}
                aria-label="站酷小薇封面主标题试打"
                className="w-full bg-transparent text-center leading-[1.2] outline-none"
                style={{
                  fontFamily: FONT_FAMILY,
                  fontSize: `${playSize}px`,
                  letterSpacing: `${playTracking}em`,
                }}
              />
              <input
                type="text"
                value={coverSub}
                onChange={(e) => setCoverSub(e.target.value)}
                aria-label="站酷小薇封面副标题试打"
                className="w-full max-w-2xl bg-transparent text-center text-sm tracking-[0.14em] opacity-75 outline-none"
                style={{ fontFamily: FONT_FAMILY }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
