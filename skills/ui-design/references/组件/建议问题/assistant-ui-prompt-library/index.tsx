// 来源：https://raw.githubusercontent.com/assistant-ui/assistant-ui/main/packages/ui/src/components/react/assistant-ui/elements/prompt-library.tsx（演示页 https://www.assistant-ui.com/elements/prompt-library） | 许可证：MIT
// 移植调整：仅抽取同目录 surfaces.ts 中的 paper / field / mono 三个样式常量，完全保留原作 WAI-ARIA combobox、输入法 isComposing 保护、变量预览区与回车/双击插入行为；外层附带本地输入框以直观演示插入结果与空态筛选。

import { useState } from "react"
import { CornerDownLeft, RotateCcw } from "lucide-react"
import { Button } from "@/ui/button"
import { PromptLibrary, type SavedPrompt } from "./prompt-library"

const SAVED_PROMPTS: readonly SavedPrompt[] = [
  {
    id: "review-pr",
    name: "Review pull request",
    body: "Review {diff} for correctness, race conditions, and missing edge-case tests in {language}.",
    variables: ["diff", "language"],
  },
  {
    id: "release-notes",
    name: "Draft release notes",
    body: "Summarize the merged commits from {range} for {audience} in a {tone} tone, grouping fixes and breaking changes.",
    variables: ["range", "audience", "tone"],
  },
  {
    id: "explain-query",
    name: "Explain slow SQL query",
    body: "Inspect this EXPLAIN ANALYZE output for {table} and suggest the highest-impact index changes.",
    variables: ["table"],
  },
  {
    id: "incident-postmortem",
    name: "Write incident postmortem",
    body: "Turn the timeline for {incident} into a blameless postmortem with root cause, customer impact, and follow-up actions.",
    variables: ["incident"],
  },
  {
    id: "rubber-duck",
    name: "Challenge my assumptions",
    body: "Read my plan below and ask the three sharpest questions that could expose hidden risks before we build.",
    variables: [],
  },
]

export default function AssistantUiPromptLibraryDemo() {
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<string>(SAVED_PROMPTS[0].id)
  const [composerText, setComposerText] = useState("")
  const [insertedName, setInsertedName] = useState<string | null>(null)

  const handleQueryChange = (next: string) => {
    setQuery(next)
    const filtered = SAVED_PROMPTS.filter((p) =>
      p.name.toLowerCase().includes(next.toLowerCase()),
    )
    if (filtered.length > 0 && !filtered.some((p) => p.id === selectedId)) {
      setSelectedId(filtered[0].id)
    }
  }

  const handleInsert = (id: string) => {
    const target = SAVED_PROMPTS.find((p) => p.id === id)
    if (!target) return
    setComposerText(target.body)
    setInsertedName(target.name)
  }

  const reset = () => {
    setQuery("")
    setSelectedId(SAVED_PROMPTS[0].id)
    setComposerText("")
    setInsertedName(null)
  }

  return (
    <div className="flex w-full max-w-[460px] flex-col items-center gap-4">
      <PromptLibrary
        prompts={SAVED_PROMPTS}
        query={query}
        selectedId={selectedId}
        onQueryChange={handleQueryChange}
        onSelect={setSelectedId}
        onInsert={handleInsert}
        className="shadow-xs"
      />

      <div className="w-full max-w-sm rounded-2xl border bg-background p-3 shadow-xs">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate">
            {insertedName ? (
              <>
                已插入：<strong className="font-medium text-foreground">{insertedName}</strong>
              </>
            ) : (
              "搜索框内 ↑↓ 切换，回车或双击条目插入"
            )}
          </span>
          <div className="flex shrink-0 items-center gap-1">
            {selectedId ? (
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => handleInsert(selectedId)}
              >
                <CornerDownLeft className="size-3" />
                插入选中
              </Button>
            ) : null}
            {(query || composerText) && (
              <Button type="button" variant="ghost" size="xs" onClick={reset}>
                <RotateCcw className="size-3" />
              </Button>
            )}
          </div>
        </div>
        <textarea
          rows={3}
          value={composerText}
          onChange={(e) => setComposerText(e.target.value)}
          placeholder="Double-click a prompt or press Enter in search to insert…"
          aria-label="Draft composer"
          className="w-full resize-none rounded-xl bg-muted/50 px-2.5 py-2 text-xs leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring"
        />
      </div>
    </div>
  )
}
