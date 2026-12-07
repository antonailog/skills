// 来源：https://github.com/assistant-ui/assistant-ui/tree/main/examples/with-artifacts （演示页 https://www.assistant-ui.com/examples/artifacts） · 许可证：MIT
// 移植：去掉 @assistant-ui/react、@assistant-ui/ai-sdk 与 zod 运行时，保留原 ArtifactSurfaceProvider 布局状态机（单栏 Thread 空态建议卡 → 工具调用生成 ArtifactTrigger 卡片 → 右侧滑出 ArtifactWorkbench、左侧收至 44%）；
// 完整复刻 ArtifactTrigger（Writing/Ready 徽标 + Open/In workbench）、ArtifactWorkbench（琥珀 Sparkles 顶栏 + 版本历史下拉恢复 + Return to conversation + Preview 实时 HTML iframe 沙箱 / Source 可编辑代码）与移动端全屏覆层。

import {
  ArrowLeft,
  ArrowUp,
  Check,
  Code2,
  Eye,
  FileCode2,
  History,
  Loader2,
  PanelRightOpen,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

/* ------------------------------------------------------------------ types */

interface ArtifactVersion {
  origin: "assistant" | "user-edit";
  title: string;
  code: string;
}

interface ArtifactItem {
  id: string;
  messageId: string;
  streaming: boolean;
  versions: ArtifactVersion[];
  currentIndex: number;
}

interface ThreadMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  artifactId?: string;
}

/* ------------------------------------------------------------ mock HTML */

