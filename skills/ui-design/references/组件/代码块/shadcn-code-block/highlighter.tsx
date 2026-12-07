// shadcn base-rhea lib/highlighter.tsx（MIT）。改动：原作按语言动态 import 十几种语法，
// 单文件候选页改成静态引入 tsx / bash / json 三种（ts、js、jsx 等都走 tsx 语法），主题只留 github-light / github-dark
import * as React from "react"
import {
  createHighlighterCore,
  type GrammarState,
  type HighlighterCore,
} from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"
import tsx from "@shikijs/langs/tsx"
import bash from "@shikijs/langs/bash"
import json from "@shikijs/langs/json"
import githubLight from "@shikijs/themes/github-light"
import githubDark from "@shikijs/themes/github-dark"

const languages = ["tsx", "shellscript", "json"] as const

const aliases: Record<string, (typeof languages)[number]> = {
  tsx: "tsx",
  ts: "tsx",
  typescript: "tsx",
  js: "tsx",
  javascript: "tsx",
  jsx: "tsx",
  bash: "shellscript",
  sh: "shellscript",
  shell: "shellscript",
  shellscript: "shellscript",
  zsh: "shellscript",
  json: "json",
}

let highlighter: Promise<HighlighterCore> | undefined

function getHighlighter() {
  highlighter ??= createHighlighterCore({
    themes: [githubLight, githubDark],
    langs: [tsx, bash, json],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  })

  return highlighter
}

function getLanguage(language: string) {
  const name = language.toLowerCase()

  if (name === "ansi") {
    return name
  }

  return aliases[name] ?? null
}

// Loads a language and returns a highlighter for it, or null for a language
// that is not listed.
export async function loadHighlighter(language: string) {
  const lang = getLanguage(language)

  if (!lang) {
    return null
  }

  const shiki = await getHighlighter()

  return {
    // Returns one React node per line, and the grammar state after the last
    // line. Pass that state back to continue where the code left off.
    highlight(code: string, state?: GrammarState) {
      const tokenize = (text: string) =>
        shiki.codeToTokens(text, {
          lang,
          themes: { light: "github-light", dark: "github-dark" },
          defaultColor: false,
          grammarState: state,
        }).tokens

      // ANSI has no grammar state, so each line is tokenized on its own and
      // gets the same colors whether it arrives in one piece or streams.
      const tokens =
        lang === "ansi"
          ? code.split("\n").flatMap((line) => tokenize(line))
          : tokenize(code)

      return {
        lines: tokens.map((line) =>
          line.map((token, index) => (
            <span
              key={index}
              style={token.htmlStyle as React.CSSProperties}
              className="text-(--shiki-light) dark:text-(--shiki-dark)"
            >
              {token.content}
            </span>
          ))
        ),
        state: lang === "ansi" ? undefined : shiki.getLastGrammarState(tokens),
      }
    },
  }
}
