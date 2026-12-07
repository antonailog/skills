// 来源：https://hextaui.com/docs/resizable （HextaUI，preetsuthar17/HextaUI 开源免费组件，MIT；按仓库规范使用 hextaui- 前缀）
// 移植：直接基于正式包 react-resizable-panels@4（Group / Panel / Separator / useDefaultLayout / usePanelRef）按原作 resizable.tsx 还原静默 1px 分隔条、悬停/拖拽 3px 亮起抓手、折叠与双击重置 300ms ease-out-quint 平滑滑动（glide）、实时百分比/像素读数、localStorage 持久化与 RTL 支持，合并官方 4 套示例。
import * as React from "react"
import {
  IconArchive,
  IconFileCode,
  IconFileText,
  IconFolder,
  IconInbox,
  IconLayoutSidebar,
  IconMail,
  IconRefresh,
  IconRotateClockwise2,
  IconSend,
  IconTerminal2,
  IconTrash,
} from "@tabler/icons-react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"
import { Badge } from "@/ui/badge"
import { cn } from "@/lib/utils"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  useDefaultLayout,
  useGroupRef,
  usePanelRef,
  type LayoutMap,
} from "./resizable"

const VARIANTS = [
  { key: "demo", label: "嵌套分屏 (Demo)" },
  { key: "collapsible", label: "平滑折叠 (Collapsible)" },
  { key: "size", label: "尺寸读数 (Size Readout)" },
  { key: "persist", label: "持久化记忆 (Persist)" },
] as const

type VariantKey = (typeof VARIANTS)[number]["key"]

const WORKSPACE_FILES = [
  { name: "src/components/resizable.tsx", lang: "TSX", lines: 270 },
  { name: "src/app/layout.tsx", lang: "TSX", lines: 48 },
  { name: "src/styles/theme.css", lang: "CSS", lines: 112 },
  { name: "package.json", lang: "JSON", lines: 34 },
]

