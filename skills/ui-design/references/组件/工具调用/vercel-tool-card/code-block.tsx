// 来源：https://ai-sdk.dev/elements/api/registry/code-block.json（vercel/ai-elements）· Apache-2.0
// 移植：原作 createHighlighter 会打进 shiki 全部语言，候选页要打单文件，改成 shiki/core + JS 正则引擎，只引 json；
// 渲染结构（CodeBlockContainer > pre > code > 行 > token span）、github-light / github-dark 双主题、先出原文再异步上色 都照原作。
// 原作的复制按钮、语言选择器 Tool 用不到，没搬。
import type { CSSProperties, HTMLAttributes } from "react";
import { memo, useEffect, useMemo, useState } from "react";
import { createHighlighterCore, type HighlighterCore, type ThemedToken } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import jsonLang from "@shikijs/langs/json";
import githubLight from "@shikijs/themes/github-light";
import githubDark from "@shikijs/themes/github-dark";
import { cn } from "@/lib/utils";

const isItalic = (fontStyle: number | undefined) => fontStyle && fontStyle & 1;
const isBold = (fontStyle: number | undefined) => fontStyle && fontStyle & 2;
const isUnderline = (fontStyle: number | undefined) => fontStyle && fontStyle & 4;

interface TokenizedCode {
  tokens: ThemedToken[][];
  fg: string;
  bg: string;
}

let highlighter: Promise<HighlighterCore> | null = null;
const getHighlighter = () =>
  (highlighter ??= createHighlighterCore({
    themes: [githubLight, githubDark],
    langs: [jsonLang],
    engine: createJavaScriptRegexEngine(),
  }));

const tokensCache = new Map<string, TokenizedCode>();

const createRawTokens = (code: string): TokenizedCode => ({
  bg: "transparent",
  fg: "inherit",
  tokens: code.split("\n").map((line) => (line === "" ? [] : [{ color: "inherit", content: line } as ThemedToken])),
});

const TokenSpan = ({ token }: { token: ThemedToken }) => (
  <span
    className="dark:!bg-[var(--shiki-dark-bg)] dark:!text-[var(--shiki-dark)]"
    style={
      {
        backgroundColor: token.bgColor,
        color: token.color,
        fontStyle: isItalic(token.fontStyle) ? "italic" : undefined,
        fontWeight: isBold(token.fontStyle) ? "bold" : undefined,
        textDecoration: isUnderline(token.fontStyle) ? "underline" : undefined,
        ...token.htmlStyle,
      } as CSSProperties
    }
  >
    {token.content}
  </span>
);

const CodeBlockBody = memo(({ tokenized, className }: { tokenized: TokenizedCode; className?: string }) => (
  <pre
    className={cn("dark:!bg-[var(--shiki-dark-bg)] dark:!text-[var(--shiki-dark)] m-0 p-4 text-sm", className)}
    style={{ backgroundColor: tokenized.bg, color: tokenized.fg }}
  >
    <code className="font-mono text-sm">
      {tokenized.tokens.map((line, i) => (
        <span className="block" key={i}>
          {line.length === 0 ? "\n" : line.map((token, j) => <TokenSpan key={j} token={token} />)}
        </span>
      ))}
    </code>
  </pre>
));
CodeBlockBody.displayName = "CodeBlockBody";

export const CodeBlockContainer = ({
  className,
  language,
  style,
  ...props
}: HTMLAttributes<HTMLDivElement> & { language: string }) => (
  <div
    className={cn("group relative w-full overflow-hidden rounded-md border bg-background text-foreground", className)}
    data-language={language}
    style={{ containIntrinsicSize: "auto 200px", contentVisibility: "auto", ...style }}
    {...props}
  />
);

export const CodeBlockContent = ({ code, language }: { code: string; language: string }) => {
  const key = `${language}:${code}`;
  const raw = useMemo(() => createRawTokens(code), [code]);
  const [tokenized, setTokenized] = useState<TokenizedCode | null>(() => tokensCache.get(key) ?? null);

  useEffect(() => {
    let cancelled = false;
    const cached = tokensCache.get(key);
    if (cached) {
      setTokenized(cached);
      return;
    }
    setTokenized(null);
    getHighlighter()
      .then((hl) => {
        const lang = hl.getLoadedLanguages().includes(language) ? language : "text";
        const result = hl.codeToTokens(code, { lang, themes: { light: "github-light", dark: "github-dark" } });
        const t: TokenizedCode = { bg: result.bg ?? "transparent", fg: result.fg ?? "inherit", tokens: result.tokens };
        tokensCache.set(key, t);
        if (!cancelled) setTokenized(t);
      })
      .catch((error) => console.error("Failed to highlight code:", error));
    return () => {
      cancelled = true;
    };
  }, [key, code, language]);

  return (
    <div className="relative overflow-auto">
      <CodeBlockBody tokenized={tokenized ?? raw} />
    </div>
  );
};

export const CodeBlock = ({
  code,
  language,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { code: string; language: string }) => (
  <CodeBlockContainer className={className} language={language} {...props}>
    {children}
    <CodeBlockContent code={code} language={language} />
  </CodeBlockContainer>
);
