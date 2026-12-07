// 自建仿制：参考 https://chatcn.dev/docs/components/copilot-drawer，不是原作代码
// 布局：左侧业务详情页（Harbourline 运单 RTM-4471，含 4 块可高亮区域）+ 右侧 Copilot 伴随栏（支持停靠/悬浮窗/收起切换、底部 4 枚页面上下文芯片悬停蓝框联动与点击剔除/恢复、工具读取步骤与流式回答）

import {
  AlertCircle,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  EyeOff,
  FileText,
  Folder,
  Globe,
  Layers,
  PanelRight,
  Receipt,
  RotateCcw,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ types */

type ContextRegionId = "shipment" | "customs" | "documents" | "charges";

interface ContextChip {
  id: ContextRegionId;
  label: string;
  count?: number;
}

interface CopilotMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  reading?: boolean;
  tool?: {
    title: string;
    file: string;
    durationMs: number;
    excerpt: string;
  };
  streaming?: boolean;
}

/* ----------------------------------------------------------- mock content */

const CONTEXT_CHIPS: ContextChip[] = [
  { id: "shipment", label: "RTM-4471" },
  { id: "customs", label: "Customs hold" },
  { id: "documents", label: "Documents", count: 3 },
  { id: "charges", label: "Charges" },
];

const SUGGESTED_QUESTIONS = [
  "Why is this held at customs?",
  "When will it arrive if it clears today?",
  "Break down the charges",
];

const DOCUMENTS = [
  { name: "CI-88213.pdf", kind: "Commercial invoice", note: "Missing importer EORI" },
  { name: "PL-88213.pdf", kind: "Packing list", note: "14 pallets · 9,820 kg" },
  { name: "BL-RTMGDN-0412.pdf", kind: "Bill of lading", note: "Signed · MV Hel Spit" },
];

const CHARGES = [
  { item: "Sea freight (Rotterdam → Gdańsk)", ref: "FRT-4471", amount: "€1,840.00" },
  { item: "Terminal handling (DCT Gdańsk)", ref: "THC-GDN", amount: "€320.00" },
  { item: "Customs hold demurrage (est. 2 days)", ref: "DEM-02", amount: "€380.00" },
];

/* ----------------------------------------------------------- main demo */

