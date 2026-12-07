// 自建仿制：参考 https://reui.io/blocks/application/rich-text-editor/rich-text-editor-5，不是原作代码
// 使用 @tiptap/react v3 + 自定义行内修订 Mark（rawaDel / rawaIns）+ 底部彩边悬浮 AI 评审停靠卡还原 Agentic 写作体验

import * as React from "react"
import { Mark, mergeAttributes } from "@tiptap/core"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Highlight from "@tiptap/extension-highlight"
import TextAlign from "@tiptap/extension-text-align"
import {
  AlignLeft,
  ArrowUp,
  Bold,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code,
  Code2,
  Copy,
  FileCheck2,
  FileDiff,
  Highlighter,
  History,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  MoreHorizontal,
  Quote,
  Redo2,
  RotateCcw,
  Share2,
  Sparkles,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import "./styles.css"

/* ---------- Custom Tracked Edit Marks ---------- */

const RawaDelMark = Mark.create({
  name: "rawaDel",
  priority: 1000,
  inclusive: false,
  addAttributes() {
    return {
      editId: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-edit-id"),
        renderHTML: (attrs) => (attrs.editId ? { "data-edit-id": attrs.editId } : {}),
      },
    }
  },
  parseHTML() {
    return [{ tag: "span[data-rawa-del]" }]
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-rawa-del": "true",
        class: "rawa-del",
      }),
      0,
    ]
  },
})

const RawaInsMark = Mark.create({
  name: "rawaIns",
  priority: 1000,
  inclusive: false,
  addAttributes() {
    return {
      editId: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-edit-id"),
        renderHTML: (attrs) => (attrs.editId ? { "data-edit-id": attrs.editId } : {}),
      },
    }
  },
  parseHTML() {
    return [{ tag: "span[data-rawa-ins]" }]
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-rawa-ins": "true",
        class: "rawa-ins",
      }),
      0,
    ]
  },
})

interface TrackedEditItem {
  id: string
  was: string
  now: string
}

const INITIAL_EDITS: TrackedEditItem[] = [
  {
    id: "e1",
    was: "At this point in time, the plan is to roll out the new inbox search to every workspace in a number of stages, in order to make sure that we are able to catch regressions well before they have a chance to reach our largest customers.",
    now: "We will release inbox search in four stages, so regressions surface before they reach our largest customers.",
  },
  {
    id: "e2",
    was: "recieve",
    now: "receive",
  },
  {
    id: "e3",
    was: "It is important to note that a stage can only move forward when all of the numbers below have held steady for a period of three consecutive days.",
    now: "A stage moves forward only after these numbers hold for three straight days.",
  },
]

const INITIAL_HTML = `
<h1>Inbox Search Rollout</h1>
<p><span data-rawa-del="true" data-edit-id="e1">At this point in time, the plan is to roll out the new inbox search to every workspace in a number of stages, in order to make sure that we are able to catch regressions well before they have a chance to reach our largest customers.</span> <span data-rawa-ins="true" data-edit-id="e1">We will release inbox search in four stages, so regressions surface before they reach our largest customers.</span></p>
<p>Search ships with Loomwell 4.2 on October 14. This plan covers each stage, the metrics that gate it and who signs off.</p>
<h2>Stages</h2>
<ol>
  <li><p><strong>Internal</strong>: the Kestrel Works support team, from September 29.</p></li>
  <li><p><strong>Beta</strong>: 40 opt-in workspaces, from October 6. Beta admins will <span data-rawa-del="true" data-edit-id="e2">recieve</span> <span data-rawa-ins="true" data-edit-id="e2">receive</span> a short survey after their first week.</p></li>
  <li><p><strong>General availability</strong>: every workspace on October 14.</p></li>
  <li><p><strong>Enterprise</strong>: workspaces over 500 seats, one week after GA.</p></li>
</ol>
<h2>Success metrics</h2>
<p><span data-rawa-del="true" data-edit-id="e3">It is important to note that a stage can only move forward when all of the numbers below have held steady for a period of three consecutive days.</span> <span data-rawa-ins="true" data-edit-id="e3">A stage moves forward only after these numbers hold for three straight days.</span></p>
<ul>
  <li><p>Median query time under 300 ms, p95 under 900 ms.</p></li>
  <li><p>Zero result rate below 8 percent on the top 200 queries.</p></li>
  <li><p>No rise in tickets tagged search against the prior week.</p></li>
</ul>
<p>Any stage pauses on its own if a rollback has occured in the last 24 hours.</p>
<h2>Risks</h2>
<p>Index rebuilds for the largest workspaces take up to 6 hours, so enterprise accounts move last. The rebuild runbook still needs an owner (TBD).</p>
<p>Support needs a seperate macro for search feedback before beta starts. Who writes the macro copy, Daniel or Maya?</p>
<h2>Sign-off</h2>
<ul>
  <li><p>Search quality review, Lena Hoffmann</p></li>
  <li><p>Support readiness, Daniel Okafor</p></li>
  <li><p>Launch messaging, Maya Chen</p></li>
  <li><p>Result card design QA, Arjun Mehta</p></li>
</ul>
`

