// 自建仿制：参考 https://reui.io/blocks/ai-agents/ai-chat，不是原作代码
// 还原 ReUI AI Chat 7 双模型并排流式对照布局：顶部全局比较栏 + 双栏独立流式回复/模型切换/表格排序/SQL代码块/Preferred优选 + 底部对称指标对比条与结论切换 + 共享附件输入框

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpDown,
  BarChart2,
  Check,
  ChevronDown,
  Copy,
  FileSpreadsheet,
  Link2,
  MoreVertical,
  Paperclip,
  Plus,
  RotateCw,
  Square,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  INITIAL_EXCHANGES,
  MODEL_OPTIONS,
  SAMPLE_ATTACHMENTS,
  STARTER_PROMPTS,
  buildGeneratedResponse,
  type CompareExchange,
  type ModelOption,
  type RichSegment,
  type SampleAttachment,
  type SideResponse,
  type TableRowData,
} from "./data";

type Side = "left" | "right";

interface StreamState {
  exchangeId: string;
  leftDone: boolean;
  rightDone: boolean;
  leftElapsed: number;
  rightElapsed: number;
  leftProgress: number; // 0..1
  rightProgress: number; // 0..1
}

function renderInlineCode(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[12px] text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function highlightSqlLine(line: string) {
  const tokens = line.split(/(\b(?:select|case|when|then|else|end|as|from|where|and|group|by|order|desc|ilike|date|count|round|avg)\b|'[^']*'|\b\d+(?:\.\d+)?\b)/gi);
  return tokens.map((tok, i) => {
    if (!tok) return null;
    if (/^(select|case|when|then|else|end|as|from|where|and|group|by|order|desc|ilike|date)$/i.test(tok)) {
      return (
        <span key={i} className="text-rose-600 dark:text-rose-400">
          {tok}
        </span>
      );
    }
    if (/^(count|round|avg)$/i.test(tok)) {
      return (
        <span key={i} className="text-blue-600 dark:text-blue-400">
          {tok}
        </span>
      );
    }
    if (/^'[^']*'$/.test(tok)) {
      return (
        <span key={i} className="text-emerald-700 dark:text-emerald-400">
          {tok}
        </span>
      );
    }
    if (/^\d+(?:\.\d+)?$/.test(tok)) {
      return (
        <span key={i} className="text-sky-600 dark:text-sky-400">
          {tok}
        </span>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

function SortableTable({
  headers,
  rows,
  totalRow,
}: {
  headers: string[];
  rows: TableRowData[];
  totalRow?: { label: string; values: (number | string)[] };
}) {
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [asc, setAsc] = useState(false);

  const sortedRows = useMemo(() => {
    if (sortCol === null) return rows;
    return [...rows].sort((a, b) => {
      const av = sortCol === 0 ? a.driver : sortCol === 1 ? a.col2 : sortCol === 2 ? a.col3 : (a.col4 ?? 0);
      const bv = sortCol === 0 ? b.driver : sortCol === 1 ? b.col2 : sortCol === 2 ? b.col3 : (b.col4 ?? 0);
      if (typeof av === "string" && typeof bv === "string") {
        return asc ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return asc ? Number(av) - Number(bv) : Number(bv) - Number(av);
    });
  }, [rows, sortCol, asc]);

  const handleSort = (idx: number) => {
    if (sortCol === idx) {
      setAsc(!asc);
    } else {
      setSortCol(idx);
      setAsc(false);
    }
  };

  return (
    <div className="my-2 overflow-hidden rounded-lg border border-border/80 bg-background">
      <table className="w-full border-collapse text-[12px]">
        <thead>
          <tr className="border-b border-border/80 bg-muted/30 text-muted-foreground">
            {headers.map((h, idx) => (
              <th
                key={h}
                className={cn(
                  "px-3 py-2 font-medium select-none",
                  idx === 0 ? "text-left" : "text-right",
                )}
              >
                <button
                  type="button"
                  onClick={() => handleSort(idx)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 hover:text-foreground",
                    idx > 0 && "flex-row-reverse",
                  )}
                >
                  <span>{h}</span>
                  <ArrowUpDown className="size-3 opacity-55" />
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60 tabular-nums">
          {sortedRows.map((row) => (
            <tr key={row.driver} className="hover:bg-muted/20">
              <td className="px-3 py-1.5 text-foreground">{row.driver}</td>
              <td className="px-3 py-1.5 text-right text-foreground">{row.col2}</td>
              <td className="px-3 py-1.5 text-right text-foreground">{row.col3}</td>
              {headers.length === 4 && (
                <td className="px-3 py-1.5 text-right text-foreground">{row.col4}</td>
              )}
            </tr>
          ))}
          {totalRow && (
            <tr className="bg-muted/35 font-medium text-foreground">
              <td className="px-3 py-1.5">{totalRow.label}</td>
              {totalRow.values.map((v, idx) => (
                <td key={idx} className="px-3 py-1.5 text-right">
                  {v}
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function SqlCodeCard({ filename, code }: { filename: string; code: string }) {
  const [copied, setCopied] = useState(false);
  const lines = code.split("\n");

  const copyCode = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="my-2 overflow-hidden rounded-lg border border-border/80 bg-muted/20">
      <div className="flex items-center justify-between border-b border-border/70 px-3 py-1.5">
        <span className="font-mono text-[11px] text-muted-foreground">{filename}</span>
        <button
          type="button"
          onClick={copyCode}
          aria-label="Copy SQL"
          className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
        </button>
      </div>
      <div className="max-h-36 overflow-auto px-3 py-2 font-mono text-[11.5px] leading-5">
        {lines.map((line, idx) => (
          <div key={idx} className="flex gap-3 whitespace-pre">
            <span className="w-4 shrink-0 text-right text-muted-foreground/50 select-none">
              {idx + 1}
            </span>
            <span className="text-foreground/90">{highlightSqlLine(line)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StreamedSegments({
  segments,
  progress,
  isStreaming,
  statusText,
}: {
  segments: RichSegment[];
  progress: number;
  isStreaming: boolean;
  statusText: string;
}) {
  if (isStreaming && progress < 0.14) {
    return (
      <div className="flex items-center gap-2 py-1 text-[12.5px] text-muted-foreground">
        <span className="inline-block size-3.5 animate-spin rounded-full border-[1.5px] border-muted-foreground/30 border-t-muted-foreground" />
        <span>{statusText}</span>
      </div>
    );
  }

  const totalUnits = segments.reduce((acc, s) => {
    if (s.type === "paragraph") return acc + (s.text?.length ?? 0);
    if (s.type === "table") return acc + 120;
    if (s.type === "code") return acc + (s.code?.length ?? 80);
    return acc;
  }, 0);

  const normalized = isStreaming ? Math.max(0, (progress - 0.14) / 0.86) : 1;
  let budget = Math.ceil(totalUnits * normalized);

  return (
    <div className="space-y-2.5 text-[13px] leading-[1.6] text-foreground">
      {segments.map((seg, idx) => {
        if (budget <= 0) return null;
        if (seg.type === "paragraph" && seg.text) {
          const take = Math.min(seg.text.length, budget);
          budget -= take;
          const visible = seg.text.slice(0, take);
          const showCaret = isStreaming && budget === 0 && take < seg.text.length;
          return (
            <p key={idx}>
              {renderInlineCode(visible)}
              {showCaret && (
                <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-foreground align-middle" />
              )}
            </p>
          );
        }
        if (seg.type === "table" && seg.headers && seg.rows) {
          const take = Math.min(120, budget);
          budget -= take;
          const ratio = take / 120;
          const visibleCount = Math.max(1, Math.ceil(seg.rows.length * ratio));
          return (
            <SortableTable
              key={idx}
              headers={seg.headers}
              rows={seg.rows.slice(0, visibleCount)}
              totalRow={ratio >= 0.95 ? seg.totalRow : undefined}
            />
          );
        }
        if (seg.type === "code" && seg.code) {
          const take = Math.min(seg.code.length, budget);
          budget -= take;
          const partial = seg.code.slice(0, take);
          return <SqlCodeCard key={idx} filename={seg.filename ?? "query.sql"} code={partial} />;
        }
        return null;
      })}
    </div>
  );
}

function ModelSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = MODEL_OPTIONS.find((m) => m.id === value) ?? MODEL_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-7.5 min-w-[156px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-border bg-background px-2.5 text-[12.5px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:bg-muted/40"
      >
        <span className="truncate">{current.name}</span>
        <ChevronDown className={cn("size-3.5 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute top-full left-0 z-30 mt-1 w-52 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg">
          {MODEL_OPTIONS.map((m) => {
            const active = m.id === value;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onChange(m.id);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors",
                  active ? "bg-accent font-medium text-accent-foreground" : "hover:bg-accent/60",
                )}
              >
                <span className="flex flex-col">
                  <span>{m.name}</span>
                  <span className="text-[10.5px] text-muted-foreground">
                    {m.provider} · {m.speedTokPerSec} tok/s
                  </span>
                </span>
                {active && <Check className="size-3.5 text-foreground" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ColumnOverflowMenu({
  onPreferLatest,
  onCopyColumn,
  onSwapModels,
}: {
  onPreferLatest: () => void;
  onCopyColumn: () => void;
  onSwapModels: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Column actions"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <MoreVertical className="size-3.5" />
      </button>
      {open && (
        <div className="absolute top-full right-0 z-30 mt-1 w-40 rounded-lg border border-border bg-popover p-1 text-xs text-popover-foreground shadow-lg">
          <button
            type="button"
            onClick={() => {
              onPreferLatest();
              setOpen(false);
            }}
            className="flex w-full cursor-pointer items-center rounded-md px-2 py-1.5 text-left hover:bg-accent"
          >
            Mark as preferred
          </button>
          <button
            type="button"
            onClick={() => {
              onCopyColumn();
              setOpen(false);
            }}
            className="flex w-full cursor-pointer items-center rounded-md px-2 py-1.5 text-left hover:bg-accent"
          >
            Copy responses
          </button>
          <button
            type="button"
            onClick={() => {
              onSwapModels();
              setOpen(false);
            }}
            className="flex w-full cursor-pointer items-center rounded-md px-2 py-1.5 text-left hover:bg-accent"
          >
            Swap left &amp; right
          </button>
        </div>
      )}
    </div>
  );
}

export default function ReuiCompareSplitDemo() {
  const [leftModelId, setLeftModelId] = useState("claude-sonnet-5");
  const [rightModelId, setRightModelId] = useState("gpt-5.1");
  const [exchanges, setExchanges] = useState<CompareExchange[]>(INITIAL_EXCHANGES);
  const [attachments, setAttachments] = useState<SampleAttachment[]>([SAMPLE_ATTACHMENTS[0]]);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [input, setInput] = useState("");
  const [copiedSide, setCopiedSide] = useState<Side | "link" | null>(null);
  const [showMetricBars, setShowMetricBars] = useState(false);
  const [stream, setStream] = useState<StreamState | null>({
    exchangeId: "ex-2",
    leftDone: false,
    rightDone: false,
    leftElapsed: 0,
    rightElapsed: 0,
    leftProgress: 0,
    rightProgress: 0,
  });

  const leftScrollRef = useRef<HTMLDivElement>(null);
  const rightScrollRef = useRef<HTMLDivElement>(null);
  const attachRef = useRef<HTMLDivElement>(null);

  const leftModel = useMemo(
    () => MODEL_OPTIONS.find((m) => m.id === leftModelId) ?? MODEL_OPTIONS[0],
    [leftModelId],
  );
  const rightModel = useMemo(
    () => MODEL_OPTIONS.find((m) => m.id === rightModelId) ?? MODEL_OPTIONS[1],
    [rightModelId],
  );

  const isAnyStreaming = !!stream && (!stream.leftDone || !stream.rightDone);

  // Close attachment popover on outside click
  useEffect(() => {
    if (!attachMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (attachRef.current && !attachRef.current.contains(e.target as Node)) setAttachMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [attachMenuOpen]);

  // Dual-speed streaming animation loop
  useEffect(() => {
    if (!stream || (stream.leftDone && stream.rightDone)) return;
    const targetExchange = exchanges.find((e) => e.id === stream.exchangeId);
    if (!targetExchange) return;

    const leftDur = Math.max(1.4, targetExchange.left.latencySec);
    const rightDur = Math.max(1.8, targetExchange.right.latencySec);
    const tickMs = 80;

    const timer = window.setInterval(() => {
      setStream((prev) => {
        if (!prev) return null;
        const nextLeftElapsed = prev.leftDone ? prev.leftElapsed : Math.min(leftDur, +(prev.leftElapsed + tickMs / 1000).toFixed(2));
        const nextRightElapsed = prev.rightDone ? prev.rightElapsed : Math.min(rightDur, +(prev.rightElapsed + tickMs / 1000).toFixed(2));
        const nextLeftProgress = prev.leftDone ? 1 : Math.min(1, nextLeftElapsed / leftDur);
        const nextRightProgress = prev.rightDone ? 1 : Math.min(1, nextRightElapsed / rightDur);
        const leftDone = prev.leftDone || nextLeftProgress >= 1;
        const rightDone = prev.rightDone || nextRightProgress >= 1;
        return {
          ...prev,
          leftElapsed: nextLeftElapsed,
          rightElapsed: nextRightElapsed,
          leftProgress: nextLeftProgress,
          rightProgress: nextRightProgress,
          leftDone,
          rightDone,
        };
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [stream?.exchangeId, stream?.leftDone, stream?.rightDone, exchanges]);

  // Gently keep active columns scrolled down during and right after streaming finishes
  useEffect(() => {
    if (!stream) return;
    const scrollToBottom = () => {
      if (leftScrollRef.current) {
        leftScrollRef.current.scrollTop = leftScrollRef.current.scrollHeight;
      }
      if (rightScrollRef.current) {
        rightScrollRef.current.scrollTop = rightScrollRef.current.scrollHeight;
      }
    };
    scrollToBottom();
    if (stream.leftDone || stream.rightDone) {
      const id = window.requestAnimationFrame(scrollToBottom);
      return () => window.cancelAnimationFrame(id);
    }
  }, [stream?.leftProgress, stream?.rightProgress, stream?.leftDone, stream?.rightDone]);

  const startStreamingExchange = (exchangeId: string, which: "both" | Side = "both") => {
    setStream((prev) => ({
      exchangeId,
      leftDone: which === "right" ? (prev?.exchangeId === exchangeId ? prev.leftDone : true) : false,
      rightDone: which === "left" ? (prev?.exchangeId === exchangeId ? prev.rightDone : true) : false,
      leftElapsed: which === "right" && prev?.exchangeId === exchangeId ? prev.leftElapsed : 0,
      rightElapsed: which === "left" && prev?.exchangeId === exchangeId ? prev.rightElapsed : 0,
      leftProgress: which === "right" ? 1 : 0,
      rightProgress: which === "left" ? 1 : 0,
    }));
  };

  const handleStopStreaming = () => {
    setStream((prev) =>
      prev
        ? {
            ...prev,
            leftDone: true,
            rightDone: true,
            leftProgress: 1,
            rightProgress: 1,
          }
        : null,
    );
  };

  const handleSend = (promptText?: string) => {
    const clean = (promptText ?? input).trim();
    if (!clean) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const id = `ex-${Date.now()}`;
    const newEx: CompareExchange = {
      id,
      timestamp: `${hh}:${mm}`,
      prompt: clean,
      preferred: null,
      left: buildGeneratedResponse(clean, leftModel, "left", attachments[0]?.name),
      right: buildGeneratedResponse(clean, rightModel, "right", attachments[0]?.name),
    };
    setExchanges((prev) => [...prev, newEx]);
    setInput("");
    startStreamingExchange(id, "both");
  };

  const handleRetrySide = (side: Side) => {
    const latest = exchanges[exchanges.length - 1];
    if (!latest) return;
    const model = side === "left" ? leftModel : rightModel;
    // If retrying on initial ex-2 with same model, replay original rich content; otherwise synthesize for chosen model
    const isOrig = latest.id === "ex-2" && ((side === "left" && model.id === "claude-sonnet-5") || (side === "right" && model.id === "gpt-5.1"));
    if (!isOrig) {
      const regenerated = buildGeneratedResponse(latest.prompt, model, side, attachments[0]?.name);
      setExchanges((prev) =>
        prev.map((ex) => (ex.id === latest.id ? { ...ex, [side]: regenerated } : ex)),
      );
    }
    startStreamingExchange(latest.id, side);
  };

  const handleTogglePrefer = (exchangeId: string, side: Side) => {
    setExchanges((prev) =>
      prev.map((ex) =>
        ex.id === exchangeId
          ? { ...ex, preferred: ex.preferred === side ? null : side }
          : ex,
      ),
    );
  };

  const handleNewComparison = () => {
    setStream(null);
    setExchanges([]);
    setInput("");
    setShowMetricBars(false);
  };

  const handleReplayDemo = () => {
    setLeftModelId("claude-sonnet-5");
    setRightModelId("gpt-5.1");
    setExchanges(INITIAL_EXCHANGES);
    setAttachments([SAMPLE_ATTACHMENTS[0]]);
    setShowMetricBars(false);
    startStreamingExchange("ex-2", "both");
  };

  const handleSwapModels = () => {
    setLeftModelId(rightModelId);
    setRightModelId(leftModelId);
  };

  const handleCopyColumn = (side: Side) => {
    const text = exchanges
      .map((ex) => `Q: ${ex.prompt}\n\n${ex[side].plainText}`)
      .join("\n\n---\n\n");
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedSide(side);
    setTimeout(() => setCopiedSide(null), 1500);
  };

  const handleCopyShareLink = () => {
    navigator.clipboard?.writeText(`Compare: ${leftModel.name} vs ${rightModel.name} (${exchanges.length} exchanges)`).catch(() => {});
    setCopiedSide("link");
    setTimeout(() => setCopiedSide(null), 1500);
  };

  // Compute aggregate stats & live comparison metrics
  const latestExchange = exchanges[exchanges.length - 1];

  const getColumnStats = (side: Side) => {
    let answers = 0;
    let tokens = 0;
    let cost = 0;
    for (const ex of exchanges) {
      const resp = ex[side];
      const isStreamTarget = stream?.exchangeId === ex.id;
      const done = !isStreamTarget || (side === "left" ? stream.leftDone : stream.rightDone);
      const prog = isStreamTarget ? (side === "left" ? stream.leftProgress : stream.rightProgress) : 1;
      if (done) {
        answers += 1;
        tokens += resp.tokens;
        cost += resp.cost;
      } else {
        tokens += Math.round(resp.tokens * prog);
        cost += resp.cost * prog;
      }
    }
    return { answers, tokens, cost };
  };

  const leftStats = getColumnStats("left");
  const rightStats = getColumnStats("right");

  const compareMetrics = useMemo(() => {
    if (!latestExchange) {
      return {
        leftLatency: 0,
        rightLatency: 0,
        leftTokS: 0,
        rightTokS: 0,
        leftCost: 0,
        rightCost: 0,
      };
    }
    const isTarget = stream?.exchangeId === latestExchange.id;
    const lProg = isTarget ? stream.leftProgress : 1;
    const rProg = isTarget ? stream.rightProgress : 1;
    const lDone = !isTarget || stream.leftDone;
    const rDone = !isTarget || stream.rightDone;

    const leftLatency = lDone ? latestExchange.left.latencySec : (stream?.leftElapsed ?? 0);
    const rightLatency = rDone ? latestExchange.right.latencySec : (stream?.rightElapsed ?? 0);
    const leftTokS = lProg < 0.14 ? 0 : Math.round(latestExchange.left.tokPerSec * (lDone ? 1 : 0.85 + lProg * 0.15));
    const rightTokS = rProg < 0.14 ? 0 : Math.round(latestExchange.right.tokPerSec * (rDone ? 1 : 0.85 + rProg * 0.15));
    const leftCost = Number((latestExchange.left.cost * (lDone ? 1 : Math.max(0.25, lProg))).toFixed(3));
    const rightCost = Number((latestExchange.right.cost * (rDone ? 1 : Math.max(0.25, rProg))).toFixed(3));

    return { leftLatency, rightLatency, leftTokS, rightTokS, leftCost, rightCost };
  }, [latestExchange, stream]);

  const verdictText = useMemo(() => {
    if (!latestExchange) return null;
    const lLat = latestExchange.left.latencySec;
    const rLat = latestExchange.right.latencySec;
    const fasterName = lLat <= rLat ? leftModel.name : rightModel.name;
    const latDiff = Math.abs(lLat - rLat).toFixed(1);
    const costDiff = Math.abs(leftStats.cost - rightStats.cost);
    const fasterMoreExpensive =
      (lLat <= rLat && leftStats.cost > rightStats.cost) ||
      (rLat < lLat && rightStats.cost > leftStats.cost);
    const costPhrase =
      costDiff < 0.0005
        ? "same cost"
        : `$${costDiff.toFixed(3)} ${fasterMoreExpensive ? "more" : "less"}`;
    return `${fasterName}: ${latDiff}s faster, ${costPhrase}`;
  }, [latestExchange, leftModel.name, rightModel.name, leftStats.cost, rightStats.cost]);

  const renderColumn = (side: Side) => {
    const modelId = side === "left" ? leftModelId : rightModelId;
    const setModelId = side === "left" ? setLeftModelId : setRightModelId;
    const isColStreaming = !!stream && (side === "left" ? !stream.leftDone : !stream.rightDone);
    const elapsed = stream ? (side === "left" ? stream.leftElapsed : stream.rightElapsed) : 0;
    const stats = side === "left" ? leftStats : rightStats;
    const scrollRef = side === "left" ? leftScrollRef : rightScrollRef;

    return (
      <div className="flex min-h-0 flex-col bg-background">
        {/* Column model bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-border/80 px-3.5 py-2">
          <ModelSelect
            value={modelId}
            onChange={(nextId) => {
              setModelId(nextId);
            }}
          />
          <div className="flex items-center gap-1">
            {isColStreaming && (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground tabular-nums">
                <span className="inline-block size-2.5 animate-spin rounded-full border-[1.5px] border-muted-foreground/35 border-t-foreground" />
                {elapsed.toFixed(1)}s
              </span>
            )}
            <button
              type="button"
              title="Retry latest response"
              aria-label={`Retry ${side} column`}
              onClick={() => handleRetrySide(side)}
              disabled={exchanges.length === 0}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              <RotateCw className="size-3.5" />
            </button>
            <ColumnOverflowMenu
              onPreferLatest={() => latestExchange && handleTogglePrefer(latestExchange.id, side)}
              onCopyColumn={() => handleCopyColumn(side)}
              onSwapModels={handleSwapModels}
            />
          </div>
        </div>

        {/* Scrollable message stream */}
        <div ref={scrollRef} className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 py-3">
          {exchanges.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
              <p className="text-xs font-medium text-foreground">
                {side === "left" ? leftModel.name : rightModel.name} ready
              </p>
              <p className="max-w-[240px] text-[11.5px] text-muted-foreground">
                Send a prompt below to compare responses side by side.
              </p>
            </div>
          ) : (
            <>
              {side === "left" && (
                <div className="flex items-center gap-3 text-[11px] text-muted-foreground/80">
                  <div className="h-px flex-1 bg-border/60" />
                  <span>Today</span>
                  <div className="h-px flex-1 bg-border/60" />
                </div>
              )}
              {exchanges.map((ex) => {
                const resp: SideResponse = ex[side];
                const isTarget = stream?.exchangeId === ex.id;
                const streamingHere = isTarget && (side === "left" ? !stream.leftDone : !stream.rightDone);
                const progress = isTarget ? (side === "left" ? stream.leftProgress : stream.rightProgress) : 1;
                const isPreferred = ex.preferred === side;

                return (
                  <div key={`${ex.id}-${side}`} className="space-y-2.5">
                    {/* Prompt bubble */}
                    <div className="flex items-start justify-between gap-3 rounded-xl bg-muted/55 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-foreground">
                      <p className="min-w-0 flex-1">{ex.prompt}</p>
                      <span className="shrink-0 pt-0.5 text-[11px] text-muted-foreground tabular-nums">
                        {ex.timestamp}
                      </span>
                    </div>

                    {/* Assistant answer */}
                    <div className="px-0.5">
                      <StreamedSegments
                        segments={resp.segments}
                        progress={progress}
                        isStreaming={streamingHere}
                        statusText={resp.statusText}
                      />

                      {!streamingHere && (
                        <div className="mt-2 space-y-1.5">
                          {resp.reaction && (
                            <div className="text-xs leading-none">{resp.reaction}</div>
                          )}
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground tabular-nums">
                            <span>
                              {resp.latencySec.toFixed(1)}s · {resp.tokens} tokens · {resp.tokPerSec} tok/s
                            </span>
                            <button
                              type="button"
                              onClick={() => handleTogglePrefer(ex.id, side)}
                              className={cn(
                                "inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors",
                                isPreferred
                                  ? "border-border bg-muted/80 text-foreground"
                                  : "border-transparent text-muted-foreground/80 hover:border-border hover:bg-muted/40 hover:text-foreground",
                              )}
                            >
                              {isPreferred && <Check className="size-3" />}
                              <span>{isPreferred ? "Preferred" : "Prefer"}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Column footer */}
        <div className="flex shrink-0 items-center justify-between border-t border-border/80 bg-background px-3.5 py-1.5 text-[11.5px] text-muted-foreground">
          <button
            type="button"
            onClick={() => handleCopyColumn(side)}
            disabled={exchanges.length === 0}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
          >
            {copiedSide === side ? (
              <>
                <Check className="size-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
          <span className="tabular-nums">
            {stats.answers} {stats.answers === 1 ? "answer" : "answers"} · {stats.tokens.toLocaleString()} tokens · $
            {stats.cost.toFixed(3)}
          </span>
        </div>
      </div>
    );
  };

  const maxLat = Math.max(compareMetrics.leftLatency, compareMetrics.rightLatency, 0.1);
  const maxTokS = Math.max(compareMetrics.leftTokS, compareMetrics.rightTokS, 1);
  const maxCost = Math.max(compareMetrics.leftCost, compareMetrics.rightCost, 0.001);

  const showBarsNow = exchanges.length > 0 && (isAnyStreaming || showMetricBars);

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border border-border bg-background text-foreground shadow-xs">
      {/* Top comparison bar */}
      <header className="flex shrink-0 items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <h2 className="text-[13.5px] font-semibold tracking-tight text-foreground">Compare Models</h2>
          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11.5px] font-medium text-emerald-700 tabular-nums dark:bg-emerald-950/60 dark:text-emerald-300">
            {exchanges.length} {exchanges.length === 1 ? "exchange" : "exchanges"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleReplayDemo}
            title="Replay sample comparison"
            className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <RotateCw className="size-3" />
            <span>Replay</span>
          </button>
          <button
            type="button"
            onClick={handleCopyShareLink}
            aria-label="Copy comparison link"
            title="Copy comparison summary"
            className="inline-flex size-7.5 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {copiedSide === "link" ? <Check className="size-3.5 text-emerald-600" /> : <Link2 className="size-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleNewComparison}
            className="inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            <Plus className="size-3.5" />
            <span>New comparison</span>
          </button>
        </div>
      </header>

      {/* Dual split message columns */}
      <div className="grid min-h-0 flex-1 grid-cols-2 divide-x divide-border">
        {renderColumn("left")}
        {renderColumn("right")}
      </div>

      {/* Middle metrics comparison / verdict strip */}
      {exchanges.length > 0 && (
        <div className="shrink-0 border-t border-border bg-muted/20 px-4 py-2">
          {showBarsNow ? (
            <div className="relative">
              <div className="mx-auto max-w-[540px] space-y-1 text-[11px] tabular-nums">
                {[
                  {
                    label: "latency",
                    leftVal: `${compareMetrics.leftLatency.toFixed(1)}s`,
                    rightVal: `${compareMetrics.rightLatency.toFixed(1)}s`,
                    leftPct: (compareMetrics.leftLatency / maxLat) * 100,
                    rightPct: (compareMetrics.rightLatency / maxLat) * 100,
                    leftWins: compareMetrics.leftLatency < compareMetrics.rightLatency,
                    rightWins: compareMetrics.rightLatency < compareMetrics.leftLatency,
                  },
                  {
                    label: "tok/s",
                    leftVal: `${compareMetrics.leftTokS}`,
                    rightVal: `${compareMetrics.rightTokS}`,
                    leftPct: (compareMetrics.leftTokS / maxTokS) * 100,
                    rightPct: (compareMetrics.rightTokS / maxTokS) * 100,
                    leftWins: compareMetrics.leftTokS > compareMetrics.rightTokS,
                    rightWins: compareMetrics.rightTokS > compareMetrics.leftTokS,
                  },
                  {
                    label: "cost",
                    leftVal: `$${compareMetrics.leftCost.toFixed(3)}`,
                    rightVal: `$${compareMetrics.rightCost.toFixed(3)}`,
                    leftPct: (compareMetrics.leftCost / maxCost) * 100,
                    rightPct: (compareMetrics.rightCost / maxCost) * 100,
                    leftWins: compareMetrics.leftCost < compareMetrics.rightCost,
                    rightWins: compareMetrics.rightCost < compareMetrics.leftCost,
                  },
                ].map((row) => (
                  <div key={row.label} className="grid grid-cols-[54px_1fr_54px_1fr_54px] items-center gap-2.5">
                    <span
                      className={cn(
                        "text-right",
                        row.leftWins ? "font-semibold text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {row.leftVal}
                    </span>
                    <div className="flex h-1 justify-end overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-150",
                          row.leftWins ? "bg-foreground/80" : "bg-muted-foreground/35",
                        )}
                        style={{ width: `${Math.min(100, Math.max(4, row.leftPct))}%` }}
                      />
                    </div>
                    <span className="text-center text-muted-foreground">{row.label}</span>
                    <div className="flex h-1 justify-start overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-150",
                          row.rightWins ? "bg-foreground/80" : "bg-muted-foreground/35",
                        )}
                        style={{ width: `${Math.min(100, Math.max(4, row.rightPct))}%` }}
                      />
                    </div>
                    <span
                      className={cn(
                        "text-left",
                        row.rightWins ? "font-semibold text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {row.rightVal}
                    </span>
                  </div>
                ))}
              </div>
              {!isAnyStreaming && (
                <button
                  type="button"
                  onClick={() => setShowMetricBars(false)}
                  className="absolute top-1/2 right-0 -translate-y-1/2 cursor-pointer rounded-md px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  Summary
                </button>
              )}
            </div>
          ) : (
            <div className="relative flex items-center justify-center gap-3 text-[12px]">
              <span className="font-medium text-foreground">{verdictText}</span>
              <span className="text-muted-foreground/50">·</span>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Prefer</span>
                <div className="inline-flex overflow-hidden rounded-lg border border-border bg-background">
                  <button
                    type="button"
                    onClick={() => latestExchange && handleTogglePrefer(latestExchange.id, "left")}
                    className={cn(
                      "cursor-pointer px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                      latestExchange?.preferred === "left"
                        ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                        : "text-foreground hover:bg-muted",
                    )}
                  >
                    {leftModel.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => latestExchange && handleTogglePrefer(latestExchange.id, "right")}
                    className={cn(
                      "cursor-pointer border-l border-border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                      latestExchange?.preferred === "right"
                        ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                        : "text-foreground hover:bg-muted",
                    )}
                  >
                    {rightModel.name}
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMetricBars(true)}
                title="Show latency, speed and cost bars"
                className="absolute right-0 inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <BarChart2 className="size-3.5" />
                <span>Bars</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Shared bottom composer */}
      <div className="shrink-0 border-t border-border bg-background px-4 py-2.5">
        {exchanges.length === 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {STARTER_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="cursor-pointer rounded-full border border-border bg-muted/40 px-2.5 py-1 text-[11.5px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
              >
                {q}
              </button>
            ))}
          </div>
        )}
        <div className="rounded-xl border border-border bg-background px-3 py-2 transition-colors focus-within:border-foreground/35">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!isAnyStreaming) handleSend();
              }
            }}
            placeholder={
              attachments.length > 0
                ? "Ask both models about this file..."
                : "Ask both models side by side..."
            }
            className="w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground/75"
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {attachments.map((att) => (
                <span
                  key={att.name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/45 px-2.5 py-0.5 text-[11.5px] text-foreground"
                >
                  <FileSpreadsheet className="size-3.5 text-muted-foreground" />
                  <span className="font-medium">{att.name}</span>
                  <span className="text-muted-foreground">· {att.meta}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${att.name}`}
                    onClick={() => setAttachments((prev) => prev.filter((x) => x.name !== att.name))}
                    className="ml-0.5 cursor-pointer rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}

              <div ref={attachRef} className="relative">
                <button
                  type="button"
                  aria-label="Attach sample file"
                  onClick={() => setAttachMenuOpen((v) => !v)}
                  className="inline-flex size-6.5 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Paperclip className="size-3.5" />
                </button>
                {attachMenuOpen && (
                  <div className="absolute bottom-full left-0 z-30 mb-1.5 w-52 rounded-lg border border-border bg-popover p-1 text-xs text-popover-foreground shadow-lg">
                    <div className="px-2 py-1 text-[10.5px] font-medium text-muted-foreground">
                      Attach dataset
                    </div>
                    {SAMPLE_ATTACHMENTS.map((sample) => {
                      const added = attachments.some((a) => a.name === sample.name);
                      return (
                        <button
                          key={sample.name}
                          type="button"
                          onClick={() => {
                            if (!added) setAttachments((prev) => [...prev, sample]);
                            setAttachMenuOpen(false);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left hover:bg-accent"
                        >
                          <span className="truncate font-medium">{sample.name}</span>
                          <span className="text-[10.5px] text-muted-foreground">{sample.meta}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {isAnyStreaming ? (
              <button
                type="button"
                aria-label="Stop generation"
                onClick={handleStopStreaming}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg bg-neutral-900 text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-900"
              >
                <Square className="size-3 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                aria-label="Send to both models"
                disabled={!input.trim()}
                onClick={() => handleSend()}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg bg-neutral-900 text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-white dark:text-neutral-900"
              >
                <ArrowUp className="size-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
