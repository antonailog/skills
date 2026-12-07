// 来源：https://www.motiq.dev/components/source-citation-rail （MIT，RMahammad/motiq）
// 移植：保留原作 SourceCitationRail + CitationMarker 双向同步、layoutId 滑动蓝条、ACTIVE 徽章、Verified 标记、相关性进度条、摘录折叠、复制链接、键盘 Up/Down/Home/End 漫游导航、动态新增来源入场动效与 rail/list/cards 三布局；
// Motiq 主题变量收敛至局部 .motiq-citation-rail-scope（--mcr-* 前缀，支持明暗模式），并将 rail 分栏容器断点从 768px 调整为 512px（@lg/citations）以在 640px 候选卡片内直接呈现侧栏分栏效果。

import * as React from "react";
import { ArrowRight, Plus, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  SourceCitationRail,
  CitationMarker,
  type CitationSource,
  type CitationLayout,
} from "./source-citation-rail";
import "./motiq-citation-rail.css";

const LAYOUT_VARIANTS = [
  { key: "rail", label: "Rail（侧栏）" },
  { key: "list", label: "List（紧凑列表）" },
  { key: "cards", label: "Cards（双列卡片）" },
] as const;

const INITIAL_SOURCES: CitationSource[] = [
  {
    id: "s1",
    index: 1,
    title: "Streaming responses: backpressure and chunked transfer",
    domain: "docs.northwind-ai.dev",
    url: "https://example.com/docs/streaming",
    type: "docs",
    author: "Platform Docs",
    publishedAt: "2026-02-11",
    retrievedAt: "2026-07-14",
    relevance: 0.94,
    location: "§2.3",
    verified: true,
    excerpt:
      "Servers should flush tokens as they are produced and apply backpressure when the client's read buffer fills, rather than materialising the whole response first.",
  },
  {
    id: "s2",
    index: 2,
    title: "A field study of citation trust in AI answer interfaces",
    domain: "review.interface-lab.org",
    url: "https://example.com/papers/citation-trust",
    type: "paper",
    author: "Okafor & Lindqvist",
    publishedAt: "2025-11-03",
    retrievedAt: "2026-07-14",
    relevance: 0.81,
    location: "p. 7",
    verified: true,
    excerpt:
      "Participants reported markedly higher trust when inline markers were visibly linked to a browsable source list they could inspect and open.",
  },
  {
    id: "s3",
    index: 3,
    title: "Answer latency benchmarks across streaming strategies",
    domain: "data.northwind-ai.dev",
    url: "https://example.com/data/latency",
    type: "dataset",
    author: "Benchmarks Team",
    publishedAt: "2026-05-20",
    retrievedAt: "2026-07-14",
    relevance: 0.63,
    verified: false,
    excerpt:
      "Median time-to-first-token dropped from 840ms to 210ms after switching to token-level flushing on the reference workload.",
  },
];

const EXTRA_SOURCES: CitationSource[] = [
  {
    id: "s4",
    index: 4,
    title: "Designing accessible reference rails",
    domain: "handbook.interface-lab.org",
    url: "https://example.com/guides/accessible-rails",
    type: "article",
    author: "Accessibility Guild",
    publishedAt: "2026-03-30",
    retrievedAt: "2026-07-14",
    relevance: 0.77,
    verified: false,
    excerpt:
      "Never convey the active citation with colour alone: pair it with a marker, a weight change, and an explicit label for assistive technology.",
  },
  {
    id: "s5",
    index: 5,
    title: "Chunked transfer encoding - living standard",
    domain: "spec.web-fabric.org",
    url: "https://example.com/spec/chunked",
    type: "web",
    author: "Web Fabric WG",
    publishedAt: "2026-01-08",
    retrievedAt: "2026-07-14",
    relevance: 0.58,
    verified: true,
    excerpt:
      "Each chunk is prefixed by its size in hexadecimal; a zero-length chunk signals the end of the message body.",
  },
];