const COLLABORATORS = [
  { initials: "LH", name: "Lena Hoffmann", bg: "bg-slate-700" },
  { initials: "DO", name: "Daniel Okafor", bg: "bg-emerald-700" },
  { initials: "MC", name: "Maya Chen", bg: "bg-rose-700" },
  { initials: "AM", name: "Arjun Mehta", bg: "bg-zinc-600" },
]

const AI_PRESETS = [
  { id: "polish", label: "Polish prose & fix typos" },
  { id: "typos", label: "Fix remaining typos (occured, seperate)" },
  { id: "tighten", label: "Tighten Risks section" },
]

type MarkupView = "all" | "final" | "original"
type DockMode = "review" | "prompt" | "streaming" | "hidden"

export default function ReuiAiWritingAssistantDemo() {
  const scrollRef = React.useRef<HTMLDivElement>(null)

  const [markupView, setMarkupView] = React.useState<MarkupView>("all")
  const [markupMenuOpen, setMarkupMenuOpen] = React.useState(false)
  const [headingMenuOpen, setHeadingMenuOpen] = React.useState(false)
  const [shareOpen, setShareOpen] = React.useState(false)
  const [headerMoreOpen, setHeaderMoreOpen] = React.useState(false)
  const [dockMoreOpen, setDockMoreOpen] = React.useState(false)

  const [edits, setEdits] = React.useState<TrackedEditItem[]>(INITIAL_EDITS)
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [dockTitle, setDockTitle] = React.useState("Plan polished")
  const [dockMode, setDockMode] = React.useState<DockMode>("review")
  const [promptValue, setPromptValue] = React.useState("")
  const [streamStep, setStreamStep] = React.useState(0)
  const [toastMsg, setToastMsg] = React.useState<string | null>(null)

  const showToast = React.useCallback((msg: string) => {
    setToastMsg(msg)
    window.setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2000)
  }, [])

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false },
      }),
      Highlight,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      RawaDelMark,
      RawaInsMark,
    ],
    content: INITIAL_HTML,
    autofocus: false,
    immediatelyRender: false,
  })

  const currentEdit = edits[activeIndex] ?? null

  // Highlight active edit in DOM and scroll into view when stepping
  React.useEffect(() => {
    const root = scrollRef.current
    if (!root) return
    root.querySelectorAll(".rawa-focused").forEach((el) => el.classList.remove("rawa-focused"))
    if (!currentEdit || dockMode !== "review") return
    const nodes = root.querySelectorAll(`[data-edit-id="${currentEdit.id}"]`)
    nodes.forEach((el) => el.classList.add("rawa-focused"))
  }, [currentEdit, dockMode, edits])

  const scrollToEdit = (editId: string) => {
    const root = scrollRef.current
    if (!root) return
    const el = root.querySelector(`[data-edit-id="${editId}"]`) as HTMLElement | null
    if (el) {
      const targetTop =
        el.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - 90
      root.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" })
    }
  }

  // Apply accept or reject directly on the ProseMirror document
  const resolveEdit = React.useCallback(
    (editId: string, action: "accept" | "reject") => {
      if (!editor) return
      const { state } = editor
      const delType = state.schema.marks.rawaDel
      const insType = state.schema.marks.rawaIns
      const ops: Array<{ from: number; to: number; kind: "delete" | "unwrapDel" | "unwrapIns" }> = []

      state.doc.descendants((node, pos) => {
        if (!node.isText) return
        const hasDel = node.marks.some((m) => m.type === delType && m.attrs.editId === editId)
        const hasIns = node.marks.some((m) => m.type === insType && m.attrs.editId === editId)
        if (hasDel) {
          ops.push({ from: pos, to: pos + node.nodeSize, kind: action === "accept" ? "delete" : "unwrapDel" })
        } else if (hasIns) {
          ops.push({ from: pos, to: pos + node.nodeSize, kind: action === "accept" ? "unwrapIns" : "delete" })
        }
      })

      if (ops.length > 0) {
        const tr = state.tr
        // Apply from end to start so positions stay valid
        ops.sort((a, b) => b.from - a.from)
        for (const op of ops) {
          if (op.kind === "delete") {
            // Also trim adjacent single space left between del and ins
            tr.delete(op.from, op.to)
          } else if (op.kind === "unwrapDel") {
            tr.removeMark(op.from, op.to, delType)
          } else {
            tr.removeMark(op.from, op.to, insType)
          }
        }
        editor.view.dispatch(tr)
      }

      setEdits((prev) => {
        const next = prev.filter((e) => e.id !== editId)
        setActiveIndex((idx) => (next.length === 0 ? 0 : Math.min(idx, next.length - 1)))
        if (next.length === 0) {
          setDockMode("prompt")
        }
        return next
      })
      showToast(action === "accept" ? "Edit accepted" : "Edit rejected")
    },
    [editor, showToast]
  )

  const resolveAll = (action: "accept" | "reject") => {
    const ids = edits.map((e) => e.id)
    ids.forEach((id) => resolveEdit(id, action))
    setDockMoreOpen(false)
    showToast(action === "accept" ? "All edits accepted" : "All edits rejected")
  }

  // Simulated streaming AI edit pass
  const runAiPass = (label: string) => {
    if (!editor) return
    setDockMode("streaming")
    setStreamStep(0)
    setPromptValue("")

    window.setTimeout(() => setStreamStep(1), 500)
    window.setTimeout(() => setStreamStep(2), 1050)
    window.setTimeout(() => {
      // Check if typo pass requested and those typos exist in text
      const text = editor.getText()
      if (label.toLowerCase().includes("typo") && (text.includes("occured") || text.includes("seperate"))) {
        let html = editor.getHTML()
        const newEdits: TrackedEditItem[] = []
        if (html.includes("occured")) {
          html = html.replace(
            "occured",
            `<span data-rawa-del="true" data-edit-id="e4">occured</span> <span data-rawa-ins="true" data-edit-id="e4">occurred</span>`
          )
          newEdits.push({ id: "e4", was: "occured", now: "occurred" })
        }
        if (html.includes("seperate")) {
          html = html.replace(
            "seperate",
            `<span data-rawa-del="true" data-edit-id="e5">seperate</span> <span data-rawa-ins="true" data-edit-id="e5">separate</span>`
          )
          newEdits.push({ id: "e5", was: "seperate", now: "separate" })
        }
        if (newEdits.length > 0) {
          editor.commands.setContent(html)
          setEdits((prev) => [...prev, ...newEdits])
          setActiveIndex(edits.length)
          setDockTitle("Typos fixed")
          setMarkupView("all")
          setDockMode("review")
          window.setTimeout(() => scrollToEdit(newEdits[0].id), 100)
          return
        }
      }

      // Default: replay fresh full polish pass
      editor.commands.setContent(INITIAL_HTML)
      setEdits(INITIAL_EDITS)
      setActiveIndex(0)
      setDockTitle("Plan polished")
      setMarkupView("all")
      setDockMode("review")
      window.setTimeout(() => scrollToEdit("e1"), 100)
    }, 1550)
  }

  const resetDemo = () => {
    if (!editor) return
    editor.commands.setContent(INITIAL_HTML)
    setEdits(INITIAL_EDITS)
    setActiveIndex(0)
    setDockTitle("Plan polished")
    setMarkupView("all")
    setDockMode("review")
    setHeaderMoreOpen(false)
    showToast("Demo reset")
  }

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (markupMenuOpen) setMarkupMenuOpen(false)
    if (headingMenuOpen) setHeadingMenuOpen(false)
    if (shareOpen) setShareOpen(false)
    if (headerMoreOpen) setHeaderMoreOpen(false)

    const target = (e.target as HTMLElement).closest("[data-edit-id]") as HTMLElement | null
    if (target) {
      const editId = target.getAttribute("data-edit-id")
      const found = edits.findIndex((item) => item.id === editId)
      if (found >= 0) {
        setActiveIndex(found)
        setDockMode("review")
      }
    }
  }

  const currentHeadingLabel = editor?.isActive("heading", { level: 1 })
    ? "Heading 1"
    : editor?.isActive("heading", { level: 2 })
      ? "Heading 2"
      : editor?.isActive("heading", { level: 3 })
        ? "Heading 3"
        : "Text"

  const markupLabel =
    markupView === "all" ? "All Markup" : markupView === "final" ? "Final" : "Original"

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      {/* Top Header Row (exact match to rich-text-editor-5) */}
      <header className="relative z-30 flex h-13 shrink-0 items-center justify-between border-b px-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold tracking-tight">
              Inbox Search Rollout
            </span>
            {edits.length > 0 ? (
              <button
                type="button"
                onClick={() => setDockMode("review")}
                className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {edits.length} {edits.length === 1 ? "suggestion" : "suggestions"}
              </button>
            ) : (
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                All reviewed
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span>Rollout plan</span>
            <span>·</span>
            <span>Lena Hoffmann</span>
            <span>·</span>
            <span>Edited Sep 26</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Collaborator avatar stack */}
          <div className="hidden sm:flex -space-x-2">
            {COLLABORATORS.map((c) => (
              <div
                key={c.initials}
                title={c.name}
                className={cn(
                  "flex size-6.5 items-center justify-center rounded-full text-[10px] font-semibold text-white ring-2 ring-background",
                  c.bg
                )}
              >
                {c.initials}
              </div>
            ))}
          </div>

          {/* All Markup / Final / Original Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMarkupMenuOpen((v) => !v)}
              className="flex h-8 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium shadow-2xs hover:bg-muted"
            >
              <FileDiff className="size-3.5 text-muted-foreground" />
              <span>{markupLabel}</span>
              <ChevronDown className="size-3 text-muted-foreground" />
            </button>

            {markupMenuOpen && (
              <div className="absolute right-0 top-9.5 z-50 w-56 rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg">
                {[
                  {
                    key: "all" as const,
                    title: "All Markup",
                    desc: "Every edit, marked in place",
                    icon: FileDiff,
                  },
                  {
                    key: "final" as const,
                    title: "Final",
                    desc: "As if every edit is accepted",
                    icon: FileCheck2,
                  },
                  {
                    key: "original" as const,
                    title: "Original",
                    desc: "The text before any edit",
                    icon: History,
                  },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setMarkupView(opt.key)
                      setMarkupMenuOpen(false)
                    }}
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                      markupView === opt.key ? "bg-muted" : "hover:bg-muted/60"
                    )}
                  >
                    <opt.icon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span>{opt.title}</span>
                        {markupView === opt.key && <Check className="size-3.5" />}
                      </div>
                      <div className="text-[11px] text-muted-foreground">{opt.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Share Primary Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShareOpen((v) => !v)}
              className="flex h-8 items-center gap-1.5 rounded-lg bg-foreground px-3 text-xs font-medium text-background hover:opacity-90"
            >
              <Share2 className="size-3.5" />
              <span>Share</span>
            </button>
            {shareOpen && (
              <div className="absolute right-0 top-9.5 z-50 w-64 rounded-xl border bg-popover p-3 text-xs text-popover-foreground shadow-lg">
                <div className="font-semibold">Share Rollout Plan</div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">
                  Anyone at Kestrel Works can suggest edits.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShareOpen(false)
                    showToast("Document link copied")
                  }}
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border py-1.5 font-medium hover:bg-muted"
                >
                  <Copy className="size-3.5" /> Copy link
                </button>
              </div>
            )}
          </div>

          {/* Top-right ... menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setHeaderMoreOpen((v) => !v)}
              aria-label="More document options"
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <MoreHorizontal className="size-4" />
            </button>
            {headerMoreOpen && (
              <div className="absolute right-0 top-9.5 z-50 w-48 rounded-xl border bg-popover p-1.5 text-xs text-popover-foreground shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setHeaderMoreOpen(false)
                    runAiPass("Polish prose")
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
                >
                  <Sparkles className="size-3.5 text-violet-500" /> Replay AI polish
                </button>
                <button
                  type="button"
                  onClick={resetDemo}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
                >
                  <RotateCcw className="size-3.5 text-muted-foreground" /> Reset document
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Centered Formatting Toolbar Row (matches rich-text-editor-5) */}
      <div className="relative z-20 flex h-10 shrink-0 items-center justify-center gap-0.5 border-b px-3 text-muted-foreground overflow-x-auto no-scrollbar">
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

        {/* Block type dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setHeadingMenuOpen((v) => !v)}
            className="flex h-7 items-center gap-2 rounded-md px-2 text-xs font-medium text-foreground hover:bg-muted"
          >
            <span>{currentHeadingLabel}</span>
            <ChevronDown className="size-3 text-muted-foreground" />
          </button>
          {headingMenuOpen && (
            <div className="absolute left-0 top-8.5 z-50 w-36 rounded-xl border bg-popover p-1 text-xs text-popover-foreground shadow-lg">
              {[
                { label: "Text", run: () => editor?.chain().focus().setParagraph().run() },
                { label: "Heading 1", run: () => editor?.chain().focus().setHeading({ level: 1 }).run() },
                { label: "Heading 2", run: () => editor?.chain().focus().setHeading({ level: 2 }).run() },
                { label: "Heading 3", run: () => editor?.chain().focus().setHeading({ level: 3 }).run() },
              ].map((h) => (
                <button
                  key={h.label}
                  type="button"
                  onClick={() => {
                    h.run()
                    setHeadingMenuOpen(false)
                  }}
                  className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-muted"
                >
                  {h.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mx-1.5 h-4 w-px bg-border" />

        {[
          { k: "bold", a: editor?.isActive("bold"), i: Bold, fn: () => editor?.chain().focus().toggleBold().run() },
          { k: "italic", a: editor?.isActive("italic"), i: Italic, fn: () => editor?.chain().focus().toggleItalic().run() },
          { k: "underline", a: editor?.isActive("underline"), i: UnderlineIcon, fn: () => editor?.chain().focus().toggleUnderline().run() },
          { k: "strike", a: editor?.isActive("strike"), i: Strikethrough, fn: () => editor?.chain().focus().toggleStrike().run() },
          { k: "code", a: editor?.isActive("code"), i: Code, fn: () => editor?.chain().focus().toggleCode().run() },
          { k: "highlight", a: editor?.isActive("highlight"), i: Highlighter, fn: () => editor?.chain().focus().toggleHighlight().run() },
          {
            k: "link",
            a: editor?.isActive("link"),
            i: Link2,
            fn: () => editor?.chain().focus().toggleLink({ href: "https://loomwell.example" }).run(),
          },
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

        {[
          { k: "ul", a: editor?.isActive("bulletList"), i: List, fn: () => editor?.chain().focus().toggleBulletList().run() },
          { k: "ol", a: editor?.isActive("orderedList"), i: ListOrdered, fn: () => editor?.chain().focus().toggleOrderedList().run() },
          { k: "quote", a: editor?.isActive("blockquote"), i: Quote, fn: () => editor?.chain().focus().toggleBlockquote().run() },
          { k: "codeblock", a: editor?.isActive("codeBlock"), i: Code2, fn: () => editor?.chain().focus().toggleCodeBlock().run() },
          { k: "hr", a: false, i: Minus, fn: () => editor?.chain().focus().setHorizontalRule().run() },
          { k: "align", a: false, i: AlignLeft, fn: () => editor?.chain().focus().setTextAlign("left").run() },
          { k: "check", a: false, i: CheckSquare, fn: () => showToast("Checklist toggled") },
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

        {/* Sparkles AI Dock Trigger */}
        <button
          type="button"
          onClick={() =>
            setDockMode((m) =>
              m === "hidden" ? (edits.length > 0 ? "review" : "prompt") : m === "review" ? "prompt" : "hidden"
            )
          }
          title="Toggle AI Writing Assistant"
          className={cn(
            "flex size-7 items-center justify-center rounded-md transition-colors",
            dockMode !== "hidden"
              ? "bg-violet-500/12 text-violet-600 dark:text-violet-400"
              : "hover:bg-muted hover:text-foreground"
          )}
        >
          <Sparkles className="size-3.5" />
        </button>
      </div>

      {/* Scrollable Document Canvas */}
      <div
        ref={scrollRef}
        data-markup={markupView}
        onClick={handleCanvasClick}
        className="rawa-editor relative flex-1 overflow-y-auto px-8 pt-7 pb-48"
      >
        <div className="mx-auto max-w-[660px]">
          <EditorContent editor={editor} />
        </div>
      </div>

      {/* Bottom Floating Iridescent AI Dock (exact match to reui-ai-writing-assistant-1.png) */}
      {dockMode !== "hidden" && (
        <div className="pointer-events-auto absolute bottom-3.5 left-1/2 z-30 w-[520px] max-w-[calc(100%-28px)] -translate-x-1/2">
          <div className="rawa-dock-ring rounded-2xl p-[1.5px]">
            <div className="rounded-[14.5px] bg-background/95 backdrop-blur-md">
              {/* MODE 1: Review Card (Plan polished · 3 edits) */}
              {dockMode === "review" && currentEdit && (
                <div>
                  <div className="flex items-center justify-between border-b border-border/60 px-3.5 py-2.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="flex size-5 items-center justify-center rounded-full bg-muted">
                        <Sparkles className="size-3 text-foreground" />
                      </span>
                      <span className="font-semibold text-foreground">{dockTitle}</span>
                      <span className="text-muted-foreground">·</span>
                      <span className="text-muted-foreground">
                        {edits.length} {edits.length === 1 ? "edit" : "edits"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDockMode("hidden")}
                      aria-label="Close AI review dock"
                      className="flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>

                  {/* Was / Now Diff Rows */}
                  <div className="space-y-2 px-3.5 py-3 text-xs">
                    <div className="grid grid-cols-[34px_1fr] items-baseline gap-2.5">
                      <span className="text-[11px] text-muted-foreground">Was</span>
                      <div className="truncate rounded-md bg-rose-50/90 px-2 py-1 text-rose-700 line-through decoration-rose-500/80 dark:bg-rose-950/50 dark:text-rose-300">
                        {currentEdit.was}
                      </div>
                    </div>
                    <div className="grid grid-cols-[34px_1fr] items-baseline gap-2.5">
                      <span className="text-[11px] text-muted-foreground">Now</span>
                      <div className="rounded-md bg-emerald-50/90 px-2 py-1.5 leading-relaxed text-emerald-800 underline decoration-emerald-500/80 underline-offset-2 dark:bg-emerald-950/50 dark:text-emerald-300">
                        {currentEdit.now}
                      </div>
                    </div>
                  </div>

                  {/* Stepper + Reject / Accept Footer */}
                  <div className="flex items-center justify-between px-3.5 pb-3 pt-0.5">
                    <div className="inline-flex items-center rounded-lg border bg-background text-xs">
                      <button
                        type="button"
                        aria-label="Previous edit"
                        disabled={edits.length <= 1}
                        onClick={() => {
                          const prevIdx = (activeIndex - 1 + edits.length) % edits.length
                          setActiveIndex(prevIdx)
                          scrollToEdit(edits[prevIdx].id)
                        }}
                        className="flex size-7 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-35"
                      >
                        <ChevronLeft className="size-3.5" />
                      </button>
                      <span className="border-x px-2.5 text-[11px] font-medium tabular-nums text-foreground">
                        {activeIndex + 1} of {edits.length}
                      </span>
                      <button
                        type="button"
                        aria-label="Next edit"
                        disabled={edits.length <= 1}
                        onClick={() => {
                          const nextIdx = (activeIndex + 1) % edits.length
                          setActiveIndex(nextIdx)
                          scrollToEdit(edits[nextIdx].id)
                        }}
                        className="flex size-7 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-35"
                      >
                        <ChevronRight className="size-3.5" />
                      </button>
                    </div>

                    <div className="relative flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDockMoreOpen((v) => !v)}
                        aria-label="Bulk edit actions"
                        className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <MoreHorizontal className="size-4" />
                      </button>

                      {dockMoreOpen && (
                        <div className="absolute bottom-9 right-28 z-50 w-44 rounded-xl border bg-popover p-1 text-xs text-popover-foreground shadow-lg">
                          <button
                            type="button"
                            onClick={() => resolveAll("accept")}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
                          >
                            <Check className="size-3.5 text-emerald-600" /> Accept all ({edits.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => resolveAll("reject")}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
                          >
                            <X className="size-3.5 text-rose-600" /> Reject all
                          </button>
                          <div className="my-1 h-px bg-border" />
                          <button
                            type="button"
                            onClick={() => {
                              setDockMoreOpen(false)
                              setDockMode("prompt")
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
                          >
                            <Sparkles className="size-3.5 text-violet-500" /> Ask AI follow-up
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => resolveEdit(currentEdit.id, "reject")}
                        className="inline-flex h-7.5 items-center gap-1 rounded-lg border bg-background px-2.5 text-xs font-medium hover:bg-muted"
                      >
                        <X className="size-3" /> Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveEdit(currentEdit.id, "accept")}
                        className="inline-flex h-7.5 items-center gap-1 rounded-lg bg-foreground px-3 text-xs font-medium text-background hover:opacity-90"
                      >
                        <Check className="size-3" /> Accept
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* MODE 2: Prompt Composer */}
              {dockMode === "prompt" && (
                <div className="p-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 shrink-0 text-violet-500" />
                    <input
                      value={promptValue}
                      onChange={(e) => setPromptValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && promptValue.trim()) {
                          runAiPass(promptValue)
                        }
                      }}
                      placeholder="Ask AI to polish prose, fix typos, or tighten sections…"
                      className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => runAiPass(promptValue || "Polish prose")}
                      className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-foreground text-background hover:opacity-90"
                    >
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDockMode("hidden")}
                      aria-label="Dismiss AI prompt"
                      className="flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {AI_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => runAiPass(p.label)}
                        className="rounded-full border bg-muted/50 px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* MODE 3: Streaming AI Pass */}
              {dockMode === "streaming" && (
                <div className="flex items-center justify-between px-4 py-3.5 text-xs">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="size-4 animate-spin text-violet-500" />
                    <div>
                      <div className="font-medium text-foreground">
                        {streamStep === 0
                          ? "Reading Inbox Search Rollout…"
                          : streamStep === 1
                            ? "Checking clarity, tone, and typos…"
                            : "Writing inline diff suggestions…"}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        Step {streamStep + 1} of 3 · Tracked edits will appear in place
                      </div>
                    </div>
                  </div>
                  <span className="size-2 animate-pulse rounded-full bg-violet-500" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating reopen pill when dock is hidden */}
      {dockMode === "hidden" && (
        <button
          type="button"
          onClick={() => setDockMode(edits.length > 0 ? "review" : "prompt")}
          className="absolute bottom-4 right-5 z-30 inline-flex items-center gap-1.5 rounded-full border bg-background/95 px-3.5 py-1.5 text-xs font-medium shadow-md backdrop-blur-sm hover:bg-muted"
        >
          <Sparkles className="size-3.5 text-violet-500" />
          <span>{edits.length > 0 ? `Review ${edits.length} AI edits` : "Ask AI Assistant"}</span>
        </button>
      )}

      {toastMsg && (
        <div className="pointer-events-none absolute top-[104px] left-1/2 z-50 -translate-x-1/2 rounded-full bg-foreground px-3 py-1 text-[11px] font-medium text-background shadow-md">
          {toastMsg}
        </div>
      )}
    </div>
  )
}
