// 来源：https://design.helpmarq.com/components/citation-grounding-hatch （MIT，nikolas-sapa/ns-ui）
// 移植：完整保留主组件 BedrockTrace（三态：grounded 实线 / unsupported 细线 / contradicted 斜纹、静态图例、SVG 描边流式追赶、段与句双向联动、点击展开来源摘录与匹配片段高亮）与同作者变体 TrestleGap（句底实线 / 渐隐虚线缺口、点击缺口检索并描边补齐）；
// 所有样式类、变量与 keyframes 加上 nsui-gh- 前缀，TrestleGap 的原生 <dialog> + fixed + autoFocus 改为 Demo 容器内 absolute 底部抽屉避免影响候选页滚动与焦点。

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  BedrockTrace,
  type TraceSentence,
  type TraceSource,
} from "./citation-grounding-hatch";
import { TrestleGap, type TrestleSentence } from "./citation-grounding-gap";
import "./nsui-grounding-hatch.css";

const VARIANTS = [
  { key: "hatch", label: "BedrockTrace（三态标尺）" },
  { key: "gap", label: "TrestleGap（句底虚实线）" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

const TRACE_SOURCES: TraceSource[] = [
  {
    id: "src-a",
    label: "Source A · Cache Spec §4.2",
    excerpt:
      "Edge nodes serve stale responses for up to 60 seconds while revalidating asynchronously against the origin cluster.",
    match: [11, 87],
  },
  {
    id: "src-b",
    label: "Source B · Q3 Incident Postmortem",
    excerpt:
      "During the regional failover, median recovery took 42 seconds because DNS TTL caching delayed client reconnection.",
    match: [30, 61],
  },
  {
    id: "src-c",
    label: "Source C · SLA Policy v2.4",
    excerpt:
      "Cold-start invocations are excluded from the p95 latency budget only when traffic surges exceed 3x the baseline rate.",
    match: [0, 63],
  },
];

const TRACE_SENTENCES: TraceSentence[] = [
  {
    id: "s1",
    text: "Edge nodes can serve stale responses for up to 60 seconds while revalidating asynchronously.",
    status: "grounded",
    sourceId: "src-a",
  },
  {
    id: "s2",
    text: "This pattern typically smooths out origin traffic spikes during deployments.",
    status: "unsupported",
  },
  {
    id: "s3",
    text: "Regional failover completed in under 5 seconds with zero DNS delay.",
    status: "contradicted",
    sourceId: "src-b",
  },
  {
    id: "s4",
    text: "Cold-start invocations are excluded from the p95 budget only during 3x surges.",
    status: "grounded",
    sourceId: "src-c",
  },
  {
    id: "s5",
    text: "Teams should probably audit cache headers every quarter as a precaution.",
    status: "unsupported",
  },
];

const GAP_SENTENCES: TrestleSentence[] = [
  {
    id: "g1",
    text: "Edge nodes serve stale responses for up to 60 seconds while revalidating against the origin.",
    source: {
      title: "Cache Spec §4.2 — Stale-While-Revalidate",
      excerpt:
        "Edge nodes serve stale responses for up to 60 seconds while revalidating asynchronously against the origin cluster so readers avoid tail latency spikes.",
      url: "https://docs.example.dev/cache/swr",
    },
  },
  {
    id: "gap-coalescing",
    text: "Enabling request coalescing cuts redundant origin fetches by nearly half on bursty routes.",
    source: null,
  },
  {
    id: "g3",
    text: "Cold-start invocations are excluded from the p95 latency budget during 3x traffic surges.",
    source: {
      title: "SLA Policy v2.4 — Latency Exclusions",
      excerpt:
        "Cold-start invocations are excluded from the p95 latency budget only when traffic surges exceed 3x the baseline rate.",
      url: "https://docs.example.dev/sla/exclusions",
    },
  },
  {
    id: "g4",
    text: "Regional failover completed in 42 seconds due to upstream DNS TTL caching.",
    source: null,
  },
];

export default function Demo() {
  const [variant, setVariant] = useState<Variant>("hatch");
  const [streamCount, setStreamCount] = useState(TRACE_SENTENCES.length);
  const [streaming, setStreaming] = useState(false);
  const [hatchKey, setHatchKey] = useState(0);
  const [gapKey, setGapKey] = useState(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const replayStream = () => {
    clearTimers();
    setHatchKey((k) => k + 1);
    setStreaming(true);
    setStreamCount(1);
    TRACE_SENTENCES.slice(1).forEach((_, idx) => {
      const t = setTimeout(() => {
        setStreamCount(idx + 2);
        if (idx === TRACE_SENTENCES.length - 2) {
          setStreaming(false);
        }
      }, (idx + 1) * 420);
      timersRef.current.push(t);
    });
  };

  return (
    <div className="nsui-gh-scope mx-auto flex w-full max-w-[600px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        {variant === "hatch" ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={replayStream}
          >
            <Play className="size-3" />
            重播流式追踪
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={() => setGapKey((k) => k + 1)}
          >
            <RotateCcw className="size-3" />
            重置缺口
          </Button>
        )}
      </div>

      <div className="w-full rounded-xl border bg-background p-5 shadow-xs">
        {variant === "hatch" ? (
          <BedrockTrace
            key={hatchKey}
            sentences={TRACE_SENTENCES.slice(0, streamCount)}
            sources={TRACE_SOURCES}
            streaming={streaming}
          />
        ) : (
          <TrestleGap
            key={gapKey}
            sentences={GAP_SENTENCES}
            className="min-h-[250px]"
          />
        )}
      </div>
    </div>
  );
}
