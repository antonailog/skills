import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"

import { useComposedRefs } from "./refs"
import { cn } from "@/lib/utils"
import { Scrollbar } from "./scrollbar"

const SearchContext = React.createContext("")
const SearchSetter = React.createContext<(search: string) => void>(() => {})

// A row matches when the words you typed sit inside its value or keywords.
// ponytail: substring, not cmdk's fuzzy score, so the highlighter can mark exactly what matched.
const contains = (value: string, search: string, keywords?: string[]) =>
  [value, ...(keywords ?? [])].join(" ").toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0

// cmdk brings the chosen row (and its group's heading) into view whenever the choice changes, including as it mounts,
// which scrolls the page to a palette that opens with a row chosen. It now does so only while you're in the palette.
function scrollOnlyWhileIn(node: HTMLElement | null) {
  if (!node) return
  node.scrollIntoView = (arg?: boolean | ScrollIntoViewOptions) => {
    if (node.closest("[cmdk-root]")?.contains(document.activeElement)) Element.prototype.scrollIntoView.call(node, arg)
  }
}
const headingOnlyWhileIn = (group: HTMLDivElement | null) => scrollOnlyWhileIn(group?.querySelector<HTMLElement>(":scope > [cmdk-group-heading]") ?? null)

/** The highlighter: wraps each place the query appears in <mark>. */
function marks(text: string, q: string): React.ReactNode {
  if (!q) return text
  const lower = text.toLowerCase()
  const out: React.ReactNode[] = []
  let at = 0
  for (let i = lower.indexOf(q); i >= 0; i = lower.indexOf(q, at)) {
    if (i > at) out.push(text.slice(at, i))
    out.push(<mark key={i}>{text.slice(i, i + q.length)}</mark>)
    at = i + q.length
  }
  out.push(text.slice(at))
  return out
}

/** The name split at its first match: what comes before, then the key (the match onward). The mesostic sets the key on its axis; elsewhere the two run on. */
function marked(text: string, query: string): React.ReactNode {
  const q = query.trim().toLowerCase()
  const at = Math.max(q ? text.toLowerCase().indexOf(q) : 0, 0)
  return (
    <>
      <span className="onlytype-command-typeset-command-before">{text.slice(0, at)}</span>
      <span className="onlytype-command-typeset-command-key">{marks(text.slice(at), q)}</span>
    </>
  )
}

type CommandProps = React.ComponentProps<typeof CommandPrimitive> & {
  /** headline: what you type set large, rows below. mesostic: every row set on one axis at its match. index: each group run on as a book's index. */
  variant?: "headline" | "mesostic" | "index"
  /** What the input holds when it opens, for a palette that starts from a query. */
  defaultSearch?: string
}

/** A command palette. What you type is set large and italic; matches are marked; the chosen row steps forward. */
function Command({ className, filter = contains, variant = "headline", defaultSearch = "", ...props }: CommandProps) {
  const [search, setSearch] = React.useState(defaultSearch)
  return (
    <SearchContext.Provider value={search}>
      <SearchSetter.Provider value={setSearch}>
        <CommandPrimitive data-slot="command" data-variant={variant} filter={filter} className={cn("onlytype-command-typeset-command", className)} {...props} />
      </SearchSetter.Provider>
    </SearchContext.Provider>
  )
}
/** What you type is yours, so it is italic and as large as a headline. Give it a placeholder that names what to type. */
function CommandInput({ className, onValueChange, ...props }: React.ComponentProps<typeof CommandPrimitive.Input>) {
  const search = React.useContext(SearchContext)
  const setSearch = React.useContext(SearchSetter)
  return (
    <CommandPrimitive.Input
      data-slot="command-input"
      aria-label={props["aria-label"] ?? props.placeholder}
      value={search}
      onValueChange={(next) => {
        setSearch(next)
        onValueChange?.(next)
      }}
      className={cn("onlytype-command-typeset-command-input", className)}
      {...props}
    />
  )
}

/** The rows, on the scrollbar's rail when there are more than fit. */
function CommandList({ className, children, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List data-slot="command-list" className={cn("onlytype-command-typeset-command-list", className)} {...props}>
      {children}
      <Scrollbar />
    </CommandPrimitive.List>
  )
}

