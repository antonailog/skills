// 来源: https://ui.shadcn.com/docs/components/radix/attachment | 许可证: MIT (shadcn-ui/ui)
// 移植说明: 保留 Radix(Slot) 与 Base UI(useRender) 双底座实现；将标题 shimmer 与 scroll-fade-x 封装为带 shadcn-attachment- 前缀的局部 CSS。

import { useEffect, useRef, useState } from "react"
import {
  AlertCircle,
  Download,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Loader2,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react"

import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentBaseTrigger,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
  type AttachmentState,
} from "./attachment"
import "./shadcn-attachment.css"

const TABS = [
  { key: "states", label: "五态流转" },
  { key: "sizes", label: "尺寸与方向" },
  { key: "group", label: "横向组 & 触发" },
] as const

type TabKey = (typeof TABS)[number]["key"]

function makeArtDataUri(bg1: string, bg2: string, accent: string, shape: "hills" | "grid" | "orb") {
  const inner =
    shape === "hills"
      ? `<circle cx="96" cy="36" r="16" fill="${accent}" opacity="0.9"/><path d="M0 90 Q36 58 72 80 T140 72 V140 H0Z" fill="#0f172a" opacity="0.35"/><path d="M0 108 Q50 84 96 102 T140 94 V140 H0Z" fill="#0f172a" opacity="0.55"/>`
      : shape === "grid"
        ? `<g stroke="#ffffff" stroke-opacity="0.22" stroke-width="1"><line x1="28" y1="0" x2="28" y2="140"/><line x1="56" y1="0" x2="56" y2="140"/><line x1="84" y1="0" x2="84" y2="140"/><line x1="112" y1="0" x2="112" y2="140"/><line x1="0" y1="35" x2="140" y2="35"/><line x1="0" y1="70" x2="140" y2="70"/><line x1="0" y1="105" x2="140" y2="105"/></g><rect x="26" y="34" width="88" height="72" rx="10" fill="${accent}" fill-opacity="0.88"/>`
        : `<circle cx="52" cy="56" r="34" fill="${accent}" opacity="0.85"/><circle cx="92" cy="88" r="26" fill="#ffffff" opacity="0.3"/>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs><rect width="140" height="140" fill="url(#g)"/>${inner}</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const IMG_COAST = makeArtDataUri("#38bdf8", "#1d4ed8", "#fde047", "hills")
const IMG_UI = makeArtDataUri("#6366f1", "#312e81", "#c4b5fd", "grid")
const IMG_ORB = makeArtDataUri("#f97316", "#be123c", "#fed7aa", "orb")

const STATE_META: Record<AttachmentState, { desc: string; label: string }> = {
  idle: { label: "idle", desc: "Waiting to upload · 1.8 MB" },
  uploading: { label: "uploading", desc: "Uploading… 64%" },
  processing: { label: "processing", desc: "Indexing pages…" },
  error: { label: "error", desc: "Upload failed · Retry" },
  done: { label: "done", desc: "PDF · 1.8 MB" },
}

const INITIAL_GROUP = [
  {
    id: "g1",
    kind: "image" as const,
    title: "coastline-hero.png",
    desc: "PNG · 2.4 MB",
    src: IMG_COAST,
    engine: "radix" as const,
  },
  {
    id: "g2",
    kind: "doc" as const,
    title: "architecture-rfc.pdf",
    desc: "PDF · 840 KB",
    engine: "base" as const,
  },
  {
    id: "g3",
    kind: "image" as const,
    title: "dashboard-grid.png",
    desc: "PNG · 1.6 MB",
    src: IMG_UI,
    engine: "radix" as const,
  },
  {
    id: "g4",
    kind: "code" as const,
    title: "attachment.tsx",
    desc: "TSX · 6.2 KB",
    engine: "base" as const,
  },
  {
    id: "g5",
    kind: "image" as const,
    title: "sunset-orb.webp",
    desc: "WEBP · 920 KB",
    src: IMG_ORB,
    engine: "radix" as const,
  },
]

export default function ShadcnAttachmentDemo() {
  const [tab, setTab] = useState<TabKey>("states")
  const [liveState, setLiveState] = useState<AttachmentState>("uploading")
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("horizontal")
  const [groupItems, setGroupItems] = useState(INITIAL_GROUP)
  const [eventLog, setEventLog] = useState<string>("点击整张卡片触发 AttachmentTrigger，点击右上/右侧按钮走独立 z-20 操作")
  const timersRef = useRef<number[]>([])

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }

  const runFlow = (shouldFail = false) => {
    clearTimers()
    setLiveState("idle")
    const t1 = window.setTimeout(() => setLiveState("uploading"), 550)
    const t2 = window.setTimeout(
      () => setLiveState(shouldFail ? "error" : "processing"),
      1800
    )
    timersRef.current.push(t1, t2)
    if (!shouldFail) {
      const t3 = window.setTimeout(() => setLiveState("done"), 3100)
      timersRef.current.push(t3)
    }
  }

  useEffect(() => {
    runFlow(false)
    return () => clearTimers()
  }, [])

  const removeGroupItem = (id: string, title: string) => {
    setGroupItems((prev) => prev.filter((item) => item.id !== id))
    setEventLog(`AttachmentAction: 移除了 ${title}（未触发卡片 Trigger）`)
  }

  return (
    <div className="shadcn-attachment-root mx-auto flex w-full max-w-[600px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={TABS} value={tab} onChange={setTab} />
        {tab === "states" && (
          <div className="flex items-center gap-1.5">
            <Button size="xs" variant="outline" onClick={() => runFlow(false)}>
              <RotateCcw className="size-3" />
              重放
            </Button>
            <Button size="xs" variant="outline" onClick={() => runFlow(true)}>
              模拟失败
            </Button>
          </div>
        )}
      </div>

      {tab === "states" && (
        <div className="flex flex-col gap-4 rounded-xl border bg-background p-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>实时流转演示（当前：{liveState}）</span>
              <span className="font-mono">data-state=&quot;{liveState}&quot;</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Attachment state={liveState} className="w-64">
                <AttachmentMedia variant="image">
                  <img src={IMG_COAST} alt="coastline-hero.png" />
                  {(liveState === "uploading" || liveState === "processing") && (
                    <Loader2
                      data-slot="spinner"
                      className="absolute size-4 animate-spin text-white drop-shadow"
                    />
                  )}
                </AttachmentMedia>
                <AttachmentContent>
                  <AttachmentTitle>coastline-hero.png</AttachmentTitle>
                  <AttachmentDescription>{STATE_META[liveState].desc}</AttachmentDescription>
                </AttachmentContent>
                <AttachmentActions>
                  {liveState === "error" ? (
                    <AttachmentAction aria-label="Retry" onClick={() => runFlow(false)}>
                      <RotateCcw />
                    </AttachmentAction>
                  ) : (
                    <AttachmentAction aria-label="Remove" onClick={() => setLiveState("idle")}>
                      <X />
                    </AttachmentAction>
                  )}
                </AttachmentActions>
              </Attachment>
            </div>
          </div>

          <div className="border-t pt-3">
            <div className="mb-2 text-xs text-muted-foreground">全部 5 种静态状态对照</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(["idle", "uploading", "processing", "error", "done"] as const).map((st) => (
                <Attachment key={st} state={st} className="w-full">
                  <AttachmentMedia>
                    {st === "uploading" || st === "processing" ? (
                      <Loader2 data-slot="spinner" className="animate-spin" />
                    ) : st === "error" ? (
                      <AlertCircle />
                    ) : (
                      <FileText />
                    )}
                  </AttachmentMedia>
                  <AttachmentContent>
                    <AttachmentTitle>
                      {st === "error" ? "broken-export.csv" : `report-${st}.pdf`}
                    </AttachmentTitle>
                    <AttachmentDescription>{STATE_META[st].desc}</AttachmentDescription>
                  </AttachmentContent>
                  <AttachmentActions>
                    {st === "error" ? (
                      <AttachmentAction aria-label="Retry" onClick={() => runFlow(false)}>
                        <RotateCcw />
                      </AttachmentAction>
                    ) : (
                      <AttachmentAction aria-label="Download" onClick={() => setLiveState(st)}>
                        <Download />
                      </AttachmentAction>
                    )}
                  </AttachmentActions>
                </Attachment>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "sizes" && (
        <div className="flex flex-col gap-4 rounded-xl border bg-background p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">方向切换：horizontal / vertical</span>
            <div className="flex gap-1.5">
              <Button
                size="xs"
                variant={orientation === "horizontal" ? "default" : "outline"}
                onClick={() => setOrientation("horizontal")}
              >
                horizontal
              </Button>
              <Button
                size="xs"
                variant={orientation === "vertical" ? "default" : "outline"}
                onClick={() => setOrientation("vertical")}
              >
                vertical
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-start gap-3">
            {(["default", "sm", "xs"] as const).map((sz) => (
              <div key={sz} className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] text-muted-foreground">size=&quot;{sz}&quot;</span>
                <Attachment size={sz} orientation={orientation}>
                  <AttachmentMedia variant={orientation === "vertical" ? "image" : "icon"}>
                    {orientation === "vertical" ? (
                      <img src={IMG_UI} alt="dashboard-grid.png" />
                    ) : (
                      <FileSpreadsheet />
                    )}
                  </AttachmentMedia>
                  <AttachmentContent>
                    <AttachmentTitle>q3-metrics-{sz}.xlsx</AttachmentTitle>
                    <AttachmentDescription>420 KB</AttachmentDescription>
                  </AttachmentContent>
                  <AttachmentActions>
                    <AttachmentAction
                      aria-label="Remove"
                      className={
                        orientation === "vertical"
                          ? "bg-background/80 backdrop-blur-xs hover:bg-background"
                          : undefined
                      }
                    >
                      <X />
                    </AttachmentAction>
                  </AttachmentActions>
                </Attachment>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "group" && (
        <div className="flex flex-col gap-3 rounded-xl border bg-background p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              AttachmentGroup（横向 snap 滚动 + 边缘渐隐 + Radix/Base UI 双 Trigger）
            </span>
            {groupItems.length < INITIAL_GROUP.length && (
              <Button size="xs" variant="outline" onClick={() => setGroupItems(INITIAL_GROUP)}>
                恢复全部
              </Button>
            )}
          </div>

          <AttachmentGroup>
            {groupItems.map((item) => {
              const Trigger =
                item.engine === "radix" ? AttachmentTrigger : AttachmentBaseTrigger
              return (
                <Attachment key={item.id} orientation="vertical" size="default">
                  <Trigger
                    aria-label={`Preview ${item.title}`}
                    onClick={() =>
                      setEventLog(
                        `AttachmentTrigger (${item.engine}): 预览 ${item.title} (${item.desc})`
                      )
                    }
                  />
                  <AttachmentMedia variant={item.kind === "image" ? "image" : "icon"}>
                    {item.kind === "image" ? (
                      <img src={item.src} alt={item.title} />
                    ) : item.kind === "code" ? (
                      <FileCode2 />
                    ) : (
                      <FileText />
                    )}
                  </AttachmentMedia>
                  <AttachmentContent>
                    <AttachmentTitle>{item.title}</AttachmentTitle>
                    <AttachmentDescription>{item.desc}</AttachmentDescription>
                  </AttachmentContent>
                  <AttachmentActions>
                    <AttachmentAction
                      aria-label={`Remove ${item.title}`}
                      className="bg-background/80 backdrop-blur-xs hover:bg-background"
                      onClick={() => removeGroupItem(item.id, item.title)}
                    >
                      <X />
                    </AttachmentAction>
                  </AttachmentActions>
                </Attachment>
              )
            })}
          </AttachmentGroup>

          <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            <Sparkles className="size-3.5 shrink-0 text-foreground" />
            <span className="truncate">{eventLog}</span>
          </div>
        </div>
      )}
    </div>
  )
}
