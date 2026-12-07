// 来源：https://www.cult-ui.com/r/prompt-library.json（演示页 https://www.cult-ui.com/docs/components/prompt-library） | 许可证：MIT
// 移植调整：沿用 @hugeicons/react 与 @/ui/* 原语；将 Popover 设为非模态（modal=false）、禁用打开时自动抢焦点并 portal 进 Demo 容器，防止多 Demo 同页挂载时互相抢焦点或滚走页面；补齐自定义提示词的删除操作并配本地输入框演示插入与最近选用状态。

import { Fragment, useMemo, useState } from "react"
import { ArrowUp, RotateCcw, Trash2 } from "lucide-react"
import { Button } from "@/ui/button"
import {
  PromptLibrary,
  PromptLibraryContent,
  PromptLibraryCreateDialog,
  PromptLibraryCreateTrigger,
  PromptLibraryEmpty,
  PromptLibraryFooter,
  PromptLibraryGroup,
  PromptLibraryItem,
  PromptLibraryItemDescription,
  PromptLibraryItemTitle,
  PromptLibraryList,
  PromptLibrarySearch,
  PromptLibrarySeparator,
  PromptLibraryTrigger,
  usePromptLibrary,
  type Prompt,
} from "./prompt-library"

const INITIAL_PROMPTS: Prompt[] = [
  {
    id: "code-review",
    title: "Code Review",
    description: "Review code for best practices and hidden edge cases",
    prompt:
      "Please review the following code for correctness, readability, performance bottlenecks, and potential security issues. Provide concrete patch suggestions.",
    category: "Development",
  },
  {
    id: "refactor-ts",
    title: "Refactor to TypeScript",
    description: "Add strict types without changing runtime behavior",
    prompt:
      "Convert this module to strict TypeScript. Prefer discriminated unions over optional flags and avoid `any`.",
    category: "Development",
  },
  {
    id: "polish-copy",
    title: "Tighten Product Copy",
    description: "Make UI microcopy clearer and more concise",
    prompt:
      "Rewrite this UI copy to be shorter, clearer, and action-oriented while keeping a calm, matter-of-fact tone.",
    category: "Writing",
  },
  {
    id: "release-summary",
    title: "Changelog Summary",
    description: "Group PR notes into user-facing release highlights",
    prompt:
      "Summarize these pull requests into three sections: Highlights, Improvements, and Fixes. Keep each bullet to one sentence.",
    category: "Writing",
  },
  {
    id: "custom-standup",
    title: "Weekly Update",
    description: "Turn rough notes into a crisp team status note",
    prompt:
      "Convert my raw bullet notes into a brief weekly update with Completed, Next Up, and Blockers sections.",
    category: "Custom",
    isCustom: true,
  },
]

function PromptItemRow({ prompt }: { prompt: Prompt }) {
  const { removeCustom } = usePromptLibrary()

  return (
    <PromptLibraryItem prompt={prompt}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <PromptLibraryItemTitle>{prompt.title}</PromptLibraryItemTitle>
          <PromptLibraryItemDescription>
            {prompt.description}
          </PromptLibraryItemDescription>
        </div>
        {prompt.isCustom ? (
          <button
            type="button"
            aria-label={`Delete ${prompt.title}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation()
              removeCustom(prompt.id)
            }}
            className="mt-0.5 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground opacity-60 transition-opacity hover:bg-destructive/10 hover:text-destructive hover:opacity-100"
          >
            <Trash2 className="size-3" />
          </button>
        ) : null}
      </div>
    </PromptLibraryItem>
  )
}

export default function CultUiPromptLibraryDemo() {
  const [prompts, setPrompts] = useState<Prompt[]>(INITIAL_PROMPTS)
  const [open, setOpen] = useState(true)
  const [input, setInput] = useState("")
  const [lastSelected, setLastSelected] = useState<Prompt | null>(null)
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(
    null
  )

  const grouped = useMemo(() => {
    const map = new Map<string, Prompt[]>()
    for (const item of prompts) {
      const key = item.category?.trim() || (item.isCustom ? "Custom" : "General")
      const bucket = map.get(key)
      if (bucket) bucket.push(item)
      else map.set(key, [item])
    }
    return Array.from(map.entries())
  }, [prompts])

  const reset = () => {
    setPrompts(INITIAL_PROMPTS)
    setInput("")
    setLastSelected(null)
    setOpen(true)
  }

  return (
    <div
      ref={setPortalContainer}
      className="relative flex min-h-[430px] w-full max-w-[540px] flex-col justify-end gap-3"
    >
      <div className="rounded-2xl border bg-background p-3 shadow-xs">
        <textarea
          rows={3}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything, or pick a template from Prompts…"
          aria-label="Prompt input"
          className="w-full resize-none bg-transparent text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
        />

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t pt-2">
          <div className="flex items-center gap-1.5">
            <PromptLibrary
              prompts={prompts}
              onPromptsChange={setPrompts}
              onInsert={(text) => setInput(text)}
              onSelect={(p) => setLastSelected(p)}
              open={open}
              onOpenChange={setOpen}
              portalContainer={portalContainer}
            >
              <PromptLibraryTrigger
                className={open ? "bg-accent text-accent-foreground" : undefined}
              />
              <PromptLibraryContent>
                <PromptLibrarySearch />
                <PromptLibraryList>
                  <PromptLibraryEmpty />
                  {grouped.map(([category, items], idx) => (
                    <Fragment key={category}>
                      {idx > 0 ? <PromptLibrarySeparator /> : null}
                      <PromptLibraryGroup heading={category}>
                        {items.map((prompt) => (
                          <PromptItemRow key={prompt.id} prompt={prompt} />
                        ))}
                      </PromptLibraryGroup>
                    </Fragment>
                  ))}
                </PromptLibraryList>
                <PromptLibraryFooter>
                  <PromptLibraryCreateTrigger />
                </PromptLibraryFooter>
              </PromptLibraryContent>
              <PromptLibraryCreateDialog />
            </PromptLibrary>

            {lastSelected ? (
              <span className="max-w-[190px] truncate rounded-md bg-muted px-2 py-1 text-[11px] text-muted-foreground">
                最近选用：{lastSelected.title}
              </span>
            ) : (
              <span className="hidden text-[11px] text-muted-foreground sm:inline">
                悬停条目预览正文 · 底部可新建模板
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="重置示例"
              onClick={reset}
            >
              <RotateCcw className="size-3.5" />
            </Button>
            <Button
              type="button"
              size="icon-sm"
              disabled={!input.trim()}
              aria-label="Send prompt"
              onClick={() => setInput("")}
              className="rounded-full"
            >
              <ArrowUp className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
