// Ported from Eased UI prose.tsx (MIT - easedui/ui)
// Semantic token names mapped directly to scoped --ep-* CSS variables and exact Eased type scale
// so all rules compile cleanly without global @theme pollution.

import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

export type ProseDensity = "chat" | "document";

export type ProseProps<T extends ElementType = "div"> = {
  /**
   * chat (default): 14px, headings stay at UI sizes and the rhythm is tight, for assistant
   * replies and comments. document: 16px body, h1–h4 on the display scale and a wider rhythm,
   * for docs, changelogs, policies and articles.
   */
  density?: ProseDensity;
  /** The element to render. Default "div"; "article" for a standalone document. */
  as?: T;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className" | "children">;

/** Inline code: mono at 0.9em on a sunken tint. Prose styles `<code>` the same way. */
export const codeClass =
  "rounded-(--ep-radius-control-2xs) bg-(--ep-surface-sunken) px-1 py-px font-mono text-[0.9em] text-(--ep-text) [box-decoration-break:clone]";

/** Inline code, for UI copy outside Prose: "Run `pnpm build`". */
export function Code({
  className = "",
  ...props
}: ComponentPropsWithoutRef<"code">) {
  return <code {...props} className={`${codeClass} ${className}`} />;
}

/*
 * Every element is styled from the container, so Prose wraps any rendered markdown or HTML
 * (MDX, react-markdown, Streamdown, a CMS string) without a component map or a global
 * stylesheet. Nothing outside the container is touched.
 */
const BASE = [
  "min-w-0 text-(--ep-text) [overflow-wrap:break-word]",
  // Text
  "[&_p]:text-pretty [&_strong]:font-medium [&_strong]:text-(--ep-text) [&_em]:italic [&_del]:text-(--ep-text-muted) [&_del]:line-through",
  "[&_mark]:rounded-(--ep-radius-control-2xs) [&_mark]:bg-(--ep-warning-subtle) [&_mark]:px-0.5 [&_mark]:text-(--ep-text)",
  "[&_small]:text-[0.8125rem]/[1.4] [&_small]:tracking-[-0.003em] [&_small]:text-(--ep-text-muted)",
  // Links: brand text, a quiet underline that firms up on hover
  "[&_a]:rounded-(--ep-radius-control-2xs) [&_a]:text-(--ep-brand-text) [&_a]:underline [&_a]:[text-decoration-color:color-mix(in_oklch,var(--ep-brand-text)_30%,transparent)] [&_a]:underline-offset-2 [&_a]:transition-[text-decoration-color] [&_a]:duration-150 [&_a]:ease-(--ep-ease-standard)",
  "[&_a:hover]:[text-decoration-color:var(--ep-brand-text)] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-(--ep-focus)",
  // Lists: markers muted, numbers tabular, nested lists tight
  "[&_ul]:list-disc [&_ul]:ps-5 [&_ol]:list-decimal [&_ol]:ps-5 [&_li]:ps-0.5 [&_li::marker]:text-(--ep-text-muted) [&_ol>li::marker]:tabular-nums",
  "[&_li+li]:mt-1 [&_li>:is(ul,ol)]:mt-1 [&_li>p+p]:mt-2",
  // Quotes and rules
  "[&_blockquote]:border-s-2 [&_blockquote]:border-(--ep-line) [&_blockquote]:ps-3 [&_blockquote]:text-(--ep-text-secondary)",
  "[&_hr]:border-0 [&_hr]:border-t [&_hr]:border-(--ep-line-subtle)",
  // Code: inline tint; blocks sunken, scrolling sideways rather than wrapping
  "[&_:not(pre)>code]:rounded-(--ep-radius-control-2xs) [&_:not(pre)>code]:bg-(--ep-surface-sunken) [&_:not(pre)>code]:px-1 [&_:not(pre)>code]:py-px [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.9em] [&_:not(pre)>code]:[box-decoration-break:clone]",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-(--ep-radius-control) [&_pre]:border [&_pre]:border-(--ep-line-subtle) [&_pre]:bg-(--ep-surface-sunken) [&_pre]:px-3 [&_pre]:py-2.5 [&_pre]:font-mono [&_pre]:text-[0.8125rem]/[1.4] [&_pre]:text-(--ep-text)",
  "[&_kbd]:rounded-(--ep-radius-control-2xs) [&_kbd]:border [&_kbd]:border-(--ep-line) [&_kbd]:bg-(--ep-surface) [&_kbd]:px-1 [&_kbd]:font-sans [&_kbd]:text-[0.75rem]/[1.35] [&_kbd]:text-(--ep-text-secondary)",
  // Tables: full width, hairline rows, quiet header; cells wrap so narrow screens never scroll the page
  "[&_table]:w-full [&_table]:border-collapse [&_table]:text-[0.8125rem]/[1.4] [&_table]:tabular-nums",
  "[&_th]:border-b [&_th]:border-(--ep-line) [&_th]:py-1.5 [&_th]:pe-4 [&_th]:text-start [&_th]:font-medium [&_th]:text-(--ep-text-secondary) [&_th]:whitespace-nowrap",
  "[&_td]:border-b [&_td]:border-(--ep-line-subtle) [&_td]:py-1.5 [&_td]:pe-4 [&_td]:align-top [&_tr:last-child>td]:border-0 [&_:is(th,td):last-child]:pe-0",
  // Media
  "[&_img]:max-w-full [&_img]:rounded-(--ep-radius-control) [&_figure>img]:w-full [&_figcaption]:mt-2 [&_figcaption]:text-[0.8125rem]/[1.4] [&_figcaption]:text-(--ep-text-muted)",
  // Footnotes (GFM): small, under a rule
  "[&_sup]:text-[0.75em] [&_sup>a]:no-underline [&_sup>a]:tabular-nums [&_.footnotes]:border-t [&_.footnotes]:border-(--ep-line-subtle) [&_.footnotes]:pt-4 [&_.footnotes]:text-[0.8125rem]/[1.4] [&_.footnotes]:text-(--ep-text-secondary)",
  // Headings: balanced, one weight per size
  "[&_:is(h1,h2,h3,h4,h5,h6)]:text-(--ep-text) [&_:is(h1,h2,h3,h4,h5,h6)]:text-balance [&_:is(h1,h2,h3,h4,h5,h6)]:break-words",
].join(" ");

// Gaps inside a group are smaller than between groups (rule 106): a heading sits close to
// what it introduces and far from what came before.
const DENSITY: Record<ProseDensity, string> = {
  chat: [
    "text-[0.875rem]/[1.45] tracking-[-0.006em]",
    "[&>*+*]:mt-3 [&>*+:is(h1,h2,h3,h4,h5,h6)]:mt-5 [&>:is(h1,h2,h3,h4,h5,h6)+:not(h1,h2,h3,h4,h5,h6)]:mt-1.5",
    "[&_:is(h1,h2)]:text-[1rem]/[1.5] [&_:is(h1,h2)]:tracking-[-0.011em] [&_:is(h1,h2)]:font-medium [&_:is(h3,h4,h5,h6)]:text-[0.875rem]/[1.45] [&_:is(h3,h4,h5,h6)]:font-medium",
    "[&_.footnotes]:mt-5",
  ].join(" "),
  document: [
    "text-[1rem]/[1.5] tracking-[-0.011em]",
    "[&>*+*]:mt-4 [&>*+h2]:mt-10 [&>*+h3]:mt-8 [&>*+:is(h4,h5,h6)]:mt-6 [&>:is(h1,h2,h3,h4,h5,h6)+:not(h1,h2,h3,h4,h5,h6)]:mt-2",
    "[&_h1]:text-[1.875rem]/[1.2] [&_h1]:tracking-[-0.03em] [&_h1]:font-semibold [&_h2]:text-[1.5rem]/[1.25] [&_h2]:tracking-[-0.025em] [&_h2]:font-semibold [&_h3]:text-[1.25rem]/[1.3] [&_h3]:tracking-[-0.02em] [&_h3]:font-medium [&_:is(h4,h5,h6)]:text-[1rem]/[1.5] [&_:is(h4,h5,h6)]:font-medium",
    "[&>h1+p]:text-[1.125rem]/[1.5] [&>h1+p]:tracking-[-0.014em] [&>h1+p]:text-(--ep-text-secondary)",
    "[&_li+li]:mt-1.5 [&_blockquote]:ps-4 [&_figure]:my-6 [&_.footnotes]:mt-12",
  ].join(" "),
};

/**
 * Typography for rendered markdown and rich text: paragraphs, links, lists, quotes, code,
 * tables, images, footnotes and headings in Eased's tokens. Two densities share one element
 * map: chat for replies, document for long reads.
 */
export function Prose<T extends ElementType = "div">({
  density = "chat",
  as,
  className = "",
  ...props
}: ProseProps<T>) {
  const Tag: ElementType = as ?? "div";
  return (
    <Tag
      {...props}
      data-density={density}
      className={`${BASE} ${DENSITY[density]} ${className}`}
    />
  );
}
