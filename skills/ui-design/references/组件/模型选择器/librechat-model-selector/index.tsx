// 来源：https://github.com/LibreChat-AI/LibreChat/blob/main/client/src/components/Chat/Menus/Endpoints/ModelSelector.tsx（MIT）
// 移植：只还原外观和交互（librechat-data-provider、@librechat/*、recoil、jotai、react-query、react-router、react-virtualized、@ariakit/react 都去掉），见 selector.tsx 顶部说明；
// 数据写死在 data.tsx；全局快捷键 ⌘/Ctrl+Shift+M 改成只在焦点位于 Demo 里时生效；Set API Key 弹窗（DialogManager）改成框内的简化对话框；
// Agent Marketplace 原作跳路由，这里只在框内提示一下；外面的迷你聊天页是占位，只为让人看出选择器在顶栏里的样子
import * as React from "react"
import { ArrowUp } from "lucide-react"

import { cn } from "@/lib/utils"
import { Kbd } from "@/ui/kbd"

import { endpointOf, MODEL_SPECS, type Endpoint } from "./data"
import { ModelSelector, SCOPE, SHORTCUT_DISPLAY, type SelectedValues } from "./selector"
import "./librechat.css"

export default function LibreChatModelSelectorDemo() {
  const [selected, setSelected] = React.useState<SelectedValues>({ endpoint: "openAI", model: "gpt-4.1", modelSpec: "" })
  const [favorites, setFavorites] = React.useState<string[]>(["anthropic:claude-sonnet-4-5"])
  const [open, setOpen] = React.useState(false)
  const [keyDialog, setKeyDialog] = React.useState<Endpoint | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)
  const noticeTimer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(noticeTimer.current), [])

  const flash = (text: string) => {
    setNotice(text)
    window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setNotice(null), 2200)
  }

  const spec = selected.modelSpec ? MODEL_SPECS.find((s) => s.name === selected.modelSpec) : undefined
  const ep = endpointOf(selected.endpoint)

  return (
    <div
      className={cn(SCOPE, "w-full")}
      onKeyDown={(event) => {
        // 原作 useKeyboardShortcuts 挂在 document 上；这里只在焦点位于 Demo 里时响应
        if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === "m") {
          event.preventDefault()
          setOpen((v) => !v)
        }
      }}
    >
      <div className="relative flex h-[40rem] w-full flex-col overflow-hidden rounded-xl border border-(--lc-border-light) bg-(--lc-presentation) text-(--lc-text-primary)">
        {/* 顶栏 */}
        <div className="flex h-14 w-full shrink-0 items-center justify-between gap-2 p-2 font-semibold">
          <ModelSelector
            selected={selected}
            onSelectedChange={setSelected}
            favorites={favorites}
            onToggleFavorite={(key) => setFavorites((f) => (f.includes(key) ? f.filter((k) => k !== key) : [...f, key]))}
            onOpenKeyDialog={setKeyDialog}
            onMarketplace={() => flash("Agent Marketplace (opens /agents in LibreChat)")}
            open={open}
            onOpenChange={setOpen}
          />
          <span className="flex items-center gap-1.5 pe-1 text-xs font-normal text-(--lc-text-secondary)">
            <Kbd className="bg-(--lc-surface-tertiary) text-(--lc-text-secondary)">{SHORTCUT_DISPLAY}</Kbd>
          </span>
        </div>

        {/* 空白对话页 */}
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6">
          {ep && (
            <div className="flex size-12 items-center justify-center rounded-full border border-(--lc-border-light)">
              <ep.Icon className="size-6" />
            </div>
          )}
          <p className="text-center text-xl font-medium">How can I help you today?</p>
          <p className="text-xs text-(--lc-text-secondary)">
            {spec ? `${spec.label} · ${spec.preset.model}` : ep ? `${ep.label} · ${selected.model}` : null}
          </p>
        </div>

        <div className="px-4 pb-4">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex items-end gap-2 rounded-3xl border border-(--lc-border-light) bg-(--lc-surface-chat) py-2 ps-4 pe-2 shadow-sm"
          >
            <textarea
              rows={1}
              placeholder="Message LibreChat"
              className="max-h-24 min-h-9 flex-1 resize-none bg-transparent py-2 text-sm text-(--lc-text-primary) outline-none placeholder:text-(--lc-text-secondary)"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--lc-text-primary) text-(--lc-presentation)"
            >
              <ArrowUp className="size-5" />
            </button>
          </form>
        </div>

        {notice && (
          <div
            role="status"
            className="absolute bottom-24 left-1/2 -translate-x-1/2 rounded-lg border border-(--lc-border-medium) bg-(--lc-surface-primary) px-3 py-2 text-sm shadow-lg"
          >
            {notice}
          </div>
        )}

        {keyDialog && (
          <SetKeyDialog
            endpoint={keyDialog}
            onClose={() => setKeyDialog(null)}
            onSubmit={() => {
              setKeyDialog(null)
              flash(`API key saved for ${keyDialog.label}`)
            }}
          />
        )}
      </div>
    </div>
  )
}

/** DialogManager → SetKeyDialog 的简化外观：标题、输入框、过期时间说明、取消 / 提交 */
function SetKeyDialog({ endpoint, onClose, onSubmit }: { endpoint: Endpoint; onClose: () => void; onSubmit: () => void }) {
  const [value, setValue] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)
  // 菜单关闭时焦点会回到触发按钮，下一帧再移进对话框
  React.useEffect(() => {
    const raf = requestAnimationFrame(() => inputRef.current?.focus())
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div role="dialog" aria-label={`Set API Key for ${endpoint.label}`} className="w-full max-w-md rounded-xl border border-(--lc-border-light) bg-(--lc-surface-primary) p-6 shadow-xl">
        <h2 className="text-lg font-semibold">Set API Key for {endpoint.label}</h2>
        <p className="mt-1 text-sm text-(--lc-text-secondary)">Your key will be encrypted and deleted at the expiry time.</p>
        <input
          ref={inputRef}
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={`${endpoint.label} API Key`}
          className="mt-4 h-10 w-full rounded-lg border border-(--lc-border-medium) bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-(--lc-text-primary)"
        />
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-(--lc-border-light) px-4 text-sm hover:bg-(--lc-surface-hover)"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!value.trim()}
            onClick={onSubmit}
            className="h-9 rounded-lg bg-(--lc-surface-submit) px-4 text-sm font-medium text-white disabled:opacity-50"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  )
}
