// 来源：https://elements.ai-sdk.dev/components/prompt-input （vercel/ai-elements packages/examples/src/prompt-input*.tsx） · 许可证：Apache-2.0
import { VariantTabs } from "@/lib/variant-tabs";
import { memo, useCallback, useEffect, useRef, useState } from "react"
import { AtSignIcon, CheckIcon, FilesIcon, GlobeIcon, ImageIcon, MicIcon, PaperclipIcon, RulerIcon } from "lucide-react"
import { Button } from "@/ui/button"
import { TooltipProvider } from "@/ui/tooltip"
import { cn } from "@/lib/utils"
import type { AttachmentData } from "./attachments"
import { Attachment, AttachmentInfo, AttachmentPreview, AttachmentRemove, Attachments } from "./attachments"
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorEmpty,
  ModelSelectorGroup,
  ModelSelectorInput,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorLogo,
  ModelSelectorLogoGroup,
  ModelSelectorName,
  ModelSelectorTrigger,
} from "./model-selector"
import type { PromptInputMessage } from "./prompt-input"
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionAddScreenshot,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputBody,
  PromptInputButton,
  PromptInputCommand,
  PromptInputCommandEmpty,
  PromptInputCommandGroup,
  PromptInputCommandInput,
  PromptInputCommandItem,
  PromptInputCommandList,
  PromptInputCommandSeparator,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputHoverCard,
  PromptInputHoverCardContent,
  PromptInputHoverCardTrigger,
  PromptInputProvider,
  PromptInputSubmit,
  PromptInputTab,
  PromptInputTabBody,
  PromptInputTabItem,
  PromptInputTabLabel,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInputAttachments,
  usePromptInputReferencedSources,
} from "./prompt-input"
import type { ChatStatus, SourceDocumentUIPart } from "./ai-types"

const models = [
  { chef: "OpenAI", chefSlug: "openai", id: "gpt-4o", name: "GPT-4o", providers: ["openai", "azure"] },
  { chef: "OpenAI", chefSlug: "openai", id: "gpt-4o-mini", name: "GPT-4o Mini", providers: ["openai", "azure"] },
  {
    chef: "Anthropic",
    chefSlug: "anthropic",
    id: "claude-opus-4-20250514",
    name: "Claude 4 Opus",
    providers: ["anthropic", "azure", "google", "amazon-bedrock"],
  },
  {
    chef: "Anthropic",
    chefSlug: "anthropic",
    id: "claude-sonnet-4-20250514",
    name: "Claude 4 Sonnet",
    providers: ["anthropic", "azure", "google", "amazon-bedrock"],
  },
  { chef: "Google", chefSlug: "google", id: "gemini-2.0-flash-exp", name: "Gemini 2.0 Flash", providers: ["google"] },
]

// 原示例：200ms 后 submitted→streaming，2000ms 后回到 ready；这里按任务要求拉到 3 秒，并接上停止
const SUBMITTING_TIMEOUT = 200
const STREAMING_TIMEOUT = 3000

function useFakeStatus() {
  const [status, setStatus] = useState<ChatStatus>("ready")
  const timers = useRef<number[]>([])
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }
  useEffect(() => clear, [])
  const handleSubmit = useCallback((message: PromptInputMessage) => {
    const hasText = Boolean(message.text)
    const hasAttachments = Boolean(message.files?.length)
    if (!(hasText || hasAttachments)) return
    clear()
    setStatus("submitted")
    timers.current.push(window.setTimeout(() => setStatus("streaming"), SUBMITTING_TIMEOUT))
    timers.current.push(window.setTimeout(() => setStatus("ready"), STREAMING_TIMEOUT))
  }, [])
  const stop = useCallback(() => {
    clear()
    setStatus("ready")
  }, [])
  return { status, handleSubmit, stop }
}

const AttachmentItem = memo(({ attachment, onRemove }: { attachment: AttachmentData; onRemove: (id: string) => void }) => {
  const handleRemove = useCallback(() => onRemove(attachment.id), [onRemove, attachment.id])
  return (
    <Attachment data={attachment} key={attachment.id} onRemove={handleRemove}>
      <AttachmentPreview />
      <AttachmentRemove />
    </Attachment>
  )
})
AttachmentItem.displayName = "AttachmentItem"

