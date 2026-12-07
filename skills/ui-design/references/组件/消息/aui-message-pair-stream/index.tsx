// 来源：https://www.assistant-ui.com/elements/message-pair（https://r.assistant-ui.com/elements-message-pair.json、elements-streaming-text.json） · 许可证：MIT（assistant-ui/assistant-ui）
// 移植：message-pair / streaming-text / surfaces / range 原样（standalone 版，纯 props，不需要 @assistant-ui/react 运行时）。
// Demo 照官方 demo/elements/message-pair.tsx 与 streaming-text.tsx；useWordStream 照官方 demo/hooks/use-demo.ts 重写，去掉 DemoStage 联动。
// 顶部切换 bubble / flat / 单段 streaming-text 三种；「重放」从头再流一遍，回复出完后悬停露出的「重新生成」按钮也会重放。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { MessagePair } from "./message-pair";
import { StreamingText, type Segment } from "./streaming-text";

/** 官方 use-demo.ts 的 useWordStream：逐词放出，词间隔按确定性抖动，读起来像生成而不是节拍器 */
function useWordStream(
  text: string,
  { interval = 70, startDelay = 600 }: { interval?: number; startDelay?: number } = {},
) {
  const words = useMemo(() => text.split(" "), [text]);
  const [count, setCount] = useState(0);
  const [restartKey, setRestartKey] = useState(0);
  const countRef = useRef(0);

  const restart = useCallback(() => {
    countRef.current = 0;
    setCount(0);
    setRestartKey((current) => current + 1);
  }, []);

  useEffect(() => {
    let id: ReturnType<typeof setTimeout>;
    const tick = () => {
      const current = countRef.current;
      if (current >= words.length) return;
      const jitter = ((current * 7919) % 5) / 4;
      id = setTimeout(
        () => {
          countRef.current = current + 1;
          setCount(current + 1);
          tick();
        },
        interval * (0.6 + jitter),
      );
    };
    id = setTimeout(tick, startDelay);
    return () => clearTimeout(id);
  }, [words, interval, startDelay, restartKey]);

  return { words, count, streaming: count < words.length, restart };
}

const USER_MESSAGE = "How do I persist composer drafts across threads?";
const ASSISTANT_MESSAGE =
  "Key the draft by thread id inside the runtime, hydrate the composer when a thread becomes active, and drop the entry after the message sends.";

function MessagePairStory({ variant }: { variant: "bubble" | "flat" }) {
  const { words, count, streaming, restart } = useWordStream(ASSISTANT_MESSAGE, {
    interval: 82,
  });

  return (
    <MessagePair
      userMessage={USER_MESSAGE}
      words={words}
      visibleWords={count}
      streaming={streaming}
      variant={variant}
      onCopy={() => void navigator.clipboard?.writeText(ASSISTANT_MESSAGE)}
      onRegenerate={restart}
    />
  );
}

const SEGMENTS: Segment[] = [
  { text: "Here is what changed in the latest release: the composer now" },
  { text: "restores drafts per thread, tool calls stream partial arguments" },
  { text: "through" },
  { text: "useAuiState", mono: true },
  { text: "selectors, and reasoning traces collapse on their own the moment" },
  { text: "a reply starts streaming." },
];

function StreamingTextStory() {
  const text = useMemo(() => SEGMENTS.map((segment) => segment.text).join(" "), []);
  const { count, streaming } = useWordStream(text, { interval: 88 });
  return <StreamingText segments={SEGMENTS} count={count} streaming={streaming} />;
}

const VARIANTS = [
  { key: "bubble", label: "气泡 bubble" },
  { key: "flat", label: "纯文字 flat" },
  { key: "text", label: "单段 streaming-text" },
] as const;
type VariantKey = (typeof VARIANTS)[number]["key"];

export default function Demo() {
  const [variant, setVariant] = useState<VariantKey>("bubble");
  const [run, setRun] = useState(0);

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          重放
        </button>
      </div>
      <div className="flex min-h-56 w-full justify-center py-4">
        {variant === "text" ? (
          <StreamingTextStory key={`text-${run}`} />
        ) : (
          <MessagePairStory key={`${variant}-${run}`} variant={variant} />
        )}
      </div>
    </div>
  );
}
