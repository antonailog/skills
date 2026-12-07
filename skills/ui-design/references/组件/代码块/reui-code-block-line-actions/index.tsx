// 来源：https://reui.io/components/code-block （keenthemes/reui，MIT）
// 移植：shiki 每种语言一个懒加载块 → 静态引入 tsx / bash / json（typescript 走 tsx 语法）；Button、ScrollArea 用本工程 @/ui，badge 复制精简版。
// 切换条：「诊断 + 行动作」= 官方 c-code-block-11、「基础」= c-code-block-1、「长文件展开」= c-code-block-10，代码原样；
// 「代码折叠」「流式」对应的官方示例（c-code-block-23、c-code-block-3）是 Pro 没拉到，
// 这里按文档描述用本体的 foldable / useCodeBlockFolding、streaming 属性自己搭的演示，外观是本体的，示例外壳不是原作
import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"
import { ScrollArea, ScrollBar } from "@/ui/scroll-area"
import { cn } from "@/lib/utils"
import { Badge } from "./badge"
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockExpandButton,
  CodeBlockHeader,
  CodeBlockLanguage,
  CodeBlockLineActions,
  CodeBlockTitle,
  useCodeBlockConfig,
  useCodeBlockFolding,
} from "./code-block"
import "./reui.css"

const VARIANTS = [
  { key: "actions", label: "诊断 + 行动作" },
  { key: "basic", label: "基础" },
  { key: "long", label: "长文件展开" },
  { key: "fold", label: "代码折叠" },
  { key: "stream", label: "流式" },
] as const
type Variant = (typeof VARIANTS)[number]["key"]

export default function Demo() {
  const [v, setV] = React.useState<Variant>("actions")

  return (
    <div className="reui-code-block-line-actions-vars flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      {v === "actions" && <DiagnosticsPattern />}
      {v === "basic" && <BasicPattern />}
      {v === "long" && <LongFilePattern />}
      {v === "fold" && <FoldingPattern />}
      {v === "stream" && <StreamingPattern />}
    </div>
  )
}

/* ------------------------- c-code-block-11（原样） ------------------------ */

const diagnosticsCode = `export function parseAmount(input: string) {
  const value = parseInt(input)
  if (value == NaN) return 0
  return value
}`

function DiagnosticsPattern() {
  return (
    <div className="w-full max-w-2xl">
      <CodeBlock
        code={diagnosticsCode}
        language="typescript"
        showLineNumbers
        lineLevels={{ error: [3], warning: [2] }}
      >
        <CodeBlockHeader>
          <CodeBlockTitle>parse-amount.ts</CodeBlockTitle>
          <div className="ml-auto flex items-center gap-1.5">
            <Badge variant="destructive-light">1 error</Badge>
            <Badge variant="warning-light">1 warning</Badge>
          </div>
        </CodeBlockHeader>

        {/*
          One group is REGISTERED for the whole block and rendered inside
          whichever row is active, so a 2,000 line file costs a single button.
          Gated on the diagnostic: a fix offer on a clean line is noise.
        */}
        <CodeBlockLineActions>
          {({ line, state }) =>
            state?.level ? (
              <Button size="xs" variant="outline" className="bg-background">
                Fix line {line}
              </Button>
            ) : null
          }
        </CodeBlockLineActions>
      </CodeBlock>
    </div>
  )
}

/* -------------------------- c-code-block-1（原样） ------------------------ */

const basicCode = `export function useTotals(items: Item[]) {
  return useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price, 0)
    const tax = Math.round(subtotal * 0.2)
    return { subtotal, tax, total: subtotal + tax }
  }, [items])
}`

function BasicPattern() {
  return (
    <div className="w-full max-w-2xl">
      <CodeBlock code={basicCode} language="typescript" showLineNumbers>
        <CodeBlockHeader>
          <CodeBlockTitle>use-totals.ts</CodeBlockTitle>
          <CodeBlockLanguage />
          <CodeBlockCopyButton className="ml-auto" />
        </CodeBlockHeader>
      </CodeBlock>
    </div>
  )
}