const SourceItem = memo(({ source, onRemove }: { source: AttachmentData; onRemove: (id: string) => void }) => {
  const handleRemove = useCallback(() => onRemove(source.id), [onRemove, source.id])
  return (
    <Attachment data={source} key={source.id} onRemove={handleRemove}>
      <AttachmentPreview />
      <AttachmentInfo />
      <AttachmentRemove />
    </Attachment>
  )
})
SourceItem.displayName = "SourceItem"

const ModelItem = memo(
  ({ m, selectedModel, onSelect }: { m: (typeof models)[0]; selectedModel: string; onSelect: (id: string) => void }) => {
    const handleSelect = useCallback(() => onSelect(m.id), [onSelect, m.id])
    return (
      <ModelSelectorItem key={m.id} onSelect={handleSelect} value={m.id}>
        <ModelSelectorLogo provider={m.chefSlug} />
        <ModelSelectorName>{m.name}</ModelSelectorName>
        <ModelSelectorLogoGroup>
          {m.providers.map((provider) => (
            <ModelSelectorLogo key={provider} provider={provider} />
          ))}
        </ModelSelectorLogoGroup>
        {selectedModel === m.id ? <CheckIcon className="ml-auto size-4" /> : <div className="ml-auto size-4" />}
      </ModelSelectorItem>
    )
  },
)
ModelItem.displayName = "ModelItem"

const PromptInputAttachmentsDisplay = () => {
  const attachments = usePromptInputAttachments()
  const handleRemove = useCallback((id: string) => attachments.remove(id), [attachments])
  if (attachments.files.length === 0) return null
  return (
    <Attachments variant="inline">
      {attachments.files.map((attachment) => (
        <AttachmentItem attachment={attachment} key={attachment.id} onRemove={handleRemove} />
      ))}
    </Attachments>
  )
}

function ModelPicker() {
  const [model, setModel] = useState<string>(models[0].id)
  const [modelSelectorOpen, setModelSelectorOpen] = useState(false)
  const selectedModelData = models.find((m) => m.id === model)
  const handleModelSelect = useCallback((id: string) => {
    setModel(id)
    setModelSelectorOpen(false)
  }, [])
  return (
    <ModelSelector onOpenChange={setModelSelectorOpen} open={modelSelectorOpen}>
      <ModelSelectorTrigger asChild>
        <PromptInputButton>
          {selectedModelData?.chefSlug && <ModelSelectorLogo provider={selectedModelData.chefSlug} />}
          {selectedModelData?.name && <ModelSelectorName>{selectedModelData.name}</ModelSelectorName>}
        </PromptInputButton>
      </ModelSelectorTrigger>
      <ModelSelectorContent>
        <ModelSelectorInput placeholder="Search models..." />
        <ModelSelectorList>
          <ModelSelectorEmpty>No models found.</ModelSelectorEmpty>
          {["OpenAI", "Anthropic", "Google"].map((chef) => (
            <ModelSelectorGroup heading={chef} key={chef}>
              {models
                .filter((m) => m.chef === chef)
                .map((m) => (
                  <ModelItem key={m.id} m={m} onSelect={handleModelSelect} selectedModel={model} />
                ))}
            </ModelSelectorGroup>
          ))}
        </ModelSelectorList>
      </ModelSelectorContent>
    </ModelSelector>
  )
}

/* ---------- packages/examples/src/prompt-input.tsx ---------- */

const DefaultExample = () => {
  const { status, handleSubmit, stop } = useFakeStatus()
  return (
    <div className="size-full">
      <PromptInputProvider>
        <PromptInput globalDrop multiple onSubmit={handleSubmit}>
          <PromptInputAttachmentsDisplay />
          <PromptInputBody>
            <PromptInputTextarea />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputActionMenu>
                <PromptInputActionMenuTrigger />
                <PromptInputActionMenuContent>
                  <PromptInputActionAddAttachments />
                  <PromptInputActionAddScreenshot />
                </PromptInputActionMenuContent>
              </PromptInputActionMenu>
              <PromptInputButton>
                <GlobeIcon size={16} />
                <span>Search</span>
              </PromptInputButton>
              <ModelPicker />
            </PromptInputTools>
            <PromptInputSubmit status={status} onStop={stop} />
          </PromptInputFooter>
        </PromptInput>
      </PromptInputProvider>
    </div>
  )
}

/* ---------- packages/examples/src/prompt-input-cursor.tsx ---------- */

const sampleSources: SourceDocumentUIPart[] = [
  { filename: "packages/elements/src", mediaType: "text/plain", sourceId: "1", title: "prompt-input.tsx", type: "source-document" },
  { filename: "apps/test/app/examples", mediaType: "text/plain", sourceId: "2", title: "queue.tsx", type: "source-document" },
  { filename: "packages/elements/src", mediaType: "text/plain", sourceId: "3", title: "queue.tsx", type: "source-document" },
]

