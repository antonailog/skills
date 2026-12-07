// beUI agent-code.tsx（starc007/ui-components，MIT）。移植：shiki 完整包 createHighlighter 换成 shiki/core + JS 正则引擎，
// 静态引入 tsx / bash / json（原作还带 diff、typescript，typescript 改走 tsx 语法）；
// 主题原作是 github-light-high-contrast / github-dark-high-contrast，模块统一只带 github-light / github-dark，颜色对比度比原作略低。只留 CodeBlock 用到的部分
import { type CSSProperties, useEffect, useState } from "react"
import { createHighlighterCore, type HighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"
import tsx from "@shikijs/langs/tsx"
import bash from "@shikijs/langs/bash"
import json from "@shikijs/langs/json"
import githubLight from "@shikijs/themes/github-light"
import githubDark from "@shikijs/themes/github-dark"

export type AgentCodeLanguage = "bash" | "json" | "text" | "tsx" | "typescript"

export interface AgentCodeToken {
  content: string
  offset: number
  light?: string
  dark?: string
}

export type AgentCodeTokenLines = AgentCodeToken[][]

export interface AgentCodeLineProps {
  code: string
  tokens?: AgentCodeToken[]
  className?: string
}

const LIGHT_THEME = "github-light"
const DARK_THEME = "github-dark"
const GRAMMAR: Record<AgentCodeLanguage, string> = {
  bash: "bash",
  json: "json",
  text: "text",
  tsx: "tsx",
  typescript: "tsx",
}
let agentCodeHighlighter: Promise<HighlighterCore> | null = null
const tokenCache = new Map<string, AgentCodeTokenLines>()

function getAgentCodeHighlighter() {
  if (!agentCodeHighlighter) {
    agentCodeHighlighter = createHighlighterCore({
      themes: [githubLight, githubDark],
      langs: [tsx, bash, json],
      engine: createJavaScriptRegexEngine({ forgiving: true }),
    })
  }
  return agentCodeHighlighter
}

function tokenCacheKey(code: string, language: AgentCodeLanguage) {
  return `${language}\u0000${code}`
}

export function useAgentCodeTokens(code: string, language: AgentCodeLanguage) {
  const key = tokenCacheKey(code, language)
  const cached = tokenCache.get(key)
  const [result, setResult] = useState<{
    key: string
    code: string
    language: AgentCodeLanguage
    lines: AgentCodeTokenLines
  } | null>(cached ? { key, code, language, lines: cached } : null)

  useEffect(() => {
    const current = tokenCache.get(key)
    if (current) {
      setResult({ key, code, language, lines: current })
      return
    }

    let cancelled = false
    getAgentCodeHighlighter().then((highlighter) => {
      if (cancelled) return
      const lines = highlighter
        .codeToTokensWithThemes(code, {
          lang: GRAMMAR[language],
          themes: {
            light: LIGHT_THEME,
            dark: DARK_THEME,
          },
        })
        .map((line) =>
          line.map((token) => ({
            content: token.content,
            offset: token.offset,
            light: token.variants.light?.color,
            dark: token.variants.dark?.color,
          })),
        )
      tokenCache.set(key, lines)
      setResult({ key, code, language, lines })
    })
    return () => {
      cancelled = true
    }
  }, [code, key, language])

  if (result?.key === key) return result.lines
  if (result?.language === language && code.startsWith(result.code)) {
    return result.lines
  }
  return null
}

export function AgentCodeLine({ code, tokens, className }: AgentCodeLineProps) {
  return (
    <span className={className}>
      {tokens
        ? tokens.map((token) => (
            <span
              key={`${token.offset}-${token.content}`}
              style={
                {
                  "--agent-code-light": token.light ?? "currentColor",
                  "--agent-code-dark": token.dark ?? token.light ?? "currentColor",
                } as CSSProperties
              }
              className="text-[var(--agent-code-light)] dark:text-[var(--agent-code-dark)]"
            >
              {token.content}
            </span>
          ))
        : code}
    </span>
  )
}
