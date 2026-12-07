// 来源：https://www.assistant-ui.com/elements/canvas-split （assistant-ui/assistant-ui，MIT）
// 移植：canvas-split.tsx 与 surfaces.ts 照 registry 原样搬入，去掉 max-w-3xl / @xl:h-80 限制以铺满 560px 迷你应用框。
// 用本地计时器完整演示逐行流式写入（editing -> saved）、一键复制反馈、关闭产物退回纯对话再点击卡片重开、发起二次修订（v1 -> v2）以及窄容器 @container 上下堆叠。
import { useEffect, useRef, useState } from "react";
import { FileTextIcon, RotateCcwIcon, SparklesIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import {
  CanvasSplit,
  CanvasSplitBody,
  CanvasSplitDocument,
  CanvasSplitHeader,
  CanvasSplitLine,
  CanvasSplitMessage,
  CanvasSplitThread,
} from "./canvas-split";

type DocLine = { text: string; heading?: boolean };
type Turn = { id: string; speaker: "user" | "assistant"; text: string };

const V1_LINES: DocLine[] = [
  { text: "Release Notes — v2.4", heading: true },
  { text: "Canvas Split ships as a zero-dependency container-query layout for AI artifacts." },
  { text: "Highlights", heading: true },
  { text: "• Conversation steps aside into a compact rail whenever a live artifact opens." },
  { text: "• Streaming lines enter softly with a live editing indicator until saved." },
  { text: "• Narrow viewports stack thread above document automatically via @container." },
  { text: "Migration", heading: true },
  { text: "No breaking changes. Drop CanvasSplit into any bounded container and wire your own state." },
];

const V2_EXTRA_LINES: DocLine[] = [
  { text: "Performance Notes", heading: true },
  { text: "• Zero layout libraries required — pure CSS flexbox + Tailwind container queries." },
  { text: "• Respects prefers-reduced-motion on line entrances and cursor pulse." },
];

const INITIAL_TURNS: Turn[] = [
  { id: "u1", speaker: "user", text: "Draft concise release notes for v2.4 focusing on the new canvas split layout." },
  { id: "a1", speaker: "assistant", text: "Opening release-notes.md beside our thread and drafting v1 now." },
];

const WIDTHS = [
  { key: "wide", label: "宽屏 · 左右分屏" },
  { key: "narrow", label: "窄屏 · 上下堆叠" },
] as const;

export default function Demo() {
  const [widthMode, setWidthMode] = useState<string>("wide");
  const [open, setOpen] = useState(true);
  const [version, setVersion] = useState(1);
  const [turns, setTurns] = useState<Turn[]>(INITIAL_TURNS);
  const [lines, setLines] = useState<DocLine[]>(V1_LINES);
  const [visibleCount, setVisibleCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const [runId, setRunId] = useState(0);
  const copyTimer = useRef<number | null>(null);

  const writing = open && visibleCount < lines.length;
  const saved = !writing && visibleCount >= lines.length;

  useEffect(() => {
    if (!open) return;
    if (visibleCount >= lines.length) return;
    const timer = window.setTimeout(() => {
      setVisibleCount((c) => Math.min(c + 1, lines.length));
    }, 260);
    return () => window.clearTimeout(timer);
  }, [open, visibleCount, lines.length, runId]);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const replay = () => {
    setOpen(true);
    setVersion(1);
    setTurns(INITIAL_TURNS);
    setLines(V1_LINES);
    setVisibleCount(0);
    setRunId((n) => n + 1);
  };

  const reviseToV2 = () => {
    if (version >= 2) {
      setOpen(true);
      return;
    }
    const nextLines = [...V1_LINES, ...V2_EXTRA_LINES];
    setTurns((prev) => [
      ...prev,
      { id: "u2", speaker: "user", text: "Add a short section on bundle size and reduced motion." },
      { id: "a2", speaker: "assistant", text: "Updated release-notes.md to v2 with performance notes." },
    ]);
    setVersion(2);
    setLines(nextLines);
    setVisibleCount(V1_LINES.length);
    setOpen(true);
  };

  const handleCopy = () => {
    const content = lines.slice(0, visibleCount).map((l) => l.text).join("\n");
    navigator.clipboard?.writeText(content).catch(() => {});
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs items={WIDTHS} value={widthMode} onChange={setWidthMode} />
        <button
          type="button"
          onClick={replay}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcwIcon className="size-3.5" />
          重放流式写入
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <FileTextIcon className="size-3.5" />
          {open ? "关闭画布（退回单栏）" : "打开产物画布"}
        </button>
      </div>

      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-muted/30">
        <div
          className={cn(
            "mx-auto h-full p-4 transition-[width] duration-200",
            widthMode === "narrow" ? "w-[460px] max-w-full" : "w-full",
          )}
        >
          <CanvasSplit className="h-full max-w-none shadow-xs">
            <CanvasSplitThread
              className={cn(
                "min-h-0",
                open
                  ? "@xl:w-[20rem]"
                  : "flex-1 border-b-0 @xl:w-full @xl:border-r-0",
              )}
            >
              <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
                {turns.map((t) => (
                  <CanvasSplitMessage key={t.id} speaker={t.speaker}>
                    {t.text}
                  </CanvasSplitMessage>
                ))}

                {!open && (
                  <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="mt-1 flex items-center gap-2.5 self-start rounded-xl border bg-background px-3.5 py-2.5 text-left transition-colors hover:bg-muted/60"
                  >
                    <FileTextIcon className="size-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium text-foreground">
                        release-notes.md
                      </div>
                      <div className="font-mono text-[11px] text-muted-foreground">
                        v{version} · Click to reopen canvas
                      </div>
                    </div>
                  </button>
                )}
              </div>

              <div className="border-foreground/[0.07] mt-auto flex flex-wrap gap-2 border-t pt-3">
                <button
                  type="button"
                  onClick={reviseToV2}
                  disabled={version >= 2 || writing}
                  className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5 text-xs text-foreground/80 transition-colors hover:bg-muted disabled:opacity-40"
                >
                  <SparklesIcon className="size-3" />
                  {version >= 2 ? "v2 performance notes added" : "Ask AI to add performance notes (v2)"}
                </button>
              </div>
            </CanvasSplitThread>

            {open && (
              <CanvasSplitDocument>
                <CanvasSplitHeader
                  title="release-notes.md"
                  version={version}
                  saved={saved}
                  copied={copied}
                  onCopy={handleCopy}
                  onClose={() => setOpen(false)}
                />
                <CanvasSplitBody writing={writing} className="gap-2.5 p-6">
                  {lines.slice(0, visibleCount).map((line, idx) => (
                    <CanvasSplitLine key={`${runId}-${idx}`} heading={line.heading}>
                      {line.text}
                    </CanvasSplitLine>
                  ))}
                </CanvasSplitBody>
              </CanvasSplitDocument>
            )}
          </CanvasSplit>
        </div>
      </div>
    </div>
  );
}
