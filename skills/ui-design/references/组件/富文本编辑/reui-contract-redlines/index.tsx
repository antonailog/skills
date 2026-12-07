// 自建仿制：参考 https://reui.io/blocks/application/rich-text-editor/rich-text-editor-3，不是原作代码
// 使用 @tiptap/react v3 + 自定义红线修订 Mark（rcrDel / rcrIns）+ Editing/Suggesting/Viewing 三模式 + 右侧粘性 Suggestions 批注栏

import * as React from "react"
import { Mark, mergeAttributes } from "@tiptap/core"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import TextAlign from "@tiptap/extension-text-align"
import {
  AlignLeft,
  Bold,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  Italic,
  Link2,
  List,
  ListOrdered,
  MessageSquareDiff,
  MoreHorizontal,
  PanelRight,
  Pencil,
  Redo2,
  RotateCcw,
  Underline as UnderlineIcon,
  Undo2,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import "./styles.css"

/* ---------- Custom Redline Marks ---------- */

const RcrDelMark = Mark.create({
  name: "rcrDel",
  priority: 1000,
  inclusive: false,
  addAttributes() {
    return {
      sugId: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-sug-id"),
        renderHTML: (attrs) => (attrs.sugId ? { "data-sug-id": attrs.sugId } : {}),
      },
    }
  },
  parseHTML() {
    return [{ tag: "span[data-rcr-del]" }]
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-rcr-del": "true",
        class: "rcr-del",
      }),
      0,
    ]
  },
})

const RcrInsMark = Mark.create({
  name: "rcrIns",
  priority: 1000,
  inclusive: false,
  addAttributes() {
    return {
      sugId: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-sug-id"),
        renderHTML: (attrs) => (attrs.sugId ? { "data-sug-id": attrs.sugId } : {}),
      },
    }
  },
  parseHTML() {
    return [{ tag: "span[data-rcr-ins]" }]
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-rcr-ins": "true",
        class: "rcr-ins",
      }),
      0,
    ]
  },
})

interface SuggestionEntry {
  id: string
  author: string
  initials: string
  avatarBg: string
  time: string
  kind: "deleted" | "added" | "replaced"
  deletedText?: string
  addedText?: string
}

const INITIAL_SUGGESTIONS: SuggestionEntry[] = [
  {
    id: "s1",
    author: "Sofia Marques",
    initials: "SM",
    avatarBg: "bg-sky-700",
    time: "9:12 AM",
    kind: "deleted",
    deletedText: "including any beta or preview features",
  },
  {
    id: "s2",
    author: "Sofia Marques",
    initials: "SM",
    avatarBg: "bg-sky-700",
    time: "9:30 AM",
    kind: "added",
    addedText: "excluding scheduled maintenance announced at least 48 hours in advance",
  },
  {
    id: "s3",
    author: "Daniel Okafor",
    initials: "DO",
    avatarBg: "bg-slate-700",
    time: "Sep 25",
    kind: "replaced",
    deletedText: "one (1) business day",
    addedText: "four (4) business hours",
  },
  {
    id: "s4",
    author: "Priya Raman",
    initials: "PR",
    avatarBg: "bg-rose-700",
    time: "Sep 25",
    kind: "replaced",
    deletedText: "thirty (30)",
    addedText: "forty-five (45)",
  },
  {
    id: "s5",
    author: "Priya Raman",
    initials: "PR",
    avatarBg: "bg-rose-700",
    time: "Sep 25",
    kind: "deleted",
    deletedText:
      "Each Subscription Term renews automatically for successive twelve (12) month periods unless either party gives notice of non-renewal at least sixty (60) days before it ends.",
  },
  {
    id: "s6",
    author: "Priya Raman",
    initials: "PR",
    avatarBg: "bg-rose-700",
    time: "Sep 25",
    kind: "replaced",
    deletedText: "seventy-two (72) hours",
    addedText: "forty-eight (48) hours",
  },
  {
    id: "s7",
    author: "Priya Raman",
    initials: "PR",
    avatarBg: "bg-rose-700",
    time: "Sep 25",
    kind: "replaced",
    deletedText: "twelve (12)",
    addedText: "twenty-four (24)",
  },
  {
    id: "s8",
    author: "Priya Raman",
    initials: "PR",
    avatarBg: "bg-rose-700",
    time: "Sep 25",
    kind: "added",
    addedText:
      "Customer may also terminate for convenience on ninety (90) days’ written notice, with a pro rata refund of any prepaid Fees for the remaining Subscription Term.",
  },
]

