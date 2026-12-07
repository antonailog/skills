// 来源：https://smoothui.dev/docs/components/ai-sources | 许可证：MIT（educlopez/smoothui）
// 移植调整：原组件零改动放至 ai-sources.tsx；Demo 传入 4 个品牌 SVG isotype 与 1 个无 favicon 条目以完整演示悬停扇开、+2 溢出计数、共享 layoutId 展开变行及中性地球回退。

import AISources, { type AISource } from "./ai-sources";

function VercelMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="p-[3px]">
      <path d="M12 4L21 20H3L12 4Z" />
    </svg>
  );
}

function MotionMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="p-[3px]">
      <path d="M4 5h16v5h-8l8 9h-8l-8-9V5zm0 9h8v5H4v-5z" />
    </svg>
  );
}

function TailwindMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="p-[2.5px]">
      <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.47 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.47 12 7 12z" />
    </svg>
  );
}

function ReactMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="p-[2.5px]">
      <circle cx="12" cy="12" r="2.2" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 7.5c4.7 0 8.5 2 8.5 4.5s-3.8 4.5-8.5 4.5-8.5-2-8.5-4.5 3.8-4.5 8.5-4.5zm0 1.3c-3.9 0-7.1 1.5-7.1 3.2s3.2 3.2 7.1 3.2 7.1-1.5 7.1-3.2-3.2-3.2-7.1-3.2z"
      />
    </svg>
  );
}

const DEMO_SOURCES: AISource[] = [
  {
    id: "vercel-ai",
    title: "Streaming UI Responses with Shared Layout Motion",
    snippet: "vercel.com — Designing calm provenance disclosure below answers",
    url: "https://vercel.com/blog",
    favicon: <VercelMark />,
  },
  {
    id: "motion-layout",
    title: "Motion Layout Animations & layoutId",
    snippet: "motion.dev — Morphing shared elements smoothly across views",
    url: "https://motion.dev/docs/react-layout-animations",
    favicon: <MotionMark />,
  },
  {
    id: "tailwind-v4",
    title: "Tailwind CSS v4 Engine & Utility Composition",
    snippet: "tailwindcss.com — Styling compact interactive disclosure stacks",
    url: "https://tailwindcss.com/docs",
    favicon: <TailwindMark />,
  },
  {
    id: "react-19",
    title: "React 19 Transitions and Concurrent Rendering",
    snippet: "react.dev — Keeping disclosure toggles responsive under load",
    url: "https://react.dev/blog",
    favicon: <ReactMark />,
  },
  {
    id: "w3c-disclosure",
    title: "WAI-ARIA Disclosure Pattern Specification",
    url: "https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/",
  },
];

export default function SmoothuiSourcesFanDemo() {
  return (
    <div className="mx-auto w-full max-w-md space-y-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs">
      <p className="text-sm leading-relaxed text-foreground/90">
        Spring-driven shared layout animations let collapsed citation marks fan
        out on hover and travel directly into their own source rows when
        expanded, keeping visual continuity between trigger and list.
      </p>
      <AISources sources={DEMO_SOURCES} />
    </div>
  );
}
