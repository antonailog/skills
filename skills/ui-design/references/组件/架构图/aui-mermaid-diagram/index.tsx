// 来源：https://www.assistant-ui.com/elements/mermaid-diagram | 许可证：MIT（assistant-ui/assistant-ui）
// 移植说明：完整保留 beautiful-mermaid 渲染、流式骨架屏、错误回退与缩放灯箱，灯箱改 portal 至 1500×560 迷你框内，左侧配实时 Mermaid 编辑器与流式回放控制。
import { useEffect, useRef, useState } from "react";
import { Check, Code2, Copy, Play } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Diagram } from "./diagram";
import { MermaidDiagram } from "./mermaid-diagram";

const PRESETS = [
  {
    key: "flowchart",
    label: "系统架构 Flowchart",
    title: "RAG Agent Pipeline",
    code: `flowchart LR
  User["User Query"] --> Router{"Intent Router"}
  Router -->|Search| Retriever["Vector Retriever"]
  Router -->|Code| Sandbox["Code Sandbox"]
  Retriever --> Rerank["Cross-Encoder"]
  Rerank --> LLM["Claude / Gemini"]
  Sandbox --> LLM
  LLM --> Stream["SSE Stream"]`,
  },
  {
    key: "sequence",
    label: "接口时序 Sequence",
    title: "OAuth2 Token Exchange",
    code: `sequenceDiagram
  participant App as Web Client
  participant API as Auth Gateway
  participant IdP as Identity Provider
  App->>API: POST /oauth/token
  API->>IdP: Verify PKCE code
  IdP-->>API: Signed JWT + Refresh
  API-->>App: 200 OK (HttpOnly Cookie)`,
  },
  {
    key: "state",
    label: "状态机 State",
    title: "Job Execution Lifecycle",
    code: `stateDiagram-v2
  [*] --> Queued
  Queued --> Running: worker_claim
  Running --> Completed: exit_0
  Running --> Retrying: timeout
  Retrying --> Running: backoff_elapsed
  Retrying --> Failed: max_attempts
  Completed --> [*]
  Failed --> [*]`,
  },
  {
    key: "error",
    label: "语法错误回退",
    title: "Broken Diagram Fallback",
    code: `flowchart LR
  Client --> Gateway -->`,
  },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

export default function AuiMermaidDiagramDemo() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [presetKey, setPresetKey] = useState<PresetKey>("flowchart");
  const currentPreset = PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0];

  const [code, setCode] = useState<string>(currentPreset.code);
  const [streaming, setStreaming] = useState(false);
  const [streamedCode, setStreamedCode] = useState<string>(currentPreset.code);
  const [zoom, setZoom] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handlePresetChange = (key: PresetKey) => {
    const next = PRESETS.find((p) => p.key === key) ?? PRESETS[0];
    setPresetKey(key);
    setCode(next.code);
    setStreamedCode(next.code);
    setStreaming(false);
    setZoom(1);
    setLightboxOpen(false);
  };

  useEffect(() => {
    if (!streaming) {
      setStreamedCode(code);
      return;
    }
    const target = code;
    let idx = 8;
    setStreamedCode(target.slice(0, idx));
    const timer = window.setInterval(() => {
      idx += 12;
      if (idx >= target.length) {
        setStreamedCode(target);
        setStreaming(false);
        window.clearInterval(timer);
      } else {
        setStreamedCode(target.slice(0, idx));
      }
    }, 65);
    return () => window.clearInterval(timer);
  }, [streaming, code]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      ref={frameRef}
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground"
    >
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b bg-card/70 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-lg bg-muted text-foreground">
            <Code2 className="size-4" />
          </span>
          <div>
            <div className="text-[13px] font-semibold leading-tight">
              assistant-ui · Mermaid Diagram
            </div>
            <div className="text-[11px] text-muted-foreground">
              左侧实时编辑源码，右侧由 beautiful-mermaid 渲染并支持缩放灯箱
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <VariantTabs
            items={PRESETS.map((p) => ({ key: p.key, label: p.label }))}
            value={presetKey}
            onChange={handlePresetChange}
          />
          <button
            type="button"
            onClick={() => setStreaming(true)}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Play className="size-3.5" />
            流式模拟
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[380px_minmax(0,1fr)]">
        <section className="flex min-h-0 flex-col border-b bg-muted/20 md:border-r md:border-b-0">
          <div className="flex shrink-0 items-center justify-between border-b px-3.5 py-2 text-xs text-muted-foreground">
            <span className="font-mono">diagram.mmd</span>
            <div className="flex items-center gap-2">
              {streaming && (
                <span className="rounded-full bg-blue-500/15 px-2 py-0.5 font-mono text-[10px] text-blue-600 dark:text-blue-400">
                  streaming…
                </span>
              )}
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] hover:bg-muted hover:text-foreground"
              >
                {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
                {copied ? "已复制" : "复制"}
              </button>
            </div>
          </div>
          <textarea
            aria-label="Mermaid source code"
            spellCheck={false}
            value={streaming ? streamedCode : code}
            onChange={(e) => {
              setStreaming(false);
              setCode(e.target.value);
            }}
            className="min-h-0 flex-1 resize-none bg-transparent p-3.5 font-mono text-xs leading-relaxed text-foreground outline-none"
          />
        </section>

        <section className="flex min-h-0 flex-col items-center justify-center overflow-auto bg-muted/10 p-5">
          <Diagram
            title={currentPreset.title}
            zoom={zoom}
            onZoomIn={() => setZoom((z) => Math.min(2, +(z + 0.15).toFixed(2)))}
            onZoomOut={() => setZoom((z) => Math.max(0.5, +(z - 0.15).toFixed(2)))}
            onReset={() => setZoom(1)}
            onExpand={
              !streaming && presetKey !== "error"
                ? () => setLightboxOpen(true)
                : undefined
            }
            className="h-full max-h-[440px] max-w-full shadow-xs"
          >
            <MermaidDiagram
              code={streaming ? streamedCode : code}
              streaming={streaming}
              portalContainer={frameRef.current}
              lightboxOpen={lightboxOpen}
              onLightboxOpenChange={setLightboxOpen}
            />
          </Diagram>
        </section>
      </div>
    </div>
  );
}