const INITIAL_CONTRACT_HTML = `
<p>This Master Services Agreement (the “Agreement”) is made as of October 1, 2026 (the “Effective Date”) between Kestrel Works Inc., the provider of Loomwell (“Kestrel”), and Halden Freight LLC (“Customer”). It governs Customer’s use of the Services under every Order Form the parties sign.</p>
<h2>1. Definitions</h2>
<p><strong>1.1</strong> “Services” means the Loomwell shared inbox, its mobile apps and the APIs described in the Documentation<span data-rcr-del="true" data-sug-id="s1">, including any beta or preview features</span>. Beta features are offered as is and are excluded from the service levels in Section 2.</p>
<p><strong>1.2</strong> “Customer Data” means all messages, attachments, contact records and other content that Customer or its Authorized Users submit to the Services. “Authorized Users” means Customer’s employees and contractors who hold a seat under an active Order Form.</p>
<h2>2. Services and Support</h2>
<p><strong>2.1</strong> Kestrel will make the Services available 99.9% of the time in each calendar month<span data-rcr-ins="true" data-sug-id="s2">, excluding scheduled maintenance announced at least 48 hours in advance</span>. If availability falls below that level, Customer may claim the service credits set out in the Support Policy.</p>
<p><strong>2.2</strong> Kestrel will respond to Priority 1 tickets within <span data-rcr-del="true" data-sug-id="s3">one (1) business day</span> <span data-rcr-ins="true" data-sug-id="s3">four (4) business hours</span> and to all other tickets within two (2) business days. Support is provided in English by email and inside the product.</p>
<h2>3. Fees and Payment</h2>
<p><strong>3.1</strong> Customer will pay the Fees listed in each Order Form. Kestrel invoices annually in advance, and each invoice is due within <span data-rcr-del="true" data-sug-id="s4">thirty (30)</span> <span data-rcr-ins="true" data-sug-id="s4">forty-five (45)</span> days of the invoice date.</p>
<p><strong>3.2</strong> Late amounts accrue interest at 1% per month or the highest rate the law allows, whichever is lower. Fees exclude taxes, which Customer pays except for taxes on Kestrel’s income.</p>
<h2>4. Term and Renewal</h2>
<p><strong>4.1</strong> This Agreement starts on the Effective Date and continues until every Order Form has expired or been terminated. Each Order Form has an initial Subscription Term of twelve (12) months.</p>
<p><strong>4.2</strong> <span data-rcr-del="true" data-sug-id="s5">Each Subscription Term renews automatically for successive twelve (12) month periods unless either party gives notice of non-renewal at least sixty (60) days before it ends. </span>Kestrel will notify Customer of any price change at least ninety (90) days before a new Subscription Term begins.</p>
<h2>5. Data Protection</h2>
<p><strong>5.1</strong> Kestrel will process Customer Data only to provide the Services and as Customer instructs in writing, under the Data Processing Addendum attached as Exhibit B. Kestrel keeps Customer Data encrypted in transit and at rest.</p>
<p><strong>5.2</strong> Kestrel will notify Customer of any confirmed Security Incident affecting Customer Data within <span data-rcr-del="true" data-sug-id="s6">seventy-two (72) hours</span> <span data-rcr-ins="true" data-sug-id="s6">forty-eight (48) hours</span> of confirming it, and will share the facts Customer needs to meet its own notice duties.</p>
<h2>6. Limitation of Liability</h2>
<p><strong>6.1</strong> Except for breaches of Section 5 and a party’s indemnity obligations, each party’s total liability under this Agreement is capped at the Fees paid or payable in the <span data-rcr-del="true" data-sug-id="s7">twelve (12)</span> <span data-rcr-ins="true" data-sug-id="s7">twenty-four (24)</span> months before the event giving rise to the claim.</p>
<p><strong>6.2</strong> Neither party is liable for lost profits, lost revenue or indirect, special or consequential damages, even if it was told such damages were possible.</p>
<h2>7. Termination</h2>
<p><strong>7.1</strong> Either party may terminate this Agreement if the other materially breaches it and fails to cure the breach within thirty (30) days of written notice. <span data-rcr-ins="true" data-sug-id="s8">Customer may also terminate for convenience on ninety (90) days’ written notice, with a pro rata refund of any prepaid Fees for the remaining Subscription Term.</span></p>
<p><strong>7.2</strong> On termination, Kestrel will make Customer Data available for export for thirty (30) days and then delete it from production systems within a further sixty (60) days.</p>
<h2>8. General</h2>
<p><strong>8.1</strong> This Agreement is governed by the laws of the Province of Ontario and the federal laws of Canada that apply there. The courts of Toronto have exclusive jurisdiction over any dispute.</p>
<p><strong>8.2</strong> Neither party may assign this Agreement without the other’s written consent, except to a successor in a merger or a sale of substantially all of its assets.</p>
`

