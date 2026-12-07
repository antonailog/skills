"use client"

import * as React from "react"
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type CascaderCollapse = "none" | "middle" | "start"

export interface CascaderNode<T = unknown> {
  value: string
  label: string
  icon?: React.ReactNode
  description?: string
  keywords?: string[]
  disabled?: boolean
  count?: number
  children?: CascaderNode<T>[]
  data?: T
}

export interface CascaderActionItem {
  value: string
  label: string
  disabled?: boolean
  onSelect: () => void
}

export interface CascaderLabels {
  search?: string
  back?: string
  empty?: string
  loading?: string
  loadingMore?: string
  loadMore?: string
  error?: string
  retry?: string
  pathSeparator?: string
  branchAffordance?: string
  rootLevel?: string
  panelLabel?: string
  itemCount?: (count: number) => string
  resultsAnnouncement?: (count: number) => string
  actionsLabel?: string
  keyboardHint?: () => string
}

export interface CascaderItemState<T = unknown> {
  selected: boolean
  highlighted: boolean
  isBranch: boolean
  node: CascaderNode<T>
}

interface CascaderBaseProps<T = unknown> {
  inline?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  items: CascaderNode<T>[]
  searchScope?: "local" | "deep"
  indicator?: boolean
  path?: string[]
  onPathChange?: (path: string[]) => void
  inputValue?: string
  onInputValueChange?: (value: string) => void
  labels?: Partial<CascaderLabels>
  actions?: CascaderActionItem[]
  maxHeight?: number
  filter?: (node: CascaderNode<T>, query: string) => boolean
  renderItem?: (
    node: CascaderNode<T>,
    state: CascaderItemState<T>
  ) => React.ReactNode
  children?: React.ReactNode
}

export type CascaderProps<T = unknown> =
  | (CascaderBaseProps<T> & {
      multiple?: false
      value?: string
      onValueChange?: (value: string) => void
    })
  | (CascaderBaseProps<T> & {
      multiple: true
      value?: string[]
      onValueChange?: (values: string[]) => void
    })

/* -------------------------------------------------------------------------- */
/*                               Path collapse                                */
/* -------------------------------------------------------------------------- */

export type CascaderPathSegment<N> =
  | { type: "node"; node: N }
  | { type: "ellipsis"; hidden: N[] }

export function collapseCascaderPath<N extends { value: string; label: string }>(
  nodes: readonly N[],
  options: { maxSegments?: number; collapse?: CascaderCollapse } = {}
): CascaderPathSegment<N>[] {
  const collapse = options.collapse ?? "none"
  const max = Math.max(2, options.maxSegments ?? 3)
  if (collapse === "none" || nodes.length <= max) {
    return nodes.map((node) => ({ type: "node", node }))
  }
  if (collapse === "start") {
    const keep = max - 1
    return [
      { type: "ellipsis", hidden: nodes.slice(0, nodes.length - keep) },
      ...nodes.slice(nodes.length - keep).map((node) => ({
        type: "node" as const,
        node,
      })),
    ]
  }
  // middle
  const tailCount = Math.max(1, max - 1)
  return [
    { type: "node", node: nodes[0] },
    { type: "ellipsis", hidden: nodes.slice(1, nodes.length - tailCount) },
    ...nodes.slice(nodes.length - tailCount).map((node) => ({
      type: "node" as const,
      node,
    })),
  ]
}

/* -------------------------------------------------------------------------- */
/*                                  Context                                   */
/* -------------------------------------------------------------------------- */

interface FlatDisplayEntry<T = unknown> {
  node: CascaderNode<T>
  trail: CascaderNode<T>[]
}

interface CascaderContextValue<T = unknown> {
  baseId: string
  visibleEntries: FlatDisplayEntry<T>[]
  currentTrail: CascaderNode<T>[]
  path: string[]
  setPath: (path: string[]) => void
  query: string
  setQuery: (query: string) => void
  multiple: boolean
  selectedSet: Set<string>
  indicator: boolean
  highlightedIndex: number
  setHighlightedIndex: React.Dispatch<React.SetStateAction<number>>
  activateEntry: (entry: FlatDisplayEntry<T>) => void
  labels: CascaderLabels
  actions: CascaderActionItem[]
  maxHeight?: number
  renderItem?: (
    node: CascaderNode<T>,
    state: CascaderItemState<T>
  ) => React.ReactNode
}

const CascaderContext = React.createContext<CascaderContextValue | null>(null)

