// 命令面板 Demo 的统一外框（移植时加的，不属于原作）：520px 高的迷你页面 + 「⌘K 搜索」触发按钮 + 框底「执行了 xxx」。
// ⌘K / Ctrl+K 和 Esc 只在焦点位于框内时生效（挂在框的 onKeyDown 上，不挂 window）。
import * as React from "react"
import { SearchIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export type OpenSource = "click" | "key"

export function CmdFrame({
  open,
  onOpen,
  onClose,
  onModKWhileOpen,
  blockEscape,
  ran,
  frameRef,
  className,
  children,
}: {
  open: boolean
  onOpen: (source: OpenSource) => void
  onClose: () => void
  /** 面板开着时按 ⌘K 做什么；不传就关闭面板 */
  onModKWhileOpen?: () => void
  /** 返回 true 时框不处理 Esc（比如子菜单开着，让子菜单先关） */
  blockEscape?: () => boolean
  ran: string | null
  frameRef?: React.Ref<HTMLDivElement>
  className?: string
  children: React.ReactNode
}) {
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const wasOpen = React.useRef(open)

  // 面板关掉后，焦点落回触发按钮，好让框内 ⌘K 继续生效
  React.useEffect(() => {
    if (wasOpen.current && !open) {
      const root = rootRef.current
      const active = document.activeElement
      if (root && (!active || active === document.body || root.contains(active))) {
        triggerRef.current?.focus({ preventScroll: true })
      }
    }
    wasOpen.current = open
  }, [open])

  const setRefs = React.useCallback(
    (el: HTMLDivElement | null) => {
      rootRef.current = el
      if (typeof frameRef === "function") frameRef(el)
      else if (frameRef) (frameRef as React.MutableRefObject<HTMLDivElement | null>).current = el
    },
    [frameRef]
  )

  return (
    <div
      ref={setRefs}
      tabIndex={-1}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
          e.preventDefault()
          if (!open) onOpen("key")
          else if (onModKWhileOpen) onModKWhileOpen()
          else onClose()
          return
        }
        if (e.key === "Escape" && open && !blockEscape?.()) {
          e.preventDefault()
          onClose()
        }
      }}
      className={cn(
        "relative h-[520px] w-full overflow-hidden rounded-xl border bg-background text-foreground outline-none",
        className
      )}
    >
      <PageBackdrop>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => onOpen("click")}
          className="inline-flex h-8 items-center gap-2 rounded-md border bg-background pr-1.5 pl-2.5 text-sm text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <SearchIcon className="size-4" />
          <span className="pr-6">搜索</span>
          <kbd className="pointer-events-none inline-flex h-5 items-center gap-0.5 rounded border bg-muted px-1.5 font-sans text-[11px] font-medium">
            ⌘K
          </kbd>
        </button>
      </PageBackdrop>
      {children}
      {ran && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-neutral-900/90 px-3 py-1 text-xs whitespace-nowrap text-white shadow-md dark:bg-neutral-100/90 dark:text-neutral-900">
          执行了 {ran}
        </div>
      )}
    </div>
  )
}

/** 一块简单的页面背景：顶栏 + 几行占位内容 */
function PageBackdrop({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-12 shrink-0 items-center justify-between border-b px-4">
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className="size-5 rounded-md bg-foreground" />
          Acme
        </div>
        {children}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="h-4 w-1/3 rounded bg-muted" />
        <div className="h-3 w-2/3 rounded bg-muted" />
        <div className="h-3 w-1/2 rounded bg-muted" />
        <div className="mt-2 grid grid-cols-3 gap-3">
          <div className="h-24 rounded-lg border bg-muted/40" />
          <div className="h-24 rounded-lg border bg-muted/40" />
          <div className="h-24 rounded-lg border bg-muted/40" />
        </div>
        <div className="h-3 w-3/5 rounded bg-muted" />
        <div className="h-3 w-2/5 rounded bg-muted" />
      </div>
    </div>
  )
}