export default function ChatCNCopilotDrawerDemo() {
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [floating, setFloating] = useState(false);
  const [hoveredRegion, setHoveredRegion] = useState<ContextRegionId | null>(null);
  const [excludedRegions, setExcludedRegions] = useState<Record<ContextRegionId, boolean>>({
    shipment: false,
    customs: false,
    documents: false,
    charges: false,
  });
  const [messages, setMessages] = useState<CopilotMessage[]>([]);
  const [expandedTools, setExpandedTools] = useState<Record<string, boolean>>({});
  const [input, setInput] = useState("");

  const regionRefs = useRef<Record<ContextRegionId, HTMLDivElement | null>>({
    shipment: null,
    customs: null,
    documents: null,
    charges: null,
  });
  const timersRef = useRef<number[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const includedCount = CONTEXT_CHIPS.filter((c) => !excludedRegions[c.id]).length;

  const handleHoverChip = (id: ContextRegionId | null) => {
    setHoveredRegion(id);
    if (id && regionRefs.current[id]) {
      regionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const toggleRegion = (id: ContextRegionId) => {
    setExcludedRegions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const askQuestion = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    clearTimers();
    setInput("");

    const uid = `u-${Date.now()}`;
    const aid = `a-${Date.now()}`;
    const lower = trimmed.toLowerCase();

    let tool: CopilotMessage["tool"] = {
      title: "Read CI-88213.pdf",
      file: "CI-88213.pdf",
      durationMs: 900,
      excerpt: "Importer: Wiklina Foods Sp. z o.o. · Tax ID: PL5831049210 · EORI: [blank]",
    };
    let fullAnswer =
      "Customs at DCT Gdańsk stopped it because the commercial invoice CI-88213 has no EORI number for the importer, Wiklina Foods. Uploading an amended invoice with their EORI clears the hold.";

    if (lower.includes("charge") || lower.includes("cost") || lower.includes("fee")) {
      tool = {
        title: "Read Charges ledger",
        file: "Charges (3 items)",
        durationMs: 640,
        excerpt: "Sea freight €1,840 + THC €320 + Est. demurrage €380 = €2,540.00",
      };
      fullAnswer = excludedRegions.charges
        ? "You excluded the Charges section from context. Re-enable the Charges chip below so I can calculate the breakdown."
        : "Total current charges are €2,540.00: €1,840.00 sea freight, €320.00 terminal handling at DCT Gdańsk, plus €380.00 estimated demurrage for the 2-day customs hold.";
    } else if (lower.includes("arrive") || lower.includes("eta") || lower.includes("clear")) {
      tool = {
        title: "Read RTM-4471 schedule",
        file: "RTM-4471 · Baltic Short Sea",
        durationMs: 720,
        excerpt: "Arrived DCT Gdańsk 5 Nov 06:05 · Scheduled gate-out ETA Fri 7 Nov",
      };
      fullAnswer = excludedRegions.shipment
        ? "RTM-4471 overview is currently excluded from my context. Click the RTM-4471 chip to include it."
        : "The container is already at DCT Gdańsk (arrived 5 Nov, 06:05). If customs releases the hold before 16:00 CET today, final delivery stays on track for Friday, 7 Nov.";
    } else if (excludedRegions.customs || excludedRegions.documents) {
      fullAnswer =
        "Some relevant context is currently excluded (Customs hold or Documents). Click the crossed-out chip below to include it for a complete invoice check.";
    }

    setMessages((prev) => [
      ...prev,
      { id: uid, role: "user", text: trimmed },
      { id: aid, role: "assistant", text: "", reading: true, streaming: true },
    ]);

    const t1 = window.setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) => (m.id === aid ? { ...m, reading: false, tool } : m)),
      );
      let cursor = 0;
      const words = fullAnswer.split(" ");
      const interval = window.setInterval(() => {
        cursor += 3;
        const slice = words.slice(0, cursor).join(" ");
        const done = cursor >= words.length;
        setMessages((prev) =>
          prev.map((m) => (m.id === aid ? { ...m, text: slice, streaming: !done } : m)),
        );
        chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
        if (done) {
          window.clearInterval(interval);
        }
      }, 55);
      timersRef.current.push(interval as unknown as number);
    }, 650);

    timersRef.current.push(t1);
  };

  const chipIcon = (id: ContextRegionId, excluded: boolean) => {
    if (excluded) return EyeOff;
    switch (id) {
      case "shipment":
        return Globe;
      case "customs":
        return FileText;
      case "documents":
        return Folder;
      case "charges":
        return Receipt;
    }
  };

  const highlightRing = (id: ContextRegionId) =>
    hoveredRegion === id
      ? "ring-2 ring-blue-500 bg-blue-50/40 dark:bg-blue-500/10"
      : "ring-1 ring-transparent";

  const copilotPanel = (
    <aside
      className={cn(
        "flex flex-col bg-white transition-all duration-200 dark:bg-neutral-950",
        floating
          ? "absolute top-14 right-3.5 bottom-3.5 z-20 w-[356px] overflow-hidden rounded-2xl border border-neutral-200 shadow-2xl dark:border-neutral-800"
          : "h-full w-[372px] shrink-0 border-l border-neutral-200 dark:border-neutral-800",
      )}
    >
      {/* Copilot Header */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-neutral-100 px-4 dark:border-neutral-800/80">
        <div className="flex items-center gap-2">
          <span className="text-[14px] font-semibold">Copilot</span>
          {floating && (
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10.5px] font-medium text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
              Floating
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 text-neutral-500">
          {messages.length > 0 && (
            <button
              type="button"
              title="Reset conversation"
              onClick={() => {
                clearTimers();
                setMessages([]);
              }}
              className="inline-flex size-7 items-center justify-center rounded-lg hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <RotateCcw className="size-3.5" />
            </button>
          )}
          <button
            type="button"
            title={floating ? "Dock beside page" : "Float over page"}
            aria-label={floating ? "Dock copilot" : "Float copilot"}
            onClick={() => setFloating((f) => !f)}
            className="inline-flex size-7 items-center justify-center rounded-lg hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            {floating ? <PanelRight className="size-4" /> : <Layers className="size-4" />}
          </button>
          <button
            type="button"
            aria-label="Close copilot"
            onClick={() => setDrawerOpen(false)}
            className="inline-flex size-7 items-center justify-center rounded-lg hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>
      </header>

      {/* Messages or Empty State */}
      <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="mt-auto space-y-5 pb-2">
            <div>
              <h3 className="text-[14.5px] font-semibold text-neutral-900 dark:text-white">
                Ask about what you are looking at
              </h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                It reads the parts of this page shown under the input. Point at one to see where it
                looks, click it to leave it out.
              </p>
            </div>

            <div>
              <div className="pb-2 text-[12px] font-medium text-neutral-500">Try</div>
              <div className="divide-y divide-neutral-200/80 border-t border-neutral-200/80 dark:divide-neutral-800 dark:border-neutral-800">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => askQuestion(q)}
                    className="group flex w-full items-center justify-between py-2.5 text-left text-[13px] text-neutral-800 transition-colors hover:text-blue-600 dark:text-neutral-200 dark:hover:text-blue-400"
                  >
                    <span>{q}</span>
                    <ArrowRight className="size-3.5 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) =>
              msg.role === "user" ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl bg-neutral-100 px-3.5 py-2 text-[13px] text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
                    {msg.text}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="space-y-2.5 text-[13px]">
                  {msg.reading && (
                    <div className="animate-pulse text-xs text-neutral-500">
                      Reading <span className="font-semibold text-neutral-700 dark:text-neutral-300">RTM-4471</span>
                    </div>
                  )}

                  {msg.tool && (
                    <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 dark:border-neutral-800 dark:bg-neutral-900/60">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedTools((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }))
                        }
                        className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-1.5">
                          <FileText className="size-3.5 shrink-0 text-neutral-400" />
                          <span className="font-medium text-neutral-800 dark:text-neutral-200">
                            {msg.tool.title}
                          </span>
                          <span className="truncate font-mono text-[11px] text-neutral-400">
                            {msg.tool.file}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-1 text-[11px] text-neutral-400">
                          <span>{msg.tool.durationMs} ms</span>
                          {expandedTools[msg.id] ? (
                            <ChevronDown className="size-3.5" />
                          ) : (
                            <ChevronRight className="size-3.5" />
                          )}
                        </div>
                      </button>
                      {expandedTools[msg.id] && (
                        <div className="border-t border-neutral-200/70 px-2.5 py-2 font-mono text-[11px] text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                          {msg.tool.excerpt}
                        </div>
                      )}
                    </div>
                  )}

                  {msg.text && (
                    <p className="leading-relaxed text-neutral-800 dark:text-neutral-200">
                      {msg.text}
                      {msg.streaming && (
                        <span className="ml-1 inline-block size-2 rounded-[2px] bg-blue-600 align-middle" />
                      )}
                    </p>
                  )}
                </div>
              ),
            )}
            <div ref={chatEndRef} />
          </div>
        )}
      </div>

      {/* Bottom Context Chips + Input Box */}
      <div className="shrink-0 p-3 pt-1">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion(input);
          }}
          className="rounded-2xl border border-neutral-200/90 bg-white p-2.5 shadow-2xs transition-colors focus-within:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-900 dark:focus-within:border-neutral-600"
        >
          {/* Context Chips */}
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {CONTEXT_CHIPS.map((chip) => {
              const excluded = excludedRegions[chip.id];
              const Icon = chipIcon(chip.id, excluded);
              const isHovered = hoveredRegion === chip.id;

              return (
                <button
                  key={chip.id}
                  type="button"
                  onMouseEnter={() => handleHoverChip(chip.id)}
                  onMouseLeave={() => handleHoverChip(null)}
                  onFocus={() => handleHoverChip(chip.id)}
                  onBlur={() => handleHoverChip(null)}
                  onClick={() => toggleRegion(chip.id)}
                  title={excluded ? "Click to include in context" : "Hover to highlight · Click to exclude"}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11.5px] font-medium transition-all",
                    excluded
                      ? "border-dashed border-neutral-300 bg-transparent text-neutral-400 line-through dark:border-neutral-700 dark:text-neutral-500"
                      : isHovered
                        ? "border-blue-400 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-500/15 dark:text-blue-300"
                        : "border-neutral-200/90 bg-neutral-50 text-neutral-800 hover:border-blue-300 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200",
                  )}
                >
                  <Icon className="size-3 shrink-0 opacity-70" />
                  <span>{chip.label}</span>
                  {chip.count !== undefined && (
                    <span className="text-[11px] font-normal opacity-60">{chip.count}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Prompt Input */}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about RTM-4471..."
            className="w-full bg-transparent px-1 py-1 text-[13px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none dark:text-neutral-100"
          />

          {/* Footer Counter + Send */}
          <div className="mt-2 flex items-center justify-between px-1">
            <span className="text-[11.5px] text-neutral-500">
              Reads {includedCount} {includedCount === 1 ? "part" : "parts"}
            </span>
            <button
              type="submit"
              aria-label="Send question"
              className={cn(
                "inline-flex size-7 items-center justify-center rounded-full transition-colors",
                input.trim()
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-neutral-100 text-neutral-400 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-500",
              )}
            >
              <ArrowUp className="size-3.5" />
            </button>
          </div>
        </form>
      </div>
    </aside>
  );

  return (
    <div className="relative flex h-[560px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-white text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100">
      {/* Left Host Business App (Harbourline Shipment Detail) */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top App Bar */}
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-neutral-200/90 px-5 dark:border-neutral-800">
          <div className="flex items-center gap-2 text-[13px]">
            <span className="font-semibold text-neutral-900 dark:text-white">Harbourline</span>
            <span className="text-neutral-300 dark:text-neutral-700">/</span>
            <span className="text-neutral-500">Shipments</span>
            <span className="text-neutral-300 dark:text-neutral-700">/</span>
            <span className="font-medium text-neutral-800 dark:text-neutral-200">RTM-4471</span>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12.5px] font-medium transition-colors",
              drawerOpen
                ? "border-neutral-200 bg-neutral-100 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200",
            )}
          >
            <PanelRight className="size-3.5" />
            Copilot
          </button>
        </header>

        {/* Scrollable Shipment Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Region 1: Shipment Overview */}
          <div
            ref={(el) => {
              regionRefs.current.shipment = el;
            }}
            className={cn(
              "rounded-xl p-2.5 -m-2.5 transition-all duration-150",
              highlightRing("shipment"),
            )}
          >
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-[20px] font-bold tracking-tight">RTM-4471</h2>
              <span className="text-[13px] text-neutral-500">Rotterdam to Gdańsk</span>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-4 text-[13px]">
              <div>
                <div className="text-[12px] text-neutral-500">Carrier</div>
                <div className="mt-0.5 font-medium">Baltic Short Sea</div>
              </div>
              <div>
                <div className="text-[12px] text-neutral-500">ETA</div>
                <div className="mt-0.5 font-medium">Fri 7 Nov</div>
              </div>
              <div>
                <div className="text-[12px] text-neutral-500">Load</div>
                <div className="mt-0.5 font-medium">14 pallets</div>
              </div>
              <div>
                <div className="text-[12px] text-neutral-500">Weight</div>
                <div className="mt-0.5 font-medium">9,820 kg</div>
              </div>
            </div>
          </div>

          {/* Milestones */}
          <div>
            <h3 className="mb-2 text-[12.5px] font-medium text-neutral-500">Milestones</h3>
            <div className="divide-y divide-neutral-200/80 text-[13px] dark:divide-neutral-800">
              {[
                { time: "3 Nov, 09:12", status: "Picked up", detail: "Waalhaven, Rotterdam" },
                { time: "3 Nov, 18:40", status: "Departed", detail: "Rotterdam, MV Hel Spit" },
                { time: "5 Nov, 06:05", status: "Arrived", detail: "DCT Gdańsk" },
              ].map((m) => (
                <div key={m.time} className="grid grid-cols-[120px_110px_1fr] items-center py-2.5">
                  <span className="text-neutral-500">{m.time}</span>
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                    {m.status}
                  </span>
                  <span className="text-neutral-700 dark:text-neutral-300">{m.detail}</span>
                </div>
              ))}

              {/* Region 2: Customs Hold Row */}
              <div
                ref={(el) => {
                  regionRefs.current.customs = el;
                }}
                className={cn(
                  "grid grid-cols-[120px_110px_1fr] items-start rounded-xl px-2.5 py-2.5 -mx-2.5 transition-all duration-150",
                  highlightRing("customs"),
                )}
              >
                <span className="text-neutral-500">5 Nov, 08:30</span>
                <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                  <AlertCircle className="size-3.5" />
                  Held
                </span>
                <span className="text-neutral-800 dark:text-neutral-200">
                  Customs hold at DCT Gdańsk: commercial invoice incomplete
                </span>
              </div>
            </div>
          </div>

          {/* Region 3: Documents */}
          <div
            ref={(el) => {
              regionRefs.current.documents = el;
            }}
            className={cn(
              "rounded-xl p-2.5 -m-2.5 transition-all duration-150",
              highlightRing("documents"),
            )}
          >
            <h3 className="mb-2.5 text-[12.5px] font-medium text-neutral-500">Documents</h3>
            <div className="grid grid-cols-3 gap-2.5">
              {DOCUMENTS.map((doc) => (
                <div
                  key={doc.name}
                  className="rounded-xl border border-neutral-200/90 bg-neutral-50/50 p-3 dark:border-neutral-800 dark:bg-neutral-900/50"
                >
                  <div className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                    <FileText className="size-3.5 shrink-0 text-neutral-400" />
                    <span className="truncate">{doc.name}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-neutral-500">{doc.kind}</div>
                  <div className="mt-0.5 truncate text-[11px] text-neutral-400">{doc.note}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Region 4: Charges */}
          <div
            ref={(el) => {
              regionRefs.current.charges = el;
            }}
            className={cn(
              "rounded-xl p-2.5 -m-2.5 transition-all duration-150",
              highlightRing("charges"),
            )}
          >
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-[12.5px] font-medium text-neutral-500">Charges</h3>
              <span className="font-mono text-xs font-semibold">Total €2,540.00</span>
            </div>
            <div className="divide-y divide-neutral-200/80 rounded-xl border border-neutral-200/80 text-[12.5px] dark:divide-neutral-800 dark:border-neutral-800">
              {CHARGES.map((c) => (
                <div key={c.ref} className="flex items-center justify-between px-3.5 py-2">
                  <div>
                    <span className="font-medium text-neutral-800 dark:text-neutral-200">
                      {c.item}
                    </span>
                    <span className="ml-2 font-mono text-[11px] text-neutral-400">{c.ref}</span>
                  </div>
                  <span className="font-mono font-medium">{c.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Copilot Drawer (Docked or Floating) */}
      {drawerOpen && copilotPanel}
    </div>
  );
}
