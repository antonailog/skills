// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/application-pro/forms/repeatable-rows-form，不是原作代码
// 布局类迷你应用框（560px 高），复刻多列报价单动态增删行与实时总额汇总，保留最后一行不可删除限制，补充草稿保存与发送反馈。

import * as React from "react"
import { CheckCircle2, Plus, RotateCcw, Trash2 } from "lucide-react"
import { Button } from "@/ui/button"
import { Input } from "@/ui/input"

interface LineItem {
  id: string
  description: string
  qty: string
  unitPrice: string
}

const INITIAL_ITEMS: LineItem[] = [
  {
    id: "item-1",
    description: "Annual licence, Starter",
    qty: "1",
    unitPrice: "480",
  },
  {
    id: "item-2",
    description: "Setup and onboarding",
    qty: "3",
    unitPrice: "150",
  },
  {
    id: "item-3",
    description: "Priority support add-on",
    qty: "12",
    unitPrice: "25",
  },
]

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function parseAmount(raw: string): number {
  const num = Number.parseFloat(raw)
  return Number.isFinite(num) && num > 0 ? num : 0
}

export default function SuibRepeatableRowsFormDemo() {
  const nextIdRef = React.useRef(4)
  const [items, setItems] = React.useState<LineItem[]>(INITIAL_ITEMS)
  const [statusMessage, setStatusMessage] = React.useState<{
    kind: "draft" | "sent"
    text: string
  } | null>(null)

  const total = React.useMemo(
    () =>
      items.reduce(
        (sum, row) => sum + parseAmount(row.qty) * parseAmount(row.unitPrice),
        0
      ),
    [items]
  )

  const formattedTotal = currencyFormatter.format(total)

  function updateItem(
    id: string,
    field: "description" | "qty" | "unitPrice",
    value: string
  ) {
    setItems((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    )
    if (statusMessage) setStatusMessage(null)
  }

  function handleAddRow() {
    const id = `item-${nextIdRef.current++}`
    setItems((prev) => [
      ...prev,
      { id, description: "", qty: "1", unitPrice: "0" },
    ])
    if (statusMessage) setStatusMessage(null)
  }

  function handleRemoveRow(id: string) {
    setItems((prev) => {
      if (prev.length <= 1) return prev
      return prev.filter((row) => row.id !== id)
    })
    if (statusMessage) setStatusMessage(null)
  }

  function handleSaveDraft() {
    setStatusMessage({
      kind: "draft",
      text: `Draft saved · ${items.length} ${items.length === 1 ? "item" : "items"} (${formattedTotal})`,
    })
  }

  function handleSendQuote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatusMessage({
      kind: "sent",
      text: `Quote sent · ${items.length} ${items.length === 1 ? "item" : "items"} (${formattedTotal})`,
    })
  }

  function handleResetDemo() {
    setItems(INITIAL_ITEMS)
    setStatusMessage(null)
  }

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <header className="flex h-11 shrink-0 items-center justify-between gap-3 border-b bg-background/95 px-5">
        <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">Acme Billing</span>
          <span>/</span>
          <span>Quotes</span>
          <span>/</span>
          <span className="truncate text-foreground">New quote</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={handleResetDemo}
          className="text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3" />
          重置示例
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto bg-muted/20 px-6 py-6">
        <div className="mx-auto w-full max-w-[920px]">
          <form
            onSubmit={handleSendQuote}
            noValidate
            className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
          >
            <div className="px-7 pt-6 pb-5">
              <h2 className="text-base font-semibold tracking-tight text-card-foreground">
                New quote
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Add line items, set quantities and unit prices.
              </p>

              <div className="mt-5 grid grid-cols-[minmax(0,1fr)_88px_136px_36px] items-center gap-3 text-xs font-medium text-muted-foreground">
                <span>Description</span>
                <span>Qty</span>
                <span>Unit price</span>
                <span className="sr-only">Actions</span>
              </div>

              <div className="mt-2 space-y-2.5">
                {items.map((row, idx) => (
                  <div
                    key={row.id}
                    className="grid grid-cols-[minmax(0,1fr)_88px_136px_36px] items-center gap-3"
                  >
                    <Input
                      value={row.description}
                      onChange={(e) =>
                        updateItem(row.id, "description", e.target.value)
                      }
                      placeholder="Line item description"
                      aria-label={`Line item ${idx + 1} description`}
                      className="h-10 rounded-lg bg-background"
                    />
                    <Input
                      type="number"
                      min={0}
                      step="1"
                      value={row.qty}
                      onChange={(e) => updateItem(row.id, "qty", e.target.value)}
                      aria-label={`Line item ${idx + 1} quantity`}
                      className="h-10 rounded-lg bg-background text-right tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <Input
                      type="number"
                      min={0}
                      step="0.01"
                      value={row.unitPrice}
                      onChange={(e) =>
                        updateItem(row.id, "unitPrice", e.target.value)
                      }
                      aria-label={`Line item ${idx + 1} unit price`}
                      className="h-10 rounded-lg bg-background text-right tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={items.length <= 1}
                      onClick={() => handleRemoveRow(row.id)}
                      aria-label={`Remove line item ${idx + 1}`}
                      className="size-9 text-foreground/80 hover:text-destructive disabled:opacity-35"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddRow}
                className="mt-3.5 inline-flex items-center gap-2 rounded-md px-1 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <Plus className="size-4" />
                Add line item
              </button>
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_88px_136px_36px] items-center gap-3 border-t border-border/80 px-7 py-4">
              <div className="text-right text-sm text-muted-foreground">
                {items.length} {items.length === 1 ? "item" : "items"}
              </div>
              <div className="col-span-3 text-right text-base font-semibold tabular-nums text-card-foreground">
                {formattedTotal}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/80 bg-muted/25 px-7 py-4">
              <div className="min-w-0 text-xs">
                {statusMessage ? (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400"
                  >
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    {statusMessage.text}
                  </span>
                ) : (
                  <span className="text-muted-foreground">
                    Quote total updates as you type. Nothing is saved until you
                    submit.
                  </span>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSaveDraft}
                  className="h-9 rounded-lg px-4"
                >
                  Save draft
                </Button>
                <Button type="submit" className="h-9 rounded-lg px-4">
                  Send quote
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
