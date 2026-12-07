import * as React from "react"
import {
  BookOpenText,
  Braces,
  Check,
  ChevronDown,
  CircleCheck,
  CircleHelp,
  Copy,
  ExternalLink,
  FileCode2,
  Image as ImageIcon,
  ListTodo,
  LoaderCircle,
  RefreshCw,
  Search,
  Sparkles,
  SquareTerminal,
  Wrench,
  X,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"

import { AgentDisclosure, EASE_OUT, SPRING_SWAP } from "./ease"

/* ---------------- Agent Activity ---------------- */

export interface ActivityItem {
  id: string
  kind: "thinking" | "search" | "tool"
  label: string
  detail?: string
}

export function AgentActivityCard({
  summary,
  durationSec,
  streaming = false,
  items,
  defaultOpen = false,
}: {
  summary: string
  durationSec: number
  streaming?: boolean
  items: ActivityItem[]
  defaultOpen?: boolean
}) {
  const [open, setOpen] = React.useState(defaultOpen)
  const reduce = useReducedMotion() ?? false

  return (
    <div className="w-full rounded-xl border border-border/80 bg-muted/25">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs transition-colors hover:bg-muted/40"
      >
        {streaming ? (
          <LoaderCircle
            className={cn(
              "size-3.5 shrink-0 text-blue-600 dark:text-blue-400",
              !reduce && "animate-spin"
            )}
          />
        ) : (
          <Sparkles className="size-3.5 shrink-0 text-muted-foreground" />
        )}
        <span className="font-medium text-foreground">{summary}</span>
        <span className="text-muted-foreground tabular-nums">
          {durationSec}s
        </span>
        <ChevronDown
          className={cn(
            "ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      <AgentDisclosure open={open}>
        <div className="space-y-1.5 border-t border-border/60 px-3 py-2.5 text-xs">
          {items.map((item) => (
            <div key={item.id} className="flex items-start gap-2">
              {item.kind === "search" ? (
                <Search className="mt-0.5 size-3 shrink-0 text-muted-foreground" />
              ) : item.kind === "tool" ? (
                <Wrench className="mt-0.5 size-3 shrink-0 text-muted-foreground" />
              ) : (
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-muted-foreground/60" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-foreground/90">{item.label}</p>
                {item.detail && (
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {item.detail}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </AgentDisclosure>
    </div>
  )
}

/* ---------------- TodoList (Plan Card) ---------------- */

export interface PlanTask {
  id: string
  title: string
  status: "pending" | "in-progress" | "completed"
  detail?: string
}

export function TodoListCard({
  title = "Execution plan",
  items,
  defaultOpen = true,
}: {
  title?: string
  items: PlanTask[]
  defaultOpen?: boolean
}) {
  const [open, setOpen] = React.useState(defaultOpen)
  const completed = items.filter((i) => i.status === "completed").length
  const allDone = items.length > 0 && completed === items.length

  return (
    <div className="w-full rounded-xl border border-border/80 bg-card/70">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs transition-colors hover:bg-muted/40"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {allDone ? (
            <motion.span
              key="done"
              initial={{ opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={SPRING_SWAP}
              className="flex size-4 items-center justify-center rounded-full bg-emerald-500 text-white"
            >
              <Check className="size-2.5 stroke-[3]" />
            </motion.span>
          ) : (
            <motion.span
              key="todo"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={SPRING_SWAP}
              className="text-muted-foreground"
            >
              <ListTodo className="size-4" />
            </motion.span>
          )}
        </AnimatePresence>
        <span className="font-medium text-foreground">{title}</span>
        <span className="ml-auto text-[11px] text-muted-foreground tabular-nums">
          {completed} of {items.length} completed
        </span>
        <ChevronDown
          className={cn(
            "size-3.5 text-muted-foreground transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      <AgentDisclosure open={open}>
        <div className="space-y-1 border-t border-border/60 px-3 py-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-2 rounded-md py-1 text-xs"
            >
              {item.status === "completed" ? (
                <CircleCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : item.status === "in-progress" ? (
                <LoaderCircle className="mt-0.5 size-3.5 shrink-0 animate-spin text-blue-600 dark:text-blue-400" />
              ) : (
                <span className="mt-0.5 size-3.5 shrink-0 rounded-full border border-dashed border-muted-foreground/60" />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "leading-snug",
                    item.status === "completed"
                      ? "text-muted-foreground line-through"
                      : "text-foreground"
                  )}
                >
                  {item.title}
                </p>
                {item.detail && (
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {item.detail}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </AgentDisclosure>
    </div>
  )
}

/* ---------------- Tool Result ---------------- */

export function ToolResultCard({
  tool,
  title,
  kind = "terminal",
  meta,
  output,
  defaultOpen = false,
}: {
  tool: string
  title: string
  kind?: "terminal" | "request"
  meta?: string
  output: string
  defaultOpen?: boolean
}) {
  const [open, setOpen] = React.useState(defaultOpen)
  const [copied, setCopied] = React.useState(false)

  return (
    <div className="w-full rounded-xl border border-border/80 bg-card/70">
      <div className="flex items-center gap-2 px-3 py-2 text-xs">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          {kind === "terminal" ? (
            <SquareTerminal className="size-3.5 shrink-0 text-muted-foreground" />
          ) : (
            <Braces className="size-3.5 shrink-0 text-muted-foreground" />
          )}
          <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
            {tool}
          </span>
          <span className="min-w-0 flex-1 truncate font-medium text-foreground">
            {title}
          </span>
          {meta && (
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
              {meta}
            </span>
          )}
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
            <CircleCheck className="size-3" />
            Completed
          </span>
          <ChevronDown
            className={cn(
              "size-3.5 shrink-0 text-muted-foreground transition-transform duration-200",
              open && "rotate-180"
            )}
          />
        </button>
      </div>

      <AgentDisclosure open={open}>
        <div className="border-t border-border/60 bg-muted/30">
          <div className="flex items-center justify-end border-b border-border/40 px-2.5 py-1">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(output).catch(() => {})
                setCopied(true)
                setTimeout(() => setCopied(false), 1400)
              }}
              className="inline-flex items-center gap-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              {copied ? (
                <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="size-3" />
              )}
              {copied ? "Copied" : "Copy output"}
            </button>
          </div>
          <pre className="max-h-40 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-foreground/90">
            {output}
          </pre>
        </div>
      </AgentDisclosure>
    </div>
  )
}

/* ---------------- File Diff ---------------- */

export interface DiffLine {
  type: "context" | "added" | "removed"
  oldLine?: number
  newLine?: number
  content: string
}

export function FileDiffCard({
  file,
  lines,
  defaultOpen = true,
}: {
  file: string
  lines: DiffLine[]
  defaultOpen?: boolean
}) {
  const [open, setOpen] = React.useState(defaultOpen)
  const [copied, setCopied] = React.useState(false)
  const additions = lines.filter((l) => l.type === "added").length
  const deletions = lines.filter((l) => l.type === "removed").length

  return (
    <div className="w-full overflow-hidden rounded-xl border border-border/80 bg-card/70">
      <div className="flex items-center gap-2 px-3 py-2 text-xs">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate font-mono text-[11px] font-medium text-foreground">
            {file}
          </span>
          <span className="ml-1 inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
            {additions > 0 && (
              <span className="text-emerald-600 dark:text-emerald-400">
                +{additions}
              </span>
            )}
            {deletions > 0 && (
              <span className="text-rose-600 dark:text-rose-400">
                −{deletions}
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              "ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform duration-200",
              open && "rotate-180"
            )}
          />
        </button>
        <button
          type="button"
          onClick={() => {
            const raw = lines
              .map((l) =>
                l.type === "added"
                  ? `+ ${l.content}`
                  : l.type === "removed"
                    ? `- ${l.content}`
                    : `  ${l.content}`
              )
              .join("\n")
            navigator.clipboard?.writeText(raw).catch(() => {})
            setCopied(true)
            setTimeout(() => setCopied(false), 1400)
          }}
          aria-label="Copy diff"
          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {copied ? (
            <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="size-3" />
          )}
        </button>
      </div>

      <AgentDisclosure open={open}>
        <div className="max-h-48 overflow-auto border-t border-border/60 bg-muted/20 font-mono text-[11px] leading-5">
          {lines.map((line, i) => (
            <div
              key={i}
              className={cn(
                "grid grid-cols-[2rem_2rem_1rem_1fr] px-2",
                line.type === "added" &&
                  "bg-emerald-500/12 text-emerald-900 dark:text-emerald-200",
                line.type === "removed" &&
                  "bg-rose-500/12 text-rose-900 dark:text-rose-200"
              )}
            >
              <span className="select-none pr-1.5 text-right text-muted-foreground/60 tabular-nums">
                {line.oldLine ?? ""}
              </span>
              <span className="select-none pr-1.5 text-right text-muted-foreground/60 tabular-nums">
                {line.newLine ?? ""}
              </span>
              <span
                className={cn(
                  "select-none text-center font-semibold",
                  line.type === "added" &&
                    "text-emerald-600 dark:text-emerald-400",
                  line.type === "removed" && "text-rose-600 dark:text-rose-400"
                )}
              >
                {line.type === "added"
                  ? "+"
                  : line.type === "removed"
                    ? "−"
                    : " "}
              </span>
              <span className="whitespace-pre">{line.content}</span>
            </div>
          ))}
        </div>
      </AgentDisclosure>
    </div>
  )
}

/* ---------------- Approval Card ---------------- */

export type ApprovalStatus = "pending" | "approved" | "rejected"

export function ApprovalCardView({
  title,
  description,
  options,
  status,
  selectedOption,
  onSelectOption,
  onApprove,
  onReject,
}: {
  title: string
  description: string
  options: { value: string; label: string; hint: string }[]
  status: ApprovalStatus
  selectedOption: string
  onSelectOption: (v: string) => void
  onApprove: () => void
  onReject: () => void
}) {
  const badgeClass =
    status === "pending"
      ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
      : status === "approved"
        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        : "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"

  const badgeLabel =
    status === "pending"
      ? "Approval required"
      : status === "approved"
        ? "Approved"
        : "Rejected"

  return (
    <motion.div
      layout
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className="w-full rounded-xl border border-border bg-card p-3.5 shadow-xs"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <CircleHelp className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="text-xs font-semibold text-foreground">{title}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium",
            badgeClass
          )}
        >
          {badgeLabel}
        </span>
      </div>

      <div className="mt-3 space-y-1.5">
        {options.map((opt) => {
          const active = selectedOption === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              disabled={status !== "pending"}
              onClick={() => onSelectOption(opt.value)}
              className={cn(
                "flex w-full items-start gap-2.5 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors",
                active
                  ? "border-foreground/30 bg-muted/60"
                  : "border-transparent bg-muted/25 hover:bg-muted/45",
                status !== "pending" && "cursor-default opacity-80"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-full border",
                  active ? "border-foreground bg-foreground" : "border-border"
                )}
              >
                {active && (
                  <span className="size-1.5 rounded-full bg-background" />
                )}
              </span>
              <div className="min-w-0">
                <p className="font-medium text-foreground">{opt.label}</p>
                <p className="text-[11px] text-muted-foreground">{opt.hint}</p>
              </div>
            </button>
          )
        })}
      </div>

      {status === "pending" && (
        <div className="mt-3 flex items-center justify-end gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-7 gap-1 px-2.5 text-xs"
            onClick={onReject}
          >
            <X className="size-3" />
            Reject
          </Button>
          <Button
            type="button"
            size="sm"
            className="h-7 gap-1 px-3 text-xs"
            onClick={onApprove}
          >
            <Check className="size-3" />
            Approve & run
          </Button>
        </div>
      )}
    </motion.div>
  )
}

/* ---------------- Citations ---------------- */

export function CitationsCard({
  items,
}: {
  items: { id: string; title: string; domain: string; url: string }[]
}) {
  const [open, setOpen] = React.useState(false)

  return (
    <div className="w-full rounded-xl border border-border/70 bg-muted/20">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <BookOpenText className="size-3.5" />
        <span className="font-medium">Sources ({items.length})</span>
        <ChevronDown
          className={cn(
            "ml-auto size-3.5 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>
      <AgentDisclosure open={open}>
        <div className="grid gap-1 border-t border-border/60 p-2 sm:grid-cols-2">
          {items.map((item, idx) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors hover:bg-muted/70"
            >
              <span className="flex size-4 shrink-0 items-center justify-center rounded bg-muted font-mono text-[10px] font-semibold">
                {idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground">
                  {item.title}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {item.domain}
                </p>
              </div>
              <ExternalLink className="size-3 shrink-0 text-muted-foreground" />
            </a>
          ))}
        </div>
      </AgentDisclosure>
    </div>
  )
}

/* ---------------- Generated Media Preview ---------------- */

export function GeneratedMediaCard({
  prompt,
  aspect = "16:9",
}: {
  prompt: string
  aspect?: string
}) {
  const [variant, setVariant] = React.useState(0)
  const palettes = [
    "from-zinc-900 via-indigo-950 to-sky-900",
    "from-neutral-950 via-emerald-950 to-teal-900",
    "from-stone-950 via-amber-950 to-rose-900",
  ]

  return (
    <div className="w-full overflow-hidden rounded-xl border border-border/80 bg-card/80">
      <div
        className={cn(
          "relative flex h-36 w-full items-end justify-between overflow-hidden bg-gradient-to-br p-3.5 text-white",
          palettes[variant % palettes.length]
        )}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(255,255,255,0.22),transparent_55%)]" />
        <div className="relative z-10 flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-[11px] backdrop-blur">
          <ImageIcon className="size-3" />
          <span>Rendered · {aspect}</span>
        </div>
        <button
          type="button"
          onClick={() => setVariant((v) => v + 1)}
          className="relative z-10 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium backdrop-blur transition-colors hover:bg-white/25"
        >
          <RefreshCw className="size-3" />
          Variation
        </button>
      </div>
      <div className="px-3 py-2 text-[11px] text-muted-foreground">
        Prompt: {prompt}
      </div>
    </div>
  )
}