function useCascaderCtx<T = unknown>(): CascaderContextValue<T> {
  const ctx = React.useContext(CascaderContext)
  if (!ctx) throw new Error("Cascader components must be used inside <Cascader>")
  return ctx as unknown as CascaderContextValue<T>
}

export function useCascaderActions() {
  const ctx = useCascaderCtx()
  return { baseId: ctx.baseId }
}

export function useCascaderHighlight() {
  const ctx = useCascaderCtx()
  const entry = ctx.visibleEntries[ctx.highlightedIndex]
  return {
    index: ctx.highlightedIndex,
    value: entry?.node.value ?? null,
  }
}

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

function defaultMatch<T>(node: CascaderNode<T>, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase()
  if (!q) return true
  if (node.label.toLowerCase().includes(q)) return true
  if (node.description?.toLowerCase().includes(q)) return true
  if (node.keywords?.some((k) => k.toLowerCase().includes(q))) return true
  return false
}

function resolveTrail<T>(
  roots: CascaderNode<T>[],
  path: string[]
): { trail: CascaderNode<T>[]; levelItems: CascaderNode<T>[] } {
  const trail: CascaderNode<T>[] = []
  let current = roots
  for (let i = 0; i < path.length; i += 1) {
    const seg = path[i]
    const joined = path.slice(0, i + 1).join("\u0000")
    const found = current.find(
      (n) => n.value === joined || n.value === seg || n.value.endsWith(`\u0000${seg}`)
    )
    if (!found || !found.children?.length) break
    trail.push(found)
    current = found.children
  }
  return { trail, levelItems: current }
}

function collectDeepLeaves<T>(
  nodes: CascaderNode<T>[],
  trail: CascaderNode<T>[] = [],
  out: FlatDisplayEntry<T>[] = []
): FlatDisplayEntry<T>[] {
  for (const node of nodes) {
    if (node.children?.length) {
      collectDeepLeaves(node.children, [...trail, node], out)
    } else {
      out.push({ node, trail })
    }
  }
  return out
}

/* -------------------------------------------------------------------------- */
/*                                 Components                                 */
/* -------------------------------------------------------------------------- */

export function Cascader<T = unknown>(props: CascaderProps<T>) {
  const {
    items,
    searchScope = "local",
    indicator = true,
    path: controlledPath,
    onPathChange,
    inputValue: controlledQuery,
    onInputValueChange,
    labels: labelsProp,
    actions = [],
    maxHeight,
    filter,
    renderItem,
    children,
  } = props

  const baseId = React.useId()
  const [innerPath, setInnerPath] = React.useState<string[]>([])
  const [innerQuery, setInnerQuery] = React.useState("")
  const path = controlledPath ?? innerPath
  const query = controlledQuery ?? innerQuery

  const setPath = React.useCallback(
    (next: string[]) => {
      if (controlledPath === undefined) setInnerPath(next)
      onPathChange?.(next)
    },
    [controlledPath, onPathChange]
  )

  const setQuery = React.useCallback(
    (next: string) => {
      if (controlledQuery === undefined) setInnerQuery(next)
      onInputValueChange?.(next)
    },
    [controlledQuery, onInputValueChange]
  )

  const multiple = Boolean(props.multiple)
  const selectedSet = React.useMemo(() => {
    if (props.multiple) return new Set(props.value ?? [])
    return props.value ? new Set([props.value]) : new Set<string>()
  }, [props.multiple, props.value])

  const { trail: currentTrail, levelItems } = React.useMemo(
    () => resolveTrail(items, path),
    [items, path]
  )

  const visibleEntries = React.useMemo<FlatDisplayEntry<T>[]>(() => {
    const trimmed = query.trim()
    const match = filter ?? defaultMatch
    if (trimmed && searchScope === "deep") {
      return collectDeepLeaves(items).filter((entry) => {
        if (match(entry.node, trimmed)) return true
        const fullLabel = [...entry.trail.map((t) => t.label), entry.node.label]
          .join(" ")
          .toLowerCase()
        return fullLabel.includes(trimmed.toLowerCase())
      })
    }
    return levelItems
      .filter((node) => (!trimmed ? true : match(node, trimmed)))
      .map((node) => ({ node, trail: currentTrail }))
  }, [items, levelItems, currentTrail, query, searchScope, filter])

  const [highlightedIndex, setHighlightedIndex] = React.useState(0)

  React.useEffect(() => {
    setHighlightedIndex((prev) => {
      if (visibleEntries.length === 0) return -1
      return Math.min(Math.max(prev, 0), visibleEntries.length - 1)
    })
  }, [visibleEntries.length])

  const activateEntry = React.useCallback(
    (entry: FlatDisplayEntry<T>) => {
      const { node } = entry
      if (node.disabled) return
      if (node.children?.length) {
        const nextPath = node.value.includes("\u0000")
          ? node.value.split("\u0000")
          : [...path, node.value]
        setPath(nextPath)
        setQuery("")
        setHighlightedIndex(0)
        return
      }
      if (props.multiple) {
        const current = props.value ?? []
        const exists = current.includes(node.value)
        const next = exists
          ? current.filter((v) => v !== node.value)
          : [...current, node.value]
        props.onValueChange?.(next)
      } else {
        const next = props.value === node.value ? "" : node.value
        props.onValueChange?.(next)
      }
    },
    [path, props, setPath, setQuery]
  )

  const labels: CascaderLabels = React.useMemo(
    () => ({
      search: "Search...",
      back: "Back",
      empty: "No results",
      pathSeparator: "/",
      ...labelsProp,
    }),
    [labelsProp]
  )

  const ctx = React.useMemo<CascaderContextValue<T>>(
    () => ({
      baseId,
      visibleEntries,
      currentTrail,
      path,
      setPath,
      query,
      setQuery,
      multiple,
      selectedSet,
      indicator,
      highlightedIndex,
      setHighlightedIndex,
      activateEntry,
      labels,
      actions,
      maxHeight,
      renderItem,
    }),
    [
      baseId,
      visibleEntries,
      currentTrail,
      path,
      setPath,
      query,
      setQuery,
      multiple,
      selectedSet,
      indicator,
      highlightedIndex,
      activateEntry,
      labels,
      actions,
      maxHeight,
      renderItem,
    ]
  )

  return (
    <CascaderContext.Provider value={ctx as unknown as CascaderContextValue}>
      {children}
    </CascaderContext.Provider>
  )
}