function DemoNestedShell() {
  const [selectedFile, setSelectedFile] = React.useState(WORKSPACE_FILES[0].name)
  const outerGroupRef = useGroupRef()
  const innerGroupRef = useGroupRef()

  return (
    <ResizablePanelGroup groupRef={outerGroupRef}>
      <ResizablePanel id="explorer" defaultSize="26%" minSize="16%" maxSize="45%">
        <div className="flex h-full flex-col bg-muted/20">
          <div className="flex items-center justify-between border-b px-3.5 py-2.5">
            <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Explorer
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">4 files</span>
          </div>
          <div className="flex-1 space-y-0.5 overflow-y-auto p-2">
            <div className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground">
              <IconFolder className="size-3.5" />
              <span>hextaui-workspace</span>
            </div>
            {WORKSPACE_FILES.map((file) => {
              const active = selectedFile === file.name
              return (
                <button
                  key={file.name}
                  type="button"
                  onClick={() => setSelectedFile(file.name)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-md py-1.5 pe-2 ps-6 text-start text-xs transition-colors",
                    active
                      ? "bg-accent font-medium text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <IconFileCode className="size-3.5 shrink-0" />
                    <span className="truncate">{file.name.split("/").pop()}</span>
                  </span>
                  <span className="font-mono text-[10px] opacity-60">{file.lang}</span>
                </button>
              )
            })}
          </div>
          <div className="border-t px-3.5 py-2 text-[11px] text-muted-foreground">
            拖动静默细线，或双击分隔条平滑重置
          </div>
        </div>
      </ResizablePanel>

      <ResizableHandle
        showSize="percent"
        onDoubleClick={() =>
          outerGroupRef.current?.setLayout({ explorer: 26, "main-col": 74 })
        }
      />

      <ResizablePanel id="main-col" minSize="40%">
        <ResizablePanelGroup orientation="vertical" groupRef={innerGroupRef}>
          <ResizablePanel id="editor" defaultSize="66%" minSize="28%">
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between border-b px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <IconFileCode className="size-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{selectedFile}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  聚焦分隔线可用方向键微调
                </span>
              </div>
              <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-muted-foreground">
                <div className="space-y-1">
                  <div>
                    <span className="me-4 inline-block w-5 text-end opacity-40">1</span>
                    <span className="text-foreground">{"<ResizablePanelGroup>"}</span>
                  </div>
                  <div>
                    <span className="me-4 inline-block w-5 text-end opacity-40">2</span>
                    <span className="ps-4">
                      {'<ResizablePanel defaultSize="26%" minSize="16%" maxSize="45%">'}
                    </span>
                  </div>
                  <div>
                    <span className="me-4 inline-block w-5 text-end opacity-40">3</span>
                    <span className="ps-8 text-foreground">{"<Explorer />"}</span>
                  </div>
                  <div>
                    <span className="me-4 inline-block w-5 text-end opacity-40">4</span>
                    <span className="ps-4">{"</ResizablePanel>"}</span>
                  </div>
                  <div>
                    <span className="me-4 inline-block w-5 text-end opacity-40">5</span>
                    <span className="ps-4 text-primary">
                      {'<ResizableHandle showSize="percent" />'}
                    </span>
                  </div>
                  <div>
                    <span className="me-4 inline-block w-5 text-end opacity-40">6</span>
                    <span className="ps-4">{"<ResizablePanel>"}</span>
                  </div>
                  <div>
                    <span className="me-4 inline-block w-5 text-end opacity-40">7</span>
                    <span className="ps-8 text-foreground">
                      {'<ResizablePanelGroup orientation="vertical">'}
                    </span>
                  </div>
                  <div>
                    <span className="me-4 inline-block w-5 text-end opacity-40">8</span>
                    <span className="ps-12">{"/* react-resizable-panels v4 Group/Panel/Separator */"}</span>
                  </div>
                  <div>
                    <span className="me-4 inline-block w-5 text-end opacity-40">9</span>
                    <span className="ps-12">
                      {"/* 300ms ease-out-quint glide on reset & collapse */"}
                    </span>
                  </div>
                  <div>
                    <span className="me-4 inline-block w-5 text-end opacity-40">10</span>
                    <span className="ps-8 text-foreground">{"</ResizablePanelGroup>"}</span>
                  </div>
                  <div>
                    <span className="me-4 inline-block w-5 text-end opacity-40">11</span>
                    <span className="ps-4">{"</ResizablePanel>"}</span>
                  </div>
                  <div>
                    <span className="me-4 inline-block w-5 text-end opacity-40">12</span>
                    <span className="text-foreground">{"</ResizablePanelGroup>"}</span>
                  </div>
                </div>
              </div>
            </div>
          </ResizablePanel>

          <ResizableHandle
            showSize="percent"
            onDoubleClick={() =>
              innerGroupRef.current?.setLayout({ editor: 66, terminal: 34 })
            }
          />

          <ResizablePanel id="terminal" minSize="18%">
            <div className="flex h-full flex-col bg-muted/15">
              <div className="flex items-center justify-between border-b px-4 py-2">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <IconTerminal2 className="size-3.5 text-muted-foreground" />
                  <span>Terminal</span>
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">zsh · ready</span>
              </div>
              <div className="flex-1 overflow-auto p-3.5 font-mono text-xs text-muted-foreground">
                <p>
                  <span className="text-emerald-600 dark:text-emerald-400">➜</span> pnpm dev
                </p>
                <p className="mt-1">
                  VITE v8.3.8 ready in <span className="text-foreground">142 ms</span>
                </p>
                <p className="mt-0.5 text-muted-foreground/80">
                  Tip: 双击横向或纵向分隔条，观察面板 300ms ease-out-quint 平滑滑动复位。
                </p>
              </div>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

const MAIL_FOLDERS = [
  { id: "inbox", label: "Inbox", count: 12, icon: IconInbox },
  { id: "drafts", label: "Drafts", count: 3, icon: IconFileText },
  { id: "sent", label: "Sent", count: 0, icon: IconSend },
  { id: "archive", label: "Archive", count: 48, icon: IconArchive },
  { id: "trash", label: "Trash", count: 1, icon: IconTrash },
]

function DemoCollapsibleShell() {
  const sidebar = usePanelRef()
  const [collapsed, setCollapsed] = React.useState(false)
  const [folder, setFolder] = React.useState("inbox")

  const toggleSidebar = () => {
    if (sidebar.current?.isCollapsed()) {
      sidebar.current.expand()
    } else {
      sidebar.current?.collapse()
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b bg-muted/20 px-3 py-2">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={collapsed ? "Show sidebar" : "Hide sidebar"}
            aria-pressed={!collapsed}
            onClick={toggleSidebar}
          >
            <IconLayoutSidebar className="size-4" />
          </Button>
          <span className="text-xs text-muted-foreground">
            点击左上角按钮、把侧栏拖过最小阈值，或在分隔线上按 Enter 触发平滑滑动折叠
          </span>
        </div>
        <Badge variant="outline" className="font-mono text-[11px]">
          {collapsed ? "Sidebar: Collapsed (0%)" : "Sidebar: Expanded"}
        </Badge>
      </div>
      <div className="min-h-0 flex-1">
        <ResizablePanelGroup>
          <ResizablePanel
            id="collapsible-sidebar"
            panelRef={sidebar}
            collapsible
            defaultSize="30%"
            minSize="20%"
            maxSize="42%"
            collapsedSize="0%"
            onResize={(size) => setCollapsed(size.asPercentage === 0)}
          >
            <div className="flex h-full flex-col gap-1 bg-muted/15 p-3">
              <div className="px-2 pb-1.5 text-xs font-semibold text-muted-foreground uppercase">
                Mailboxes
              </div>
              {MAIL_FOLDERS.map((item) => {
                const Icon = item.icon
                const active = folder === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFolder(item.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-sm transition-colors",
                      active
                        ? "bg-accent font-medium text-accent-foreground"
                        : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="size-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.count > 0 ? (
                      <span className="font-mono text-xs tabular-nums opacity-70">
                        {item.count}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </ResizablePanel>

          <ResizableHandle showSize="percent" />

          <ResizablePanel id="collapsible-message" minSize="40%">
            <div className="flex h-full flex-col p-6">
              <div className="flex items-center justify-between border-b pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                    <IconMail className="size-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">
                      {MAIL_FOLDERS.find((f) => f.id === folder)?.label} · Glide transition preview
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      design-systems@hextaui.com · 10:24 AM
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={toggleSidebar}>
                  {collapsed ? "展开侧栏" : "折叠侧栏"}
                </Button>
              </div>
              <div className="mt-5 max-w-xl space-y-3 text-sm leading-relaxed text-muted-foreground">
                <p className="text-foreground">
                  Notice how the panel glides smoothly instead of jumping abruptly when toggled.
                </p>
                <p>
                  During pointer drag, <code className="rounded bg-muted px-1 py-0.5 text-xs">data-separator="active"</code>{" "}
                  disables the CSS transition so tracking stays 1:1 with zero lag. As soon as you release, collapse, expand, or double-click to reset, the 300ms{" "}
                  <code className="rounded bg-muted px-1 py-0.5 text-xs">ease-out-quint</code> glide takes over.
                </p>
              </div>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  )
}

function DemoSizeReadoutShell() {
  const [unit, setUnit] = React.useState<"pixels" | "percent">("pixels")
  const [canvasInfo, setCanvasInfo] = React.useState({ asPercentage: 28, inPixels: 420 })

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b bg-muted/20 px-4 py-2">
        <span className="text-xs text-muted-foreground">
          拖动手柄（或 Tab 聚焦手柄）查看实时悬浮尺寸读数
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant={unit === "pixels" ? "secondary" : "ghost"}
            className="h-7 px-2.5 text-xs"
            onClick={() => setUnit("pixels")}
          >
            Pixels (px)
          </Button>
          <Button
            size="sm"
            variant={unit === "percent" ? "secondary" : "ghost"}
            className="h-7 px-2.5 text-xs"
            onClick={() => setUnit("percent")}
          >
            Percent (%)
          </Button>
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <ResizablePanelGroup>
          <ResizablePanel
            id="size-canvas"
            defaultSize="420px"
            minSize="200px"
            maxSize="75%"
            onResize={(info) =>
              setCanvasInfo({
                asPercentage: Math.round(info.asPercentage),
                inPixels: Math.round(info.inPixels),
              })
            }
          >
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-muted/10 p-6 text-center">
              <span className="text-base font-medium">Canvas</span>
              <span className="rounded-md border bg-background px-2.5 py-1 font-mono text-xs tabular-nums text-muted-foreground">
                {canvasInfo.inPixels}px · {canvasInfo.asPercentage}%
              </span>
              <span className="text-xs text-muted-foreground">
                defaultSize="420px" · minSize="200px" · maxSize="75%"
              </span>
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle showSize={unit} />

          <ResizablePanel id="size-inspector" minSize="20%">
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
              <span className="text-base font-medium">Inspector</span>
              <span className="rounded-md border bg-muted/30 px-2.5 py-1 font-mono text-xs tabular-nums text-muted-foreground">
                {Math.max(0, 100 - canvasInfo.asPercentage)}% remaining
              </span>
              <span className="text-xs text-muted-foreground">
                withHandle + showSize="{unit}"
              </span>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  )
}

const PERSIST_ID = "hextaui-resizable-persist"

function PersistGroupInner({
  onSaved,
}: {
  onSaved: (layout: LayoutMap) => void
}) {
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({ id: PERSIST_ID })

  return (
    <ResizablePanelGroup
      defaultLayout={defaultLayout}
      onLayoutChanged={(...args) => {
        onLayoutChanged(...args)
        onSaved(args[0])
      }}
    >
      <ResizablePanel id="list" defaultSize="40%" minSize="20%">
        <div className="flex h-full flex-col items-center justify-center gap-2 bg-muted/10 p-6 text-center">
          <span className="text-sm font-medium">Resize me, then reload</span>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            id="list" · defaultSize="40%"
          </span>
        </div>
      </ResizablePanel>

      <ResizableHandle showSize="percent" />

      <ResizablePanel id="detail" minSize="20%">
        <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
          <span className="text-sm font-medium">Detail</span>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            id="detail"
          </span>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

function DemoPersistShell() {
  const [mountKey, setMountKey] = React.useState(0)
  const [statusNote, setStatusNote] = React.useState("拖动分隔条自动写入 localStorage")

  const handleSaved = React.useCallback((layout: LayoutMap) => {
    setStatusNote(
      `已写入 localStorage：list ${Math.round(layout.list ?? 0)}% / detail ${Math.round(layout.detail ?? 0)}%`
    )
  }, [])

  const simulateReload = () => {
    setMountKey((k) => k + 1)
    setStatusNote("已重新挂载组件并从 localStorage 恢复上次比例")
  }

  const resetPersisted = () => {
    try {
      for (let i = window.localStorage.length - 1; i >= 0; i--) {
        const key = window.localStorage.key(i)
        if (key && key.includes(PERSIST_ID)) {
          window.localStorage.removeItem(key)
        }
      }
    } catch {}
    setMountKey((k) => k + 1)
    setStatusNote("已清除 localStorage 并恢复默认 40% / 60%")
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/20 px-4 py-2">
        <span className="font-mono text-xs text-muted-foreground">{statusNote}</span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" className="h-7 gap-1.5 text-xs" onClick={simulateReload}>
            <IconRefresh className="size-3.5" />
            模拟刷新恢复
          </Button>
          <Button size="sm" variant="ghost" className="h-7 gap-1.5 text-xs" onClick={resetPersisted}>
            <IconRotateClockwise2 className="size-3.5" />
            清空缓存
          </Button>
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <PersistGroupInner key={mountKey} onSaved={handleSaved} />
      </div>
    </div>
  )
}

export default function HextaUIResizableGlideDemo() {
  const [variant, setVariant] = React.useState<VariantKey>("demo")
  const [rtl, setRtl] = React.useState(false)

  return (
    <div className="hextaui-resizable-glide-scope flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <Button
          size="sm"
          variant={rtl ? "default" : "outline"}
          className="h-8 text-xs"
          onClick={() => setRtl((v) => !v)}
        >
          {rtl ? "方向: RTL (已镜像)" : "方向: LTR"}
        </Button>
      </div>

      <div
        dir={rtl ? "rtl" : "ltr"}
        className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background"
      >
        {variant === "demo" && <DemoNestedShell />}
        {variant === "collapsible" && <DemoCollapsibleShell />}
        {variant === "size" && <DemoSizeReadoutShell />}
        {variant === "persist" && <DemoPersistShell />}
      </div>
    </div>
  )
}
