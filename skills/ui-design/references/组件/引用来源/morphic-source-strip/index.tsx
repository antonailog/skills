// 来源：https://github.com/miurla/morphic/blob/main/components/search-results.tsx （Apache-2.0，演示页 https://www.morphic.sh）
// 移植：保留 Morphic 顶部四格来源条（前 3 张 + 叠放 favicon 的 View N more）、grid/list 切换、正文 [n] 圆角标与悬停 Popover；
// 去掉 next/link、next/image 与 /api/favicon 服务端代理（改用内联 SVG data URI 生成 favicon，避免离线 404），Popover 设为非模态并 portal 至 Demo 容器内，加 120ms 关闭宽限方便移入卡片。

import { useState } from "react";
import { Globe, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { CitationLink } from "./citation-link";
import { SearchResults } from "./search-results";
import type { SearchResultItem } from "./utils";

const VARIANTS = [
  { key: "grid", label: "grid（顶部来源条）" },
  { key: "list", label: "list（列表模式）" },
] as const;

type DisplayMode = (typeof VARIANTS)[number]["key"];

const RESULTS: SearchResultItem[] = [
  {
    title: "React 19 Server Components and streaming hydration",
    url: "https://react.dev/reference/rsc/server-components",
    content:
      "Server Components run ahead of time on the server and stream a lightweight serialized tree, keeping heavy dependencies out of the client bundle.",
  },
  {
    title: "Streaming HTML & Suspense boundaries — web.dev",
    url: "https://web.dev/articles/rendering-on-the-web",
    content:
      "Streaming SSR flushes the shell immediately so browsers can parse CSS and paint above-the-fold UI before slower data queries finish.",
  },
  {
    title: "Using ReadableStream for incremental responses — MDN",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams",
    content:
      "ReadableStream lets servers push chunks as bytes arrive and automatically applies backpressure when the consumer lags behind.",
  },
  {
    title: "App Router Loading UI and Streaming — Next.js Docs",
    url: "https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming",
    content:
      "Wrap independent data-fetching components in Suspense boundaries to progressively reveal sections instead of blocking the entire route.",
  },
  {
    title: "Vite Environment API & SSR module runner",
    url: "https://vite.dev/guide/api-environment",
    content:
      "Vite's Environment API unifies client, SSR, and edge runtimes with isolated module graphs and fast HMR.",
  },
  {
    title: "Styling streaming UI with Tailwind CSS v4",
    url: "https://tailwindcss.com/docs/styling-with-utility-classes",
    content:
      "Container queries and CSS custom properties let cards adapt cleanly to narrow chat columns without viewport media query overrides.",
  },
];

export default function Demo() {
  const [displayMode, setDisplayMode] = useState<DisplayMode>("grid");
  const [expanded, setExpanded] = useState(false);
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);

  return (
    <div
      ref={setPortalEl}
      className="relative mx-auto flex w-full max-w-[600px] flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={displayMode}
          onChange={(mode) => {
            setDisplayMode(mode);
            if (mode === "grid") setExpanded(false);
          }}
        />
        {displayMode === "grid" && expanded && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={() => setExpanded(false)}
          >
            <RotateCcw className="size-3.5" />
            收起为 3 + 更多
          </Button>
        )}
      </div>

      <div className="w-full space-y-4 rounded-xl border bg-background p-4 shadow-xs">
        <h3 className="text-base font-semibold tracking-tight text-foreground">
          How does streaming SSR improve perceived latency in React apps?
        </h3>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Globe className="size-3.5" />
            <span>Sources</span>
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] tabular-nums">
              {RESULTS.length}
            </span>
          </div>
          <SearchResults
            results={RESULTS}
            displayMode={displayMode}
            expanded={expanded}
            onExpandedChange={setExpanded}
          />
        </div>

        <div className="space-y-2.5 border-t pt-3.5 text-sm leading-relaxed text-foreground">
          <p>
            Streaming SSR sends the initial HTML shell immediately while slower
            data fetches resolve on the server, letting the browser start
            parsing styles and painting above-the-fold UI earlier
            <CitationLink
              href={RESULTS[1].url}
              citationData={RESULTS[1]}
              portalContainer={portalEl}
            >
              2
            </CitationLink>
            . Paired with React Server Components, heavy rendering work stays on
            the server and only a compact serialized tree crosses the wire
            <CitationLink
              href={RESULTS[0].url}
              citationData={RESULTS[0]}
              portalContainer={portalEl}
            >
              1
            </CitationLink>
            .
          </p>
          <p>
            Under the hood, HTTP chunked responses built on{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
              ReadableStream
            </code>{" "}
            flush chunks incrementally with built-in backpressure
            <CitationLink
              href={RESULTS[2].url}
              citationData={RESULTS[2]}
              portalContainer={portalEl}
            >
              3
            </CitationLink>
            , while independent{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
              Suspense
            </code>{" "}
            boundaries reveal slow panels without blocking the rest of the page
            <CitationLink
              href={RESULTS[3].url}
              citationData={RESULTS[3]}
              portalContainer={portalEl}
            >
              4
            </CitationLink>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