/** Empty copy names something to try. */
function CommandEmpty({ className, children, ...props }: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  const search = React.useContext(SearchContext)
  return (
    <CommandPrimitive.Empty data-slot="command-empty" className={cn("onlytype-command-typeset-command-empty", className)} {...props}>
      {children ?? <>Nothing matches “{search}”.</>}
    </CommandPrimitive.Empty>
  )
}

function CommandGroup({ className, ref, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  const heading = useComposedRefs(headingOnlyWhileIn, ref)
  return <CommandPrimitive.Group ref={heading} data-slot="command-group" className={cn("onlytype-command-typeset-command-group", className)} {...props} />
}

function CommandSeparator({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return <CommandPrimitive.Separator data-slot="command-separator" className={cn("onlytype-command-typeset-command-separator", className)} {...props} />
}

/** A row. Words in it are set as the name and marked where they match; other parts (CommandHint, CommandShortcut) sit at the end. */
function CommandItem({ className, children, ref, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  const search = React.useContext(SearchContext)
  const row = useComposedRefs(scrollOnlyWhileIn, ref)
  return (
    <CommandPrimitive.Item ref={row} data-slot="command-item" className={cn("onlytype-command-typeset-command-option", className)} {...props}>
      {React.Children.map(children, (child) =>
        typeof child === "string" ? <span className="onlytype-command-typeset-command-name">{marked(child, search)}</span> : child,
      )}
    </CommandPrimitive.Item>
  )
}

/** A key that runs the row, drawn as a cap (base onlytype-command-typeset-kbd). */
function CommandShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return <kbd data-slot="command-shortcut" className={cn("onlytype-command-typeset-kbd", className)} {...props} />
}

/** A quiet word at the end of a row, when it isn't a key: a year, a kind. */
function CommandHint({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="command-hint" className={cn("onlytype-command-typeset-command-hint", className)} {...props} />
}

type CommandDialogProps = CommandProps & {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Read out by screen readers; not shown. */
  title?: string
  /** 移植加：打开时是否把焦点放进输入框（Radix 原本总会聚焦；候选页默认打开时不抢焦点） */
  autoFocus?: boolean
}

/**
 * The ⌘K palette: a modal over the page. Register the key yourself; this only opens where you tell it.
 * 移植：原作是 Radix Dialog（portal 到 body、fixed、锁页面滚动、焦点陷阱）。这里改成渲染在父元素里的 absolute 弹层，
 * 保留 data-state 开合动画：遮罩开时淡入、关时随即移除（遮罩的关闭动画和打开同名，Radix Presence 不会等它，原作里也是立刻消失），
 * 面板播完 command-out 再卸载；点遮罩和 Esc 关闭；不做焦点陷阱和滚动锁定。
 */
function CommandDialog({ open, onOpenChange, title = "Search", autoFocus = true, children, ...props }: CommandDialogProps) {
  const [mounted, setMounted] = React.useState(open)
  const content = React.useRef<HTMLDivElement>(null)
  if (open && !mounted) setMounted(true)
  React.useEffect(() => {
    if (open && autoFocus) content.current?.querySelector<HTMLElement>("[cmdk-input]")?.focus({ preventScroll: true })
  }, [open, autoFocus])
  if (!mounted) return null
  const state = open ? "open" : "closed"
  return (
    <>
      {open && (
        <div data-slot="command-overlay" data-state={state} className="onlytype-command-typeset-command-overlay" onClick={() => onOpenChange(false)} />
      )}
      <div
        ref={content}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-slot="command-dialog"
        data-state={state}
        inert={!open}
        onAnimationEnd={(e) => {
          if (!open && e.target === e.currentTarget && e.animationName.endsWith("command-out")) setMounted(false)
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault()
            onOpenChange(false)
          }
        }}
        className="onlytype-command-typeset-command-dialog onlytype-command-typeset-corners"
      >
        <Command {...props}>{children}</Command>
      </div>
    </>
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
  CommandHint,
  type CommandProps,
  type CommandDialogProps,
}
