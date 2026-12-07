// 来源：https://github.com/lxgw/LxgwWenKai ｜ 许可证：SIL OFL 1.1（npm 切片包 lxgw-wenkai-webfont@1.7.0 声明 MIT）
// 移植说明：自建 1500×560 字体样张迷你应用框；通过 lxgw-wenkai-webfont/style.css 本地离线加载 300/400/700 字重及同源 LXGW WenKai Mono 变体，仅作用于 Demo 容器内。

import "./fonts";
import { useState } from "react";
import { BookOpen, Bookmark, Check, Copy, FileText, Hash, RotateCcw, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

const FONT_WENKAI = "'LXGW WenKai', serif";
const FONT_WENKAI_MONO = "'LXGW WenKai Mono', monospace";

const VIEWS = [
  { key: "overview", label: "综合样张" },
  { key: "notes", label: "笔记与引文" },
  { key: "compare", label: "字重与 Mono 对照" },
  { key: "playground", label: "实时试打" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];
type WeightOpt = 300 | 400 | 700;
type FamilyMode = "proportional" | "mono";

const WEIGHT_ITEMS: { w: WeightOpt; name: string; zh: string; role: string }[] = [
  { w: 300, name: "Light", zh: "细楷", role: "副标题、旁注与大号轻盈引语" },
  { w: 400, name: "Regular", zh: "常规", role: "博客、知识库与播客笔记长文" },
  { w: 700, name: "Bold", zh: "粗楷", role: "章节标题、重点句与卡片主标" },
];

const SCALE_STEPS = [
  { tag: "Display · 36px", size: 36, weight: 700 as WeightOpt, text: "落霞与孤鹜齐飞，屏幕亦见温润楷意" },
  { tag: "Heading · 24px", size: 24, weight: 700 as WeightOpt, text: "数字花园与知识库排版 · Humanist Screen Kai" },
  { tag: "Lead · 18px", size: 18, weight: 400 as WeightOpt, text: "兼具楷书笔意与黑体清晰骨架，低分屏依然锐利耐读。" },
  { tag: "Body · 15px", size: 15, weight: 400 as WeightOpt, text: "在长篇读书笔记、播客整理和个人博客中，霞鹜文楷能够缓和传统黑体的冷硬感，同时保留良好的视觉扫描效率。" },
  { tag: "Caption · 12px", size: 12, weight: 300 as WeightOpt, text: "2026年11月25日 · 修订版 v1.7.0 · SIL Open Font License 1.1 · 笔记归档 #042" },
];

const NOTE_CHAPTERS = [
  {
    id: "craft",
    title: "一、为何屏幕阅读偏爱轻楷",
    meta: "阅读笔记 · 6 分钟",
    quote: "“真正耐读的中文字体，应当在笔画收放间留出呼吸感，而不是把每一寸像素都填满。”",
    body: "传统楷书多为纸面毛笔比例设计，在 14px–16px 屏幕上往往出现撇捺过细、中宫偏紧的问题。霞鹜文楷在保留人文顿笔与手写温度的同时，刻意放宽字怀并统一重心，让电脑与平板上的长篇阅读既温润又不费眼。",
    aside: "批注：400 字重配合 1.85 行高与 58ch–64ch 栏宽，是中文知识库最舒适的黄金节奏。",
    code: `// 推荐知识库字体栈（正文 + 等宽代码块）\n:root {\n  --font-reading: 'LXGW WenKai', serif;\n  --font-note-mono: 'LXGW WenKai Mono', monospace;\n}`,
  },
  {
    id: "podcast",
    title: "二、播客复盘里的层级安排",
    meta: "播客摘录 · 第 84 期",
    quote: "“把一期两小时的对谈沉淀成可复习的图文卡片，核心不是记下所有原话，而是标清判断与转折。”",
    body: "使用 700 Bold 标记每个核心议题，400 Regular 铺陈嘉宾论证，300 Light 写时间轴与背景补充，再用同源 LXGW WenKai Mono 排版关键词标签和 CLI 示例。整页气质统一，不会出现黑体配等宽时的割裂感。",
    aside: "批注：标点「」、《》与破折号——在文楷中比例克制，非常适合整理对话金句。",
    code: `[00:18:42] 嘉宾观点 => 先建最小闭环，再谈规模化\n[00:41:15] 复盘结论 => 工具决定下限，品位决定上限`,
  },
  {
    id: "bilingual",
    title: "三、中英混排与数字节奏",
    meta: "排版实测 · 2026",
    quote: "“好的双语排版不需要频繁手动切字体，西文与数字本身就应与汉字重心相合。”",
    body: "霞鹜文楷内置经过调校的西文与数字字形，在笔记中夹杂 Markdown、TypeScript、API 2.0 或 ¥1,280.50 这类信息时，视觉灰度平滑自然，避免了系统西文生硬突兀的问题。",
    aside: "批注：若需要严格对齐代码与表格，可无缝切换至同包的 LXGW WenKai Mono。",
    code: `export const readingPreset = {\n  fontSize: "16px",\n  lineHeight: 1.85,\n  family: "LXGW WenKai",\n};`,
  },
];

const TABLE_ROWS = [
  { title: "《设计心理学》第三章摘录", tag: "读书笔记", weight: "400", words: "3,420 字", updated: "11-24" },
  { title: "独立产品排版的温润感来源", tag: "设计思考", weight: "300 / 700", words: "2,180 字", updated: "11-22" },
  { title: "播客 Ep.48 · 开源字体制作史", tag: "播客复盘", weight: "400 / Mono", words: "4,960 字", updated: "11-19" },
  { title: "周报模板与 CLI 归档脚本", tag: "工作流", weight: "Mono 400", words: "1,540 字", updated: "11-15" },
];

const PRESETS = [
  {
    label: "知识库长文",
    text: "霞鹜文楷（LXGW WenKai）融合楷体的温润手写感与黑体的清晰骨架，在 300 Light、400 Regular 与 700 Bold 三档字重下皆从容耐读，是中文博客、播客笔记与个人知识库的理想正文选择。",
  },
  {
    label: "引文与标点",
    text: "「落霞与孤鹜齐飞，秋水共长天一色。」——王勃《滕王阁序》；2026年11月25日 · 第 0123456789 号书签 · Reading Notes & Essays.",
  },
  {
    label: "中英代码混排",
    text: "const note = '温润人文与清晰代码并存'; // LXGW WenKai & WenKai Mono => 0123456789 != OIl1",
  },
];

export default function FontLxgwWenkaiDemo() {
  const [view, setView] = useState<ViewKey>("overview");
  const [familyMode, setFamilyMode] = useState<FamilyMode>("proportional");
  const [heroWeight, setHeroWeight] = useState<WeightOpt>(400);
  const [copied, setCopied] = useState(false);

  // Notes view state
  const [chapterId, setChapterId] = useState(NOTE_CHAPTERS[0].id);
  const [noteSize, setNoteSize] = useState<15 | 16.5 | 18>(16.5);
  const [bookmarked, setBookmarked] = useState(true);

  // Playground state
  const [sampleText, setSampleText] = useState(PRESETS[0].text);
  const [playWeight, setPlayWeight] = useState<WeightOpt>(400);
  const [playSize, setPlaySize] = useState(21);
  const [playLeading, setPlayLeading] = useState(1.85);

  const activeFont = familyMode === "mono" ? FONT_WENKAI_MONO : FONT_WENKAI;
  const activeChapter = NOTE_CHAPTERS.find((c) => c.id === chapterId) ?? NOTE_CHAPTERS[0];

  const handleCopy = () => {
    navigator.clipboard?.writeText(`font-family: ${activeFont};`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      {/* Top Specimen Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-amber-900/90 text-xs font-bold text-amber-50 dark:bg-amber-200 dark:text-amber-950"
            style={{ fontFamily: FONT_WENKAI }}
          >
            楷
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-xs font-semibold" style={{ fontFamily: FONT_WENKAI }}>
              霞鹜文楷 · LXGW WenKai
            </div>
            <div className="text-[11px] text-muted-foreground">
              300 / 400 / 700 · 含 Mono 变体 · SIL OFL 1.1
            </div>
          </div>

          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="霞鹜文楷样张视图" />
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-md border bg-background p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setFamilyMode("proportional")}
              className={cn(
                "cursor-pointer rounded px-2 py-0.5 font-medium transition-colors",
                familyMode === "proportional"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              WenKai
            </button>
            <button
              type="button"
              onClick={() => setFamilyMode("mono")}
              className={cn(
                "cursor-pointer rounded px-2 py-0.5 font-medium transition-colors",
                familyMode === "mono"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Mono
            </button>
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
            <span>{copied ? "已复制" : familyMode === "mono" ? "'LXGW WenKai Mono'" : "'LXGW WenKai'"}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area (font scoped strictly inside) */}
      <div className="min-h-0 flex-1 overflow-y-auto" style={{ fontFamily: activeFont }}>
        {view === "overview" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Hero specimen + paragraph + numerals + weight switcher */}
            <div className="flex flex-col justify-between gap-3.5 bg-amber-50/25 p-5 dark:bg-amber-950/10 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="rounded-full border border-amber-300/70 bg-amber-100/70 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 dark:border-amber-800/70 dark:bg-amber-900/40 dark:text-amber-200">
                      屏幕阅读楷体标杆
                    </span>
                    <span>当前字体：{familyMode === "mono" ? "LXGW WenKai Mono" : "LXGW WenKai"}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    {WEIGHT_ITEMS.map((item) => (
                      <button
                        key={item.w}
                        type="button"
                        onClick={() => setHeroWeight(item.w)}
                        className={cn(
                          "cursor-pointer rounded-md border px-2 py-0.5 text-xs transition-colors",
                          heroWeight === item.w
                            ? "border-foreground bg-foreground text-background"
                            : "bg-background text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {item.w} {item.zh}
                      </button>
                    ))}
                  </div>
                </div>

                <h1
                  className="text-[32px] leading-[1.28] tracking-[0.01em] text-foreground sm:text-[38px]"
                  style={{ fontWeight: heroWeight }}
                >
                  笔意温润而不失筋骨，长读如晤清风
                  <span
                    className="mt-1 block text-[19px] text-muted-foreground sm:text-[22px]"
                    style={{ fontWeight: heroWeight === 700 ? 400 : 300 }}
                  >
                    Warm Humanist Kai Crafted for Long-Form Screen Reading
                  </span>
                </h1>

                <p className="max-w-[60ch] text-[15px] leading-[1.82] font-normal text-foreground/85">
                  霞鹜文楷将传统楷书的手写温度融入现代黑体的清晰结构：撇捺克制、中宫疏朗，在{" "}
                  <span className="font-bold text-foreground">15px–18px</span> 的博客正文、播客复习卡片与知识库页面中极度耐读。自带{" "}
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[13.5px]" style={{ fontFamily: FONT_WENKAI_MONO }}>
                    LXGW WenKai Mono
                  </span>{" "}
                  等宽变体，正文与代码片段天然气韵贯通。
                </p>
              </div>

              {/* Numerals + punctuation + 3 weights preview */}
              <div className="space-y-2.5">
                <div className="rounded-lg border bg-background/85 px-3.5 py-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[17px] font-bold tracking-wide text-foreground">
                      0123456789 · 二〇二六年 · ¥298.00 · 98.6%
                    </span>
                    <span className="text-xs text-muted-foreground">数字与中英标点</span>
                  </div>
                  <div className="mt-1 text-[13.5px] text-muted-foreground">
                    《霞鹜文楷》「轻楷体」——“温润清雅，耐读持久”；！？：……（Reading · Note #42）
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {WEIGHT_ITEMS.map((item) => (
                    <button
                      key={item.w}
                      type="button"
                      onClick={() => setHeroWeight(item.w)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors",
                        heroWeight === item.w
                          ? "border-foreground bg-foreground text-background"
                          : "bg-card text-foreground hover:bg-muted/50",
                      )}
                    >
                      <div className="flex items-baseline justify-between">
                        <span className="text-lg leading-none" style={{ fontWeight: item.w }}>
                          文楷清韵
                        </span>
                        <span
                          className={cn(
                            "text-[11px]",
                            heroWeight === item.w ? "text-background/75" : "text-muted-foreground",
                          )}
                        >
                          {item.w}
                        </span>
                      </div>
                      <div
                        className={cn(
                          "mt-1 truncate text-[11px]",
                          heroWeight === item.w ? "text-background/80" : "text-muted-foreground",
                        )}
                      >
                        {item.zh} · {item.role}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Real UI fragments (Knowledge Card, Buttons, Table, Code) */}
            <div className="flex flex-col justify-between gap-3 p-4 lg:col-span-5">
              {/* Mini Knowledge Card & Buttons */}
              <div className="rounded-lg border bg-card p-3.5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300">
                    <Sparkles className="size-3.5" />
                    <span className="font-bold">知识库精选摘录</span>
                  </div>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                    #数字花园
                  </span>
                </div>
                <h2 className="mt-1.5 text-[17px] leading-snug font-bold">
                  如何给个人笔记挑一款久看不累的中文字体？
                </h2>
                <p className="mt-1 text-[13px] leading-[1.7] text-muted-foreground">
                  比起强调效率的黑体，轻楷在「思考、复盘与随笔」场景里更能让人慢下来，字里行间自带纸面笔记的亲切感。
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setView("notes")}
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md bg-foreground px-3 text-xs font-bold text-background transition-opacity hover:opacity-90"
                  >
                    <BookOpen className="size-3.5" />
                    展开阅读
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookmarked((b) => !b)}
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 text-xs text-foreground transition-colors hover:bg-muted"
                  >
                    <Bookmark className={cn("size-3.5", bookmarked && "fill-current text-amber-600")} />
                    {bookmarked ? "已收入书架" : "收藏笔记"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFamilyMode((m) => (m === "mono" ? "proportional" : "mono"))}
                    className="inline-flex h-7 cursor-pointer items-center rounded-md border border-dashed px-2.5 text-xs text-muted-foreground hover:text-foreground"
                  >
                    切 {familyMode === "mono" ? "比例款" : "Mono 款"}
                  </button>
                </div>
              </div>

              {/* Mini Table */}
              <div className="overflow-hidden rounded-lg border bg-card">
                <div className="flex items-center justify-between border-b bg-muted/40 px-3 py-1.5 text-[11px] text-muted-foreground">
                  <span className="font-bold text-foreground">最近整理的笔记</span>
                  <span>4 篇归档</span>
                </div>
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y">
                    {TABLE_ROWS.map((row) => (
                      <tr key={row.title} className="hover:bg-muted/30">
                        <td className="px-3 py-1.5 font-normal text-foreground">{row.title}</td>
                        <td className="px-2 py-1.5 text-[11px] text-muted-foreground">{row.tag}</td>
                        <td className="px-3 py-1.5 text-right text-[11px] text-muted-foreground tabular-nums">
                          {row.words}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Companion LXGW WenKai Mono Code Block */}
              <div className="rounded-lg border bg-muted/40 p-3">
                <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-bold text-foreground">同源 LXGW WenKai Mono 代码片段</span>
                  <span>woff2 本地切片</span>
                </div>
                <pre
                  className="overflow-x-auto text-[12px] leading-[1.6] text-foreground/90"
                  style={{ fontFamily: FONT_WENKAI_MONO }}
                >
{`// 楷意等宽注释与代码自然衔接
const style = { font: "LXGW WenKai", weight: [300, 400, 700] };`}
                </pre>
              </div>
            </div>
          </div>
        )}

        {view === "notes" && (
          <div className="grid h-full grid-cols-1 divide-y md:grid-cols-12 md:divide-x md:divide-y-0">
            {/* Left TOC Sidebar */}
            <aside className="flex flex-col justify-between bg-muted/20 p-4 md:col-span-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                    <FileText className="size-3.5 text-amber-700 dark:text-amber-300" />
                    个人知识库 · 目录
                  </span>
                  <span className="text-[11px] text-muted-foreground">3 节</span>
                </div>
                <nav className="space-y-1.5">
                  {NOTE_CHAPTERS.map((chap) => {
                    const active = chap.id === activeChapter.id;
                    return (
                      <button
                        key={chap.id}
                        type="button"
                        onClick={() => setChapterId(chap.id)}
                        className={cn(
                          "w-full cursor-pointer rounded-lg border p-2.5 text-left transition-colors",
                          active
                            ? "border-foreground/30 bg-card shadow-xs"
                            : "border-transparent hover:bg-muted/50",
                        )}
                      >
                        <div className="text-[13.5px] font-bold text-foreground">{chap.title}</div>
                        <div className="mt-0.5 text-[11px] text-muted-foreground">{chap.meta}</div>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="rounded-lg border bg-card p-3 text-xs">
                <div className="mb-1.5 flex items-center justify-between text-muted-foreground">
                  <span>阅读字号</span>
                  <span className="font-bold text-foreground">{noteSize}px</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {([15, 16.5, 18] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setNoteSize(sz)}
                      className={cn(
                        "cursor-pointer rounded border py-1 text-center text-xs transition-colors",
                        noteSize === sz
                          ? "border-foreground bg-foreground text-background"
                          : "bg-background text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {sz}px
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Right Reading Article */}
            <article className="flex flex-col justify-between gap-4 bg-amber-50/20 p-6 dark:bg-amber-950/10 md:col-span-8">
              <div className="max-w-[64ch] space-y-3.5">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>{activeChapter.meta}</span>
                  <button
                    type="button"
                    onClick={() => setBookmarked((b) => !b)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border bg-background px-2.5 py-0.5 text-[11px] hover:bg-muted"
                  >
                    <Bookmark className={cn("size-3", bookmarked && "fill-current text-amber-600")} />
                    {bookmarked ? "已收藏" : "加书签"}
                  </button>
                </div>

                <h2 className="text-[26px] leading-snug font-bold text-foreground">
                  {activeChapter.title}
                </h2>

                <blockquote className="rounded-r-lg border-l-3 border-amber-600/70 bg-amber-100/40 px-4 py-2.5 text-[15px] leading-[1.75] font-light text-foreground/90 dark:border-amber-400/70 dark:bg-amber-900/20">
                  {activeChapter.quote}
                </blockquote>

                <p className="leading-[1.88] text-foreground/90" style={{ fontSize: `${noteSize}px` }}>
                  {activeChapter.body}
                </p>

                <div className="rounded-lg border border-dashed bg-background/80 px-3.5 py-2 text-[13px] leading-[1.7] font-light text-muted-foreground">
                  {activeChapter.aside}
                </div>
              </div>

              <div className="rounded-lg border bg-card p-3">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Hash className="size-3" />
                  <span>LXGW WenKai Mono · 嵌入代码与时间轴</span>
                </div>
                <pre
                  className="overflow-x-auto text-[12.5px] leading-[1.6] text-foreground"
                  style={{ fontFamily: FONT_WENKAI_MONO }}
                >
                  {activeChapter.code}
                </pre>
              </div>
            </article>
          </div>
        )}

        {view === "compare" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Size & Weight Scale */}
            <div className="space-y-3 p-5 lg:col-span-7">
              <div className="text-xs font-bold text-muted-foreground">字号阶梯与三档字重（300 / 400 / 700）</div>
              <div className="divide-y rounded-lg border bg-card">
                {SCALE_STEPS.map((step) => (
                  <div key={step.tag} className="px-4 py-2.5">
                    <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>{step.tag}</span>
                      <span>font-weight: {step.weight}</span>
                    </div>
                    <div
                      className="truncate text-foreground"
                      style={{ fontSize: `${step.size}px`, fontWeight: step.weight, lineHeight: 1.3 }}
                    >
                      {step.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Proportional vs Mono Comparison */}
            <div className="flex flex-col justify-between gap-3 p-5 lg:col-span-5">
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-muted-foreground">比例宽 vs 同源等宽对照</div>

                <div className="rounded-lg border bg-card p-3.5">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="font-bold text-foreground">LXGW WenKai（比例宽）</span>
                    <span>正文 / 标题首选</span>
                  </div>
                  <div className="space-y-1 text-[14px] leading-[1.75]" style={{ fontFamily: FONT_WENKAI }}>
                    <div className="font-light">300 Light：清风拂纸面，The quick brown fox 012345</div>
                    <div className="font-normal">400 Regular：清风拂纸面，The quick brown fox 012345</div>
                    <div className="font-bold">700 Bold：清风拂纸面，The quick brown fox 012345</div>
                  </div>
                </div>

                <div className="rounded-lg border bg-card p-3.5">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="font-bold text-foreground">LXGW WenKai Mono（等宽版）</span>
                    <span>代码 / Markdown 对齐</span>
                  </div>
                  <div className="space-y-1 text-[13.5px] leading-[1.75]" style={{ fontFamily: FONT_WENKAI_MONO }}>
                    <div className="font-light">300 Light：清风拂纸面，The quick brown fox 012345</div>
                    <div className="font-normal">400 Regular：清风拂纸面，The quick brown fox 012345</div>
                    <div className="font-bold">700 Bold：清风拂纸面，The quick brown fox 012345</div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border bg-muted/40 p-3 text-xs leading-[1.7] text-muted-foreground">
                <div className="font-bold text-foreground">切片加载说明</div>
                使用 <code style={{ fontFamily: FONT_WENKAI_MONO }}>lxgw-wenkai-webfont</code>（unicode-range WOFF2 分片），比单文件全量字库加载快数倍，支持 300/400/700 正体与 Mono。
              </div>
            </div>
          </div>
        )}

        {view === "playground" && (
          <div className="flex h-full flex-col gap-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3.5 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {PRESETS.map((p) => (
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
                <div className="flex items-center gap-1">
                  {WEIGHT_ITEMS.map((item) => (
                    <button
                      key={item.w}
                      type="button"
                      onClick={() => setPlayWeight(item.w)}
                      className={cn(
                        "cursor-pointer rounded border px-2 py-0.5 text-[11px]",
                        playWeight === item.w
                          ? "border-foreground bg-foreground text-background"
                          : "bg-background text-muted-foreground",
                      )}
                    >
                      {item.w}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-1.5 text-muted-foreground">
                  <span>字号</span>
                  <input
                    type="range"
                    min={13}
                    max={44}
                    step={1}
                    value={playSize}
                    onChange={(e) => setPlaySize(Number(e.target.value))}
                    className="h-1.5 w-20 cursor-pointer accent-foreground"
                  />
                  <span className="w-8 text-foreground tabular-nums">{playSize}px</span>
                </label>

                <label className="flex items-center gap-1.5 text-muted-foreground">
                  <span>行高</span>
                  <input
                    type="range"
                    min={1.35}
                    max={2.2}
                    step={0.05}
                    value={playLeading}
                    onChange={(e) => setPlayLeading(Number(e.target.value))}
                    className="h-1.5 w-16 cursor-pointer accent-foreground"
                  />
                  <span className="w-8 text-foreground tabular-nums">{playLeading.toFixed(2)}</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setSampleText(PRESETS[0].text);
                    setPlayWeight(400);
                    setPlaySize(21);
                    setPlayLeading(1.85);
                    setFamilyMode("proportional");
                  }}
                  title="重置"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border bg-background text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="size-3.5" />
                </button>
              </div>
            </div>

            <textarea
              aria-label="编辑霞鹜文楷试打文本"
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="min-h-0 flex-1 resize-none rounded-xl border bg-amber-50/20 p-5 text-foreground outline-none focus:border-foreground/40 dark:bg-amber-950/10"
              style={{
                fontFamily: activeFont,
                fontSize: `${playSize}px`,
                fontWeight: playWeight,
                lineHeight: playLeading,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
