// 来源：https://github.com/LocalMode-AI/LocalMode/blob/main/apps/ui/registry/localmode/local-first/model-selector/model-selector.tsx（MIT）
// 移植：model-selector.tsx 原样照搬（只改 cn 的路径、去掉 'use client'）；Demo 照原作 model-selector-demo.tsx 的两套目录切换和 Last action，
// 原作面板是常驻的，这里按候选页要求放进输入框旁边的触发按钮弹层里，选中后按钮名字跟着变、弹层收起；
// @localmode/react 的 useCapabilities 没装，WebGPU 支持改成一个开关；下载 / 删缓存原作只往外报事件，这里用本地计时器模拟（进行中转圈，Last action 里走进度）
import { useEffect, useRef, useState } from "react"
import { ChevronDown, Cpu, Send } from "lucide-react"

import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover"
import { Switch } from "@/ui/switch"

import { ModelSelector, type SelectableModel } from "./model-selector"

const FULL_MODELS: SelectableModel[] = [
  { id: "llama-3.2-1b", name: "Llama 3.2 1B", backend: "webgpu", category: "Chat", size: "1.2 GB", tools: true, cached: true },
  { id: "qwen3-0.6b", name: "Qwen3 0.6B", backend: "litert", category: "Chat", size: "0.6 GB", tools: true },
  { id: "gemma-4-e2b", name: "Gemma 4 E2B", backend: "webgpu", category: "Vision", size: "2.4 GB", vision: true },
  { id: "bge-small", name: "bge-small-en-v1.5", backend: "onnx", category: "Embedding", size: "34 MB", cached: true },
  { id: "whisper-base", name: "Whisper Base", backend: "wasm", category: "Speech", size: "74 MB" },
]

// A single-backend CLIP catalog — the selector hides the backend-filter row
// entirely instead of showing three disabled zero-count chips.
const CLIP_MODELS: SelectableModel[] = [
  { id: "clip-vit", name: "CLIP ViT-B/32", backend: "onnx", category: "Multimodal", size: "340 MB", cached: true },
  { id: "siglip", name: "SigLIP Base", backend: "onnx", category: "Multimodal", size: "812 MB" },
]

export default function LocalModeModelSelectorDemo() {
  const [catalog, setCatalog] = useState<"full" | "clip">("full")
  const [selectedId, setSelectedId] = useState("bge-small")
  const [lastAction, setLastAction] = useState<string | null>(null)
  const [hasWebGPU, setHasWebGPU] = useState(true)
  const [open, setOpen] = useState(false)
  // 模拟缓存：哪些模型已下载
  const [cached, setCached] = useState<Set<string>>(
    () => new Set([...FULL_MODELS, ...CLIP_MODELS].filter((m) => m.cached).map((m) => m.id)),
  )
  const [busyIds, setBusyIds] = useState<Set<string>>(() => new Set())
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach((t) => window.clearInterval(t)), [])

  const base = catalog === "full" ? FULL_MODELS : CLIP_MODELS
  const models = base.map((m) => ({ ...m, cached: cached.has(m.id) }))
  const selected = models.find((m) => m.id === selectedId)

  const setBusy = (id: string, busy: boolean) =>
    setBusyIds((prev) => {
      const next = new Set(prev)
      if (busy) next.add(id)
      else next.delete(id)
      return next
    })

  const download = (id: string) => {
    setBusy(id, true)
    let pct = 0
    setLastAction(`download ${id} · 0%`)
    const t = window.setInterval(() => {
      pct = Math.min(100, pct + 8 + Math.round(Math.random() * 10))
      if (pct >= 100) {
        window.clearInterval(t)
        setBusy(id, false)
        setCached((prev) => new Set(prev).add(id))
        setLastAction(`download ${id} · done, cached`)
      } else {
        setLastAction(`download ${id} · ${pct}%`)
      }
    }, 220)
    timers.current.push(t)
  }

  const remove = (id: string) => {
    setBusy(id, true)
    setLastAction(`delete ${id} · evicting…`)
    const t = window.setTimeout(() => {
      setBusy(id, false)
      setCached((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      setLastAction(`delete ${id} · removed from cache`)
    }, 900)
    timers.current.push(t)
  }

  return (
    <div className="flex h-[37rem] w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Catalog" className="inline-flex w-fit rounded-lg border border-border bg-muted p-1 text-sm">
          <button
            type="button"
            aria-pressed={catalog === "full"}
            onClick={() => {
              setCatalog("full")
              setSelectedId("bge-small")
            }}
            className={catalog === "full" ? "rounded-md bg-background px-3 py-1 font-medium shadow-sm" : "px-3 py-1 text-muted-foreground"}
          >
            Multi-backend
          </button>
          <button
            type="button"
            aria-pressed={catalog === "clip"}
            onClick={() => {
              setCatalog("clip")
              setSelectedId("clip-vit")
            }}
            className={catalog === "clip" ? "rounded-md bg-background px-3 py-1 font-medium shadow-sm" : "px-3 py-1 text-muted-foreground"}
          >
            CLIP (single backend)
          </button>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          <Switch checked={hasWebGPU} onCheckedChange={setHasWebGPU} aria-label="Device supports WebGPU" />
          WebGPU
        </label>
      </div>

      <p className={cn("-mb-1 px-1 text-xs text-muted-foreground", !lastAction && "invisible")}>Last action: {lastAction ?? "—"}</p>

      {/* 简单输入框：模型按钮放在左下角 */}
      <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-2 shadow-xs">
        <textarea
          rows={2}
          placeholder="Ask the local model…"
          className="w-full resize-none bg-transparent px-2 py-1 text-sm outline-none placeholder:text-muted-foreground"
        />
        <div className="flex items-center justify-between">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="inline-flex h-8 max-w-60 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-foreground hover:bg-accent data-[state=open]:bg-accent"
              >
                <Cpu className="size-4 shrink-0 text-muted-foreground" />
                <span className="truncate">{selected?.name ?? "Select model"}</span>
                <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              sideOffset={6}
              onOpenAutoFocus={(e) => e.preventDefault()}
              className="w-[min(28rem,calc(100vw-2rem))] border-0 bg-transparent p-0 shadow-none"
            >
              <ModelSelector
                className="shadow-lg"
                models={models}
                selectedId={selectedId}
                hasWebGPU={hasWebGPU}
                busyIds={busyIds}
                onSelect={(id) => {
                  setSelectedId(id)
                  setLastAction(`selected ${id}`)
                  setOpen(false)
                }}
                onDownload={download}
                onDelete={remove}
              />
            </PopoverContent>
          </Popover>
          <button
            type="button"
            aria-label="Send"
            className="inline-flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground"
          >
            <Send className="size-4" />
          </button>
        </div>
      </div>

    </div>
  )
}
