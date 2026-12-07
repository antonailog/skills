// 来源: https://hextaui.com/docs/attachment | 许可证: MIT (preetsuthar17/HextaUI 开源免费仓，保留 hextaui- 前缀)
// 移植说明: 保留 Base UI (useRender / mergeProps / Progress) 与 Web Animations FLIP/离场幽灵动效；内嵌精简版 AspectRatio / Progress / ScrollArea / motion 依赖。

import * as React from "react"
import {
  IconAlertTriangle,
  IconFileSpreadsheet,
  IconFileText,
  IconRefresh,
  IconTable,
  IconX,
} from "@tabler/icons-react"

import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
  type AttachmentState,
} from "./attachment"
import "./hextaui-attachment.css"

const TABS = [
  { key: "upload", label: "上传流演示" },
  { key: "details", label: "保后缀截断 & 破图回退" },
  { key: "variants", label: "尺寸 / 方向 / RTL" },
] as const

type TabKey = (typeof TABS)[number]["key"]

const descriptions: Record<AttachmentState, string> = {
  idle: "Ready to upload",
  uploading: "Uploading…",
  processing: "Processing",
  error: "Upload failed · connection lost",
  done: "CSV · 840 KB",
}

function makeThumbSvg(c1: string, c2: string, accent: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><circle cx="82" cy="34" r="14" fill="${accent}" opacity="0.9"/><path d="M0 84 Q34 56 68 76 T120 68 V120 H0Z" fill="#0f172a" opacity="0.42"/></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const VALID_IMG_1 = makeThumbSvg("#0ea5e9", "#1d4ed8", "#fde047")
const VALID_IMG_2 = makeThumbSvg("#10b981", "#065f46", "#a7f3d0")
const BROKEN_IMG = "data:image/png;base64,not-a-valid-image"

const INITIAL_GROUP = [
  {
    id: "h1",
    name: "sales-dashboard.pdf",
    desc: "PDF · 2.4 MB",
    kind: "doc" as const,
  },
  {
    id: "h2",
    name: "nordic-coastline-raw.png",
    desc: "PNG · 3.1 MB",
    kind: "image" as const,
    src: VALID_IMG_1,
  },
  {
    id: "h3",
    name: "corrupted-scan-upload.jpg",
    desc: "破图自动回退为图标",
    kind: "image" as const,
    src: BROKEN_IMG,
  },
  {
    id: "h4",
    name: "emerald-forest-banner.webp",
    desc: "WEBP · 1.5 MB",
    kind: "image" as const,
    src: VALID_IMG_2,
  },
]

export default function HextauiAttachmentDemo() {
  const [tab, setTab] = React.useState<TabKey>("upload")
  const [state, setState] = React.useState<AttachmentState>("uploading")
  const [progress, setProgress] = React.useState(36)
  const [group, setGroup] = React.useState(INITIAL_GROUP)
  const [clickedInfo, setClickedInfo] = React.useState(
    "点击整卡触发 AttachmentTrigger；点 × 观察 FLIP 平移 + 幽灵淡出动画"
  )
  const [orientation, setOrientation] = React.useState<"horizontal" | "vertical">("horizontal")
  const [rtl, setRtl] = React.useState(false)

  const timerRef = React.useRef<number | undefined>(undefined)
  const finishTimerRef = React.useRef<number | undefined>(undefined)

  const clearTimers = () => {
    if (timerRef.current !== undefined) window.clearInterval(timerRef.current)
    if (finishTimerRef.current !== undefined) window.clearTimeout(finishTimerRef.current)
  }

  const startUpload = (fail: boolean) => {
    clearTimers()
    setState("uploading")
    setProgress(0)
    let value = 0
    timerRef.current = window.setInterval(() => {
      value += 12
      if (fail && value >= 60) {
        clearTimers()
        setProgress(60)
        setState("error")
        return
      }
      if (value >= 100) {
        clearTimers()
        setProgress(100)
        setState("processing")
        finishTimerRef.current = window.setTimeout(() => setState("done"), 900)
        return
      }
      setProgress(value)
    }, 240)
  }

  React.useEffect(() => {
    startUpload(false)
    return () => clearTimers()
  }, [])

  return (
    <div className="hextaui-attachment-root mx-auto flex w-full max-w-[600px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={TABS} value={tab} onChange={setTab} />
      </div>

      {tab === "upload" && (
        <div className="flex flex-col items-start gap-4 rounded-xl border bg-background p-4">
          <div className="flex w-full flex-wrap items-center gap-3">
            <Attachment state={state} progress={progress} className="w-64">
              <AttachmentMedia>
                {state === "error" ? <IconAlertTriangle /> : <IconTable />}
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>customers-2026.csv</AttachmentTitle>
                <AttachmentDescription>
                  {state === "uploading"
                    ? `Uploading… ${progress}%`
                    : descriptions[state]}
                </AttachmentDescription>
              </AttachmentContent>
              {state === "error" && (
                <AttachmentActions>
                  <AttachmentAction
                    aria-label="Retry upload"
                    onClick={() => startUpload(false)}
                  >
                    <IconRefresh />
                  </AttachmentAction>
                </AttachmentActions>
              )}
            </Attachment>

            <Attachment state="idle" className="w-56">
              <AttachmentMedia>
                <IconFileText />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>sales-dashboard.pdf</AttachmentTitle>
                <AttachmentDescription>Idle · dashed border</AttachmentDescription>
              </AttachmentContent>
            </Attachment>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => startUpload(false)}>
              Start upload
            </Button>
            <Button size="sm" variant="outline" onClick={() => startUpload(true)}>
              Upload that fails
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                clearTimers()
                setProgress(0)
                setState("idle")
              }}
            >
              Reset idle
            </Button>
          </div>
        </div>
      )}

      {tab === "details" && (
        <div className="flex flex-col gap-4 rounded-xl border bg-background p-4">
          <div className="flex flex-col gap-2">
            <span className="text-xs text-muted-foreground">
              保后缀智能截断（窄容器里长文件名省略中间段，永远保留扩展名）
            </span>
            <div className="flex flex-wrap gap-2.5">
              <Attachment className="w-56">
                <AttachmentMedia>
                  <IconFileSpreadsheet />
                </AttachmentMedia>
                <AttachmentContent>
                  <AttachmentTitle>
                    quarterly-enterprise-revenue-reconciliation-final-2026.xlsx
                  </AttachmentTitle>
                  <AttachmentDescription>XLSX · 4.6 MB</AttachmentDescription>
                </AttachmentContent>
              </Attachment>
              <Attachment className="w-56">
                <AttachmentMedia variant="image">
                  <img src={BROKEN_IMG} alt="broken-image-demo.png" />
                </AttachmentMedia>
                <AttachmentContent>
                  <AttachmentTitle>corrupted-hero-snapshot.png</AttachmentTitle>
                  <AttachmentDescription>破图自动回退为 IconPhotoOff</AttachmentDescription>
                </AttachmentContent>
              </Attachment>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t pt-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">
                AttachmentGroup（移除触发 FLIP 补位 + 幽灵缩放淡出）
              </span>
              {group.length < INITIAL_GROUP.length && (
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => setGroup(INITIAL_GROUP)}
                >
                  恢复全部
                </Button>
              )}
            </div>

            <AttachmentGroup>
              {group.map((item) => (
                <Attachment key={item.id} className="w-52">
                  <AttachmentTrigger
                    aria-label={`Open ${item.name}`}
                    onClick={() =>
                      setClickedInfo(`AttachmentTrigger: 打开 ${item.name}`)
                    }
                  />
                  <AttachmentMedia variant={item.kind === "image" ? "image" : "icon"}>
                    {item.kind === "image" ? (
                      <img src={item.src} alt={item.name} />
                    ) : (
                      <IconFileText />
                    )}
                  </AttachmentMedia>
                  <AttachmentContent>
                    <AttachmentTitle>{item.name}</AttachmentTitle>
                    <AttachmentDescription>{item.desc}</AttachmentDescription>
                  </AttachmentContent>
                  <AttachmentActions>
                    <AttachmentAction
                      aria-label={`Remove ${item.name}`}
                      onClick={() => {
                        setGroup((prev) => prev.filter((x) => x.id !== item.id))
                        setClickedInfo(`AttachmentAction: 移除了 ${item.name}`)
                      }}
                    >
                      <IconX />
                    </AttachmentAction>
                  </AttachmentActions>
                </Attachment>
              ))}
            </AttachmentGroup>

            <p className="rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground">
              {clickedInfo}
            </p>
          </div>
        </div>
      )}

      {tab === "variants" && (
        <div
          dir={rtl ? "rtl" : "ltr"}
          className="flex flex-col gap-4 rounded-xl border bg-background p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2" dir="ltr">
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
            <Button
              size="xs"
              variant={rtl ? "default" : "outline"}
              onClick={() => setRtl((v) => !v)}
            >
              方向：{rtl ? "RTL (从右到左)" : "LTR (从左到右)"}
            </Button>
          </div>

          <div className="flex flex-wrap items-start gap-3">
            {(["default", "sm", "xs"] as const).map((sz) => (
              <div key={sz} className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] text-muted-foreground" dir="ltr">
                  size=&quot;{sz}&quot;
                </span>
                <Attachment size={sz} orientation={orientation}>
                  <AttachmentMedia variant={orientation === "vertical" ? "image" : "icon"}>
                    {orientation === "vertical" ? (
                      <img src={VALID_IMG_1} alt={`coast-${sz}.png`} />
                    ) : (
                      <IconFileText />
                    )}
                  </AttachmentMedia>
                  <AttachmentContent>
                    <AttachmentTitle>
                      {rtl
                        ? "تقرير-الربع-الثالث-2026.pdf"
                        : `annual-roadmap-summary-${sz}.pdf`}
                    </AttachmentTitle>
                    <AttachmentDescription>PDF · 2.4 MB</AttachmentDescription>
                  </AttachmentContent>
                  <AttachmentActions>
                    <AttachmentAction aria-label="Remove">
                      <IconX />
                    </AttachmentAction>
                  </AttachmentActions>
                </Attachment>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