const sampleTabs = {
  active: [{ path: "packages/elements/src/task-queue-panel.tsx" }],
  recents: [
    { path: "apps/test/app/examples/task-queue-panel.tsx" },
    { path: "apps/test/app/page.tsx" },
    { path: "packages/elements/src/task.tsx" },
    { path: "apps/test/app/examples/prompt-input.tsx" },
    { path: "packages/elements/src/queue.tsx" },
    { path: "apps/test/app/examples/queue.tsx" },
  ],
}

const SourceCommandItem = memo(
  ({ source, onAdd }: { source: SourceDocumentUIPart; onAdd: (source: SourceDocumentUIPart) => void }) => {
    const handleSelect = useCallback(() => onAdd(source), [onAdd, source])
    return (
      <PromptInputCommandItem key={`${source.filename}-${source.title}`} onSelect={handleSelect}>
        <GlobeIcon className="text-primary" />
        <div className="flex flex-col">
          <span className="font-medium text-sm">{source.title}</span>
          <span className="text-muted-foreground text-xs">{source.filename}</span>
        </div>
      </PromptInputCommandItem>
    )
  },
)
SourceCommandItem.displayName = "SourceCommandItem"

const PromptInputReferencedSourcesDisplay = () => {
  const refs = usePromptInputReferencedSources()
  const handleRemove = useCallback((id: string) => refs.remove(id), [refs])
  if (refs.sources.length === 0) return null
  return (
    <Attachments variant="inline">
      {refs.sources.map((source) => (
        <SourceItem key={source.id} onRemove={handleRemove} source={source as AttachmentData} />
      ))}
    </Attachments>
  )
}

const SampleFilesMenu = () => {
  const refs = usePromptInputReferencedSources()
  const handleAdd = useCallback((source: SourceDocumentUIPart) => refs.add(source), [refs])
  return (
    <PromptInputCommand>
      <PromptInputCommandInput className="border-none focus-visible:ring-0" placeholder="Add files, folders, docs..." />
      <PromptInputCommandList>
        <PromptInputCommandEmpty className="p-3 text-muted-foreground text-sm">No results found.</PromptInputCommandEmpty>
        <PromptInputCommandGroup heading="Added">
          <PromptInputCommandItem>
            <GlobeIcon />
            <span>Active Tabs</span>
            <span className="ml-auto text-muted-foreground">✓</span>
          </PromptInputCommandItem>
        </PromptInputCommandGroup>
        <PromptInputCommandSeparator />
        <PromptInputCommandGroup heading="Other Files">
          {sampleSources
            .filter((source) => !refs.sources.some((s) => s.title === source.title && s.filename === source.filename))
            .map((source) => (
              <SourceCommandItem key={`${source.filename}-${source.title}`} onAdd={handleAdd} source={source} />
            ))}
        </PromptInputCommandGroup>
      </PromptInputCommandList>
    </PromptInputCommand>
  )
}

