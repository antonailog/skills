// 来源：https://ui.tinkererslabs.com/docs/components/save-bar/ ｜ 许可证：MIT（Tinkerers-Labs/mischief-ui）
// 移植改动：将 SaveBar 默认 fixed 改为框内 absolute，关闭全局 Cmd+S 快捷键与 beforeunload 监听，
// 外层包入 560px 迷你应用框并在顶栏实时展示 5 态状态机（clean / dirty / saving / saved / error）。

import * as React from "react"
import { cn } from "@/lib/utils"
import { SaveBar, type SaveBarState } from "./save-bar"

const initial = { name: "Field notes", mentions: true }
const failure = "The settings service did not answer."

const STATE_STEPS: { key: SaveBarState; label: string }[] = [
  { key: "clean", label: "clean" },
  { key: "dirty", label: "dirty" },
  { key: "saving", label: "saving" },
  { key: "saved", label: "saved" },
  { key: "error", label: "error" },
]

export default function MischiefSaveBarDemo() {
  const [saved, setSaved] = React.useState(initial)
  const [draft, setDraft] = React.useState(initial)
  const [fail, setFail] = React.useState(false)
  const [barState, setBarState] = React.useState<SaveBarState>("clean")

  const dirty = draft.name !== saved.name || draft.mentions !== saved.mentions

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="flex h-full flex-col">
        {/* Mini App Header */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b bg-background/95 px-6">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Workspace</span>
            <span>/</span>
            <span>Projects</span>
            <span>/</span>
            <span className="text-foreground">Field notes</span>
          </div>

          <div
            className="flex items-center gap-1"
            aria-label="SaveBar current state"
          >
            {STATE_STEPS.map((step) => {
              const active = barState === step.key
              return (
                <span
                  key={step.key}
                  className={cn(
                    "rounded-full px-2 py-0.5 font-mono text-[11px] transition-colors",
                    active
                      ? step.key === "error"
                        ? "bg-destructive/15 font-semibold text-destructive"
                        : step.key === "saved"
                          ? "bg-emerald-500/15 font-semibold text-emerald-700 dark:text-emerald-400"
                          : "bg-primary font-semibold text-primary-foreground"
                      : "text-muted-foreground/70"
                  )}
                >
                  {step.label}
                </span>
              )
            })}
          </div>
        </header>

        {/* Centered Settings Surface */}
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto bg-muted/20 p-6">
          <div className="bg-background border-border relative w-full max-w-[32rem] overflow-hidden rounded-[1.25rem] border px-6 pt-6 pb-24 shadow-sm">
            <h3 className="text-lg font-semibold">Project settings</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Change something to bring the bar up.
            </p>

            <div className="mt-6 grid gap-5">
              <div className="grid gap-2">
                <label
                  className="text-sm font-medium"
                  htmlFor="mischief-save-bar-demo-name"
                >
                  Project name
                </label>
                <input
                  className="border-border bg-background focus-visible:ring-ring min-h-9 rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
                  id="mischief-save-bar-demo-name"
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  value={draft.name}
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                <input
                  checked={draft.mentions}
                  className="accent-primary size-4"
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      mentions: event.target.checked,
                    }))
                  }
                  type="checkbox"
                />
                Email me when someone mentions this project
              </label>

              <label className="text-muted-foreground flex cursor-pointer items-center gap-2.5 text-xs">
                <input
                  checked={fail}
                  className="accent-destructive size-3.5"
                  onChange={(event) => setFail(event.target.checked)}
                  type="checkbox"
                />
                Make the next save fail
              </label>
            </div>

            <SaveBar
              className="absolute inset-x-4 bottom-4 max-w-none"
              dirty={dirty}
              errorMessage={failure}
              onReset={() => setDraft(saved)}
              onSave={async () => {
                await new Promise((resolve) => setTimeout(resolve, 900))
                if (fail) throw new Error(failure)
                setSaved(draft)
              }}
              onStateChange={setBarState}
              shortcut={false}
              warnOnLeave={false}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
