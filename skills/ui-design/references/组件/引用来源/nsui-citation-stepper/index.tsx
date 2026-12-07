// 来源：https://design.helpmarq.com/components/citation-inline-card | 许可证：MIT（nikolas-sapa/ns-ui）
// 移植调整：将 ns-ui 主题色与内联 <style> 抽到 styles.css 并加 nsui-citation-stepper 前缀；修正翻到首尾页按钮禁用时 onBlur 误关卡片的问题。

import { MarginCite, type CiteSource } from "./citation-inline-card";
import "./styles.css";

const MULTI_SOURCES: CiteSource[] = [
  {
    id: "react-compiler",
    title: "React Compiler & Automatic Memoization",
    excerpt:
      "The compiler analyzes component data flow at build time and inserts fine-grained memoization automatically, removing most manual useMemo and useCallback boilerplate.",
    url: "https://react.dev/learn/react-compiler",
  },
  {
    id: "mdn-popover",
    title: "Using the Popover API and Top-Layer Positioning",
    excerpt:
      "Rendering floating disclosure surfaces outside overflow-clipped ancestors prevents silent truncation while preserving keyboard dismissal and focus restoration.",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/Popover_API",
  },
  {
    id: "w3c-aria-dialog",
    title: "WAI-ARIA Authoring Practices: Non-Modal Dialogs",
    excerpt:
      "A non-modal disclosure card should move focus into the surface on open, support Escape to return focus to its trigger, and announce paged updates politely.",
    url: "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/",
  },
];

const DUAL_SOURCES: CiteSource[] = [
  {
    id: "web-dev-inp",
    title: "Interaction to Next Paint (INP) Thresholds",
    excerpt:
      "Keeping interaction latency under 200ms ensures clicks and keyboard steps feel immediate even when floating surfaces re-measure layout on open.",
    url: "https://web.dev/articles/inp",
  },
  {
    id: "css-prefers-reduced",
    title: "prefers-reduced-motion Media Feature",
    excerpt:
      "Honoring reduced motion disables entrance transforms while keeping disclosure state changes instant and fully operable.",
    url: "https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion",
  },
];

const SINGLE_SOURCE: CiteSource[] = [
  {
    id: "geist-mono",
    title: "Monospace Tabular Figures for Inline Metadata",
    excerpt:
      "Setting numeric counters with tabular-nums prevents stepper headers like 1 / 3 from shifting horizontally as readers page through citations.",
    url: "https://vercel.com/font",
  },
];

export default function NsuiCitationStepperDemo() {
  return (
    <div className="mx-auto w-full max-w-lg rounded-xl border border-border bg-card p-6 text-card-foreground shadow-xs">
      <div className="space-y-4 text-[15px] leading-7 text-foreground/90">
        <p>
          When multiple references support a single claim, collapsing them into one superscript trigger keeps body prose scannable while letting readers step through every excerpt in place
          <MarginCite sources={MULTI_SOURCES} />
          . Opening the card lets you page with the chevron buttons or{" "}
          <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-[11px] text-muted-foreground">
            ←
          </kbd>{" "}
          <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-[11px] text-muted-foreground">
            →
          </kbd>{" "}
          keys and close with{" "}
          <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-[11px] text-muted-foreground">
            Esc
          </kbd>
          .
        </p>
        <p>
          Portaling the card to the document body with viewport clamping prevents clipping inside narrow containers and flips upward automatically when space below is tight
          <MarginCite sources={DUAL_SOURCES} />
          . Single-source citations omit the count badge and stepper arrows
          <MarginCite sources={SINGLE_SOURCE} />
          .
        </p>
      </div>
    </div>
  );
}
