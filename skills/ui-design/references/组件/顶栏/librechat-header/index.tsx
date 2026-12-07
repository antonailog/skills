// 来源：https://github.com/LibreChat-AI/LibreChat/blob/main/client/src/components/Chat/Header.tsx （及同目录 ExportAndShareMenu、TemporaryChat、AddMultiConvo、Menus/*） · 许可证：MIT
// 移植：只还原顶栏外观和交互，后端、recoil / jotai、react-router、i18n、权限、@librechat/* 全换成本地状态和写死数据（见 header.tsx、state.ts）；
// 主题变量取自 packages/client/src/theme/defaults.css，收进 librechat.css 的 .librechat-header-scope；
// 顶部「桌面 / 窄屏」切换代替原作的视口断点（useDrawerViewport），窄屏在框里放一个 390px 的手机宽度视图；
// 侧栏、消息区、输入框是为了让人看出顶栏悬浮在消息上方的样子写的简化占位，分享 / 重命名 / 删除 / 新建书签用 @/ui 的 Dialog 做了简化版弹窗
import * as React from "react"
import { ArrowUp, X } from "lucide-react"
import { Toaster, toast as sonnerToast } from "sonner"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/ui/dialog"

import { Header } from "./header"
import { NewChatIcon, SidebarIcon } from "./icons"
import { endpointOf, LcContext, type LcState, type Preset } from "./state"
import "./librechat.css"

const SCOPE = "librechat-header-scope"
const TOASTER_ID = "librechat-header"

const VIEWPORTS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏" },
] as const

type Message = { role: "user" | "assistant"; text: string; model?: string }
type Convo = { id: string; title: string; endpoint: string; model: string; messages: Message[] }

const LONG_REPLY =
  "Here is a quick plan to get the migration done without downtime:\n\n1. Add the new column as nullable and deploy the code that writes to both columns.\n2. Backfill existing rows in batches of 5,000 so the table never locks for long.\n3. Switch reads to the new column behind a feature flag and watch error rates for a day.\n4. Once the flag has been at 100% for a week, drop the old column in a separate release.\n\nIf you share the table size and your traffic pattern, I can estimate how long the backfill will take and suggest a batch size."

const INITIAL_CONVOS: Convo[] = [
  {
    id: "c1",
    title: "Zero-downtime Postgres migration",
    endpoint: "openAI",
    model: "gpt-4o",
    messages: [
      { role: "user", text: "We need to rename a column on a 40M row table in production. How do we do it without downtime?" },
      { role: "assistant", text: LONG_REPLY, model: "gpt-4o" },
      { role: "user", text: "Can you also give me the SQL for step 2?" },
      {
        role: "assistant",
        model: "gpt-4o",
        text: "Sure. Run this in a loop until it updates zero rows:\n\nUPDATE orders SET customer_ref = customer_id WHERE id IN (SELECT id FROM orders WHERE customer_ref IS NULL LIMIT 5000);\n\nAdd a short sleep between batches so replication can keep up, and run it from a job runner rather than a migration so a failure does not block deploys.",
      },
    ],
  },
  {
    id: "c2",
    title: "Weekend trip to Kyoto",
    endpoint: "anthropic",
    model: "claude-sonnet-4-5",
    messages: [
      { role: "user", text: "Plan a relaxed two-day trip to Kyoto in late autumn." },
      {
        role: "assistant",
        model: "claude-sonnet-4-5",
        text: "Day 1: start early at Fushimi Inari before the crowds, then walk the Philosopher's Path and finish at Eikan-dō for the evening illumination.\n\nDay 2: Arashiyama bamboo grove at sunrise, lunch near Tenryū-ji, and an afternoon at Nishiki Market. Book the illumination tickets in advance; late November is peak maple season.",
      },
    ],
  },
  { id: "c3", title: "Explain vector databases", endpoint: "google", model: "gemini-2.5-pro", messages: [] },
]

const INITIAL_PRESETS: Preset[] = [
  { id: "p1", title: "Code review", endpoint: "anthropic", model: "claude-sonnet-4-5" },
  { id: "p2", title: "Quick answers", endpoint: "openAI", model: "gpt-4o-mini" },
  { id: "p3", title: "Long context", endpoint: "google", model: "gemini-2.5-pro" },
]