const CursorExample = () => {
  const { status, handleSubmit, stop } = useFakeStatus()
  return (
    <div className="flex size-full flex-col justify-end">
      <PromptInputProvider>
        <PromptInput globalDrop multiple onSubmit={handleSubmit}>
          <PromptInputHeader>
            <PromptInputHoverCard>
              <PromptInputHoverCardTrigger>
                <PromptInputButton className="h-8!" size="icon-sm" variant="outline">
                  <AtSignIcon className="text-muted-foreground" size={12} />
                </PromptInputButton>
              </PromptInputHoverCardTrigger>
              <PromptInputHoverCardContent className="w-[400px] p-0">
                <SampleFilesMenu />
              </PromptInputHoverCardContent>
            </PromptInputHoverCard>
            <PromptInputHoverCard>
              <PromptInputHoverCardTrigger>
                <PromptInputButton size="sm" variant="outline">
                  <RulerIcon className="text-muted-foreground" size={12} />
                  <span>1</span>
                </PromptInputButton>
              </PromptInputHoverCardTrigger>
              <PromptInputHoverCardContent className="divide-y overflow-hidden p-0">
                <div className="space-y-2 p-3">
                  <p className="font-medium text-muted-foreground text-sm">Attached Project Rules</p>
                  <p className="ml-4 text-muted-foreground text-sm">Always Apply:</p>
                  <p className="ml-8 text-sm">ultracite.mdc</p>
                </div>
                {/* 原作 bg-sidebar；本工程主题没有 sidebar 色，用 muted 代替 */}
                <p className="bg-muted px-4 py-3 text-muted-foreground text-sm">Click to manage</p>
              </PromptInputHoverCardContent>
            </PromptInputHoverCard>
            <PromptInputHoverCard>
              <PromptInputHoverCardTrigger>
                <PromptInputButton size="sm" variant="outline">
                  <FilesIcon className="text-muted-foreground" size={12} />
                  <span>1 Tab</span>
                </PromptInputButton>
              </PromptInputHoverCardTrigger>
              <PromptInputHoverCardContent className="w-[300px] space-y-4 px-0 py-3">
                <PromptInputTab>
                  <PromptInputTabLabel>Active Tabs</PromptInputTabLabel>
                  <PromptInputTabBody>
                    {sampleTabs.active.map((tab) => (
                      <PromptInputTabItem key={tab.path}>
                        <GlobeIcon className="text-primary" size={16} />
                        <span className="truncate" dir="rtl">
                          {tab.path}
                        </span>
                      </PromptInputTabItem>
                    ))}
                  </PromptInputTabBody>
                </PromptInputTab>
                <PromptInputTab>
                  <PromptInputTabLabel>Recents</PromptInputTabLabel>
                  <PromptInputTabBody>
                    {sampleTabs.recents.map((tab) => (
                      <PromptInputTabItem key={tab.path}>
                        <GlobeIcon className="text-primary" size={16} />
                        <span className="truncate" dir="rtl">
                          {tab.path}
                        </span>
                      </PromptInputTabItem>
                    ))}
                  </PromptInputTabBody>
                </PromptInputTab>
                <div className="border-t px-3 pt-2 text-muted-foreground text-xs">Only file paths are included</div>
              </PromptInputHoverCardContent>
            </PromptInputHoverCard>
            <PromptInputAttachmentsDisplay />
            <PromptInputReferencedSourcesDisplay />
          </PromptInputHeader>
          <PromptInputBody>
            <PromptInputTextarea placeholder="Plan, search, build anything" />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              <ModelPicker />
            </PromptInputTools>
            <div className="flex items-center gap-2">
              <CursorImageButton />
              <PromptInputSubmit className="!h-8" status={status} onStop={stop} />
            </div>
          </PromptInputFooter>
        </PromptInput>
      </PromptInputProvider>
    </div>
  )
}

/** 原作的图片按钮没绑事件；这里接上本地选文件，方便试附件标签 */
function CursorImageButton() {
  const attachments = usePromptInputAttachments()
  return (
    <Button size="icon-sm" variant="ghost" type="button" onClick={() => attachments.openFileDialog()}>
      <ImageIcon className="text-muted-foreground" size={16} />
    </Button>
  )
}

/* ---------- packages/examples/src/prompt-input-tooltip.tsx ---------- */

const TooltipExample = () => {
  const { status, handleSubmit, stop } = useFakeStatus()
  return (
    <PromptInput onSubmit={handleSubmit}>
      <PromptInputBody>
        <PromptInputTextarea />
      </PromptInputBody>
      <PromptInputFooter>
        <PromptInputTools>
          <PromptInputButton tooltip="Attach files">
            <PaperclipIcon size={16} />
          </PromptInputButton>
          <PromptInputButton tooltip={{ content: "Search the web", shortcut: "⌘K" }}>
            <GlobeIcon size={16} />
          </PromptInputButton>
          <PromptInputButton tooltip={{ content: "Voice input", shortcut: "⌘M", side: "bottom" }}>
            <MicIcon size={16} />
          </PromptInputButton>
        </PromptInputTools>
        <PromptInputSubmit status={status} onStop={stop} />
      </PromptInputFooter>
    </PromptInput>
  )
}

const VARIANTS = [
  { key: "default", label: "默认", C: DefaultExample },
  { key: "cursor", label: "Cursor 风格", C: CursorExample },
  { key: "tooltip", label: "按钮提示", C: TooltipExample },
]

export default function Demo() {
  const [v, setV] = useState(VARIANTS[0].key)
  const Current = VARIANTS.find((x) => x.key === v)!.C
  return (
    <TooltipProvider>
      <div className="flex w-full flex-col gap-3">
        <VariantTabs items={VARIANTS} value={v} onChange={setV} />
        <Current key={v} />
      </div>
    </TooltipProvider>
  )
}