const CALCULATOR_HTML = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f4f4f5; color: #18181b; }
  .calc { width: 264px; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 20px; padding: 16px; box-shadow: 0 18px 40px -24px rgba(0,0,0,0.25); }
  .screen { text-align: right; padding: 14px 12px; background: #fafafa; border-radius: 12px; margin-bottom: 12px; border: 1px solid #f0f0f2; }
  .expr { font-size: 11px; color: #71717a; min-height: 15px; }
  .val { font-size: 28px; font-weight: 600; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  button { height: 44px; border: 0; border-radius: 11px; font-size: 15px; font-weight: 500; cursor: pointer; background: #f4f4f5; color: #18181b; transition: transform .08s, background .15s; }
  button:hover { background: #e4e4e7; }
  button:active { transform: scale(0.95); }
  .op { background: #fef3c7; color: #92400e; }
  .op:hover { background: #fde68a; }
  .eq { background: #18181b; color: #ffffff; grid-column: span 2; }
  .eq:hover { background: #27272a; }
</style>
</head>
<body>
  <div class="calc">
    <div class="screen">
      <div class="expr" id="expr">128 × 4</div>
      <div class="val" id="val">512</div>
    </div>
    <div class="grid">
      <button onclick="clr()">C</button><button onclick="press('(')">(</button><button onclick="press(')')">)</button><button class="op" onclick="press('/')">÷</button>
      <button onclick="press('7')">7</button><button onclick="press('8')">8</button><button onclick="press('9')">9</button><button class="op" onclick="press('*')">×</button>
      <button onclick="press('4')">4</button><button onclick="press('5')">5</button><button onclick="press('6')">6</button><button class="op" onclick="press('-')">−</button>
      <button onclick="press('1')">1</button><button onclick="press('2')">2</button><button onclick="press('3')">3</button><button class="op" onclick="press('+')">+</button>
      <button onclick="press('0')">0</button><button onclick="press('.')">.</button><button class="eq" onclick="calc()">=</button>
    </div>
  </div>
  <script>
    let buf = "512";
    const val = document.getElementById("val");
    const expr = document.getElementById("expr");
    function press(ch) { buf = buf === "0" ? ch : buf + ch; val.textContent = buf; }
    function clr() { buf = "0"; expr.textContent = ""; val.textContent = "0"; }
    function calc() {
      try { expr.textContent = buf; buf = String(Function("return (" + buf + ")")()); val.textContent = buf; }
      catch { val.textContent = "Err"; buf = "0"; }
    }
  </script>
</body>
</html>`;

const COFFEE_HTML = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif; }
  body { margin: 0; background: #faf7f2; color: #261c15; padding: 28px; }
  .nav { display: flex; justify-content: space-between; align-items: center; font-size: 13px; margin-bottom: 36px; }
  .brand { font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
  .pill { background: #261c15; color: #faf7f2; padding: 6px 14px; border-radius: 999px; font-size: 12px; border: 0; cursor: pointer; }
  h1 { font-size: 32px; line-height: 1.1; margin: 0 0 12px; letter-spacing: -0.03em; }
  p { color: #6b5b4f; font-size: 14px; max-width: 38ch; line-height: 1.55; margin: 0 0 20px; }
  .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 24px; }
  .card { background: #fff; border: 1px solid #ece4da; border-radius: 14px; padding: 14px; }
  .card strong { display: block; font-size: 13px; margin-bottom: 4px; }
  .card span { font-size: 12px; color: #8c7a6b; }
</style>
</head>
<body>
  <div class="nav"><span class="brand">Klara Roasters</span><button class="pill">Order beans</button></div>
  <h1>Small-batch Nordic light roasts, poured fresh daily.</h1>
  <p>Single-origin lots roasted every Tuesday in Oslo and brewed on Kalita Wave.</p>
  <div class="cards">
    <div class="card"><strong>Ethiopia Worka</strong><span>Bergamot · Jasmine · $19</span></div>
    <div class="card"><strong>Kenya Nyeri</strong><span>Red currant · Crisp · $21</span></div>
    <div class="card"><strong>Colombia Huila</strong><span>Caramel · Peach · $18</span></div>
  </div>
</body>
</html>`;

const STARTER_SUGGESTIONS = [
  {
    title: "Build a landing page",
    label: "with modern styling",
    prompt: "Build a beautiful landing page for a coffee shop with modern CSS.",
    artifactTitle: "Klara Roasters Landing Page",
    html: COFFEE_HTML,
  },
  {
    title: "Create a calculator",
    label: "with HTML and JavaScript",
    prompt: "Create a calculator app with HTML, CSS, and JavaScript that supports basic arithmetic.",
    artifactTitle: "Pocket Calculator",
    html: CALCULATOR_HTML,
  },
];

const INITIAL_ARTIFACTS: Record<string, ArtifactItem> = {
  "art-calc": {
    id: "art-calc",
    messageId: "msg-2",
    streaming: false,
    currentIndex: 0,
    versions: [
      {
        origin: "assistant",
        title: "Pocket Calculator",
        code: CALCULATOR_HTML,
      },
    ],
  },
};

const INITIAL_MESSAGES: ThreadMessage[] = [
  {
    id: "msg-1",
    role: "user",
    text: "Create a calculator app with HTML, CSS, and JavaScript that supports basic arithmetic.",
  },
  {
    id: "msg-2",
    role: "assistant",
    text: "I built a standalone HTML calculator artifact with tactile buttons and live expression evaluation. Open it in the workbench to try it or edit the source.",
    artifactId: "art-calc",
  },
];

/* ------------------------------------------------------------------ Demo */

const MODES = [
  { key: "split", label: "工具触发分栏展开" },
  { key: "empty", label: "单栏空态（建议卡）" },
  { key: "mobile", label: "窄屏全屏工作台" },
] as const;
type DemoMode = (typeof MODES)[number]["key"];

export default function Demo() {
  const [mode, setMode] = useState<DemoMode>("split");
  const [messages, setMessages] = useState<ThreadMessage[]>(INITIAL_MESSAGES);
  const [artifacts, setArtifacts] = useState<Record<string, ArtifactItem>>(INITIAL_ARTIFACTS);
  const [activeId, setActiveId] = useState<string | null>("art-calc");
  const [view, setView] = useState<"preview" | "code">("preview");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [input, setInput] = useState("");
  const historyRef = useRef<HTMLDivElement>(null);

  const activeArtifact = activeId ? artifacts[activeId] : null;
  const activeVersion = activeArtifact
    ? activeArtifact.versions[activeArtifact.currentIndex]
    : null;

  useEffect(() => {
    if (!historyOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!historyRef.current?.contains(e.target as Node)) setHistoryOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [historyOpen]);

  const switchMode = (next: DemoMode) => {
    setMode(next);
    setHistoryOpen(false);
    setView("preview");
    if (next === "empty") {
      setMessages([]);
      setActiveId(null);
    } else if (next === "split") {
      setMessages(INITIAL_MESSAGES);
      setArtifacts(INITIAL_ARTIFACTS);
      setActiveId("art-calc");
    } else {
      setMessages(INITIAL_MESSAGES);
      setArtifacts(INITIAL_ARTIFACTS);
      setActiveId("art-calc");
    }
  };

  const triggerPrompt = (prompt: string, title?: string, html?: string) => {
    const text = prompt.trim();
    if (!text) return;
    const now = Date.now();
    const userMsgId = `u-${now}`;
    const asstMsgId = `a-${now + 1}`;
    const artId = `art-${now}`;
    const chosenTitle =
      title ??
      (text.toLowerCase().includes("coffee") || text.toLowerCase().includes("landing")
        ? "Klara Roasters Landing Page"
        : "Interactive HTML Artifact");
    const chosenHtml =
      html ??
      (text.toLowerCase().includes("coffee") || text.toLowerCase().includes("landing")
        ? COFFEE_HTML
        : CALCULATOR_HTML);

    setInput("");
    if (mode === "empty") setMode("split");

    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: "user", text },
      {
        id: asstMsgId,
        role: "assistant",
        text: `Generating "${chosenTitle}" via the artifact tool…`,
        artifactId: artId,
      },
    ]);

    setArtifacts((prev) => ({
      ...prev,
      [artId]: {
        id: artId,
        messageId: asstMsgId,
        streaming: true,
        currentIndex: 0,
        versions: [{ origin: "assistant", title: chosenTitle, code: "" }],
      },
    }));

    window.setTimeout(() => {
      setArtifacts((prev) => ({
        ...prev,
        [artId]: {
          id: artId,
          messageId: asstMsgId,
          streaming: false,
          currentIndex: 0,
          versions: [{ origin: "assistant", title: chosenTitle, code: chosenHtml }],
        },
      }));
      setMessages((prev) =>
        prev.map((m) =>
          m.id === asstMsgId
            ? {
                ...m,
                text: `Created "${chosenTitle}". Click Open workbench or edit the live source on the right.`,
              }
            : m,
        ),
      );
      setActiveId(artId);
      setView("preview");
    }, 850);
  };

  const updateActiveArtifact = (patch: Partial<Pick<ArtifactVersion, "title" | "code">>) => {
    if (!activeId) return;
    setArtifacts((prev) => {
      const target = prev[activeId];
      if (!target) return prev;
      const cur = target.versions[target.currentIndex];
      const updated: ArtifactVersion = {
        origin: "user-edit",
        title: patch.title ?? cur.title,
        code: patch.code ?? cur.code,
      };
      // Append a user-edit version once if currently on assistant version, otherwise update latest user-edit
      const isLastUserEdit =
        target.currentIndex === target.versions.length - 1 && cur.origin === "user-edit";
      const nextVersions = isLastUserEdit
        ? [...target.versions.slice(0, -1), updated]
        : [...target.versions, updated];
      return {
        ...prev,
        [activeId]: {
          ...target,
          versions: nextVersions,
          currentIndex: nextVersions.length - 1,
        },
      };
    });
  };

  const isNarrow = mode === "mobile";

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs items={MODES} value={mode} onChange={switchMode} />
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <main
          className={cn(
            "relative mx-auto flex h-full min-h-0 overflow-hidden bg-background transition-[max-width] duration-300",
            isNarrow ? "max-w-[420px] border-x border-border" : "w-full",
          )}
        >
          {/* Left Thread Pane */}
          <section
            className={cn(
              "flex h-full min-w-0 flex-col bg-background transition-all duration-300",
              activeArtifact && !isNarrow
                ? "w-[min(44%,34rem)] shrink-0"
                : "flex-1",
            )}
          >
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-6">
              {messages.length === 0 ? (
                <div className="mx-auto my-auto flex w-full max-w-lg flex-col gap-6">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                      Hello there!
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Ask for an interactive HTML webpage, interface, or calculator artifact.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {STARTER_SUGGESTIONS.map((s) => (
                      <button
                        key={s.title}
                        type="button"
                        onClick={() => triggerPrompt(s.prompt, s.artifactTitle, s.html)}
                        className="flex cursor-pointer flex-col items-start rounded-xl border border-border bg-card p-3.5 text-left transition-colors hover:bg-muted/70"
                      >
                        <span className="text-sm font-medium text-foreground">{s.title}</span>
                        <span className="mt-0.5 text-xs text-muted-foreground">{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
                  {messages.map((msg) => {
                    const art = msg.artifactId ? artifacts[msg.artifactId] : undefined;
                    const artVer = art ? art.versions[art.currentIndex] : undefined;
                    const lineCount = artVer?.code ? artVer.code.split(/\r?\n/).length : 0;
                    const isOpen = art && activeId === art.id;

                    return (
                      <div
                        key={msg.id}
                        data-message-id={msg.id}
                        className={cn(
                          "flex flex-col",
                          msg.role === "user" ? "items-end" : "items-start",
                        )}
                      >
                        <div
                          className={cn(
                            "max-w-[90%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed",
                            msg.role === "user"
                              ? "bg-muted text-foreground"
                              : "px-0 text-foreground",
                          )}
                        >
                          {msg.text}
                        </div>

                        {art && artVer && (
                          <div className="my-2 w-full overflow-hidden rounded-xl border border-border bg-card shadow-[0_10px_30px_-22px_rgba(24,24,27,0.5)]">
                            <div className="flex items-center gap-2 border-b border-border bg-muted px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                              <FileCode2 className="size-3.5" />
                              HTML artifact
                              {art.streaming ? (
                                <span className="ml-auto inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                                  <Loader2 className="size-3 animate-spin" />
                                  Writing
                                </span>
                              ) : (
                                <span className="ml-auto inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                                  <Check className="size-3" />
                                  Ready
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 p-3">
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-foreground">
                                  {artVer.title || "Untitled artifact"}
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  {lineCount > 0 ? `${lineCount} lines` : "Preparing document"}
                                  {art.currentIndex < art.versions.length - 1
                                    ? " · historical version"
                                    : ""}
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={art.streaming}
                                onClick={() => setActiveId(art.id)}
                                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-wait disabled:opacity-50"
                              >
                                <PanelRightOpen className="size-3.5" />
                                {isOpen ? "In workbench" : "Open workbench"}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                triggerPrompt(input);
              }}
              className="shrink-0 border-t border-border/60 p-3"
            >
              <div className="mx-auto flex max-w-xl items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2 focus-within:border-ring">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask to build a coffee shop landing page or widget…"
                  aria-label="Prompt input"
                  className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label="Send"
                  className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp className="size-4" />
                </button>
              </div>
            </form>
          </section>

          {/* Right Artifact Surface (Desktop split OR Narrow fullscreen overlay) */}
          {activeArtifact && activeVersion && (
            <aside
              aria-label="Artifact workbench"
              className={cn(
                "flex min-w-0 flex-1 flex-col bg-muted",
                isNarrow
                  ? "absolute inset-0 z-30"
                  : "border-l border-border",
              )}
            >
              <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-amber-300 text-zinc-950 shadow-[inset_0_0_0_1px_rgba(24,24,27,0.12)]">
                    <Sparkles className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {activeVersion.title || "Untitled artifact"}
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                      Opened from conversation
                    </p>
                  </div>
                </div>

                <div className="ml-auto flex items-center gap-1.5">
                  <div className="relative" ref={historyRef}>
                    <button
                      type="button"
                      onClick={() => setHistoryOpen((o) => !o)}
                      aria-expanded={historyOpen}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:bg-muted"
                    >
                      <History className="size-3.5" />
                      {activeArtifact.versions.length}{" "}
                      {activeArtifact.versions.length === 1 ? "version" : "versions"}
                    </button>
                    {historyOpen && (
                      <div className="absolute top-9 right-0 z-20 flex w-44 flex-col overflow-hidden rounded-md border border-border bg-card py-1 shadow-lg">
                        {activeArtifact.versions.map((v, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setArtifacts((prev) => ({
                                ...prev,
                                [activeArtifact.id]: { ...activeArtifact, currentIndex: idx },
                              }));
                              setHistoryOpen(false);
                            }}
                            className="flex cursor-pointer items-center justify-between px-3 py-1.5 text-left text-xs text-foreground hover:bg-muted"
                          >
                            <span>
                              v{idx + 1} · {v.origin === "user-edit" ? "you" : "assistant"}
                            </span>
                            {idx === activeArtifact.versions.length - 1 && (
                              <span className="font-mono text-[9px] uppercase text-muted-foreground">
                                latest
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveId(null)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    <ArrowLeft className="size-3.5" />
                    <span className="hidden sm:inline">Conversation</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveId(null)}
                    aria-label="Close artifact"
                    className="grid size-8 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </header>

              <div className="flex min-h-0 flex-1 flex-col p-3">
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-[0_24px_70px_-44px_rgba(24,24,27,0.55)]">
                  <div className="flex shrink-0 items-center gap-1 border-b border-border bg-muted/80 p-1.5">
                    <button
                      type="button"
                      aria-pressed={view === "preview"}
                      onClick={() => setView("preview")}
                      className={cn(
                        "inline-flex h-8 cursor-pointer items-center gap-2 rounded-md px-3 text-xs font-medium transition-colors",
                        view === "preview"
                          ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <Eye className="size-3.5" />
                      Preview
                    </button>
                    <button
                      type="button"
                      aria-pressed={view === "code"}
                      onClick={() => setView("code")}
                      className={cn(
                        "inline-flex h-8 cursor-pointer items-center gap-2 rounded-md px-3 text-xs font-medium transition-colors",
                        view === "code"
                          ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <Code2 className="size-3.5" />
                      Source
                    </button>
                    <span className="ml-auto pr-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                      Live document
                    </span>
                  </div>

                  {view === "preview" ? (
                    <iframe
                      title={`Preview of ${activeVersion.title}`}
                      srcDoc={activeVersion.code}
                      sandbox="allow-scripts"
                      className="min-h-0 flex-1 bg-white"
                    />
                  ) : (
                    <div className="flex min-h-0 flex-1 flex-col">
                      <input
                        aria-label="Artifact title"
                        value={activeVersion.title}
                        onChange={(e) => updateActiveArtifact({ title: e.target.value })}
                        className="h-10 shrink-0 border-b border-border bg-card px-4 text-sm font-semibold text-foreground outline-none"
                        placeholder="Artifact title"
                      />
                      <textarea
                        aria-label="Artifact HTML source"
                        value={activeVersion.code}
                        onChange={(e) => updateActiveArtifact({ code: e.target.value })}
                        spellCheck={false}
                        className="min-h-0 flex-1 resize-none bg-zinc-950 p-4 font-mono text-[12px] leading-6 text-zinc-100 outline-none selection:bg-amber-300 selection:text-zinc-950"
                      />
                    </div>
                  )}
                </div>
              </div>
            </aside>
          )}
        </main>
      </div>
    </div>
  );
}