/* ---------- 侧栏（简化占位） ---------- */

function NavList({ convos, activeId, onPick }: { convos: Convo[]; activeId: string | null; onPick: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-0.5 px-2">
      <div className="px-2 pt-3 pb-1 text-xs font-medium text-(--lc-text-secondary)">Today</div>
      {convos.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onPick(c.id)}
          className={cn(
            "truncate rounded-lg px-2 py-2 text-start text-sm text-(--lc-text-primary) hover:bg-(--lc-surface-active-alt)",
            activeId === c.id && "bg-(--lc-surface-active-alt)",
          )}
        >
          {c.title}
        </button>
      ))}
    </div>
  )
}

function NavIconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="inline-flex size-9 items-center justify-center rounded-xl text-(--lc-text-primary) hover:bg-(--lc-surface-active-alt)"
    >
      {children}
    </button>
  )
}

/* ---------- 消息区与输入框（简化占位） ---------- */

function MessageView({ message }: { message: Message }) {
  const ep = message.model ? endpointOf(message.role === "assistant" ? endpointForModel(message.model) : "openAI") : null
  return (
    <div className="flex gap-3">
      <div
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
          message.role === "user" ? "bg-(--lc-surface-tertiary) text-(--lc-text-primary)" : "border border-(--lc-border-medium)",
        )}
      >
        {message.role === "user" ? "Y" : ep ? <ep.Icon className="size-4" /> : null}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-(--lc-text-primary)">{message.role === "user" ? "You" : message.model}</div>
        <div className="mt-1 text-[15px] leading-7 whitespace-pre-wrap text-(--lc-text-primary)">{message.text}</div>
      </div>
    </div>
  )
}

function endpointForModel(model: string) {
  if (model.startsWith("claude")) return "anthropic"
  if (model.startsWith("gemini")) return "google"
  if (/^(Research|Code|Travel)/.test(model)) return "agents"
  return "openAI"
}

/* ---------- Demo ---------- */

