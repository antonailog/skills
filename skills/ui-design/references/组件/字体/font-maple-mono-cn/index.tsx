// 来源：https://font.subf.dev/en/ ｜ 许可证：SIL OFL 1.1（npm 切片包 @chinese-fonts/maple-mono-cn@2.0.0 声明 MIT）
// 移植说明：自建 1500×560 字体样张迷你应用框；离线加载 MapleMono-CN Regular/Italic/Medium/Bold 四个切片包（注：Medium 切片 CSS 注册字族名为 "Maple Mono CN Medium"），重点演示中英严格 2:1 等宽对齐、手写风斜体与编程连字。

import "./fonts";
import { useState, type CSSProperties } from "react";
import { Check, Code2, Copy, Grid, RotateCcw, Terminal } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

const FONT_MAPLE = "'Maple Mono CN', monospace";
const FONT_MAPLE_MEDIUM = "'Maple Mono CN Medium', 'Maple Mono CN', monospace";
const FONT_SYS_MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const VIEWS = [
  { key: "overview", label: "综合样张" },
  { key: "alignment", label: "2:1 表格与树形图" },
  { key: "italic", label: "手写斜体与连字" },
  { key: "playground", label: "实时试打" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];
type StyleKey = "regular" | "italic" | "medium" | "bold";

const STYLE_MODES: { key: StyleKey; label: string; weight: number; italic: boolean; family: string; desc: string }[] = [
  { key: "regular", label: "400 Regular", weight: 400, italic: false, family: FONT_MAPLE, desc: "圆角正文代码" },
  { key: "italic", label: "400 Italic", weight: 400, italic: true, family: FONT_MAPLE, desc: "灵动手写斜体" },
  { key: "medium", label: "500 Medium", weight: 500, italic: false, family: FONT_MAPLE_MEDIUM, desc: "略厚清晰强调" },
  { key: "bold", label: "700 Bold", weight: 700, italic: false, family: FONT_MAPLE, desc: "关键字与标题" },
];

const MD_TABLE = [
  "+------------------+--------+--------+----------------------+",
  "| 模块名称         | 状态   | 耗时   | 说明                 |",
  "+------------------+--------+--------+----------------------+",
  "| 字体样张系统     | READY  | 14.2ms | 中英严格 2:1 等宽    |",
  "| Markdown 表格    | READY  | 08.5ms | 竖线对齐绝不错位     |",
  "| CLI 终端树形图   | READY  | 03.1ms | 汉字 = 2x ASCII 宽   |",
  "| 手写斜体注释     | READY  | 06.4ms | // cursive italic    |",
  "+------------------+--------+--------+----------------------+",
].join("\n");

const TREE_OUTPUT = [
  "my-app/components",
  "├── fonts/",
  "│   ├── font-maple-mono-cn/  # 中英 2:1 严格对齐",
  "│   ├── font-jetbrains-mono/ # 138+ 编程连字标杆",
  "│   └── pair-modern-saas/    # 现代极简产品套",
  "├── dist/index.html          # 单文件离线交付",
  "└── README.md                # 100% 本地 WOFF2",
].join("\n");

const LIGATURE_SAMPLES = [
  { group: "箭头 Arrows", code: "->  =>  <->  <=>  ==>  <==" },
  { group: "比较与相等", code: "==  ===  !=  !==  <=  >=" },
  { group: "逻辑与管道", code: "&&  ||  ??  |>  <|  ::" },
  { group: "标签与注释", code: "[TODO]  [INFO]  //  /* */" },
];

const PLAY_PRESETS = [
  {
    label: "2:1 对齐检验",
    text: "12345678901234567890|\n一二三四五六七八九十|\n中英混排 AB12 严格对齐|\nMaple Mono CN 2026! |",
  },
  {
    label: "Markdown 表格",
    text: "| 字体名称     | 特点             | 比例 |\n| ------------ | ---------------- | ---- |\n| Maple Mono   | 圆角 + 手写斜体  | 2:1  |\n| 终端表格对齐 | 告别竖线参差不齐 | 严格 |",
  },
  {
    label: "手写斜体与连字",
    text: "// Cursive italic comments look effortless!\nconst align = (zh: string, en: string) => zh !== en && zh.length >= 2;",
  },
];

export default function FontMapleMonoCnDemo() {
  const [view, setView] = useState<ViewKey>("overview");
  const [styleKey, setStyleKey] = useState<StyleKey>("regular");
  const [ligatures, setLigatures] = useState(true);
  const [compareSysMono, setCompareSysMono] = useState(false);
  const [showGuides, setShowGuides] = useState(true);
  const [copied, setCopied] = useState(false);

  // Playground state
  const [sampleText, setSampleText] = useState(PLAY_PRESETS[0].text);
  const [playSize, setPlaySize] = useState(17);

  const activeStyle = STYLE_MODES.find((s) => s.key === styleKey) ?? STYLE_MODES[0];

  const ligaStyle: CSSProperties = ligatures
    ? { fontVariantLigatures: "contextual common-ligatures", fontFeatureSettings: '"liga" 1, "calt" 1' }
    : { fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "calt" 0' };

  const handleCopy = () => {
    navigator.clipboard?.writeText(`font-family: ${FONT_MAPLE};`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground"
      style={{ fontFamily: FONT_MAPLE }}
    >
      {/* Top Specimen Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-orange-600 text-[11px] font-bold text-white dark:bg-orange-500">
            MM
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-xs font-bold">Maple Mono CN</div>
            <div className="text-[11px] text-muted-foreground">中英严格 2:1 等宽 · 圆角 · 手写斜体 · SIL OFL</div>
          </div>

          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Maple Mono CN 样张视图" />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLigatures((v) => !v)}
            aria-pressed={ligatures}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center rounded-md border px-2.5 text-xs font-medium transition-colors",
              ligatures
                ? "border-foreground bg-foreground text-background"
                : "bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            连字 {ligatures ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border bg-background px-2.5 text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            title="复制 CSS font-family"
          >
            {copied ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
            <span>{copied ? "已复制" : "'Maple Mono CN'"}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {view === "overview" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Hero Specimen + 2:1 Ruler Proof + 4 Faces Switcher */}
            <div className="flex flex-col justify-between gap-3.5 p-5 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-full border border-orange-300/70 bg-orange-100/70 px-2.5 py-0.5 text-[11px] font-bold text-orange-900 dark:border-orange-800/70 dark:bg-orange-950/50 dark:text-orange-200">
                    中英严格 2:1 · 圆角手写斜体
                  </span>
                  <div className="flex items-center gap-1">
                    {STYLE_MODES.map((m) => (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => setStyleKey(m.key)}
                        className={cn(
                          "cursor-pointer rounded border px-2 py-0.5 text-[11px] transition-colors",
                          styleKey === m.key
                            ? "border-foreground bg-foreground text-background"
                            : "bg-background text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className="text-[26px] leading-[1.28] text-foreground sm:text-[30px]"
                  style={{
                    fontFamily: activeStyle.family,
                    fontWeight: activeStyle.weight,
                    fontStyle: activeStyle.italic ? "italic" : "normal",
                    ...ligaStyle,
                  }}
                >
                  圆角等宽与手写斜体 =&gt; 2:1 严格对齐
                  <div
                    className="mt-1 text-[16px] italic text-muted-foreground"
                    style={{ fontFamily: FONT_MAPLE, fontWeight: 400 }}
                  >
                    {"// Rounded monospace with expressive cursive italics & CJK alignment"}
                  </div>
                </div>

                <p className="text-[13px] leading-[1.7] text-foreground/85" style={ligaStyle}>
                  中文开发者社区高口碑开源等宽字体：微圆角笔画降低长时间盯屏的锋利疲惫感，斜体采用灵动手写风，最核心的优势是每个汉字精确等于两个 ASCII 字符宽度，让代码注释、CLI 树形图和 Markdown 表格彻底告别错位。
                </p>
              </div>

              {/* Live 2:1 Pixel Ruler Proof */}
              <div className="space-y-2.5">
                <div className="rounded-lg border bg-card p-3">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="font-bold text-foreground">中英 2:1 严格对齐标尺（末列 | 完全重合）</span>
                    <span>1 汉字 = 2 ASCII</span>
                  </div>
                  <pre
                    className="overflow-x-auto text-[14px] leading-[1.6] text-foreground"
                    style={{ fontFamily: FONT_MAPLE }}
                  >
{`123456789012345678901234567890|
一二三四五六七八九十一二三四五|
中英混排 Markdown 表格 012345 |`}
                  </pre>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {STYLE_MODES.map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setStyleKey(m.key)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-2.5 py-2 text-left transition-colors",
                        styleKey === m.key
                          ? "border-foreground bg-foreground text-background"
                          : "bg-card text-foreground hover:bg-muted/50",
                      )}
                    >
                      <div
                        className="text-base leading-none"
                        style={{
                          fontFamily: m.family,
                          fontWeight: m.weight,
                          fontStyle: m.italic ? "italic" : "normal",
                        }}
                      >
                        代码 Ag
                      </div>
                      <div
                        className={cn(
                          "mt-1 truncate text-[10px]",
                          styleKey === m.key ? "text-background/75" : "text-muted-foreground",
                        )}
                      >
                        {m.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Code Block with Cursive Comments + Aligned Table + Buttons */}
            <div className="flex flex-col justify-between gap-3 p-4 lg:col-span-5">
              {/* Code Block */}
              <div className="overflow-hidden rounded-lg border bg-zinc-950 text-zinc-100">
                <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-3 py-1.5 text-[11px] text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Code2 className="size-3.5 text-orange-400" />
                    maple.ts
                  </span>
                  <span className="italic text-orange-300">cursive italic</span>
                </div>
                <pre
                  className="overflow-x-auto p-3 text-[12px] leading-[1.68]"
                  style={{ fontFamily: FONT_MAPLE, ...ligaStyle }}
                >
                  <span className="italic text-zinc-400">{"// 手写斜体注释: function & return look warm\n"}</span>
                  <span className="text-orange-300 font-bold">const</span> format = (msg:{" "}
                  <span className="text-emerald-300">string</span>) =&gt; {"{\n"}
                  {"  "}
                  <span className="text-sky-300 font-bold">if</span> (msg !== <span className="text-amber-200">&quot;&quot;</span>) {"{\n"}
                  {"    "}
                  <span className="text-sky-300 italic">return</span> `✓ ${"{msg}"}`; <span className="italic text-zinc-500">{"// [TODO] ok"}</span>
                  {"\n  }\n};"}
                </pre>
              </div>

              {/* Compact 2:1 Text Table Preview */}
              <div className="rounded-lg border bg-card p-3">
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-bold text-foreground">纯文本中英表格</span>
                  <button
                    type="button"
                    onClick={() => setView("alignment")}
                    className="cursor-pointer text-[11px] underline underline-offset-2 hover:text-foreground"
                  >
                    全屏对齐实测 →
                  </button>
                </div>
                <pre
                  className="overflow-x-auto text-[11.5px] leading-[1.55] text-foreground/90"
                  style={{ fontFamily: FONT_MAPLE }}
                >
{`| 项目名称   | 字重    | 对齐   |
| ---------- | ------- | ------ |
| 霞鹜文楷   | 300/700 | 比例宽 |
| Maple Mono | 400/700 | 2:1 准 |`}
                </pre>
              </div>

              {/* Buttons & Numerals */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/35 px-3 py-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setView("alignment")}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md bg-foreground px-2.5 text-[11px] font-bold text-background"
                  >
                    <Terminal className="size-3" />
                    2:1 表格与树
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("italic")}
                    className="inline-flex h-7 cursor-pointer items-center rounded-md border bg-background px-2.5 text-[11px] hover:bg-muted"
                  >
                    手写斜体对比
                  </button>
                </div>
                <span className="text-[11px] text-muted-foreground">0123456789 · =&gt; !==</span>
              </div>
            </div>
          </div>
        )}

        {view === "alignment" && (
          <div className="flex h-full flex-col gap-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3.5 py-2 text-xs">
              <div className="flex items-center gap-2">
                <Grid className="size-3.5 text-orange-600 dark:text-orange-400" />
                <span className="font-bold text-foreground">
                  当前渲染：{compareSysMono ? "系统默认等宽（常见中英错位对照）" : "Maple Mono CN（严格 2:1 对齐）"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowGuides((v) => !v)}
                  className={cn(
                    "cursor-pointer rounded-md border px-2.5 py-1 text-[11px] transition-colors",
                    showGuides ? "border-foreground bg-foreground text-background" : "bg-background text-muted-foreground",
                  )}
                >
                  辅助标尺 {showGuides ? "ON" : "OFF"}
                </button>
                <button
                  type="button"
                  onClick={() => setCompareSysMono((v) => !v)}
                  className={cn(
                    "cursor-pointer rounded-md border px-2.5 py-1 text-[11px] transition-colors",
                    compareSysMono
                      ? "border-amber-600 bg-amber-600 text-white"
                      : "bg-background text-foreground hover:bg-muted",
                  )}
                >
                  {compareSysMono ? "切回 Maple Mono CN" : "对比系统默认等宽"}
                </button>
              </div>
            </div>

            <div
              className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-12"
              style={{ fontFamily: compareSysMono ? FONT_SYS_MONO : FONT_MAPLE }}
            >
              <div className="flex flex-col overflow-hidden rounded-lg border bg-card lg:col-span-7">
                <div className="flex items-center justify-between border-b bg-muted/40 px-3.5 py-2 text-[11px] text-muted-foreground">
                  <span className="font-bold text-foreground">Markdown 表格对齐实测</span>
                  <span>观察右侧 | 边界线</span>
                </div>
                <pre
                  className={cn(
                    "flex-1 overflow-auto p-4 text-[12.5px] leading-[1.7] text-foreground",
                    showGuides &&
                      "bg-[linear-gradient(to_right,rgba(249,115,22,0.08)_1px,transparent_1px)] bg-[length:2ch_100%]",
                  )}
                  style={{ fontFamily: compareSysMono ? FONT_SYS_MONO : FONT_MAPLE }}
                >
                  {MD_TABLE}
                </pre>
              </div>

              <div className="flex flex-col overflow-hidden rounded-lg border bg-zinc-950 text-zinc-100 lg:col-span-5">
                <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-3.5 py-2 text-[11px] text-zinc-400">
                  <span className="font-bold text-zinc-100">终端目录树形图</span>
                  <span># 注释列对齐</span>
                </div>
                <pre
                  className="flex-1 overflow-auto p-4 text-[12.5px] leading-[1.75] text-zinc-200"
                  style={{ fontFamily: compareSysMono ? FONT_SYS_MONO : FONT_MAPLE }}
                >
                  {TREE_OUTPUT}
                </pre>
              </div>
            </div>
          </div>
        )}

        {view === "italic" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Cursive Italic Comparison */}
            <div className="space-y-3 p-5 lg:col-span-7">
              <div className="text-xs font-bold text-muted-foreground">正体 vs 手写风斜体（Cursive Italic）</div>
              <div className="space-y-2.5">
                {[
                  { label: "手写特征字母", text: "a  f  g  k  l  r  s  v  w  y  z" },
                  { label: "代码关键字", text: "async function return import export default" },
                  { label: "中英注释行", text: "// 圆角结构与温润手写斜体，阅读注释如批注般轻松" },
                ].map((row) => (
                  <div key={row.label} className="rounded-lg border bg-card p-3.5">
                    <div className="mb-1.5 text-[11px] text-muted-foreground">{row.label}</div>
                    <div className="text-[16px] text-foreground/85">{row.text}</div>
                    <div className="mt-1 text-[17px] italic text-orange-700 dark:text-orange-300">{row.text}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: 4 Weights & Ligatures */}
            <div className="flex flex-col justify-between gap-3 p-5 lg:col-span-5">
              <div className="space-y-2">
                <div className="text-xs font-bold text-muted-foreground">四款已加载字形（含 Medium 独立切片）</div>
                <div className="divide-y rounded-lg border bg-card">
                  {STYLE_MODES.map((m) => (
                    <div key={m.key} className="flex items-baseline justify-between gap-3 px-3.5 py-2.5">
                      <span
                        className="text-[15px] text-foreground"
                        style={{
                          fontFamily: m.family,
                          fontWeight: m.weight,
                          fontStyle: m.italic ? "italic" : "normal",
                        }}
                      >
                        等宽代码 Maple 0123
                      </span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">{m.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 rounded-lg border bg-card p-3.5">
                <div className="text-xs font-bold text-foreground">
                  编程连字（{ligatures ? "已开启" : "已关闭"}）
                </div>
                <div className="space-y-1.5 text-[14px]" style={ligaStyle}>
                  {LIGATURE_SAMPLES.map((l) => (
                    <div key={l.group} className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-muted-foreground">{l.group}</span>
                      <span className="font-medium text-foreground">{l.code}</span>
                    </div>
                  ))}
                </div>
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

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1">
                  {STYLE_MODES.map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setStyleKey(m.key)}
                      className={cn(
                        "cursor-pointer rounded border px-2 py-0.5 text-[11px]",
                        styleKey === m.key
                          ? "border-foreground bg-foreground text-background"
                          : "bg-background text-muted-foreground",
                      )}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-1.5 text-muted-foreground">
                  <span>字号</span>
                  <input
                    type="range"
                    min={12}
                    max={30}
                    step={1}
                    value={playSize}
                    onChange={(e) => setPlaySize(Number(e.target.value))}
                    className="h-1.5 w-20 cursor-pointer accent-foreground"
                  />
                  <span className="w-8 text-foreground tabular-nums">{playSize}px</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setSampleText(PLAY_PRESETS[0].text);
                    setStyleKey("regular");
                    setPlaySize(17);
                    setLigatures(true);
                  }}
                  title="重置"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border bg-background text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="size-3.5" />
                </button>
              </div>
            </div>

            <textarea
              aria-label="编辑 Maple Mono CN 试打文本"
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="min-h-0 flex-1 resize-none rounded-xl border bg-card p-5 text-foreground outline-none focus:border-foreground/40"
              style={{
                fontFamily: activeStyle.family,
                fontSize: `${playSize}px`,
                fontWeight: activeStyle.weight,
                fontStyle: activeStyle.italic ? "italic" : "normal",
                lineHeight: 1.65,
                ...ligaStyle,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