export default function Demo() {
  const [sources, setSources] =
    React.useState<CitationSource[]>(INITIAL_SOURCES);
  const [activeId, setActiveId] = React.useState<string | null>("s1");
  const [layout, setLayout] = React.useState<CitationLayout>("rail");
  const [showExcerpts, setShowExcerpts] = React.useState(true);
  const [opened, setOpened] = React.useState<string | null>(null);
  const openedTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  React.useEffect(() => () => clearTimeout(openedTimer.current), []);

  const selectNext = () => {
    const ids = sources.map((s) => s.id);
    if (ids.length === 0) return;
    const cur =
      activeId && ids.includes(activeId) ? ids.indexOf(activeId) : -1;
    setActiveId(ids[(cur + 1) % ids.length]);
  };

  const addSource = () => {
    const next = EXTRA_SOURCES.find(
      (s) => !sources.some((p) => p.id === s.id),
    );
    if (!next) return;
    setSources((prev) => [...prev, next]);
    setActiveId(next.id);
  };

  const reset = () => {
    clearTimeout(openedTimer.current);
    setOpened(null);
    setSources(INITIAL_SOURCES);
    setActiveId("s1");
    setLayout("rail");
    setShowExcerpts(true);
  };

  const canAdd = EXTRA_SOURCES.some(
    (s) => !sources.some((p) => p.id === s.id),
  );

  return (
    <div className="motiq-citation-rail-scope mx-auto flex w-full max-w-[610px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={LAYOUT_VARIANTS}
          value={layout}
          onChange={setLayout}
        />
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7.5 gap-1 px-2 text-xs"
            onClick={selectNext}
          >
            <ArrowRight className="size-3" />
            Next
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7.5 gap-1 px-2 text-xs"
            onClick={addSource}
            disabled={!canAdd}
          >
            <Plus className="size-3" />
            Add
          </Button>
          <Button
            type="button"
            variant={showExcerpts ? "secondary" : "outline"}
            size="sm"
            className="h-7.5 px-2 text-xs"
            onClick={() => setShowExcerpts((v) => !v)}
          >
            {showExcerpts ? "Excerpts: On" : "Excerpts: Off"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7.5 px-2 text-xs"
            onClick={reset}
            aria-label="Reset demo"
          >
            <RotateCcw className="size-3" />
          </Button>
        </div>
      </div>

      <SourceCitationRail
        sources={sources}
        activeSourceId={activeId}
        onActiveSourceChange={setActiveId}
        layout={layout}
        showExcerpts={showExcerpts}
        onOpenSource={(s) => {
          setOpened(s.title);
          clearTimeout(openedTimer.current);
          openedTimer.current = setTimeout(() => setOpened(null), 2600);
        }}
      >
        <article className="rounded-2xl border border-(--mcr-border) bg-(--mcr-surface) p-4 shadow-(--mcr-shadow-sm)">
          <div className="mb-2.5 flex items-center gap-2">
            <span
              className="grid h-6.5 w-6.5 place-items-center rounded-lg bg-[linear-gradient(135deg,var(--mcr-accent),color-mix(in_oklab,var(--mcr-accent)_55%,#000))] text-(--mcr-accent-fg)"
              aria-hidden
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="3"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
              </svg>
            </span>
            <p className="text-[11px] font-medium tracking-wide text-(--mcr-muted) uppercase">
              AI answer workspace
            </p>
          </div>

          <h2 className="text-[16px] leading-snug font-semibold tracking-tight text-(--mcr-fg)">
            How should a product stream AI answers with low latency?
          </h2>

          <div className="mt-2.5 space-y-2.5 text-[13.5px] leading-relaxed text-(--mcr-fg)">
            <p>
              Flush tokens to the client as soon as they are produced instead of
              buffering the whole response, and apply backpressure when the read
              buffer fills
              <CitationMarker source="s1" />. In a field study, readers trusted
              answers more when inline markers were clearly tied to a source
              list they could open and inspect
              <CitationMarker source="s2" />.
            </p>
            <p>
              On the reference workload, switching to token-level flushing cut
              median time-to-first-token from 840ms to 210ms{" "}
              <CitationMarker source="s3" />. Keep the citation rail accessible
              — selection should never rely on colour alone
              {sources.some((s) => s.id === "s4") ? (
                <CitationMarker source="s4" />
              ) : null}{" "}
              — and match the chunked-transfer contract your transport already
              speaks
              {sources.some((s) => s.id === "s5") ? (
                <CitationMarker source="s5" />
              ) : null}
              .
            </p>
          </div>
        </article>
      </SourceCitationRail>

      <p
        className="min-h-[1rem] text-center text-[11.5px] text-(--mcr-muted)"
        aria-live="polite"
      >
        {opened
          ? `onOpenSource fired for “${opened}”`
          : "Click [n] markers or source rows (or use ↑/↓ keys in the rail) to sync."}
      </p>
    </div>
  );
}
