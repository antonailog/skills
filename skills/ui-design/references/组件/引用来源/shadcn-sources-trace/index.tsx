// 来源：https://ui.shadcn.com/docs/ai-elements/base/sources | 许可证：MIT（shadcn-ui/ui）
// 移植调整：去掉 @ai-sdk/react 与 @/lib/ai，用本地状态与定时器复刻原 demo 的流式回放（Replay）与 URL 去重；TraceCollapsible 基于已安装的 @base-ui/react/collapsible 实现以完整保留高度过渡与 aria-expanded 旋转动画。

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRightIcon, GlobeIcon } from "lucide-react";
import { Button } from "@/ui/button";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "./trace";

type SourcePart = {
  type: "source-url";
  url: string;
  title?: string;
};

const QUESTION = "How do I start an Astro project with pnpm?";

const ANSWER_TEXT =
  "Run pnpm create astro@latest and follow the prompts. It scaffolds the project and installs the dependencies.";

const RAW_SOURCES: SourcePart[] = [
  {
    type: "source-url",
    url: "https://docs.astro.build/en/install-and-setup/",
    title: "Install Astro | docs.astro.build",
  },
  {
    type: "source-url",
    url: "https://www.npmjs.com/package/create-astro",
    title: "create-astro | npmjs.com",
  },
  {
    type: "source-url",
    url: "https://docs.astro.build/en/install-and-setup/",
    title: "Install Astro | docs.astro.build",
  },
  {
    type: "source-url",
    url: "https://pnpm.io/cli/create",
    title: "pnpm create | pnpm.io",
  },
];

function dedupeSources(parts: SourcePart[]) {
  return parts.filter(
    (part, index, all) =>
      all.findIndex((other) => other.url === part.url) === index,
  );
}

function Sources({ sources }: { sources: SourcePart[] }) {
  return (
    <Trace>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <GlobeIcon />
            </TraceIcon>
            <TraceTitle>Used {sources.length} sources</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {sources.map((source) => (
              <a
                key={source.url}
                href={source.url}
                target="_blank"
                rel="noreferrer"
              >
                <TraceLine>
                  <TraceTitle>
                    {source.title ?? new URL(source.url).hostname}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </TraceTitle>
                  <TraceIcon>
                    <ArrowUpRightIcon />
                  </TraceIcon>
                </TraceLine>
              </a>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

export default function ShadcnSourcesTraceDemo() {
  const [text, setText] = useState(ANSWER_TEXT);
  const [rawSources, setRawSources] = useState<SourcePart[]>(RAW_SOURCES);
  const [streaming, setStreaming] = useState(false);
  const [runId, setRunId] = useState(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) clearTimeout(id);
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const replay = () => {
    clearTimers();
    setStreaming(true);
    setText("");
    setRawSources([]);
    setRunId((n) => n + 1);

    const words = ANSWER_TEXT.split(" ");
    words.forEach((_, idx) => {
      const id = setTimeout(() => {
        setText(words.slice(0, idx + 1).join(" "));
      }, (idx + 1) * 45);
      timersRef.current.push(id);
    });

    const textDoneAt = (words.length + 1) * 45;
    RAW_SOURCES.forEach((src, idx) => {
      const id = setTimeout(() => {
        setRawSources((prev) => [...prev, src]);
        if (idx === RAW_SOURCES.length - 1) {
          setStreaming(false);
        }
      }, textDoneAt + (idx + 1) * 140);
      timersRef.current.push(id);
    });
  };

  const sources = useMemo(() => dedupeSources(rawSources), [rawSources]);

  return (
    <div className="mx-auto flex min-h-72 w-full max-w-sm flex-col gap-4 rounded-xl border border-border bg-card p-5 text-sm text-card-foreground shadow-xs">
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl bg-muted px-3.5 py-2 text-foreground">
          {QUESTION}
        </div>
      </div>

      {(text || sources.length > 0) && (
        <div className="flex flex-col gap-4">
          {text && <p className="leading-relaxed text-foreground">{text}</p>}
          {sources.length > 0 && <Sources key={runId} sources={sources} />}
        </div>
      )}

      {!streaming && (
        <Button
          variant="outline"
          size="sm"
          className="mt-auto self-start"
          onClick={replay}
        >
          Replay
        </Button>
      )}
    </div>
  );
}