export function CascaderPanel({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}) {
  const ctx = useCascaderCtx()
  return (
    <div
      data-slot="cascader-panel"
      aria-label={ctx.labels.panelLabel}
      className={cn(
        "flex w-full flex-col overflow-hidden [--cascader-list-pad:4px] [--cascader-row-inset:8px]",
        className
      )}
    >
      {children}
    </div>
  )
}

export function CascaderNav({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}) {
  return (
    <div
      data-slot="cascader-nav"
      className={cn(
        "flex items-center gap-1.5 border-b border-border/60 px-2.5 py-1.5",
        className
      )}
    >
      <SearchIcon className="size-3.5 shrink-0 text-muted-foreground" />
      {children}
    </div>
  )
}

export const CascaderInput = React.forwardRef<
  HTMLInputElement,
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">
>(({ className, placeholder, onKeyDown, ...props }, ref) => {
  const ctx = useCascaderCtx()

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return

    if (event.key === "ArrowDown") {
      event.preventDefault()
      ctx.setHighlightedIndex((prev) =>
        ctx.visibleEntries.length === 0
          ? -1
          : (prev + 1) % ctx.visibleEntries.length
      )
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      ctx.setHighlightedIndex((prev) =>
        ctx.visibleEntries.length === 0
          ? -1
          : (prev - 1 + ctx.visibleEntries.length) % ctx.visibleEntries.length
      )
    } else if (event.key === "Enter") {
      const target = ctx.visibleEntries[ctx.highlightedIndex]
      if (target) {
        event.preventDefault()
        ctx.activateEntry(target)
      }
    } else if (event.key === "Backspace" && !ctx.query && ctx.path.length > 0) {
      event.preventDefault()
      ctx.setPath(ctx.path.slice(0, -1))
    }
  }

  return (
    <input
      ref={ref}
      type="text"
      data-slot="cascader-input"
      value={ctx.query}
      onChange={(e) => {
        ctx.setQuery(e.target.value)
        ctx.setHighlightedIndex(0)
      }}
      onKeyDown={handleKeyDown}
      placeholder={placeholder ?? ctx.labels.search}
      className={cn(
        "h-7 w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
})
CascaderInput.displayName = "CascaderInput"

export function CascaderBreadcrumb({ className }: { className?: string }) {
  const ctx = useCascaderCtx()
  if (ctx.currentTrail.length === 0) return null

  return (
    <div
      data-slot="cascader-breadcrumb"
      className={cn(
        "flex items-center gap-1 border-b border-border/60 px-2 py-1 text-xs text-muted-foreground",
        className
      )}
    >
      <button
        type="button"
        onClick={() => ctx.setPath(ctx.path.slice(0, -1))}
        className="inline-flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 text-foreground hover:bg-accent"
      >
        <ChevronLeftIcon className="size-3.5" />
        <span>{ctx.labels.back ?? "Back"}</span>
      </button>
      <span className="text-muted-foreground/60">/</span>
      <span className="truncate font-medium text-foreground">
        {ctx.currentTrail.map((t) => t.label).join(" / ")}
      </span>
    </div>
  )
}

export function CascaderEmpty({
  children,
  className,
}: {
  children?: React.ReactNode
  className?: string
}) {
  const ctx = useCascaderCtx()
  if (ctx.visibleEntries.length > 0) return null
  return (
    <div
      data-slot="cascader-empty"
      className={cn("px-3 py-5 text-center text-xs text-muted-foreground", className)}
    >
      {children ?? ctx.labels.empty}
    </div>
  )
}

export function CascaderList({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}) {
  const ctx = useCascaderCtx()
  if (ctx.visibleEntries.length === 0) return null
  return (
    <div
      id={`${ctx.baseId}-column-0`}
      role="listbox"
      aria-multiselectable={ctx.multiple || undefined}
      data-slot="cascader-list"
      style={ctx.maxHeight ? { maxHeight: `${ctx.maxHeight}px` } : undefined}
      className={cn(
        "max-h-(--cascader-max-height,16rem) overflow-y-auto p-1",
        className
      )}
    >
      {children}
    </div>
  )
}

export function CascaderItems() {
  const ctx = useCascaderCtx()
  const isDeepSearch = Boolean(ctx.query.trim())

  return (
    <>
      {ctx.visibleEntries.map((entry, idx) => {
        const { node, trail } = entry
        const selected = ctx.selectedSet.has(node.value)
        const highlighted = idx === ctx.highlightedIndex
        const isBranch = Boolean(node.children?.length)

        return (
          <button
            key={node.value}
            type="button"
            role="option"
            aria-selected={selected}
            disabled={node.disabled}
            data-slot="cascader-item"
            data-selected={selected ? "" : undefined}
            data-highlighted={highlighted ? "" : undefined}
            onMouseMove={() => ctx.setHighlightedIndex(idx)}
            onClick={() => ctx.activateEntry(entry)}
            className={cn(
              "relative flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              highlighted && "bg-accent text-accent-foreground",
              ctx.renderItem && "pr-8"
            )}
          >
            {ctx.renderItem ? (
              ctx.renderItem(node, { selected, highlighted, isBranch, node })
            ) : (
              <>
                {node.icon ? (
                  <span className="flex shrink-0 items-center justify-center text-muted-foreground">
                    {node.icon}
                  </span>
                ) : null}
                <span className="flex min-w-0 flex-1 flex-col items-start">
                  <span className="w-full truncate text-start">
                    {isDeepSearch && trail.length > 0
                      ? `${trail.map((t) => t.label).join(" > ")} > ${node.label}`
                      : node.label}
                  </span>
                </span>
                {isBranch ? (
                  <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
                    {node.count !== undefined ? (
                      <span className="tabular-nums">{node.count}</span>
                    ) : null}
                    <ChevronRightIcon className="size-3.5" />
                  </span>
                ) : ctx.indicator && selected ? (
                  <CheckIcon className="ml-auto size-4 text-foreground" />
                ) : null}
              </>
            )}
          </button>
        )
      })}
    </>
  )
}

export const CascaderVirtualItems = CascaderItems

export function CascaderFooter({ className }: { className?: string }) {
  const ctx = useCascaderCtx()
  if (!ctx.actions.length) return null
  return (
    <div
      data-slot="cascader-footer"
      className={cn("border-t border-border p-1", className)}
    >
      {ctx.actions.map((action) => (
        <button
          key={action.value}
          type="button"
          disabled={action.disabled}
          onClick={action.onSelect}
          className="flex w-full cursor-pointer items-center justify-center rounded-sm px-2 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
        >
          {action.label}
        </button>
      ))}
    </div>
  )
}

export function CascaderStatus() {
  const ctx = useCascaderCtx()
  const message = ctx.labels.resultsAnnouncement?.(ctx.visibleEntries.length)
  return (
    <span className="sr-only" role="status" aria-live="polite">
      {message ?? ""}
    </span>
  )
}
