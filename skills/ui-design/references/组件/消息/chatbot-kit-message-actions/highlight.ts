// 移植新增：代替原作 markdown-renderer 里 `await import("shiki")` 的整包按需高亮（会把全部语言打进单文件）。
// 只用 shiki/core + JS 正则引擎，按需引 tsx、bash 两种语言和 github-light / github-dark 两个主题（原作用的就是这两个主题）
import { useEffect, useState } from "react"
import { createHighlighterCore, type HighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"
import tsxLang from "@shikijs/langs/tsx"
import bashLang from "@shikijs/langs/bash"
import githubLight from "@shikijs/themes/github-light"
import githubDark from "@shikijs/themes/github-dark"

export type HlToken = { content: string; light?: string; dark?: string }

let highlighter: Promise<HighlighterCore> | null = null

function getHighlighter() {
  highlighter ??= createHighlighterCore({
    themes: [githubLight, githubDark],
    langs: [tsxLang, bashLang],
    engine: createJavaScriptRegexEngine(),
  })
  return highlighter
}

const LANGS: Record<string, string> = {
  tsx: "tsx",
  ts: "tsx",
  typescript: "tsx",
  jsx: "tsx",
  js: "tsx",
  bash: "bash",
  sh: "bash",
  shell: "bash",
}

/** 逐行 token（原作 hook 也是流式时只给新行补高亮）；高亮器没加载好或语言不认识时返回 null，调用方按纯文本显示 */
export function useHighlightedLines(code: string, language: string): HlToken[][] | null {
  const lang = LANGS[language]
  const key = `${lang}\u0000${code}`
  const [state, setState] = useState<{ key: string; code: string; lines: HlToken[][] } | null>(null)

  useEffect(() => {
    if (!lang) return
    let cancelled = false
    getHighlighter().then((h) => {
      if (cancelled) return
      const lines = h
        .codeToTokensWithThemes(code, {
          lang,
          themes: { light: "github-light", dark: "github-dark" },
        })
        .map((line) =>
          line.map((t) => ({
            content: t.content,
            light: t.variants.light?.color,
            dark: t.variants.dark?.color,
          }))
        )
      setState({ key, code, lines })
    })
    return () => {
      cancelled = true
    }
  }, [code, key, lang])

  if (!state) return null
  if (state.key === key) return state.lines
  // 流式追加时先沿用已高亮的整行，新增的行先按纯文本显示，避免每出一个词整块闪回纯文本
  if (code.startsWith(state.code)) {
    const done = state.lines.slice(0, -1)
    const rest = code.split("\n").slice(done.length)
    return [...done, ...rest.map((content) => [{ content }])]
  }
  return null
}
