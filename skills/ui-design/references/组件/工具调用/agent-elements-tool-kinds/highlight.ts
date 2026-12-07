// 移植新增：原作 diff（@pierre/diffs）和 MCP 代码块（streamdown + @streamdown/code）都用 shiki 的 github-light / github-dark 主题高亮。
// 候选页要打单文件，这里只用 shiki/core + JS 正则引擎，按需引 tsx、json 两种语言
import { useEffect, useState } from "react";
import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import tsxLang from "@shikijs/langs/tsx";
import jsonLang from "@shikijs/langs/json";
import githubLight from "@shikijs/themes/github-light";
import githubDark from "@shikijs/themes/github-dark";

export type HlToken = { content: string; light?: string; dark?: string };
export type HlLang = "tsx" | "json" | "text";

let highlighter: Promise<HighlighterCore> | null = null;
const cache = new Map<string, HlToken[][]>();

function getHighlighter() {
  highlighter ??= createHighlighterCore({
    themes: [githubLight, githubDark],
    langs: [tsxLang, jsonLang],
    engine: createJavaScriptRegexEngine(),
  });
  return highlighter;
}

export function langFromFile(name: string): HlLang {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "ts" || ext === "tsx" || ext === "js" || ext === "jsx") return "tsx";
  if (ext === "json") return "json";
  return "text";
}

/** 返回逐行 token；高亮器还没加载好时返回 null，调用方先按纯文本显示 */
export function useHighlightedLines(code: string, lang: HlLang): HlToken[][] | null {
  const key = `${lang}\u0000${code}`;
  const [lines, setLines] = useState<{ key: string; lines: HlToken[][] } | null>(() =>
    cache.has(key) ? { key, lines: cache.get(key)! } : null,
  );

  useEffect(() => {
    if (lang === "text") return;
    const hit = cache.get(key);
    if (hit) {
      setLines({ key, lines: hit });
      return;
    }
    let cancelled = false;
    getHighlighter().then((h) => {
      if (cancelled) return;
      const out = h
        .codeToTokensWithThemes(code, { lang, themes: { light: "github-light", dark: "github-dark" } })
        .map((line) =>
          line.map((t) => ({ content: t.content, light: t.variants.light?.color, dark: t.variants.dark?.color })),
        );
      cache.set(key, out);
      setLines({ key, lines: out });
    });
    return () => {
      cancelled = true;
    };
  }, [code, key, lang]);

  return lines?.key === key ? lines.lines : null;
}