export default function Demo() {
  const [viewport, setViewport] = React.useState<"desktop" | "mobile">("desktop")
  const isSmallScreen = viewport === "mobile"
  const [navOpenDesktop, setNavOpenDesktop] = React.useState(true)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [convos, setConvos] = React.useState<Convo[]>(INITIAL_CONVOS)
  const [activeId, setActiveId] = React.useState<string | null>("c1")
  const [selected, setSelected] = React.useState({ endpoint: "openAI", model: "gpt-4o" })
  const [favorites, setFavorites] = React.useState<string[]>([])
  const [presets, setPresets] = React.useState<Preset[]>(INITIAL_PRESETS)
  const [defaultPresetId, setDefaultPresetId] = React.useState<string | null>("p1")
  const [tags, setTags] = React.useState(["Work", "Ideas", "Research"])
  const [convoTags, setConvoTags] = React.useState<string[]>([])
  const [isTemporary, setIsTemporary] = React.useState(false)
  const [temporaryIds, setTemporaryIds] = React.useState<string[]>([])
  const [added, setAdded] = React.useState<string | null>(null)
  const [sharedIds, setSharedIds] = React.useState<string[]>([])
  const [pinnedIds, setPinnedIds] = React.useState<string[]>([])
  const [dialog, setDialog] = React.useState<null | "share" | "rename" | "delete" | "bookmark">(null)
  const [draft, setDraft] = React.useState("")
  const [text, setText] = React.useState("")
  const streamRef = React.useRef<number | null>(null)

  React.useEffect(() => () => {
    if (streamRef.current) window.clearInterval(streamRef.current)
  }, [])

  const active = convos.find((c) => c.id === activeId) ?? null
  const isNewChat = active === null
  const toast = (message: string) => sonnerToast(message, { toasterId: TOASTER_ID })

  const openConvo = (id: string) => {
    const c = convos.find((x) => x.id === id)
    setActiveId(id)
    if (c) setSelected({ endpoint: c.endpoint, model: c.model })
    setConvoTags([])
    setIsTemporary(temporaryIds.includes(id))
    setDrawerOpen(false)
  }
  const newChat = () => {
    setActiveId(null)
    setIsTemporary(false)
    setConvoTags([])
    setDrawerOpen(false)
  }

  const send = () => {
    const value = text.trim()
    if (!value) return
    setText("")
    const reply = `Here's a first pass at "${value.slice(0, 60)}".\n\nI kept it short and concrete so it's easy to edit: lead with the one thing that changed, say who it helps, and end with a single clear call to action. If you tell me the audience and the tone you want, I can give you two or three alternatives to compare.`
    const model = selected.model
    let id = activeId
    if (!active) {
      id = `c${Date.now()}`
      const convo: Convo = { id, title: value.slice(0, 32), endpoint: selected.endpoint, model, messages: [] }
      setConvos((list) => [convo, ...list])
      if (isTemporary) setTemporaryIds((ids) => [...ids, id!])
      setActiveId(id)
    }
    const target = id!
    setConvos((list) =>
      list.map((c) => (c.id === target ? { ...c, messages: [...c.messages, { role: "user", text: value }, { role: "assistant", text: "", model }] } : c)),
    )
    // 本地计时器模拟流式出字
    let shown = 0
    if (streamRef.current) window.clearInterval(streamRef.current)
    streamRef.current = window.setInterval(() => {
      shown = Math.min(reply.length, shown + 12)
      setConvos((list) =>
        list.map((c) => {
          if (c.id !== target) return c
          const messages = c.messages.slice()
          messages[messages.length - 1] = { ...messages[messages.length - 1], text: reply.slice(0, shown) }
          return { ...c, messages }
        }),
      )
      if (shown >= reply.length && streamRef.current) {
        window.clearInterval(streamRef.current)
        streamRef.current = null
      }
    }, 30)
  }

  const state: LcState = {
    isSmallScreen,
    navVisible: isSmallScreen && drawerOpen,
    setNavVisible: setDrawerOpen,
    isNewChat,
    newChat,
    selected,
    selectModel: (endpoint, model) => setSelected({ endpoint, model }),
    favorites,
    toggleFavorite: (key) => setFavorites((list) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key])),
    presets,
    setPresets,
    defaultPresetId,
    setDefaultPresetId,
    tags,
    convoTags,
    toggleTag: (tag) => setConvoTags((list) => (list.includes(tag) ? list.filter((t) => t !== tag) : [...list, tag])),
    openNewBookmark: () => {
      setDraft("")
      setDialog("bookmark")
    },
    isTemporary,
    setIsTemporary,
    addConversation: () => {
      const next = selected.endpoint === "anthropic" ? "gpt-4o" : "claude-sonnet-4-5"
      setAdded(next)
    },
    hasSharedLink: activeId !== null && sharedIds.includes(activeId),
    isPinned: activeId !== null && pinnedIds.includes(activeId),
    setIsPinned: (v) => {
      if (!activeId) return
      setPinnedIds((ids) => (v ? [...ids, activeId] : ids.filter((x) => x !== activeId)))
      toast(v ? "Conversation pinned" : "Conversation unpinned")
    },
    openShare: () => setDialog("share"),
    openRename: () => {
      setDraft(active?.title ?? "")
      setDialog("rename")
    },
    openDelete: () => setDialog("delete"),
    archive: () => {
      if (!activeId) return
      setConvos((list) => list.filter((c) => c.id !== activeId))
      toast("Conversation archived")
      newChat()
    },
    toast,
  }

  const ep = endpointOf(selected.endpoint)
  const visibleConvos = convos.filter((c) => !temporaryIds.includes(c.id))

  const chat = (
    <div className="relative flex h-full min-w-0 flex-1 flex-col bg-(--lc-surface-canvas)">
      <Header />
      <div className="min-h-0 flex-1 overflow-y-auto">
        {isNewChat ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 pb-24">
            <div className="flex size-14 items-center justify-center rounded-full border border-(--lc-border-medium) bg-(--lc-presentation)">
              <ep.Icon className="size-7" />
            </div>
            <h2 className="text-center text-2xl font-medium text-(--lc-text-primary)">
              {isTemporary ? "Temporary Chat" : "How can I help you today?"}
            </h2>
            {isTemporary && (
              <p className="max-w-sm text-center text-sm text-(--lc-text-secondary)">This chat won't appear in history and won't be saved.</p>
            )}
          </div>
        ) : (
          <div className={cn("mx-auto flex max-w-3xl flex-col gap-6 pt-16 pb-6", isSmallScreen ? "px-4" : "px-6")}>
            {active!.messages.length === 0 && (
              <p className="pt-10 text-center text-sm text-(--lc-text-secondary)">This conversation has no messages yet.</p>
            )}
            {active!.messages.map((m, i) => (
              <MessageView key={i} message={m} />
            ))}
          </div>
        )}
      </div>
      <div className={cn("mx-auto w-full max-w-3xl pb-3", isSmallScreen ? "px-2" : "px-6")}>
        <form
          className="flex flex-col rounded-3xl border border-(--lc-border-light) bg-(--lc-surface-chat) shadow-md"
          onSubmit={(event) => {
            event.preventDefault()
            send()
          }}
        >
          {added && (
            <div className="flex items-center gap-2 px-3 pt-3">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-(--lc-border-light) px-2 py-1 text-xs font-medium text-(--lc-text-primary)">
                {(() => {
                  const Icon = endpointOf(endpointForModel(added)).Icon
                  return <Icon className="size-3.5" />
                })()}
                {added}
                <button type="button" aria-label="Remove added conversation" onClick={() => setAdded(null)} className="rounded p-0.5 hover:bg-(--lc-surface-hover)">
                  <X className="size-3" />
                </button>
              </span>
            </div>
          )}
          <div className="flex items-end gap-2 p-2 ps-4">
            <textarea
              value={text}
              rows={1}
              onChange={(event) => setText(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  send()
                }
              }}
              placeholder="Message LibreChat"
              className="max-h-32 min-h-10 flex-1 resize-none bg-transparent py-2 text-[15px] text-(--lc-text-primary) outline-none placeholder:text-(--lc-text-tertiary)"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!text.trim()}
              className="mb-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-(--lc-text-primary) text-(--lc-presentation) disabled:opacity-30"
            >
              <ArrowUp className="size-5" />
            </button>
          </div>
        </form>
        <p className="pt-2 text-center text-xs text-(--lc-text-tertiary)">LibreChat can make mistakes. Check important info.</p>
      </div>
    </div>
  )

  return (
    <LcContext.Provider value={state}>
      <div className="flex w-full flex-col gap-3">
        <VariantTabs items={VIEWPORTS} value={viewport} onChange={(v) => { setViewport(v); setDrawerOpen(false) }} />
        <div className={cn(SCOPE, "relative h-[560px] w-full overflow-hidden rounded-xl border bg-background [transform:translateZ(0)]")}>
          {isSmallScreen ? (
            <div className="flex h-full justify-center bg-(--lc-surface-primary-alt)">
              <div className="relative h-full w-[390px] overflow-hidden border-x border-(--lc-border-light)">
                {chat}
                {/* 窄屏侧栏抽屉：盖住顶栏，顶栏控件随之隐藏 */}
                <div
                  aria-hidden={!drawerOpen}
                  onClick={() => setDrawerOpen(false)}
                  className={cn("absolute inset-0 z-30 bg-black/40 transition-opacity duration-200", drawerOpen ? "opacity-100" : "pointer-events-none opacity-0")}
                />
                <nav
                  className={cn(
                    "absolute inset-y-0 start-0 z-40 flex w-[300px] flex-col bg-(--lc-surface-primary-alt) transition-transform duration-200 ease-out",
                    drawerOpen ? "translate-x-0" : "-translate-x-full",
                  )}
                >
                  <div className="flex items-center justify-between p-2">
                    <NavIconButton label="Close sidebar" onClick={() => setDrawerOpen(false)}>
                      <SidebarIcon className="size-5" />
                    </NavIconButton>
                    <NavIconButton label="New chat" onClick={newChat}>
                      <NewChatIcon className="size-5" />
                    </NavIconButton>
                  </div>
                  <NavList convos={visibleConvos} activeId={activeId} onPick={openConvo} />
                </nav>
              </div>
            </div>
          ) : (
            <div className="flex h-full">
              <nav
                className={cn(
                  "flex h-full shrink-0 flex-col overflow-hidden border-e border-(--lc-border-light) bg-(--lc-surface-primary-alt) transition-[width] duration-200 ease-out",
                  navOpenDesktop ? "w-[260px]" : "w-[52px]",
                )}
              >
                <div className={cn("flex items-center p-2", navOpenDesktop ? "justify-between" : "flex-col gap-1")}>
                  <NavIconButton label={navOpenDesktop ? "Close sidebar" : "Open sidebar"} onClick={() => setNavOpenDesktop((v) => !v)}>
                    <SidebarIcon className="size-5" />
                  </NavIconButton>
                  <NavIconButton label="New chat" onClick={newChat}>
                    <NewChatIcon className="size-5" />
                  </NavIconButton>
                </div>
                {navOpenDesktop && <NavList convos={visibleConvos} activeId={activeId} onPick={openConvo} />}
              </nav>
              {chat}
            </div>
          )}
          <Toaster id={TOASTER_ID} position="top-center" />
        </div>
      </div>

      {/* 简化版弹窗：分享链接、重命名、删除、新建书签 */}
      <Dialog open={dialog === "share"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className={cn(SCOPE, "max-w-md")}>
          <DialogHeader>
            <DialogTitle>Share link to chat</DialogTitle>
            <DialogDescription>
              {state.hasSharedLink
                ? "A shared link to this chat is active. Anyone with the link can view the messages."
                : "Messages you send after creating your link won't be shared. Anyone with the URL can view the shared chat."}
            </DialogDescription>
          </DialogHeader>
          {state.hasSharedLink && (
            <div className="truncate rounded-lg border px-3 py-2 font-mono text-xs">https://chat.librechat.ai/share/{activeId}-8f2c1a</div>
          )}
          <DialogFooter>
            {state.hasSharedLink ? (
              <>
                <button
                  type="button"
                  className="rounded-lg border px-3 py-2 text-sm hover:bg-muted"
                  onClick={() => {
                    setSharedIds((ids) => ids.filter((x) => x !== activeId))
                    setDialog(null)
                  }}
                >
                  Delete link
                </button>
                <button
                  type="button"
                  className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
                  onClick={() => {
                    toast("Link copied")
                    setDialog(null)
                  }}
                >
                  Copy link
                </button>
              </>
            ) : (
              <button
                type="button"
                className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
                onClick={() => activeId && setSharedIds((ids) => [...ids, activeId])}
              >
                Create link
              </button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "rename" || dialog === "bookmark"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className={cn(SCOPE, "max-w-md")}>
          <DialogHeader>
            <DialogTitle>{dialog === "bookmark" ? "New Bookmark" : "Rename"}</DialogTitle>
          </DialogHeader>
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              const value = draft.trim()
              if (!value) return
              if (dialog === "bookmark") {
                setTags((list) => (list.includes(value) ? list : [...list, value]))
                setConvoTags((list) => (list.includes(value) ? list : [...list, value]))
              } else if (activeId) {
                setConvos((list) => list.map((c) => (c.id === activeId ? { ...c, title: value } : c)))
              }
              setDialog(null)
            }}
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.currentTarget.value)}
              placeholder={dialog === "bookmark" ? "Title" : "Conversation title"}
              className="h-10 rounded-lg border bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <DialogFooter>
              <button type="submit" className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">
                Save
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "delete"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className={cn(SCOPE, "max-w-md")}>
          <DialogHeader>
            <DialogTitle>Delete chat?</DialogTitle>
            <DialogDescription>
              This will delete <strong>{active?.title}</strong>.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button type="button" className="rounded-lg border px-3 py-2 text-sm hover:bg-muted" onClick={() => setDialog(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="rounded-lg bg-destructive px-3 py-2 text-sm text-white"
              onClick={() => {
                setConvos((list) => list.filter((c) => c.id !== activeId))
                setDialog(null)
                newChat()
              }}
            >
              Delete
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </LcContext.Provider>
  )
}
