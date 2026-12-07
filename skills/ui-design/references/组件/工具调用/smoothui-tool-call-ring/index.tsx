// 来源：https://smoothui.dev/docs/components/ai-tool-call（https://smoothui.dev/r/ai-tool-call.json） · 许可证：MIT（educlopez/smoothui）
// 移植：AIToolCall.tsx 原样保留，只把 lib/animation 里的 EASE_LINEAR 内联；
// Demo 照官方 apps/docs/examples/ai-tool-call.tsx（每 2 秒轮换 pending → running → success → error），顶部加了「自动轮换 / 定在某一态」的切换。
import { useEffect, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import AIToolCall, { type AIToolCallStatus } from "./AIToolCall";

const SEQUENCE: AIToolCallStatus[] = ["pending", "running", "success", "error"];
const STEP_MS = 2000;

const MODES = [
  { key: "auto", label: "自动轮换" },
  { key: "pending", label: "pending" },
  { key: "running", label: "running" },
  { key: "success", label: "success" },
  { key: "error", label: "error" },
] as const;
type Mode = (typeof MODES)[number]["key"];

export default function Demo() {
  const [mode, setMode] = useState<Mode>("auto");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (mode !== "auto") return;
    const interval = setInterval(() => setIndex((current) => (current + 1) % SEQUENCE.length), STEP_MS);
    return () => clearInterval(interval);
  }, [mode]);

  const status = mode === "auto" ? (SEQUENCE[index] ?? "pending") : mode;

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs
        items={MODES}
        value={mode}
        onChange={(k) => {
          setMode(k);
          setIndex(0);
        }}
      />
      <div className="mx-auto flex w-full max-w-lg flex-col gap-6 p-8">
        {/* One ring evolving through the whole lifecycle — it never unmounts, so
            the eye follows a single object rather than icons swapping. */}
        <AIToolCall
          args={<code>{'{ "query": "JWT auth vulnerabilities", "limit": 5 }'}</code>}
          defaultOpen
          name="search_web"
          result={
            <ul className="list-none space-y-1">
              <li>auth0.com — JWT verification best practices</li>
              <li>owasp.org — Node.js authentication guide</li>
              <li>portswigger.net — JWT attacks</li>
            </ul>
          }
          status={status}
          summary="3 sources"
        />

        <p className="text-center text-muted-foreground text-xs capitalize">{status}</p>

        <div className="flex flex-col gap-2">
          {/* Without args or result it collapses to a plain status row. */}
          <AIToolCall name="read_file" status="success" summary="1.2s" />
          <AIToolCall name="run_tests" status="error" summary="2 failed" />
          <AIToolCall name="deploy" status="pending" summary="queued" />
        </div>
      </div>
    </div>
  );
}