const REVIEWERS = [
  { initials: "SM", name: "Sofia Marques", bg: "bg-sky-700" },
  { initials: "DO", name: "Daniel Okafor", bg: "bg-slate-700" },
  { initials: "PR", name: "Priya Raman", bg: "bg-rose-700" },
]

type EditorMode = "editing" | "suggesting" | "viewing"
type MarkupTab = "all" | "final" | "original"

export default function ReuiContractRedlinesDemo() {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const modeRef = React.useRef<EditorMode>("suggesting")
  const liveSugIdRef = React.useRef<string | null>(null)
  const sugCounterRef = React.useRef(9)

  const [mode, setMode] = React.useState<EditorMode>("suggesting")
  const [markupTab, setMarkupTab] = React.useState<MarkupTab>("all")
  const [suggestions, setSuggestions] = React.useState<SuggestionEntry[]>(INITIAL_SUGGESTIONS)
  const [activeSugId, setActiveSugId] = React.useState<string | null>(null)

  const [modeMenuOpen, setModeMenuOpen] = React.useState(false)
  const [headerMoreOpen, setHeaderMoreOpen] = React.useState(false)
  const [sidebarMoreOpen, setSidebarMoreOpen] = React.useState(false)
  const [blockMenuOpen, setBlockMenuOpen] = React.useState(false)
  const [narrowMode, setNarrowMode] = React.useState(false)
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [toastMsg, setToastMsg] = React.useState<string | null>(null)

  React.useEffect(() => {
    modeRef.current = mode
    liveSugIdRef.current = null
  }, [mode])

  const showToast = React.useCallback((msg: string) => {
    setToastMsg(msg)
    window.setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2000)
  }, [])

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false },
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      RcrDelMark,
      RcrInsMark,
    ],
    content: INITIAL_CONTRACT_HTML,
    autofocus: false,
    immediatelyRender: false,
    editable: true,
    editorProps: {
      handleTextInput(view, from, to, text) {
        if (modeRef.current !== "suggesting") return false
        const { state } = view
        const insMarkType = state.schema.marks.rcrIns
        const delMarkType = state.schema.marks.rcrDel

        // Check if continuing an existing live insertion by You
        let reuseId: string | null = null
        if (from === to && liveSugIdRef.current && from > 1) {
          const prevMarks = state.doc.resolve(from).marks()
          if (prevMarks.some((m) => m.type === insMarkType && m.attrs.sugId === liveSugIdRef.current)) {
            reuseId = liveSugIdRef.current
          }
        }

        const sugId = reuseId ?? `s${sugCounterRef.current++}`
        liveSugIdRef.current = sugId

        const tr = state.tr
        const replacedText = from !== to ? state.doc.textBetween(from, to) : ""
        if (from !== to) {
          tr.addMark(from, to, delMarkType.create({ sugId }))
          tr.insert(to, state.schema.text(text, [insMarkType.create({ sugId })]))
        } else {
          tr.insert(from, state.schema.text(text, [insMarkType.create({ sugId })]))
        }
        view.dispatch(tr)

        setSuggestions((prev) => {
          const existing = prev.find((s) => s.id === sugId)
          if (existing) {
            return prev.map((s) =>
              s.id === sugId ? { ...s, addedText: `${s.addedText ?? ""}${text}` } : s
            )
          }
          const nextEntry: SuggestionEntry = {
            id: sugId,
            author: "You",
            initials: "YO",
            avatarBg: "bg-indigo-600",
            time: "Just now",
            kind: replacedText ? "replaced" : "added",
            deletedText: replacedText || undefined,
            addedText: text,
          }
          return [nextEntry, ...prev]
        })
        setActiveSugId(sugId)
        return true
      },
    },
  })

  React.useEffect(() => {
    if (editor) {
      editor.setEditable(mode !== "viewing")
    }
  }, [editor, mode])

  // Sync active suggestion ring in DOM
  React.useEffect(() => {
    const root = scrollRef.current
    if (!root) return
    root.querySelectorAll(".rcr-active").forEach((el) => el.classList.remove("rcr-active"))
    if (!activeSugId) return
    root.querySelectorAll(`[data-sug-id="${activeSugId}"]`).forEach((el) => el.classList.add("rcr-active"))
  }, [activeSugId, suggestions])

  const focusSuggestion = (sugId: string) => {
    setActiveSugId(sugId)
    setMarkupTab("all")
    const root = scrollRef.current
    if (!root) return
    const el = root.querySelector(`[data-sug-id="${sugId}"]`) as HTMLElement | null
    if (el) {
      const top =
        el.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - 100
      root.scrollTo({ top: Math.max(0, top), behavior: "smooth" })
    }
  }

  const resolveSuggestion = React.useCallback(
    (sugId: string, action: "accept" | "reject") => {
      if (!editor) return
      const { state } = editor
      const delType = state.schema.marks.rcrDel
      const insType = state.schema.marks.rcrIns
      const ops: Array<{ from: number; to: number; kind: "delete" | "unwrapDel" | "unwrapIns" }> = []

      state.doc.descendants((node, pos) => {
        if (!node.isText) return
        const hasDel = node.marks.some((m) => m.type === delType && m.attrs.sugId === sugId)
        const hasIns = node.marks.some((m) => m.type === insType && m.attrs.sugId === sugId)
        if (hasDel) {
          ops.push({ from: pos, to: pos + node.nodeSize, kind: action === "accept" ? "delete" : "unwrapDel" })
        } else if (hasIns) {
          ops.push({ from: pos, to: pos + node.nodeSize, kind: action === "accept" ? "unwrapIns" : "delete" })
        }
      })

      if (ops.length > 0) {
        const tr = state.tr
        ops.sort((a, b) => b.from - a.from)
        for (const op of ops) {
          if (op.kind === "delete") tr.delete(op.from, op.to)
          else if (op.kind === "unwrapDel") tr.removeMark(op.from, op.to, delType)
          else tr.removeMark(op.from, op.to, insType)
        }
        editor.view.dispatch(tr)
      }

      setSuggestions((prev) => prev.filter((s) => s.id !== sugId))
      if (activeSugId === sugId) setActiveSugId(null)
      if (liveSugIdRef.current === sugId) liveSugIdRef.current = null
      showToast(action === "accept" ? "Suggestion accepted" : "Suggestion rejected")
    },
    [editor, activeSugId, showToast]
  )

  const resolveAll = (action: "accept" | "reject") => {
    suggestions.forEach((s) => resolveSuggestion(s.id, action))
    setSidebarMoreOpen(false)
    setHeaderMoreOpen(false)
    showToast(action === "accept" ? "All suggestions accepted" : "All suggestions rejected")
  }

  const resetContract = () => {
    if (!editor) return
    editor.commands.setContent(INITIAL_CONTRACT_HTML)
    setSuggestions(INITIAL_SUGGESTIONS)
    setActiveSugId(null)
    setMarkupTab("all")
    setMode("suggesting")
    setHeaderMoreOpen(false)
    setSidebarMoreOpen(false)
    showToast("Contract redlines reset")
  }

  const stepSuggestion = (dir: -1 | 1) => {
    if (suggestions.length === 0) return
    const curIdx = activeSugId ? suggestions.findIndex((s) => s.id === activeSugId) : -1
    const nextIdx =
      curIdx === -1
        ? dir === 1
          ? 0
          : suggestions.length - 1
        : (curIdx + dir + suggestions.length) % suggestions.length
    focusSuggestion(suggestions[nextIdx].id)
  }

  const modeMeta = {
    editing: { label: "Editing", desc: "Edits apply directly", icon: Pencil },
    suggesting: { label: "Suggesting", desc: "Text edits become suggestions", icon: MessageSquareDiff },
    viewing: { label: "Viewing", desc: "Read only, no edits", icon: Eye },
  }[mode]

  const renderSuggestionsPanel = () => (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border bg-background">
      {/* Panel Header */}
      <div className="flex items-center justify-between px-3.5 pt-3 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground">Suggestions</span>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-muted px-1.5 text-[11px] font-medium tabular-nums text-muted-foreground">
            {suggestions.length}
          </span>
        </div>
        <div className="relative flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSidebarMoreOpen((v) => !v)}
            aria-label="Suggestions actions"
            className="flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <MoreHorizontal className="size-3.5" />
          </button>
          {narrowMode && (
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              aria-label="Close drawer"
              className="flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
            >
              <X className="size-3.5" />
            </button>
          )}
          {sidebarMoreOpen && (
            <div className="absolute right-0 top-7.5 z-50 w-44 rounded-xl border bg-popover p-1 text-xs text-popover-foreground shadow-lg">
              <button
                type="button"
                disabled={suggestions.length === 0}
                onClick={() => resolveAll("accept")}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted disabled:opacity-40"
              >
                <Check className="size-3.5 text-emerald-600" /> Accept all
              </button>
              <button
                type="button"
                disabled={suggestions.length === 0}
                onClick={() => resolveAll("reject")}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted disabled:opacity-40"
              >
                <X className="size-3.5 text-rose-600" /> Reject all
              </button>
              <div className="my-1 h-px bg-border" />
              <button
                type="button"
                onClick={resetContract}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
              >
                <RotateCcw className="size-3.5 text-muted-foreground" /> Reset redlines
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Segmented View Tabs: All markup | Final | Original */}
      <div className="px-3 pb-2.5">
        <div className="grid grid-cols-3 rounded-lg border bg-muted/35 p-0.5 text-[11px]">
          {(
            [
              { key: "all", label: "All markup" },
              { key: "final", label: "Final" },
              { key: "original", label: "Original" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setMarkupTab(tab.key)}
              className={cn(
                "rounded-md py-1 font-medium transition-colors",
                markupTab === tab.key
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Attributed Suggestion List */}
      <div className="flex-1 overflow-y-auto px-2 pb-3">
        {suggestions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
            <div className="mb-2 flex size-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Check className="size-4" />
            </div>
            <div className="text-xs font-medium text-foreground">All redlines resolved</div>
            <div className="mt-1 text-[11px] text-muted-foreground">
              Type in Suggesting mode to propose a new edit, or reset the sample.
            </div>
            <button
              type="button"
              onClick={resetContract}
              className="mt-3 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium hover:bg-muted"
            >
              <RotateCcw className="size-3" /> Restore 8 suggestions
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            {suggestions.map((s) => {
              const isSelected = activeSugId === s.id
              return (
                <div
                  key={s.id}
                  onClick={() => focusSuggestion(s.id)}
                  className={cn(
                    "group cursor-pointer rounded-xl p-2.5 transition-colors",
                    isSelected
                      ? "bg-muted/85 ring-1 ring-border"
                      : "hover:bg-muted/50"
                  )}
                >
                  <div className="flex items-start gap-2">
                    <span
                      className={cn(
                        "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white",
                        s.avatarBg
                      )}
                    >
                      {s.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex min-w-0 items-baseline gap-1.5">
                          <span className="truncate text-xs font-semibold text-foreground">
                            {s.author}
                          </span>
                          <span className="shrink-0 text-[10px] text-muted-foreground">
                            {s.time}
                          </span>
                        </div>
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="flex shrink-0 items-center gap-0.5"
                        >
                          <button
                            type="button"
                            onClick={() => resolveSuggestion(s.id, "accept")}
                            title="Accept suggestion"
                            className="flex size-5.5 items-center justify-center rounded-md text-muted-foreground hover:bg-emerald-500/15 hover:text-emerald-700 dark:hover:text-emerald-300"
                          >
                            <Check className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => resolveSuggestion(s.id, "reject")}
                            title="Reject suggestion"
                            className="flex size-5.5 items-center justify-center rounded-md text-muted-foreground hover:bg-rose-500/15 hover:text-rose-700 dark:hover:text-rose-300"
                          >
                            <X className="size-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-1 line-clamp-3 text-[11.5px] leading-relaxed text-foreground/90">
                        {s.kind === "deleted" && (
                          <>
                            <span className="mr-1 font-medium text-muted-foreground">Deleted</span>
                            <span className="rounded bg-rose-100/80 px-1 text-rose-700 line-through decoration-rose-500/80 dark:bg-rose-950/60 dark:text-rose-300">
                              {s.deletedText}
                            </span>
                          </>
                        )}
                        {s.kind === "added" && (
                          <>
                            <span className="mr-1 font-medium text-muted-foreground">Added</span>
                            <span className="rounded bg-emerald-100/70 px-1 text-emerald-800 underline decoration-emerald-500/80 underline-offset-2 dark:bg-emerald-950/60 dark:text-emerald-300">
                              {s.addedText}
                            </span>
                          </>
                        )}
                        {s.kind === "replaced" && (
                          <>
                            <span className="mr-1 font-medium text-muted-foreground">Replaced</span>
                            <span className="mr-1 rounded bg-rose-100/80 px-1 text-rose-700 line-through decoration-rose-500/80 dark:bg-rose-950/60 dark:text-rose-300">
                              {s.deletedText}
                            </span>
                            <span className="rounded bg-emerald-100/70 px-1 text-emerald-800 underline decoration-emerald-500/80 underline-offset-2 dark:bg-emerald-950/60 dark:text-emerald-300">
                              {s.addedText}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div
      className={cn(
        "relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground transition-all",
        narrowMode && "mx-auto max-w-[640px]"
      )}
    >
      {/* Top Header (exact match to rich-text-editor-3) */}
      <header className="relative z-30 flex h-13 shrink-0 items-center justify-between border-b px-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold tracking-tight">
              Master Services Agreement
            </span>
            <span className="rounded-md border border-amber-200/80 bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/60 dark:text-amber-300">
              {suggestions.length > 0 ? "In Review" : "Approved"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span>Halden Freight</span>
            <span>·</span>
            <span>Round 3</span>
            <span>·</span>
            <span>Edited 9:30 AM</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Reviewer avatar stack */}
          <div className="hidden sm:flex -space-x-2">
            {REVIEWERS.map((r) => (
              <div
                key={r.initials}
                title={r.name}
                className={cn(
                  "flex size-6.5 items-center justify-center rounded-full text-[10px] font-semibold text-white ring-2 ring-background",
                  r.bg
                )}
              >
                {r.initials}
              </div>
            ))}
          </div>

          {/* Editing / Suggesting / Viewing Mode Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setModeMenuOpen((v) => !v)}
              className="flex h-8 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium shadow-2xs hover:bg-muted"
            >
              <modeMeta.icon className="size-3.5 text-muted-foreground" />
              <span>{modeMeta.label}</span>
              <ChevronDown className="size-3 text-muted-foreground" />
            </button>

            {modeMenuOpen && (
              <div className="absolute right-0 top-9.5 z-50 w-56 rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg">
                {(
                  [
                    { key: "editing", label: "Editing", desc: "Edits apply directly", icon: Pencil },
                    { key: "suggesting", label: "Suggesting", desc: "Text edits become suggestions", icon: MessageSquareDiff },
                    { key: "viewing", label: "Viewing", desc: "Read only, no edits", icon: Eye },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setMode(opt.key)
                      setModeMenuOpen(false)
                      showToast(`Switched to ${opt.label} mode`)
                    }}
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                      mode === opt.key ? "bg-muted" : "hover:bg-muted/60"
                    )}
                  >
                    <opt.icon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span>{opt.label}</span>
                        {mode === opt.key && <Check className="size-3.5" />}
                      </div>
                      <div className="text-[11px] text-muted-foreground">{opt.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Header ... Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setHeaderMoreOpen((v) => !v)}
              aria-label="Contract options"
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <MoreHorizontal className="size-4" />
            </button>
            {headerMoreOpen && (
              <div className="absolute right-0 top-9.5 z-50 w-48 rounded-xl border bg-popover p-1.5 text-xs text-popover-foreground shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setNarrowMode((v) => !v)
                    setSheetOpen(false)
                    setHeaderMoreOpen(false)
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 hover:bg-muted"
                >
                  <span className="flex items-center gap-2">
                    <PanelRight className="size-3.5 text-muted-foreground" /> Narrow Sheet view
                  </span>
                  {narrowMode && <Check className="size-3.5" />}
                </button>
                <div className="my-1 h-px bg-border" />
                <button
                  type="button"
                  disabled={suggestions.length === 0}
                  onClick={() => resolveAll("accept")}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted disabled:opacity-40"
                >
                  <Check className="size-3.5 text-emerald-600" /> Accept all ({suggestions.length})
                </button>
                <button
                  type="button"
                  disabled={suggestions.length === 0}
                  onClick={() => resolveAll("reject")}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted disabled:opacity-40"
                >
                  <X className="size-3.5 text-rose-600" /> Reject all
                </button>
                <div className="my-1 h-px bg-border" />
                <button
                  type="button"
                  onClick={resetContract}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
                >
                  <RotateCcw className="size-3.5 text-muted-foreground" /> Reset contract
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Secondary Formatting & Suggestion Stepper Bar */}
      <div className="relative z-20 flex h-10 shrink-0 items-center justify-between border-b px-4">
        <div
          className={cn(
            "flex items-center gap-0.5 text-muted-foreground",
            mode === "viewing" && "pointer-events-none opacity-40"
          )}
        >
          <button
            type="button"
            onClick={() => editor?.chain().focus().undo().run()}
            disabled={!editor?.can().undo()}
            title="Undo"
            className="flex size-7 items-center justify-center rounded-md hover:bg-muted hover:text-foreground disabled:opacity-35"
          >
            <Undo2 className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().redo().run()}
            disabled={!editor?.can().redo()}
            title="Redo"
            className="flex size-7 items-center justify-center rounded-md hover:bg-muted hover:text-foreground disabled:opacity-35"
          >
            <Redo2 className="size-3.5" />
          </button>

          <div className="mx-1.5 h-4 w-px bg-border" />

          <div className="relative">
            <button
              type="button"
              onClick={() => setBlockMenuOpen((v) => !v)}
              className="flex h-7 items-center gap-4 rounded-md px-2 text-xs font-medium text-foreground hover:bg-muted"
            >
              <span>{editor?.isActive("heading", { level: 2 }) ? "Section Heading" : "Text"}</span>
              <ChevronDown className="size-3 text-muted-foreground" />
            </button>
            {blockMenuOpen && (
              <div className="absolute left-0 top-8 z-50 w-36 rounded-xl border bg-popover p-1 text-xs text-popover-foreground shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    editor?.chain().focus().setParagraph().run()
                    setBlockMenuOpen(false)
                  }}
                  className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-muted"
                >
                  Text
                </button>
                <button
                  type="button"
                  onClick={() => {
                    editor?.chain().focus().setHeading({ level: 2 }).run()
                    setBlockMenuOpen(false)
                  }}
                  className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-muted"
                >
                  Section Heading
                </button>
              </div>
            )}
          </div>

          <div className="mx-1.5 h-4 w-px bg-border" />

          {[
            { k: "bold", a: editor?.isActive("bold"), i: Bold, fn: () => editor?.chain().focus().toggleBold().run() },
            { k: "italic", a: editor?.isActive("italic"), i: Italic, fn: () => editor?.chain().focus().toggleItalic().run() },
            { k: "underline", a: editor?.isActive("underline"), i: UnderlineIcon, fn: () => editor?.chain().focus().toggleUnderline().run() },
            { k: "link", a: editor?.isActive("link"), i: Link2, fn: () => editor?.chain().focus().toggleLink({ href: "https://loomwell.example/terms" }).run() },
          ].map((b) => (
            <button
              key={b.k}
              type="button"
              onClick={b.fn}
              className={cn(
                "flex size-7 items-center justify-center rounded-md transition-colors",
                b.a ? "bg-muted text-foreground" : "hover:bg-muted hover:text-foreground"
              )}
            >
              <b.i className="size-3.5" />
            </button>
          ))}

          <div className="mx-1.5 h-4 w-px bg-border" />

          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            className={cn(
              "flex size-7 items-center justify-center rounded-md",
              editor?.isActive("bulletList") ? "bg-muted text-foreground" : "hover:bg-muted hover:text-foreground"
            )}
          >
            <List className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            className={cn(
              "flex size-7 items-center justify-center rounded-md",
              editor?.isActive("orderedList") ? "bg-muted text-foreground" : "hover:bg-muted hover:text-foreground"
            )}
          >
            <ListOrdered className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().setTextAlign("left").run()}
            className="flex size-7 items-center justify-center rounded-md hover:bg-muted hover:text-foreground"
          >
            <AlignLeft className="size-3.5" />
          </button>
        </div>

        {/* Right: ^ 8 open v Stepper (+ narrow drawer trigger) */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <button
            type="button"
            onClick={() => stepSuggestion(-1)}
            disabled={suggestions.length === 0}
            aria-label="Previous suggestion"
            className="flex size-6 items-center justify-center rounded hover:bg-muted hover:text-foreground disabled:opacity-35"
          >
            <ChevronUp className="size-3.5" />
          </button>
          <span className="tabular-nums font-medium text-muted-foreground">
            {suggestions.length} open
          </span>
          <button
            type="button"
            onClick={() => stepSuggestion(1)}
            disabled={suggestions.length === 0}
            aria-label="Next suggestion"
            className="flex size-6 items-center justify-center rounded hover:bg-muted hover:text-foreground disabled:opacity-35"
          >
            <ChevronDown className="size-3.5" />
          </button>

          {narrowMode && (
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="ml-2 inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium text-foreground hover:bg-muted"
            >
              <PanelRight className="size-3.5" />
              <span>Suggestions ({suggestions.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Split Workspace: Left Contract Canvas + Right Sticky Suggestions Card */}
      <div
        onClick={() => {
          if (modeMenuOpen) setModeMenuOpen(false)
          if (headerMoreOpen) setHeaderMoreOpen(false)
          if (blockMenuOpen) setBlockMenuOpen(false)
        }}
        className="relative flex min-h-0 flex-1 overflow-hidden"
      >
        {/* Left Contract Clauses */}
        <div
          ref={scrollRef}
          data-view={markupTab}
          onClick={(e) => {
            const hit = (e.target as HTMLElement).closest("[data-sug-id]") as HTMLElement | null
            if (hit) {
              const id = hit.getAttribute("data-sug-id")
              if (id) setActiveSugId(id)
            }
          }}
          className="rcr-editor flex-1 overflow-y-auto px-8 py-7"
        >
          <div className="mx-auto max-w-[660px] pb-16">
            <EditorContent editor={editor} />
          </div>
        </div>

        {/* Right Sticky Suggestions Margin (desktop) */}
        {!narrowMode && (
          <aside className="hidden md:flex w-[300px] shrink-0 flex-col py-4 pr-5">
            {renderSuggestionsPanel()}
          </aside>
        )}

        {/* In-Frame Slide-Over Sheet for Narrow View */}
        {narrowMode && sheetOpen && (
          <div className="absolute inset-0 z-40 flex justify-end bg-black/25 backdrop-blur-[1px]">
            <div className="h-full w-[300px] max-w-[85%] p-2.5">{renderSuggestionsPanel()}</div>
          </div>
        )}
      </div>

      {toastMsg && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-foreground px-3.5 py-1.5 text-xs font-medium text-background shadow-md">
          {toastMsg}
        </div>
      )}
    </div>
  )
}
