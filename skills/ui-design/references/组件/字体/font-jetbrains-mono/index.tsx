// 来源：https://www.jetbrains.com/lp/mono/ ｜ 许可证：SIL OFL 1.1（@fontsource-variable/jetbrains-mono@5.3.0）
// 移植说明：自建 1500×560 字体样张迷你应用框；通过 @fontsource-variable/jetbrains-mono 离线加载 100–800 可变正体与斜体，完整演示编程连字开关、易混字符辨识、代码块/终端/JSON 表格。

import "./fonts";
import { useState, type CSSProperties } from "react";
import { Check, Code2, Copy, RotateCcw, Terminal } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

const FONT_MONO = "'JetBrains Mono Variable', monospace";

const VIEWS = [
  { key: "overview", label: "综合样张" },
  { key: "ligatures", label: "连字与易混字符" },
  { key: "workspace", label: "代码终端与表格" },
  { key: "playground", label: "实时试打" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

const WEIGHTS = [100, 200, 300, 400, 500, 600, 700, 800] as const;

const LIGATURE_GROUPS = [
  { name: "箭头 Arrows", tokens: "->  =>  ==>  <->  <=>  <-  ->>" },
  { name: "相等 Equality", tokens: "==  ===  !=  !==  =~  !~" },
  { name: "比较 Compare", tokens: "<=  >=  <>  <=>  <<  >>" },
  { name: "逻辑 Logic", tokens: "&&  ||  ??  !!  ?.  ::" },
  { name: "管道与区间", tokens: "|>  <|  ..  ...  ..<  ::=" },
  { name: "注释与分隔", tokens: "//  /*  */  /**  ---  ===" },
];

const CONFUSABLE_PAIRS = [
  { chars: "0 O o", note: "带点数字零 vs 宽椭圆大写 O" },
  { chars: "1 l I |", note: "旗标 1 / 尾钩 l / 衬线 I / 竖线" },
  { chars: "5 S s", note: "平顶折角 5 vs 柔弧 S" },
  { chars: "2 Z z", note: "圆弧颈 2 vs 锐折角 Z" },
  { chars: "` ' \"", note: "反引号 / 单引号 / 双引号清晰分离" },
  { chars: "{ } [ ] ( )", note: "括号高区分度与垂直对称" },
];

const FILE_TABS = [
  {
    key: "ts",
    label: "scheduler.ts",
    lines: [
      { n: 1, comment: "// JetBrains Mono: 138+ ligatures & crisp italic comments", italic: true },
      { n: 2, code: "export async function dispatch(tasks: Task[]) {" },
      { n: 3, code: "  const ready = tasks.filter((t) => t.priority >= 2 && t.state !== 'idle');" },
      { n: 4, code: "  return ready.map((t) => ({ id: t.id, eta: t.ms ?? 0, ok: t.code === 200 }));" },
      { n: 5, code: "}" },
    ],
  },
  {
    key: "json",
    label: "telemetry.json",
    lines: [
      { n: 1, code: "{" },
      { n: 2, code: '  "service": "vector-search-01",  "version": "v4.12.0",' },
      { n: 3, code: '  "latency_ms": { "p50": 4.08, "p95": 11.90, "p99": 18.42 },' },
      { n: 4, code: '  "checksum": "0x9A0F1lI8",  "healthy": true' },
      { n: 5, code: "}" },
    ],
  },
  {
    key: "cli",
    label: "terminal.log",
    lines: [
      { n: 1, code: "$ pnpm test --filter=core --reporter=verbose" },
      { n: 2, code: "✓ parseTokens (0.84ms) -> 142 assertions passed" },
      { n: 3, code: "✓ verifyLigatures (1.12ms) => === !== >= <= ok" },
      { n: 4, comment: "# 0 errors, 0 warnings · done in 0.42s", italic: true },
    ],
  },
] as const;

const API_TABLE = [
  { ep: "POST /v1/chat", status: "200", p95: "142ms", rate: "99.98%", hash: "0f1lI9" },
  { ep: "GET  /v1/models", status: "200", p95: "018ms", rate: "100.0%", hash: "8O0a2Z" },
  { ep: "POST /v1/embed", status: "200", p95: "064ms", rate: "99.94%", hash: "5S7t1l" },
  { ep: "DEL  /v1/cache", status: "204", p95: "009ms", rate: "99.99%", hash: "c3Q0O1" },
];

const PLAY_PRESETS = [
  {
    label: "TypeScript 连字",
    text: "const match = (a: number, b: number) => a !== b && a >= 0 ? a === b : a <= 10;\n// 斜体注释：138+ 编程连字与高 x-height 扫描效率",
  },
  {
    label: "易混字符压测",
    text: "0O0O 1lI| 5S5S 2Z2Z {} [] () <> => !== === <= >= -> <-> :: |>\n0123456789 · API_KEY_0O1lI · 2026-11-25 18:09:42 UTC",
  },
  {
    label: "JSON 与中文注释",
    text: '{\n  "font": "JetBrains Mono Variable",\n  "weights": "100..800",\n  "note": "中英代码块、CLI 输出与快捷键首选等宽"\n}',
  },
];

export default function FontJetbrainsMonoDemo() {
  const [view, setView] = useState<ViewKey>("overview");
  const [weight, setWeight] = useState(500);
  const [italic, setItalic] = useState(false);
  const [ligatures, setLigatures] = useState(true);
  const [copied, setCopied] = useState(false);

  // Workspace tab
  const [fileTab, setFileTab] = useState<(typeof FILE_TABS)[number]["key"]>("ts");

  // Playground state
  const [sampleText, setSampleText] = useState(PLAY_PRESETS[0].text);
  const [playSize, setPlaySize] = useState(18);

  const ligaStyle: CSSProperties = ligatures
    ? { fontVariantLigatures: "contextual common-ligatures", fontFeatureSettings: '"liga" 1, "calt" 1' }
    : { fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "calt" 0' };

  const activeFile = FILE_TABS.find((f) => f.key === fileTab) ?? FILE_TABS[0];

  const handleCopy = () => {
    navigator.clipboard?.writeText(`font-family: ${FONT_MONO};`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground"
      style={{ fontFamily: FONT_MONO }}
    >
      {/* Top Specimen Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-foreground text-[11px] font-bold text-background">
            JB
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-xs font-semibold">JetBrains Mono Variable</div>
            <div className="text-[11px] text-muted-foreground">wght 100–800 · 138+ Ligatures · SIL OFL</div>
          </div>

          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="JetBrains Mono 样张视图" />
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
            onClick={() => setItalic((v) => !v)}
            aria-pressed={italic}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center rounded-md border px-2.5 text-xs font-medium transition-colors",
              italic
                ? "border-foreground bg-foreground text-background"
                : "bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="italic">Italic</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border bg-background px-2.5 text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            title="复制 CSS font-family"
          >
            {copied ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
            <span>{copied ? "已复制" : "font-family"}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {view === "overview" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Hero Specimen + Live Ligature Strip + Confusables + Weight Slider */}
            <div className="flex flex-col justify-between gap-3.5 p-5 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">
                    开发者首选等宽 · Tall x-height
                  </span>
                  <label className="flex items-center gap-2">
                    <span>字重</span>
                    <input
                      type="range"
                      min={100}
                      max={800}
                      step={50}
                      value={weight}
                      onChange={(e) => setWeight(Number(e.target.value))}
                      className="h-1.5 w-24 cursor-pointer accent-foreground"
                    />
                    <span className="w-8 font-semibold text-foreground tabular-nums">{weight}</span>
                  </label>
                </div>

                <div
                  className="text-[28px] leading-[1.22] tracking-[-0.02em] text-foreground sm:text-[32px]"
                  style={{ fontWeight: weight, fontStyle: italic ? "italic" : "normal", ...ligaStyle }}
                >
                  const flow = (x) =&gt; x !== 0 &amp;&amp; x &gt;= 1;
                  <div className="mt-1 text-[16px] text-muted-foreground" style={{ fontWeight: 400 }}>
                    专为代码扫描优化的等宽标杆 · 零与欧 / 一与 L 绝不混淆
                  </div>
                </div>

                <p className="text-[13px] leading-[1.68] text-foreground/85" style={ligaStyle}>
                  JetBrains Mono 通过刻意抬高小写字母高度（x-height），让 12px–14px 代码行在保持相同字宽的前提下更清晰易扫；内置 138+ 编程连字将{" "}
                  <span className="rounded bg-muted px-1 py-0.5 font-semibold">=&gt; !== === &lt;= -&gt;</span>{" "}
                  自然合并，大幅降低复杂表达式的视觉噪音。
                </p>
              </div>

              {/* Interactive Ligature + Confusable Strip */}
              <div className="space-y-2.5">
                <div className="rounded-lg border bg-card p-3">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      编程连字实时切换（当前：{ligatures ? "已开启 calt/liga" : "已关闭原始字符"}）
                    </span>
                    <button
                      type="button"
                      onClick={() => setLigatures((v) => !v)}
                      className="cursor-pointer text-[11px] underline underline-offset-2 hover:text-foreground"
                    >
                      点击切换对比
                    </button>
                  </div>
                  <div
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[19px] font-medium tracking-wide text-foreground"
                    style={{ fontStyle: italic ? "italic" : "normal", ...ligaStyle }}
                  >
                    <span>=&gt;</span>
                    <span>-&gt;</span>
                    <span>&lt;-&gt;</span>
                    <span>===</span>
                    <span>!==</span>
                    <span>&lt;=</span>
                    <span>&gt;=</span>
                    <span>::</span>
                    <span>|&gt;</span>
                    <span>&amp;&amp;</span>
                    <span>||</span>
                    <span>??</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { k: "0 O o", label: "零与字母 O" },
                    { k: "1 l I |", label: "一 / l / I / 竖线" },
                    { k: "0123456789", label: "等宽数字与符号" },
                  ].map((g) => (
                    <div key={g.k} className="rounded-lg border bg-muted/30 px-3 py-2">
                      <div className="text-[17px] font-semibold tracking-wider text-foreground">{g.k}</div>
                      <div className="mt-0.5 text-[10.5px] text-muted-foreground">{g.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Code Block, Terminal & API Table */}
            <div className="flex flex-col justify-between gap-3 p-4 lg:col-span-5">
              {/* Code Snippet */}
              <div className="overflow-hidden rounded-lg border bg-zinc-950 text-zinc-100">
                <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/90 px-3 py-1.5 text-[11px] text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Code2 className="size-3.5 text-emerald-400" />
                    router.ts
                  </span>
                  <span>{ligatures ? "ligatures: on" : "ligatures: off"}</span>
                </div>
                <pre
                  className="overflow-x-auto p-3 text-[12px] leading-[1.65]"
                  style={{ fontFamily: FONT_MONO, ...ligaStyle }}
                >
                  <span className="italic text-zinc-500">{"// 斜体注释 + 连字运算符\n"}</span>
                  <span className="text-sky-400">const</span>{" "}
                  <span className="text-amber-300">route</span> = (id:{" "}
                  <span className="text-emerald-400">string</span>) =&gt; {"{\n"}
                  {"  "}
                  <span className="text-sky-400">if</span> (id !== <span className="text-rose-300">&quot;0O1lI&quot;</span>) {"{\n"}
                  {"    "}
                  <span className="text-sky-400">return</span> <span className="text-emerald-300">200</span>;{"\n"}
                  {"  }\n"}
                  {"  "}
                  <span className="text-sky-400">return</span> <span className="text-amber-300">404</span>;{"\n"}
                  {"};"}
                </pre>
              </div>

              {/* Action Buttons with Kbd */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setView("workspace")}
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md bg-foreground px-2.5 text-[11px] font-semibold text-background"
                  >
                    <Terminal className="size-3" />
                    打开终端视图
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("ligatures")}
                    className="inline-flex h-7 cursor-pointer items-center rounded-md border px-2.5 text-[11px] hover:bg-muted"
                  >
                    连字对照
                  </button>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <kbd
                    className="rounded border bg-muted px-1.5 py-0.5 text-[10px] text-foreground"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    ⌘K
                  </kbd>
                  <kbd
                    className="rounded border bg-muted px-1.5 py-0.5 text-[10px] text-foreground"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    ⇧⏎
                  </kbd>
                </div>
              </div>

              {/* Compact API Telemetry Table */}
              <div className="overflow-hidden rounded-lg border bg-card">
                <div className="flex items-center justify-between border-b bg-muted/40 px-3 py-1.5 text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">API Latency &amp; Hash</span>
                  <span>tabular aligned</span>
                </div>
                <table className="w-full text-left text-[11.5px]">
                  <tbody className="divide-y">
                    {API_TABLE.map((row) => (
                      <tr key={row.ep} className="hover:bg-muted/30">
                        <td className="px-2.5 py-1.5 font-medium text-foreground">{row.ep}</td>
                        <td className="px-2 py-1.5 text-emerald-600 dark:text-emerald-400">{row.status}</td>
                        <td className="px-2 py-1.5 text-right text-muted-foreground">{row.p95}</td>
                        <td className="px-2.5 py-1.5 text-right text-muted-foreground">{row.hash}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {view === "ligatures" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: ON vs OFF Ligature Matrix */}
            <div className="space-y-3 p-5 lg:col-span-7">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">编程连字开关并排对比</span>
                <span className="text-muted-foreground">上：开启 calt · 下：关闭 none</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {LIGATURE_GROUPS.map((grp) => (
                  <div key={grp.name} className="rounded-lg border bg-card p-3">
                    <div className="mb-1.5 text-[11px] text-muted-foreground">{grp.name}</div>
                    <div
                      className="rounded bg-muted/50 px-2.5 py-1.5 text-[15px] font-medium text-foreground"
                      style={{
                        fontVariantLigatures: "contextual common-ligatures",
                        fontFeatureSettings: '"liga" 1, "calt" 1',
                      }}
                    >
                      {grp.tokens}
                    </div>
                    <div
                      className="mt-1 px-2.5 text-[13px] text-muted-foreground"
                      style={{
                        fontVariantLigatures: "none",
                        fontFeatureSettings: '"liga" 0, "calt" 0',
                      }}
                    >
                      {grp.tokens}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Confusable Glyphs & Weight Ladder */}
            <div className="flex flex-col justify-between gap-3 p-5 lg:col-span-5">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-foreground">易混字符辨识测试</div>
                <div className="grid grid-cols-2 gap-2">
                  {CONFUSABLE_PAIRS.map((pair) => (
                    <div key={pair.chars} className="rounded-lg border bg-card px-3 py-2">
                      <div className="text-[18px] font-semibold tracking-widest text-foreground">{pair.chars}</div>
                      <div className="mt-0.5 text-[10.5px] leading-snug text-muted-foreground">{pair.note}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border bg-card p-3">
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">字重 100–800 阶梯</span>
                  <span>{italic ? "Italic" : "Roman"}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center">
                  {WEIGHTS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWeight(w)}
                      className={cn(
                        "cursor-pointer rounded border px-1.5 py-1 text-xs transition-colors",
                        weight === w ? "border-foreground bg-foreground text-background" : "hover:bg-muted",
                      )}
                      style={{ fontWeight: w, fontStyle: italic ? "italic" : "normal" }}
                    >
                      {w} Ag
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {view === "workspace" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Mini IDE Editor */}
            <div className="flex flex-col bg-zinc-950 text-zinc-100 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-3 py-2">
                <div className="flex items-center gap-1">
                  {FILE_TABS.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setFileTab(t.key)}
                      className={cn(
                        "cursor-pointer rounded px-2.5 py-1 text-xs transition-colors",
                        fileTab === t.key
                          ? "bg-zinc-800 font-semibold text-white"
                          : "text-zinc-400 hover:text-zinc-200",
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] text-zinc-500">wght {weight}</span>
              </div>

              <div className="flex-1 space-y-1.5 overflow-x-auto p-4 text-[13px] leading-[1.75]" style={ligaStyle}>
                {activeFile.lines.map((line) => (
                  <div key={line.n} className="flex gap-4">
                    <span className="w-5 shrink-0 select-none text-right text-zinc-600">{line.n}</span>
                    {"comment" in line ? (
                      <span className="italic text-zinc-500">{line.comment}</span>
                    ) : (
                      <span style={{ fontWeight: weight, fontStyle: italic ? "italic" : "normal" }}>
                        {line.code}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-zinc-800 bg-zinc-900/70 px-4 py-2 text-[11px] text-zinc-400">
                <span>UTF-8 · LF · TypeScript 5.9</span>
                <span>JetBrains Mono Variable · {ligatures ? "calt=1" : "calt=0"}</span>
              </div>
            </div>

            {/* Right: Structured JSON & Data Table */}
            <div className="flex flex-col justify-between gap-3 p-4 lg:col-span-5">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-foreground">结构化日志与接口指标表</div>
                <div className="overflow-hidden rounded-lg border bg-card">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b bg-muted/40 text-[11px] text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2 font-medium">Endpoint</th>
                        <th className="px-2 py-2 font-medium">Code</th>
                        <th className="px-2 py-2 text-right font-medium">p95</th>
                        <th className="px-3 py-2 text-right font-medium">SLA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {API_TABLE.map((row) => (
                        <tr key={row.ep} className="hover:bg-muted/30">
                          <td className="px-3 py-2 font-medium">{row.ep}</td>
                          <td className="px-2 py-2 text-emerald-600 dark:text-emerald-400">{row.status}</td>
                          <td className="px-2 py-2 text-right text-muted-foreground">{row.p95}</td>
                          <td className="px-3 py-2 text-right">{row.rate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-lg border bg-muted/35 p-3 text-xs leading-[1.7] text-muted-foreground">
                <div className="mb-1 font-semibold text-foreground">为什么开发者偏爱它？</div>
                等宽单元格严格一致，数字与符号自带高辨识度细节，在终端日志流、JSON 调试器、Diff 视图与快捷键胶囊里都表现极稳。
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
                <label className="flex items-center gap-1.5 text-muted-foreground">
                  <span>字重</span>
                  <input
                    type="range"
                    min={100}
                    max={800}
                    step={50}
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="h-1.5 w-20 cursor-pointer accent-foreground"
                  />
                  <span className="w-7 text-foreground tabular-nums">{weight}</span>
                </label>

                <label className="flex items-center gap-1.5 text-muted-foreground">
                  <span>字号</span>
                  <input
                    type="range"
                    min={12}
                    max={34}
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
                    setWeight(500);
                    setPlaySize(18);
                    setItalic(false);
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
              aria-label="编辑 JetBrains Mono 试打文本"
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="min-h-0 flex-1 resize-none rounded-xl border bg-card p-5 text-foreground outline-none focus:border-foreground/40"
              style={{
                fontFamily: FONT_MONO,
                fontSize: `${playSize}px`,
                fontWeight: weight,
                fontStyle: italic ? "italic" : "normal",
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