/* ------------------------- c-code-block-10（原样） ------------------------ */

const longCode = Array.from(
  { length: 26 },
  (_, index) =>
    `export const rule${index + 120} = { id: ${index + 120}, enabled: true }`
).join("\n")

function CollapsibleArea({ children }: { children: React.ReactNode }) {
  const { expanded } = useCodeBlockConfig("CollapsibleArea")

  return (
    <ScrollArea
      className={cn(
        "rounded-[inherit]",
        !expanded &&
          "**:data-[slot=scroll-area-viewport]:max-h-52 **:data-[slot=scroll-area-viewport]:overflow-hidden"
      )}
    >
      {children}
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  )
}

function LongFilePattern() {
  return (
    <div className="w-full max-w-2xl">
      <CodeBlock
        code={longCode}
        language="typescript"
        showLineNumbers
        startLine={120}
        maxLines={8}
      >
        <CodeBlockHeader>
          <CodeBlockTitle>rules.generated.ts</CodeBlockTitle>
          <CodeBlockCopyButton className="ml-auto" />
        </CodeBlockHeader>
        <CollapsibleArea>
          <CodeBlockContent />
        </CollapsibleArea>
        <CodeBlockExpandButton />
      </CodeBlock>
    </div>
  )
}

/* ------------------------- 代码折叠（按本体 API 搭） ------------------------ */

const foldCode = `export async function syncInventory(items: Item[]) {
  for (const item of items) {
    if (item.archived) {
      await removeFromIndex(item.id)
      continue
    }
    const stock = await fetchStock(item.sku)
    if (stock !== item.stock) {
      await updateStock(item.id, stock)
      log("updated", item.sku)
    }
  }
  return items.length
}`

function FoldControls() {
  const { regions, foldedStarts, foldAll, unfoldAll } = useCodeBlockFolding()
  const allFolded = foldedStarts.length === regions.length && regions.length > 0

  return (
    <div className="ml-auto flex items-center gap-1">
      <Button size="xs" variant="ghost" onClick={foldAll} disabled={allFolded}>
        Fold all
      </Button>
      <Button
        size="xs"
        variant="ghost"
        onClick={unfoldAll}
        disabled={foldedStarts.length === 0}
      >
        Unfold all
      </Button>
    </div>
  )
}

function FoldingPattern() {
  return (
    <div className="w-full max-w-2xl">
      <CodeBlock
        code={foldCode}
        language="typescript"
        showLineNumbers
        foldable
        defaultFolded={[3]}
      >
        <CodeBlockHeader>
          <CodeBlockTitle>sync-inventory.ts</CodeBlockTitle>
          <FoldControls />
        </CodeBlockHeader>
      </CodeBlock>
    </div>
  )
}

/* --------------------------- 流式（按本体 API 搭） -------------------------- */

const streamCode = `import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    system: "You are a helpful assistant.",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`

function StreamingPattern() {
  const [length, setLength] = React.useState(0)
  const streaming = length < streamCode.length

  React.useEffect(() => {
    if (!streaming) return
    const timeout = window.setTimeout(() => setLength((n) => n + 3), 30)
    return () => window.clearTimeout(timeout)
  }, [length, streaming])

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <CodeBlock
        code={streamCode.slice(0, length)}
        language="typescript"
        showLineNumbers
        streaming={streaming}
      >
        <CodeBlockHeader>
          <CodeBlockTitle>app/api/chat/route.ts</CodeBlockTitle>
          <Badge
            variant={streaming ? "info-light" : "success-light"}
            className="ml-auto"
          >
            {streaming ? "Generating" : "Done"}
          </Badge>
          <CodeBlockCopyButton disabled={streaming} />
        </CodeBlockHeader>
        <ScrollArea className="rounded-[inherit] **:data-[slot=scroll-area-viewport]:max-h-48">
          <CodeBlockContent />
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CodeBlock>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        disabled={streaming}
        onClick={() => setLength(0)}
      >
        <RotateCcwIcon />
        Replay
      </Button>
    </div>
  )
}
