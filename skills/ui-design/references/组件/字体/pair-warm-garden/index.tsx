// 来源：https://github.com/lxgw/LxgwWenKai ｜ 许可证：全套 SIL OFL 1.1（@fontsource/instrument-serif@5.3.0、@fontsource-variable/plus-jakarta-sans@5.3.0、@fontsource-variable/geist-mono@5.3.0 为 OFL-1.1；lxgw-wenkai-webfont@1.7.0 切片封装包为 MIT）
// 移植说明：自建 1500×560 人文笔记与数字花园字体搭配样张框；离线加载四套字库，仅通过容器内 CSS 变量与行内样式生效，不改全局字体。

import { useEffect, useState, type CSSProperties } from "react";
import {
  BookMarked,
  Check,
  Copy,
  Feather,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Tag,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./fonts";

const FONT_DISPLAY = "'Instrument Serif', 'LXGW WenKai', serif";
const FONT_SANS = "'Plus Jakarta Sans Variable', 'LXGW WenKai', sans-serif";
const FONT_KAI = "'LXGW WenKai', 'Plus Jakarta Sans Variable', serif";
const FONT_MONO = "'Geist Mono Variable', monospace";

const VIEWS = [
  { key: "garden", label: "数字花园与播客笔记" },
  { key: "specimen", label: "字阶、字重与标点" },
  { key: "fragments", label: "界面片段与代码栈" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

type SurfaceMode = "paper" | "clean";

const NOTES = [
  {
    id: "podcast",
    folder: "Podcast Notes",
    badge: "Evergreen · 常青",
    code: "EP. 048",
    date: "2026-11-25",
    duration: "52:18",
    tags: ["#slow-thinking", "#craft", "#podcast"],
    enLead: "Notes on ",
    enItalic: "Slow Thinking",
    enTail: " & Humane Tools",
    zhTitle: "播客笔记：慢思考、趁手的工具与数字花园的松弛感",
    body1Before: "好的知识库不该像冷冰冰的工单系统，而应该像一张",
    body1Mark: "铺着米白信笺的书桌",
    body1After:
      "。当英文大标题用 Instrument Serif 拉出纤长优雅的斜体呼吸感，中文正文交由霞鹜文楷娓娓道来，原本枯燥的播客逐字稿也会生出书信般的亲切温度。",
    body2:
      "在界面按钮、侧栏目录与交互控件上，Plus Jakarta Sans 以开阔温润的几何骨架托住所有操作入口；而时间戳、期号标签与代码片段则由 Geist Mono 利落收边——感性阅读与理性索引在这里达成了刚刚好的平衡。",
    quote: "「工具真正迷人的地方，不是替你多快写完，而是让你愿意反复打开、慢慢修订那些还在生长的想法。」",
    quoteStamp: "14:22",
    quoteSource: "访谈嘉宾 · 谈个人知识系统的生命周期",
    chapters: [
      { time: "04:10", topic: "为什么数字花园更像园艺而非归档", state: "已整理" },
      { time: "14:22", topic: "书信感排版与屏幕阅读疲劳阈值", state: "高光摘录" },
      { time: "31:45", topic: "从灵感到常青笔记的三步迭代法", state: "待补例" },
      { time: "46:08", topic: "如何用等宽元数据保持检索秩序", state: "已归档" },
    ],
  },
  {
    id: "essay",
    folder: "Reading Log",
    badge: "Seedling · 生长中",
    code: "LOG #119",
    date: "2026-11-21",
    duration: "16 MIN",
    tags: ["#typography", "#reading", "#lxgw"],
    enLead: "A Pattern Language for ",
    enItalic: "Warm",
    enTail: " Interfaces",
    zhTitle: "阅读札记：为什么暖底配楷体让人更愿意读完长文",
    body1Before: "相比高反差的纯白屏幕配冷峻黑体，",
    body1Mark: "微微带暖意的纸感底色配合霞鹜文楷 400 字重",
    body1After:
      "，能明显降低夜间与长时间笔记整理时的眩光感。霞鹜文楷在传统楷书笔意与屏幕黑体清晰度之间拿捏极准，小至 14px 依然字怀通透。",
    body2:
      "同时，Instrument Serif 400 Regular 与 Italic 的窄高比例在 36px 以上极具独立产品气质；只需克制使用于标题与局部强调，便能让整个数字花园既有设计感，又不会喧宾夺主。",
    quote: "「温暖不是装饰出来的复古滤镜，而是字距、行高、纸色与字形骨架共同营造的从容感。」",
    quoteStamp: "P. 142",
    quoteSource: "《屏幕排版的呼吸》读书批注",
    chapters: [
      { time: "Ch. 01", topic: "暖白纸感底色的明度与对比度边界", state: "已整理" },
      { time: "Ch. 02", topic: "Instrument Serif 400 正斜体混排比例", state: "高光摘录" },
      { time: "Ch. 03", topic: "霞鹜文楷 Light / Regular / Bold 分工", state: "已整理" },
      { time: "Ch. 04", topic: "Geist Mono 胶囊标签与时间戳规范", state: "已归档" },
    ],
  },
  {
    id: "craft",
    folder: "Field Notes",
    badge: "Budding · 芽叶",
    code: "NOTE #07",
    date: "2026-11-16",
    duration: "09 MIN",
    tags: ["#design-system", "#bilingual", "#tokens"],
    enLead: "Four Voices, One ",
    enItalic: "Cohesive",
    enTail: " Garden",
    zhTitle: "字体协作备忘：四套开源字库在产品里的分工清单",
    body1Before: "这套搭配刻意",
    body1Mark: "把视觉职责清晰拆成四层",
    body1After:
      "：Instrument Serif 只负责大标题与诗意斜体点睛；Plus Jakarta Sans 专注按钮、导航与英文短文案；霞鹜文楷承载全部中文叙事；Geist Mono 负责时间戳、数字指标与代码块。",
    body2:
      "全套字体均基于 SIL OFL 1.1（及 MIT 切片封装包）本地离线自托管，无需请求外部 CDN，既适合个人博客与播客笔记站，也适合注重人文氛围的独立 AI 写作与知识管理产品。",
    quote: "「每套字体只说自己最擅长的一句话，整页画面自然安静而有层次。」",
    quoteStamp: "§ 2.4",
    quoteSource: "Digital Garden Typography Spec v1.2",
    chapters: [
      { time: "Layer 1", topic: "Display — Instrument Serif 400 / 400i", state: "已定稿" },
      { time: "Layer 2", topic: "UI Sans — Plus Jakarta Sans 400–700", state: "已定稿" },
      { time: "Layer 3", topic: "ZH Reading — LXGW WenKai 300 / 400 / 700", state: "已定稿" },
      { time: "Layer 4", topic: "Meta & Code — Geist Mono Variable", state: "已定稿" },
    ],
  },
] as const;

const CSS_SNIPPET = `:root {
  --font-display: 'Instrument Serif', 'LXGW WenKai', serif;
  --font-sans:    'Plus Jakarta Sans Variable', 'LXGW WenKai', sans-serif;
  --font-mono:    'Geist Mono Variable', monospace;
}

.garden-surface {
  background: #FAF8F4;
  font-family: var(--font-sans);
}`;

const FRONTMATTER_SAMPLE = `---
title: "Notes on Slow Thinking"
episode: "EP. 048"
status: "evergreen"
fonts:
  - Instrument Serif
  - LXGW WenKai
  - Geist Mono
updated: 2026-11-25
---`;

export default function PairWarmGardenDemo() {
  const [view, setView] = useState<ViewKey>("garden");
  const [noteId, setNoteId] = useState<(typeof NOTES)[number]["id"]>("podcast");
  const [surface, setSurface] = useState<SurfaceMode>("paper");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [highlighted, setHighlighted] = useState(true);
  const [copiedStack, setCopiedStack] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Specimen controls
  const [customEn, setCustomEn] = useState("Curating a quiet, thoughtful digital garden");
  const [customZh, setCustomZh] = useState("把听过的播客与读过的书，种进一座温暖耐读的数字花园。");
  const [displayItalic, setDisplayItalic] = useState(true);
  const [kaiWeight, setKaiWeight] = useState<300 | 400 | 700>(400);

  // Mini audio snippet player state (fragments tab)
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(862); // 14:22

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setSeconds((s) => (s >= 3138 ? 862 : s + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing]);

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const note = NOTES.find((n) => n.id === noteId) ?? NOTES[0];

  const containerVars = {
    "--pair-wg-display": FONT_DISPLAY,
    "--pair-wg-sans": FONT_SANS,
    "--pair-wg-mono": FONT_MONO,
    fontFamily: FONT_SANS,
  } as CSSProperties;

  const copyText = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be unavailable
    }
    setter(true);
    window.setTimeout(() => setter(false), 1500);
  };

  const surfaceBg =
    surface === "paper"
      ? "bg-[#FAF8F4] dark:bg-[#171614]"
      : "bg-background";

  const panelBg =
    surface === "paper"
      ? "bg-[#FFFDF9]/95 border-stone-200/85 dark:bg-[#1E1C19]/90 dark:border-stone-800"
      : "bg-card border-border";

  return (
    <div
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground"
      style={containerVars}
    >
      {/* Top Specimen Toolbar */}
      <header
        className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-2"
        style={{ fontFamily: FONT_SANS }}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex size-7 items-center justify-center rounded-md bg-emerald-900 text-base italic text-amber-50 dark:bg-emerald-200 dark:text-emerald-950"
              style={{ fontFamily: FONT_DISPLAY, fontWeight: 400 }}
            >
              Wg
            </span>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">人文笔记与数字花园套</div>
              <div
                className="text-[10.5px] text-muted-foreground"
                style={{ fontFamily: FONT_MONO }}
              >
                Instrument Serif + Plus Jakarta Sans + 霞鹜文楷 + Geist Mono
              </div>
            </div>
          </div>

          <VariantTabs
            items={VIEWS}
            value={view}
            onChange={setView}
            ariaLabel="人文笔记与数字花园套视图"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <div className="hidden items-center rounded-md border bg-background p-0.5 sm:inline-flex">
            <button
              type="button"
              onClick={() => setSurface("paper")}
              className={cn(
                "cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-colors",
                surface === "paper"
                  ? "bg-emerald-900 text-amber-50 dark:bg-emerald-200 dark:text-emerald-950"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              暖米纸感
            </button>
            <button
              type="button"
              onClick={() => setSurface("clean")}
              className={cn(
                "cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-colors",
                surface === "clean"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              标准白底
            </button>
          </div>

          <button
            type="button"
            onClick={() => copyText(CSS_SNIPPET, setCopiedStack)}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            {copiedStack ? (
              <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3.5 text-muted-foreground" />
            )}
            <span>{copiedStack ? "已复制字体栈" : "复制 CSS"}</span>
          </button>
        </div>
      </header>

      {/* View 1: Digital Garden & Podcast Notes Mini-App */}
      {view === "garden" && (
        <div
          className={cn(
            "grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[230px_minmax(0,1fr)_350px]",
            surfaceBg,
          )}
        >
          {/* Left: Garden Sidebar (Plus Jakarta Sans + Geist Mono) */}
          <aside className="flex flex-col justify-between border-b border-stone-200/80 bg-stone-100/45 p-4 lg:border-r lg:border-b-0 dark:border-stone-800 dark:bg-stone-950/45">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-800 dark:text-stone-200">
                  <Feather className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>Digital Garden</span>
                </span>
                <span
                  className="rounded bg-stone-200/80 px-1.5 py-0.5 text-[10px] text-stone-600 dark:bg-stone-800 dark:text-stone-400"
                  style={{ fontFamily: FONT_MONO }}
                >
                  3 NOTES
                </span>
              </div>

              <nav className="space-y-1.5" aria-label="笔记列表">
                {NOTES.map((item) => {
                  const active = item.id === note.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setNoteId(item.id)}
                      className={cn(
                        "w-full cursor-pointer rounded-lg border px-2.5 py-2 text-left transition-colors",
                        active
                          ? "border-emerald-800/25 bg-white shadow-2xs dark:border-emerald-400/30 dark:bg-stone-900"
                          : "border-transparent hover:bg-white/60 dark:hover:bg-stone-900/50",
                      )}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="text-[10px] font-medium text-emerald-800 dark:text-emerald-300"
                          style={{ fontFamily: FONT_MONO }}
                        >
                          {item.code}
                        </span>
                        <span
                          className="text-[10px] text-stone-400"
                          style={{ fontFamily: FONT_MONO }}
                        >
                          {item.date.slice(5)}
                        </span>
                      </div>
                      <div
                        className="mt-0.5 line-clamp-1 text-[13px] font-bold text-stone-900 dark:text-stone-100"
                        style={{ fontFamily: FONT_KAI }}
                      >
                        {item.zhTitle.replace(/^.*?：/, "")}
                      </div>
                      <div className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                        {item.folder}
                      </div>
                    </button>
                  );
                })}
              </nav>

              {/* Tag Filter Pills */}
              <div className="mt-4 border-t border-stone-200/80 pt-3 dark:border-stone-800">
                <div
                  className="mb-2 flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-stone-500"
                  style={{ fontFamily: FONT_MONO }}
                >
                  <Tag className="size-3" />
                  <span>TAGS</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {note.tags.map((tag) => {
                    const selected = activeTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setActiveTag(selected ? null : tag)}
                        className={cn(
                          "cursor-pointer rounded-md border px-2 py-0.5 text-[10.5px] transition-colors",
                          selected
                            ? "border-emerald-800 bg-emerald-900 text-amber-50 dark:border-emerald-300 dark:bg-emerald-200 dark:text-emerald-950"
                            : "border-stone-200 bg-white/80 text-stone-600 hover:border-stone-300 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300",
                        )}
                        style={{ fontFamily: FONT_MONO }}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Font Roles Summary */}
            <div
              className="mt-4 rounded-lg border border-stone-200/80 bg-white/75 p-2.5 text-[10.5px] leading-relaxed text-stone-600 dark:border-stone-800 dark:bg-stone-900/70 dark:text-stone-400"
              style={{ fontFamily: FONT_MONO }}
            >
              <div className="font-semibold text-stone-800 dark:text-stone-200">4-FONT SYSTEM</div>
              <div className="mt-1 space-y-0.5">
                <div>H1: Instrument Serif</div>
                <div>UI: Plus Jakarta Sans</div>
                <div>ZH: LXGW WenKai</div>
                <div>Meta: Geist Mono</div>
              </div>
            </div>
          </aside>

          {/* Center: Main Note Canvas (Instrument Serif Display + LXGW WenKai Reading) */}
          <main className="flex min-h-0 flex-col justify-between border-b border-stone-200/80 px-7 py-5 lg:border-r lg:border-b-0 dark:border-stone-800">
            <div>
              {/* Meta Breadcrumb */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-stone-400"
                  style={{ fontFamily: FONT_MONO }}
                >
                  <span className="rounded-full bg-emerald-900/10 px-2 py-0.5 font-medium text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-300">
                    {note.badge}
                  </span>
                  <span>{note.code}</span>
                  <span>·</span>
                  <span>{note.duration}</span>
                  <span>·</span>
                  <span>{note.date}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setHighlighted((h) => !h)}
                  className={cn(
                    "inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors",
                    highlighted
                      ? "border-amber-300 bg-amber-100/90 text-amber-950 dark:border-amber-700 dark:bg-amber-950/70 dark:text-amber-200"
                      : "border-stone-300 text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-400",
                  )}
                >
                  <Sparkles className="size-3" />
                  <span>{highlighted ? "荧光标注：开" : "荧光标注：关"}</span>
                </button>
              </div>

              {/* Instrument Serif Headline (strictly 400 weight, mixing upright & italic) */}
              <h1
                className="mt-3 text-[36px] leading-[1.08] tracking-[-0.01em] text-stone-950 lg:text-[40px] dark:text-stone-50"
                style={{ fontFamily: FONT_DISPLAY, fontWeight: 400 }}
              >
                {note.enLead}
                <em className="italic text-emerald-900 dark:text-emerald-300">{note.enItalic}</em>
                {note.enTail}
              </h1>

              {/* LXGW WenKai Chinese Title */}
              <h2
                className="mt-1.5 text-[18px] leading-snug font-bold text-stone-800 dark:text-stone-200"
                style={{ fontFamily: FONT_KAI }}
              >
                {note.zhTitle}
              </h2>

              {/* LXGW WenKai Warm Body Paragraphs */}
              <div
                className="mt-4 space-y-3 text-[15px] leading-[1.82] text-stone-700 dark:text-stone-300"
                style={{ fontFamily: FONT_KAI, fontWeight: 400 }}
              >
                <p>
                  {note.body1Before}
                  <mark
                    className={cn(
                      "rounded-xs px-0.5 transition-colors",
                      highlighted
                        ? "bg-amber-200/75 text-stone-950 dark:bg-amber-400/25 dark:text-amber-100"
                        : "bg-transparent text-inherit",
                    )}
                  >
                    {note.body1Mark}
                  </mark>
                  {note.body1After}
                </p>
                <p>{note.body2}</p>
              </div>

              {/* Warm Blockquote with Geist Mono Timestamp */}
              <blockquote className="mt-4 rounded-lg border border-emerald-900/15 bg-emerald-950/[0.035] px-4 py-3 dark:border-emerald-300/15 dark:bg-emerald-300/[0.06]">
                <p
                  className="text-[14.5px] leading-[1.75] text-stone-800 dark:text-stone-200"
                  style={{ fontFamily: FONT_KAI }}
                >
                  {note.quote}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span
                    className="text-[12px] text-stone-500 dark:text-stone-400"
                    style={{ fontFamily: FONT_KAI }}
                  >
                    {note.quoteSource}
                  </span>
                  <span
                    className="rounded bg-emerald-900/10 px-1.5 py-0.5 text-[10.5px] font-medium text-emerald-900 dark:bg-emerald-300/15 dark:text-emerald-200"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    @ {note.quoteStamp}
                  </span>
                </div>
              </blockquote>
            </div>

            {/* Action Footer in Plus Jakarta Sans */}
            <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200/80 pt-3 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setView("specimen")}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-900 px-3.5 text-xs font-semibold text-amber-50 transition-colors hover:bg-emerald-800 dark:bg-emerald-200 dark:text-emerald-950 dark:hover:bg-emerald-300"
                >
                  <BookMarked className="size-3.5" />
                  <span>Explore Type Scale</span>
                </button>
                <button
                  type="button"
                  onClick={() => copyText(note.quote, setCopiedCode)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-stone-300 bg-white/80 px-3 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
                >
                  {copiedCode ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                  <span>{copiedCode ? "已复制摘录" : "复制本段摘录"}</span>
                </button>
              </div>
              {activeTag && (
                <span
                  className="text-[11px] text-emerald-800 dark:text-emerald-300"
                  style={{ fontFamily: FONT_MONO }}
                >
                  Filtered: {activeTag}
                </span>
              )}
            </footer>
          </main>

          {/* Right: Chapters Table + Markdown Frontmatter Code (Geist Mono) */}
          <aside className="flex flex-col justify-between gap-3 p-4">
            {/* Chapters & Timestamps Table */}
            <div className={cn("rounded-lg border p-3.5", panelBg)}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                  章节时间轴 · Chapters
                </span>
                <span
                  className="text-[10px] text-stone-500"
                  style={{ fontFamily: FONT_MONO }}
                >
                  Geist Mono
                </span>
              </div>

              <table className="w-full border-collapse text-left text-[12px]">
                <thead>
                  <tr
                    className="border-b border-stone-200/80 text-[10px] uppercase text-stone-500 dark:border-stone-800"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    <th className="pb-1.5 font-medium">Time</th>
                    <th className="pb-1.5 font-medium">Topic</th>
                    <th className="pb-1.5 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800/70">
                  {note.chapters.map((ch) => (
                    <tr key={ch.time}>
                      <td
                        className="py-2 pr-2 align-top text-[11px] font-medium tabular-nums text-emerald-800 dark:text-emerald-300"
                        style={{ fontFamily: FONT_MONO }}
                      >
                        {ch.time}
                      </td>
                      <td
                        className="py-2 pr-2 leading-snug text-stone-800 dark:text-stone-200"
                        style={{ fontFamily: FONT_KAI }}
                      >
                        {ch.topic}
                      </td>
                      <td className="py-2 text-right align-top">
                        <span className="inline-block whitespace-nowrap rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                          {ch.state}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Frontmatter Code Card in Geist Mono */}
            <div className="rounded-lg border border-stone-200/90 bg-stone-900 p-3.5 text-stone-100 dark:border-stone-700 dark:bg-stone-950">
              <div className="mb-1.5 flex items-center justify-between">
                <span
                  className="text-[10.5px] text-stone-400"
                  style={{ fontFamily: FONT_MONO }}
                >
                  ep-048.mdx · Geist Mono
                </span>
                <span
                  className="rounded bg-stone-800 px-1.5 py-0.5 text-[10px] text-emerald-300"
                  style={{ fontFamily: FONT_MONO }}
                >
                  YAML
                </span>
              </div>
              <pre
                className="overflow-x-auto text-[11px] leading-[1.55] text-stone-200"
                style={{ fontFamily: FONT_MONO }}
              >
                <code>{FRONTMATTER_SAMPLE}</code>
              </pre>
            </div>
          </aside>
        </div>
      )}

      {/* View 2: Type Scale, Weights & Punctuation */}
      {view === "specimen" && (
        <div
          className={cn(
            "grid min-h-0 flex-1 grid-cols-1 gap-5 overflow-y-auto p-6 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)]",
            surfaceBg,
          )}
        >
          {/* Left: Live Editable Bilingual Specimen + Scale */}
          <div className="flex flex-col gap-4">
            <div className={cn("rounded-lg border p-4", panelBg)}>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span
                  className="text-[10.5px] font-semibold tracking-wider text-stone-500 uppercase"
                  style={{ fontFamily: FONT_MONO }}
                >
                  INTERACTIVE SPECIMEN · 四层字体实时试打
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDisplayItalic((v) => !v)}
                    className={cn(
                      "cursor-pointer rounded border px-2 py-0.5 text-[11px] transition-colors",
                      displayItalic
                        ? "border-emerald-900 bg-emerald-900 text-amber-50 dark:border-emerald-300 dark:bg-emerald-200 dark:text-emerald-950"
                        : "border-stone-300 text-stone-600 dark:border-stone-700 dark:text-stone-300",
                    )}
                  >
                    <span className="italic">Display Italic</span>
                  </button>
                  {([300, 400, 700] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setKaiWeight(w)}
                      className={cn(
                        "cursor-pointer rounded border px-2 py-0.5 text-[11px] transition-colors",
                        kaiWeight === w
                          ? "border-foreground bg-foreground text-background"
                          : "border-stone-300 text-stone-600 dark:border-stone-700 dark:text-stone-300",
                      )}
                      style={{ fontFamily: FONT_MONO }}
                    >
                      {w}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setCustomEn("Curating a quiet, thoughtful digital garden");
                      setCustomZh("把听过的播客与读过的书，种进一座温暖耐读的数字花园。");
                      setDisplayItalic(true);
                      setKaiWeight(400);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-stone-300 px-1.5 py-0.5 text-[11px] text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300"
                    title="重置"
                  >
                    <RotateCcw className="size-3" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={customEn}
                  onChange={(e) => setCustomEn(e.target.value)}
                  aria-label="英文展示试打"
                  className="rounded-md border border-stone-200 bg-stone-50/70 px-2.5 py-1.5 text-xs outline-none focus:border-emerald-700 dark:border-stone-700 dark:bg-stone-950"
                />
                <input
                  type="text"
                  value={customZh}
                  onChange={(e) => setCustomZh(e.target.value)}
                  aria-label="中文正文试打"
                  className="rounded-md border border-stone-200 bg-stone-50/70 px-2.5 py-1.5 text-xs outline-none focus:border-emerald-700 dark:border-stone-700 dark:bg-stone-950"
                />
              </div>

              <div className="mt-3 space-y-2 border-t border-stone-200/70 pt-3 dark:border-stone-800">
                <div
                  className={cn(
                    "truncate text-[34px] leading-tight text-stone-950 dark:text-stone-50",
                    displayItalic && "italic",
                  )}
                  style={{ fontFamily: FONT_DISPLAY, fontWeight: 400 }}
                >
                  {customEn || "Instrument Serif Display"}
                </div>
                <div
                  className="text-[16px] leading-[1.75] text-stone-800 dark:text-stone-200"
                  style={{ fontFamily: FONT_KAI, fontWeight: kaiWeight }}
                >
                  {customZh || "霞鹜文楷中文阅读正文"}
                </div>
              </div>
            </div>

            {/* Type Scale Ladder */}
            <div className={cn("divide-y divide-stone-200/80 rounded-lg border px-4 dark:divide-stone-800", panelBg)}>
              {[
                {
                  label: "Display · Instrument Serif 400 + Italic",
                  meta: "36px / 400",
                  style: { fontFamily: FONT_DISPLAY, fontSize: "34px", fontWeight: 400, lineHeight: 1.15 },
                  content: (
                    <>
                      Letters for a <em className="italic text-emerald-900 dark:text-emerald-300">Living</em> Library
                    </>
                  ),
                },
                {
                  label: "UI Heading · Plus Jakarta Sans Variable",
                  meta: "20px / 700 / -0.02em",
                  style: { fontFamily: FONT_SANS, fontSize: "20px", fontWeight: 700, letterSpacing: "-0.02em" },
                  content: "Friendly Navigation, Buttons & Workspace Labels",
                },
                {
                  label: "ZH Reading · 霞鹜文楷 LXGW WenKai",
                  meta: "15.5px / 400 / lh 1.8",
                  style: { fontFamily: FONT_KAI, fontSize: "15.5px", fontWeight: 400, lineHeight: 1.75 },
                  content: "兼顾楷书手写温润与黑体清晰骨架，在纸感底色上呈现从容耐读的书信节奏。",
                },
                {
                  label: "Meta & Code · Geist Mono Variable",
                  meta: "12px / 500 / tabular-nums",
                  style: { fontFamily: FONT_MONO, fontSize: "12px", fontWeight: 500 },
                  content: "EP.048 · 52:18 · #evergreen · ⌘K Search · const garden = true;",
                },
              ].map((row) => (
                <div key={row.label} className="py-2.5">
                  <div
                    className="mb-0.5 flex items-center justify-between text-[10.5px] text-stone-500"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    <span>{row.label}</span>
                    <span>{row.meta}</span>
                  </div>
                  <div className="truncate text-stone-900 dark:text-stone-100" style={row.style}>
                    {row.content}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Weight Ramps + Numerals & Punctuation */}
          <div className="flex flex-col gap-4">
            <div className={cn("rounded-lg border p-4", panelBg)}>
              <div
                className="mb-2.5 text-[10.5px] font-semibold tracking-wider text-stone-500 uppercase"
                style={{ fontFamily: FONT_MONO }}
              >
                LXGW WENKAI &amp; PLUS JAKARTA WEIGHTS · 字重对照
              </div>
              <div className="space-y-2.5">
                {[
                  { w: 300, name: "Light 300", font: FONT_KAI, text: "霞鹜文楷轻字重 · 批注与副文本" },
                  { w: 400, name: "Regular 400", font: FONT_KAI, text: "霞鹜文楷标准体 · 长文与播客笔记正文" },
                  { w: 700, name: "Bold 700", font: FONT_KAI, text: "霞鹜文楷粗体 · 中文章节标题与强调" },
                  { w: 500, name: "Jakarta 500", font: FONT_SANS, text: "Plus Jakarta Medium · Nav & Form Labels" },
                  { w: 700, name: "Jakarta 700", font: FONT_SANS, text: "Plus Jakarta Bold · Primary CTA Button" },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="flex items-baseline justify-between gap-3 border-b border-stone-100 pb-1.5 last:border-b-0 last:pb-0 dark:border-stone-800"
                  >
                    <span
                      className="w-24 shrink-0 text-[10.5px] text-stone-500"
                      style={{ fontFamily: FONT_MONO }}
                    >
                      {item.name}
                    </span>
                    <span
                      className="flex-1 truncate text-[15px] text-stone-900 dark:text-stone-100"
                      style={{ fontFamily: item.font, fontWeight: item.w }}
                    >
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className={cn("rounded-lg border p-4", panelBg)}>
              <div
                className="mb-2 text-[10.5px] font-semibold tracking-wider text-stone-500 uppercase"
                style={{ fontFamily: FONT_MONO }}
              >
                NUMERALS &amp; PUNCTUATION · 数字与标点全览
              </div>
              <div className="space-y-2.5">
                <div
                  className="text-3xl text-stone-950 dark:text-stone-50"
                  style={{ fontFamily: FONT_DISPLAY, fontWeight: 400 }}
                >
                  0123456789 · <em className="italic">No. 48</em> · 2026
                </div>
                <div
                  className="text-[14.5px] leading-relaxed text-stone-700 dark:text-stone-300"
                  style={{ fontFamily: FONT_KAI }}
                >
                  「单引号」『双引号』《书名号》——破折号……省略号；
                  2026 年 11 月 25 日 · 共 3,420 字 · 评分 9.6 / 10
                </div>
                <div
                  className="rounded-md bg-stone-100 px-3 py-2 text-[11.5px] leading-relaxed text-stone-700 dark:bg-stone-900 dark:text-stone-300"
                  style={{ fontFamily: FONT_MONO }}
                >
                  <div>2026-11-25 14:22:08 · ¥89.00 · +12.4% · ⌘⇧P</div>
                  <div className="italic text-stone-500">
                    Geist Mono Italic — timestamps, badges &amp; inline code
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View 3: UI Fragments & Copyable Stack */}
      {view === "fragments" && (
        <div
          className={cn(
            "grid min-h-0 flex-1 grid-cols-1 gap-5 overflow-y-auto p-6 lg:grid-cols-3",
            surfaceBg,
          )}
        >
          {/* Fragment 1: Interactive Mini Podcast Player + Buttons */}
          <div className={cn("flex flex-col justify-between rounded-xl border p-5", panelBg)}>
            <div>
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-900/10 px-2.5 py-0.5 text-[10.5px] font-medium text-emerald-900 dark:bg-emerald-300/15 dark:text-emerald-200"
                  style={{ fontFamily: FONT_MONO }}
                >
                  <Headphones className="size-3" />
                  PODCAST CLIP
                </span>
                <span
                  className="text-[11px] tabular-nums text-stone-500"
                  style={{ fontFamily: FONT_MONO }}
                >
                  {formatClock(seconds)} / 52:18
                </span>
              </div>

              <h3
                className="mt-3 text-[28px] leading-[1.1] text-stone-950 dark:text-stone-50"
                style={{ fontFamily: FONT_DISPLAY, fontWeight: 400 }}
              >
                Thinking in <em className="italic text-emerald-900 dark:text-emerald-300">Public</em>
              </h3>
              <p
                className="mt-1.5 text-[14px] leading-relaxed text-stone-700 dark:text-stone-300"
                style={{ fontFamily: FONT_KAI }}
              >
                把零散听感整理成可以回访的常青卡片，让每次重读都能长出新连接。
              </p>

              {/* Progress Bar */}
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                <div
                  className="h-full rounded-full bg-emerald-800 transition-all dark:bg-emerald-300"
                  style={{ width: `${Math.min(100, (seconds / 3138) * 100)}%` }}
                />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-900 px-3.5 text-xs font-semibold text-amber-50 transition-colors hover:bg-emerald-800 dark:bg-emerald-200 dark:text-emerald-950"
              >
                {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                <span>{playing ? "Pause" : "Play Clip"}</span>
              </button>
              <button
                type="button"
                onClick={() => setSeconds(862)}
                className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-stone-300 px-3 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200"
              >
                跳回 14:22
              </button>
            </div>
          </div>

          {/* Fragment 2: Quick Note Form & Table */}
          <div className={cn("flex flex-col justify-between rounded-xl border p-5", panelBg)}>
            <div>
              <div className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                UI 控件与微型数据表（Plus Jakarta + 霞鹜文楷 + Geist Mono）
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  readOnly
                  value="记一条今天的阅读灵感…"
                  aria-label="示例输入框"
                  className="h-8 flex-1 rounded-lg border border-stone-300 bg-white/80 px-2.5 text-xs text-stone-600 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300"
                  style={{ fontFamily: FONT_KAI }}
                />
                <button
                  type="button"
                  onClick={() => setView("garden")}
                  className="h-8 cursor-pointer rounded-lg bg-stone-900 px-3 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950"
                >
                  Save
                </button>
              </div>

              <table className="mt-4 w-full text-left text-xs">
                <thead>
                  <tr
                    className="border-b border-stone-200 text-[10px] uppercase text-stone-500 dark:border-stone-800"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    <th className="pb-1.5">Role</th>
                    <th className="pb-1.5">Family</th>
                    <th className="pb-1.5 text-right">Weight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  <tr>
                    <td className="py-1.5 text-stone-500" style={{ fontFamily: FONT_MONO }}>Display</td>
                    <td className="py-1.5 text-sm italic" style={{ fontFamily: FONT_DISPLAY, fontWeight: 400 }}>
                      Instrument Serif
                    </td>
                    <td className="py-1.5 text-right" style={{ fontFamily: FONT_MONO }}>400 / 400i</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 text-stone-500" style={{ fontFamily: FONT_MONO }}>UI Sans</td>
                    <td className="py-1.5 font-semibold" style={{ fontFamily: FONT_SANS }}>
                      Plus Jakarta Sans
                    </td>
                    <td className="py-1.5 text-right" style={{ fontFamily: FONT_MONO }}>200–800</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 text-stone-500" style={{ fontFamily: FONT_MONO }}>ZH Body</td>
                    <td className="py-1.5" style={{ fontFamily: FONT_KAI }}>
                      霞鹜文楷 WenKai
                    </td>
                    <td className="py-1.5 text-right" style={{ fontFamily: FONT_MONO }}>300 / 400 / 700</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 text-stone-500" style={{ fontFamily: FONT_MONO }}>Code</td>
                    <td className="py-1.5" style={{ fontFamily: FONT_MONO }}>
                      Geist Mono
                    </td>
                    <td className="py-1.5 text-right" style={{ fontFamily: FONT_MONO }}>100–900</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Fragment 3: CSS Font Stack Card */}
          <div className="flex flex-col justify-between rounded-xl border border-stone-200 bg-stone-900 p-5 text-stone-100 dark:border-stone-700 dark:bg-stone-950">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-100">推荐 CSS 字体栈</span>
                <button
                  type="button"
                  onClick={() => copyText(CSS_SNIPPET, setCopiedCode)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-stone-700 px-2 py-1 text-[11px] text-stone-200 hover:bg-stone-800"
                  style={{ fontFamily: FONT_MONO }}
                >
                  {copiedCode ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
                  <span>{copiedCode ? "已复制" : "复制"}</span>
                </button>
              </div>
              <pre
                className="mt-3 overflow-x-auto rounded-lg bg-black/35 p-3.5 text-[11.5px] leading-relaxed text-stone-200"
                style={{ fontFamily: FONT_MONO }}
              >
                <code>{CSS_SNIPPET}</code>
              </pre>
            </div>

            <div
              className="mt-4 rounded-lg border border-stone-800 bg-stone-800/40 p-3 text-[12.5px] leading-relaxed text-stone-300"
              style={{ fontFamily: FONT_KAI }}
            >
              <div className="font-bold text-emerald-300">气质提示</div>
              <p className="mt-1">
                搭配浅暖米色（#FAF8F4）与深墨绿点缀，最能放大 Instrument Serif 斜体与霞鹜文楷的松弛书卷感。
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
