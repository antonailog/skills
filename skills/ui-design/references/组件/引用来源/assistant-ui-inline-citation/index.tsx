// 来源：https://www.assistant-ui.com/elements/inline-citation （assistant-ui/assistant-ui，MIT）
// 移植：inline-citation.tsx、surfaces.tsx、href.ts 原样保留（仅调整相对路径，并为 Positioner 补 z-50、Popup 补 shadow-md 与 text-foreground 保证浮层清晰）。
// Demo：展示 3 条行内编号引用（1、2 带域名/日期/外链，3 无 url 仅展示摘要不出链接），悬停或键盘聚焦即刻弹出预览卡。

import { Citation, InlineCitation, type Source } from "./inline-citation";

const SOURCES: Source[] = [
  {
    title: "Streaming HTML responses in React Server Components",
    snippet:
      "Suspense boundaries let the server flush the shell immediately and stream resolved subtrees over the same HTTP connection as data arrives.",
    url: "https://react.dev/reference/rsc/server-components",
    publishedAt: "2026-04-12",
  },
  {
    domain: "web.dev",
    title: "Optimize Interaction to Next Paint (INP)",
    snippet:
      "Breaking long hydration tasks into smaller yields keeps main-thread responsiveness under 200ms while streamed chunks finish mounting.",
    url: "https://web.dev/articles/optimize-inp",
    publishedAt: "2026-01-20",
  },
  {
    domain: "internal-notes",
    title: "Q3 Latency Benchmark Report",
    snippet:
      "Median time-to-first-byte dropped 38% after moving search synthesis to edge streaming, with no external link attached to this internal source.",
    publishedAt: "2026-08-05",
  },
];

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-md rounded-xl border border-border/60 bg-background p-6 shadow-xs">
      <div className="space-y-3">
        <InlineCitation className="max-w-none">
          Server-rendered shells can flush immediately while slower subtrees
          resolve inside Suspense boundaries, sending finished markup over the
          same response stream.
          <Citation index={0} source={SOURCES[0]} />
        </InlineCitation>
        <InlineCitation className="max-w-none">
          Yielding between hydrated chunks keeps input latency low during
          streaming
          <Citation index={1} source={SOURCES[1]} />, which reduced median
          first-byte latency by 38% in internal benchmarks.
          <Citation index={2} source={SOURCES[2]} />
        </InlineCitation>
      </div>
    </div>
  );
}
