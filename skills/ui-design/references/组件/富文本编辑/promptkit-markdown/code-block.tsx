// Ported from prompt-kit code-block.tsx (MIT)
// Uses shiki/core + JS regex engine with selective languages (tsx, typescript, bash, json)
// and dual light/dark themes instead of full shiki bundle for single-file output compatibility.

import { cn } from "@/lib/utils";
import React, { useEffect, useState } from "react";
import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import tsxLang from "@shikijs/langs/tsx";
import tsLang from "@shikijs/langs/typescript";
import bashLang from "@shikijs/langs/bash";
import jsonLang from "@shikijs/langs/json";
import githubLight from "@shikijs/themes/github-light";
import githubDark from "@shikijs/themes/github-dark";

type SupportedLang = "tsx" | "typescript" | "bash" | "json";

const LANG_ALIASES: Record<string, SupportedLang> = {
  tsx: "tsx",
  jsx: "tsx",
  ts: "typescript",
  typescript: "typescript",
  js: "typescript",
  javascript: "typescript",
  bash: "bash",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  json: "json",
};

let highlighterPromise: Promise<HighlighterCore> | null = null;
const htmlCache = new Map<string, string>();

function getHighlighter(): Promise<HighlighterCore> {
  highlighterPromise ??= createHighlighterCore({
    themes: [githubLight, githubDark],
    langs: [tsxLang, tsLang, bashLang, jsonLang],
    engine: createJavaScriptRegexEngine(),
  });
  return highlighterPromise;
}

export type CodeBlockProps = {
  children?: React.ReactNode;
  className?: string;
} & React.HTMLProps<HTMLDivElement>;

function CodeBlock({ children, className, ...props }: CodeBlockProps) {
  return (
    <div
      className={cn(
        "not-prose my-3 flex w-full flex-col overflow-clip border",
        "border-border bg-card text-card-foreground rounded-xl",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export type CodeBlockCodeProps = {
  code: string;
  language?: string;
  theme?: string;
  className?: string;
} & React.HTMLProps<HTMLDivElement>;

function CodeBlockCode({
  code,
  language = "tsx",
  className,
  ...props
}: CodeBlockCodeProps) {
  const normalizedCode = code.replace(/\n$/, "");
  const resolvedLang = LANG_ALIASES[language.toLowerCase()];
  const cacheKey = `${resolvedLang ?? "text"}\u0000${normalizedCode}`;

  const [highlightedHtml, setHighlightedHtml] = useState<string | null>(
    () => htmlCache.get(cacheKey) ?? null,
  );

  useEffect(() => {
    if (!normalizedCode) {
      setHighlightedHtml("<pre><code></code></pre>");
      return;
    }
    if (!resolvedLang) {
      setHighlightedHtml(null);
      return;
    }
    const cached = htmlCache.get(cacheKey);
    if (cached) {
      setHighlightedHtml(cached);
      return;
    }

    let cancelled = false;
    getHighlighter()
      .then((h) => {
        if (cancelled) return;
        const html = h.codeToHtml(normalizedCode, {
          lang: resolvedLang,
          themes: {
            light: "github-light",
            dark: "github-dark",
          },
          defaultColor: "light",
        });
        htmlCache.set(cacheKey, html);
        setHighlightedHtml(html);
      })
      .catch(() => {
        if (!cancelled) setHighlightedHtml(null);
      });

    return () => {
      cancelled = true;
    };
  }, [cacheKey, normalizedCode, resolvedLang]);

  const classNames = cn(
    "promptkit-markdown-code w-full overflow-x-auto text-[13px] leading-relaxed [&>pre]:px-4 [&>pre]:py-3.5",
    className,
  );

  return highlightedHtml ? (
    <div
      className={classNames}
      dangerouslySetInnerHTML={{ __html: highlightedHtml }}
      {...props}
    />
  ) : (
    <div className={classNames} {...props}>
      <pre className="m-0 font-mono">
        <code>{normalizedCode}</code>
      </pre>
    </div>
  );
}

export type CodeBlockGroupProps = React.HTMLAttributes<HTMLDivElement>;

function CodeBlockGroup({
  children,
  className,
  ...props
}: CodeBlockGroupProps) {
  return (
    <div
      className={cn("flex items-center justify-between", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export { CodeBlockGroup, CodeBlockCode, CodeBlock };
