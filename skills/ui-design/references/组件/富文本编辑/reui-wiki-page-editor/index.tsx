// 自建仿制：参考 https://reui.io/blocks/application/rich-text-editor/rich-text-editor-2，不是原作代码
// 使用 @tiptap/react v3 + StarterKit + Highlight + TableKit + 自定义 Mention/Channel/Task/TOC 节点还原 ReUI Wiki Page Editor

import * as React from "react"
import { Node, mergeAttributes } from "@tiptap/core"
import {
  EditorContent,
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
} from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Highlight from "@tiptap/extension-highlight"
import Placeholder from "@tiptap/extension-placeholder"
import Typography from "@tiptap/extension-typography"
import { TableKit } from "@tiptap/extension-table"
import {
  ArrowDown,
  ArrowUp,
  Bold,
  Check,
  CheckSquare,
  Code,
  Code2,
  Copy,
  FileCode2,
  FileText,
  GripVertical,
  Hash,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Lock,
  LockOpen,
  List,
  ListOrdered,
  Minus,
  MoreHorizontal,
  MoveHorizontal,
  Pilcrow,
  Plus,
  Quote,
  Redo2,
  RotateCcw,
  Strikethrough,
  Table as TableIcon,
  Trash2,
  Type,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import "./styles.css"

/* ---------- People & Channels ---------- */

const WIKI_PEOPLE = [
  { id: "daniel", name: "Daniel Okafor", role: "Support operations manager", initials: "DO", bg: "bg-slate-700" },
  { id: "lena", name: "Lena Hoffmann", role: "Engineering manager, search", initials: "LH", bg: "bg-amber-700" },
  { id: "maya", name: "Maya Chen", role: "Product marketing lead", initials: "MC", bg: "bg-rose-700" },
  { id: "arjun", name: "Arjun Mehta", role: "Product designer", initials: "AM", bg: "bg-zinc-600" },
]

const WIKI_CHANNELS = [
  { id: "support-ops", label: "#support-ops", desc: "Playbook edits & support ops" },
  { id: "support-desk", label: "#support-desk", desc: "Tier 1 triage queue" },
  { id: "search-oncall", label: "#search-oncall", desc: "Tier 2 search engineering" },
  { id: "incident-room", label: "#incident-room", desc: "Tier 3 active incidents" },
]

/* ---------- Custom Tiptap Nodes ---------- */

const WikiMentionNode = Node.create({
  name: "wikiMention",
  group: "inline",
  inline: true,
  atom: true,
  addAttributes() {
    return { label: { default: "Daniel Okafor" } }
  },
  parseHTML() {
    return [{ tag: 'span[data-type="rwpe-mention"]' }]
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-type": "rwpe-mention",
        class: "rwpe-mention-chip",
      }),
      `@${node.attrs.label}`,
    ]
  },
})

const WikiChannelNode = Node.create({
  name: "wikiChannel",
  group: "inline",
  inline: true,
  atom: true,
  addAttributes() {
    return { label: { default: "support-ops" } }
  },
  parseHTML() {
    return [{ tag: 'span[data-type="rwpe-channel"]' }]
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-type": "rwpe-channel",
        class: "rwpe-channel-chip",
      }),
      `#${node.attrs.label}`,
    ]
  },
})

const WikiTaskListNode = Node.create({
  name: "wikiTaskList",
  group: "block list",
  content: "wikiTaskItem+",
  parseHTML() {
    return [{ tag: 'ul[data-type="rwpe-task-list"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "ul",
      mergeAttributes(HTMLAttributes, {
        "data-type": "rwpe-task-list",
        class: "list-none! pl-0! space-y-2 my-3",
      }),
      0,
    ]
  },
})

function WikiTaskItemView({
  node,
  updateAttributes,
  editor,
}: {
  node: { attrs: { checked?: boolean } }
  updateAttributes: (attrs: Record<string, unknown>) => void
  editor: { isEditable: boolean }
}) {
  const checked = Boolean(node.attrs.checked)
  return (
    <NodeViewWrapper as="li" className="flex items-start gap-2.5 list-none">
      <button
        type="button"
        contentEditable={false}
        disabled={!editor.isEditable}
        onClick={() => updateAttributes({ checked: !checked })}
        aria-label="Toggle checklist item"
        className={cn(
          "mt-1 flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
          checked
            ? "border-foreground bg-foreground text-background"
            : "border-zinc-300 bg-transparent hover:border-zinc-500 dark:border-zinc-600"
        )}
      >
        {checked && <Check className="size-3 stroke-[2.8]" />}
      </button>
      <NodeViewContent
        className={cn(
          "min-w-0 flex-1 [&>p]:my-0!",
          checked && "text-muted-foreground line-through"
        )}
      />
    </NodeViewWrapper>
  )
}

const WikiTaskItemNode = Node.create({
  name: "wikiTaskItem",
  content: "paragraph block*",
  defining: true,
  addAttributes() {
    return {
      checked: {
        default: false,
        parseHTML: (el) => el.getAttribute("data-checked") === "true",
        renderHTML: (attrs) => ({ "data-checked": attrs.checked ? "true" : "false" }),
      },
    }
  },
  parseHTML() {
    return [{ tag: 'li[data-type="rwpe-task-item"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ["li", mergeAttributes(HTMLAttributes, { "data-type": "rwpe-task-item" }), 0]
  },
  addNodeView() {
    return ReactNodeViewRenderer(WikiTaskItemView as never)
  },
})

interface OutlineHeading {
  id: string
  text: string
  level: number
}

const WikiTocContext = React.createContext<{
  headings: OutlineHeading[]
  activeIdx: number
  onSelect: (idx: number) => void
}>({ headings: [], activeIdx: 0, onSelect: () => {} })

function WikiInlineTocView() {
  const { headings, activeIdx, onSelect } = React.useContext(WikiTocContext)
  if (headings.length === 0) return null
  return (
    <NodeViewWrapper contentEditable={false} className="my-4 select-none text-xs text-muted-foreground">
      <div className="mb-1.5 font-medium text-muted-foreground/90">Contents</div>
      <nav className="space-y-1">
        {headings.map((h, i) => (
          <button
            key={h.id}
            type="button"
            onClick={() => onSelect(i)}
            style={{ paddingLeft: `${(h.level - 1) * 14}px` }}
            className={cn(
              "block text-left transition-colors hover:text-foreground",
              i === activeIdx && "font-medium text-foreground"
            )}
          >
            {h.text}
          </button>
        ))}
      </nav>
    </NodeViewWrapper>
  )
}

const WikiTocNode = Node.create({
  name: "wikiToc",
  group: "block",
  atom: true,
  parseHTML() {
    return [{ tag: 'div[data-type="rwpe-toc"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "rwpe-toc" })]
  },
  addNodeView() {
    return ReactNodeViewRenderer(WikiInlineTocView)
  },
})

const INITIAL_WIKI_HTML = `
<h1>Escalation Playbook</h1>
<p>How Loomwell support hands a customer problem to engineering without losing context. <span data-type="rwpe-mention" label="Daniel Okafor">@Daniel Okafor</span> owns this page; propose edits in <span data-type="rwpe-channel" label="support-ops">#support-ops</span> .</p>
<div data-type="rwpe-toc"></div>
<h2>When to Escalate</h2>
<p>Escalate as soon as one of these is true. When in doubt, escalate and let the next tier downgrade it.</p>
<ul>
  <li><p>Email stops syncing for a workspace for more than 15 minutes.</p></li>
  <li><p>Inbox search misses conversations that exist, for more than one agent.</p></li>
  <li><p>Scheduled replies send at the wrong time, or not at all.</p></li>
  <li><p>Anything that looks like another workspace's data is <strong>always Tier 3</strong>.</p></li>
</ul>
<h2>Escalation Tiers</h2>
<p>Targets run from the moment the ticket is tagged, around the clock for Tier 3.</p>
<table>
  <tbody>
    <tr><th>Tier</th><th>Owner</th><th>Response target</th><th>Channel</th></tr>
    <tr><td>Tier 1</td><td>Daniel Okafor</td><td>4 business hours</td><td><code>#support-desk</code></td></tr>
    <tr><td>Tier 2</td><td>Lena Hoffmann</td><td>1 hour</td><td><code>#search-oncall</code></td></tr>
    <tr><td>Tier 3</td><td>Lena Hoffmann</td><td>15 minutes</td><td><code>#incident-room</code></td></tr>
  </tbody>
</table>
<h3>Paging Engineering</h3>
<p>Tier 2 and Tier 3 page the search on-call from the incident channel. Never message an engineer directly: <mark>the page is what starts the clock</mark>.</p>
<h2>Handoff Checklist</h2>
<ul data-type="rwpe-task-list">
  <li data-type="rwpe-task-item" data-checked="true"><p>Tag the ticket with its tier and the affected workspace ID</p></li>
  <li data-type="rwpe-task-item" data-checked="true"><p>Reproduce it on a staging workspace, or note why you could not</p></li>
  <li data-type="rwpe-task-item" data-checked="false"><p>Paste the search diagnostics from the next section</p></li>
  <li data-type="rwpe-task-item" data-checked="false"><p>Agree the customer update with <span data-type="rwpe-mention" label="Maya Chen">@Maya Chen</span> before it goes out</p></li>
  <li data-type="rwpe-task-item" data-checked="false"><p>Book the incident review with <span data-type="rwpe-mention" label="Lena Hoffmann">@Lena Hoffmann</span> once Tier 3 closes</p></li>
</ul>
<h2>Handoff Note</h2>
<h3>Search Diagnostics</h3>
<p>Run this from the admin console and paste the output in the ticket:</p>
<pre><code>loomwell diag search --workspace ws_4821 --since 2h</code></pre>
<h3>Customer Updates</h3>
<p>Send the first update inside the response target, even with nothing new to say. The tone we aim for:</p>
<blockquote><p>We can see the problem on our side and an engineer is on it now. You will hear from us again by 3:00 p.m. UTC, sooner if it is fixed.</p></blockquote>
<h2>Review Cadence</h2>
<p>Every Tier 3 gets a written review within five business days. <span data-type="rwpe-mention" label="Arjun Mehta">@Arjun Mehta</span> collects the notes, and past reviews live in the <a href="#archive">incident archive</a>.</p>
`

const SLASH_ITEMS = [
  { id: "paragraph", label: "Text", desc: "Plain paragraph block", icon: Pilcrow },
  { id: "h1", label: "Heading 1", desc: "Large section heading", icon: Heading1 },
  { id: "h2", label: "Heading 2", desc: "Medium section heading", icon: Heading2 },
  { id: "h3", label: "Heading 3", desc: "Small subheading", icon: Heading3 },
  { id: "bullet", label: "Bullet List", desc: "Bulleted list items", icon: List },
  { id: "ordered", label: "Numbered List", desc: "Ordered steps", icon: ListOrdered },
  { id: "checklist", label: "Checklist", desc: "Handoff tasks", icon: CheckSquare },
  { id: "table", label: "Table", desc: "3×3 structured table", icon: TableIcon },
  { id: "quote", label: "Quote", desc: "Customer update callout", icon: Quote },
  { id: "code", label: "Code Block", desc: "CLI or diagnostic snippet", icon: Code2 },
  { id: "divider", label: "Divider", desc: "Horizontal rule", icon: Minus },
]

export default function ReuiWikiPageEditorDemo() {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const saveTimerRef = React.useRef<number | null>(null)
  const readyRef = React.useRef(false)

  React.useEffect(() => {
    const id = window.setTimeout(() => {
      readyRef.current = true
    }, 300)
    return () => window.clearTimeout(id)
  }, [])

  const [fullWidth, setFullWidth] = React.useState(false)
  const [smallText, setSmallText] = React.useState(false)
  const [locked, setLocked] = React.useState(false)
  const [saveState, setSaveState] = React.useState<"Saved" | "Saving…">("Saved")
  const [editedLabel, setEditedLabel] = React.useState("Edited Sep 26")
  const [pageTitle, setPageTitle] = React.useState("Escalation Playbook")
  const [isCleared, setIsCleared] = React.useState(false)

  const [menuOpen, setMenuOpen] = React.useState(false)
  const [tocOpen, setTocOpen] = React.useState(false)
  const [headings, setHeadings] = React.useState<OutlineHeading[]>([])
  const [activeHeadingIdx, setActiveHeadingIdx] = React.useState(0)
  const [toastMsg, setToastMsg] = React.useState<string | null>(null)

  const [hoveredBlock, setHoveredBlock] = React.useState<{
    index: number
    top: number
    left: number
  } | null>(null)
  const [blockMenuOpen, setBlockMenuOpen] = React.useState(false)

  const [bubble, setBubble] = React.useState<{ top: number; left: number } | null>(null)
  const [slashMenu, setSlashMenu] = React.useState<{
    top: number
    left: number
    query: string
    from: number
    idx: number
  } | null>(null)
  const [mentionMenu, setMentionMenu] = React.useState<{
    kind: "person" | "channel"
    top: number
    left: number
    query: string
    from: number
    idx: number
  } | null>(null)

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
      Typography,
      Placeholder.configure({
        placeholder: "Type '/' for blocks, '@' for people, '#' for channels…",
      }),
      TableKit,
      WikiMentionNode,
      WikiChannelNode,
      WikiTaskListNode,
      WikiTaskItemNode,
      WikiTocNode,
    ],
    content: INITIAL_WIKI_HTML,
    autofocus: false,
    immediatelyRender: false,
    editable: !locked,
    onUpdate({ editor: ed }) {
      syncOutline(ed)
      checkTriggers(ed)
      if (!readyRef.current) return
      setSaveState("Saving…")
      setEditedLabel("Edited just now")
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current)
      saveTimerRef.current = window.setTimeout(() => setSaveState("Saved"), 750)
    },
    onSelectionUpdate({ editor: ed }) {
      updateBubble(ed)
      checkTriggers(ed)
    },
  })

  React.useEffect(() => {
    if (editor) {
      editor.setEditable(!locked)
      if (locked) {
        setBubble(null)
        setSlashMenu(null)
        setMentionMenu(null)
        setHoveredBlock(null)
      }
    }
  }, [editor, locked])

  const syncOutline = React.useCallback((ed: NonNullable<typeof editor>) => {
    const items: OutlineHeading[] = []
    let firstH1 = ""
    let i = 0
    ed.state.doc.descendants((node) => {
      if (node.type.name === "heading") {
        const text = node.textContent.trim()
        if (text) {
          if (!firstH1 && node.attrs.level === 1) firstH1 = text
          items.push({ id: `rwpe-h-${i++}`, text, level: node.attrs.level as number })
        }
      }
    })
    setHeadings(items)
    if (firstH1) setPageTitle(firstH1)
  }, [])

  React.useEffect(() => {
    if (editor) syncOutline(editor)
  }, [editor, syncOutline])

  const updateBubble = React.useCallback(
    (ed: NonNullable<typeof editor>) => {
      if (locked || !scrollRef.current) {
        setBubble(null)
        return
      }
      const { from, to, empty } = ed.state.selection
      if (empty || from === to) {
        setBubble(null)
        return
      }
      try {
        const start = ed.view.coordsAtPos(from)
        const end = ed.view.coordsAtPos(to)
        const box = scrollRef.current.getBoundingClientRect()
        setBubble({
          top: Math.max(8, start.top - box.top + scrollRef.current.scrollTop - 44),
          left: Math.max(140, Math.min(box.width - 140, (start.left + end.right) / 2 - box.left)),
        })
      } catch {
        setBubble(null)
      }
    },
    [locked]
  )

  const checkTriggers = React.useCallback(
    (ed: NonNullable<typeof editor>) => {
      if (locked || !scrollRef.current) return
      const { from, empty } = ed.state.selection
      if (!empty) {
        setSlashMenu(null)
        setMentionMenu(null)
        return
      }
      const $pos = ed.state.doc.resolve(from)
      const before = $pos.parent.textBetween(0, $pos.parentOffset, undefined, "\ufffc")
      const slashM = /(?:^|\s)\/([a-zA-Z0-9 ]*)$/.exec(before)
      const personM = /(?:^|\s)@([a-zA-Z0-9 ]*)$/.exec(before)
      const chanM = /(?:^|\s)#([a-zA-Z0-9-]*)$/.exec(before)

      const pos = () => {
        const c = ed.view.coordsAtPos(from)
        const box = scrollRef.current!.getBoundingClientRect()
        return {
          top: c.bottom - box.top + scrollRef.current!.scrollTop + 6,
          left: Math.max(24, Math.min(box.width - 260, c.left - box.left)),
        }
      }

      if (slashM) {
        setSlashMenu({ ...pos(), query: slashM[1], from: from - slashM[1].length - 1, idx: 0 })
        setMentionMenu(null)
      } else if (personM) {
        setMentionMenu({ kind: "person", ...pos(), query: personM[1], from: from - personM[1].length - 1, idx: 0 })
        setSlashMenu(null)
      } else if (chanM) {
        setMentionMenu({ kind: "channel", ...pos(), query: chanM[1], from: from - chanM[1].length - 1, idx: 0 })
        setSlashMenu(null)
      } else {
        setSlashMenu(null)
        setMentionMenu(null)
      }
    },
    [locked]
  )

  const handleScroll = React.useCallback(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    const els = scroller.querySelectorAll(".ProseMirror h1, .ProseMirror h2, .ProseMirror h3")
    const topEdge = scroller.getBoundingClientRect().top
    let best = 0
    els.forEach((el, i) => {
      if (el.getBoundingClientRect().top - topEdge <= 130) best = i
    })
    setActiveHeadingIdx(best)
  }, [])

  const scrollToHeading = (idx: number) => {
    const scroller = scrollRef.current
    if (!scroller) return
    const els = scroller.querySelectorAll(".ProseMirror h1, .ProseMirror h2, .ProseMirror h3")
    const el = els[idx] as HTMLElement | undefined
    if (el) {
      const targetTop = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 28
      scroller.scrollTo({ top: targetTop, behavior: "smooth" })
      setActiveHeadingIdx(idx)
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (locked || blockMenuOpen || !scrollRef.current) return
    const pm = scrollRef.current.querySelector(".ProseMirror")
    if (!pm) return
    const children = Array.from(pm.children) as HTMLElement[]
    const scrollerRect = scrollRef.current.getBoundingClientRect()
    for (let i = 0; i < children.length; i++) {
      const r = children[i].getBoundingClientRect()
      if (e.clientY >= r.top - 3 && e.clientY <= r.bottom + 3) {
        setHoveredBlock({
          index: i,
          top: r.top - scrollerRect.top + scrollRef.current.scrollTop + 2,
          left: Math.max(8, r.left - scrollerRect.left - 48),
        })
        return
      }
    }
  }

  const getBlockInfo = (blockIndex: number) => {
    if (!editor) return null
    let pos = 0
    const doc = editor.state.doc
    if (blockIndex < 0 || blockIndex >= doc.childCount) return null
    for (let i = 0; i < blockIndex; i++) pos += doc.child(i).nodeSize
    const node = doc.child(blockIndex)
    return { pos, end: pos + node.nodeSize, node }
  }

  const runBlockAction = (act: "add" | "dup" | "up" | "down" | "del") => {
    if (!editor || !hoveredBlock) return
    const info = getBlockInfo(hoveredBlock.index)
    if (!info) return
    if (act === "add") {
      editor.chain().focus().insertContentAt(info.end, { type: "paragraph" }).setTextSelection(info.end + 1).run()
    } else if (act === "dup") {
      editor.chain().focus().insertContentAt(info.end, info.node.toJSON()).run()
      showToast("Block duplicated")
    } else if (act === "del") {
      editor.chain().focus().deleteRange({ from: info.pos, to: info.end }).run()
      showToast("Block removed")
    } else if (act === "up" && hoveredBlock.index > 0) {
      const prev = getBlockInfo(hoveredBlock.index - 1)
      if (prev) {
        editor.chain().focus().deleteRange({ from: info.pos, to: info.end }).insertContentAt(prev.pos, info.node.toJSON()).run()
      }
    } else if (act === "down" && hoveredBlock.index < editor.state.doc.childCount - 1) {
      const next = getBlockInfo(hoveredBlock.index + 1)
      if (next) {
        editor.chain().focus().deleteRange({ from: info.pos, to: info.end }).insertContentAt(next.end - info.node.nodeSize, info.node.toJSON()).run()
      }
    }
    setBlockMenuOpen(false)
  }

  const filteredSlash = React.useMemo(() => {
    if (!slashMenu) return []
    const q = slashMenu.query.trim().toLowerCase()
    return q ? SLASH_ITEMS.filter((i) => i.label.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q)) : SLASH_ITEMS
  }, [slashMenu])

  const filteredPeople = React.useMemo(() => {
    if (!mentionMenu || mentionMenu.kind !== "person") return []
    const q = mentionMenu.query.trim().toLowerCase()
    return q ? WIKI_PEOPLE.filter((p) => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)) : WIKI_PEOPLE
  }, [mentionMenu])

  const filteredChannels = React.useMemo(() => {
    if (!mentionMenu || mentionMenu.kind !== "channel") return []
    const q = mentionMenu.query.trim().toLowerCase()
    return q ? WIKI_CHANNELS.filter((c) => c.label.toLowerCase().includes(q)) : WIKI_CHANNELS
  }, [mentionMenu])

  const applySlash = (item: (typeof SLASH_ITEMS)[number]) => {
    if (!editor || !slashMenu) return
    const { to } = editor.state.selection
    const ch = editor.chain().focus().deleteRange({ from: slashMenu.from, to })
    if (item.id === "paragraph") ch.setParagraph().run()
    else if (item.id === "h1") ch.setHeading({ level: 1 }).run()
    else if (item.id === "h2") ch.setHeading({ level: 2 }).run()
    else if (item.id === "h3") ch.setHeading({ level: 3 }).run()
    else if (item.id === "bullet") ch.toggleBulletList().run()
    else if (item.id === "ordered") ch.toggleOrderedList().run()
    else if (item.id === "checklist")
      ch.insertContent({
        type: "wikiTaskList",
        content: [{ type: "wikiTaskItem", attrs: { checked: false }, content: [{ type: "paragraph", content: [{ type: "text", text: "New checklist item" }] }] }],
      }).run()
    else if (item.id === "table") ch.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
    else if (item.id === "quote") ch.toggleBlockquote().run()
    else if (item.id === "code") ch.toggleCodeBlock().run()
    else if (item.id === "divider") ch.setHorizontalRule().run()
    setSlashMenu(null)
  }

  const applyMention = (label: string, kind: "person" | "channel") => {
    if (!editor || !mentionMenu) return
    const { to } = editor.state.selection
    editor
      .chain()
      .focus()
      .deleteRange({ from: mentionMenu.from, to })
      .insertContent([
        {
          type: kind === "person" ? "wikiMention" : "wikiChannel",
          attrs: { label: label.replace(/^#/, "") },
        },
        { type: "text", text: " " },
      ])
      .run()
    setMentionMenu(null)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (slashMenu && filteredSlash.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSlashMenu({ ...slashMenu, idx: (slashMenu.idx + 1) % filteredSlash.length })
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSlashMenu({ ...slashMenu, idx: (slashMenu.idx - 1 + filteredSlash.length) % filteredSlash.length })
      } else if (e.key === "Enter") {
        e.preventDefault()
        applySlash(filteredSlash[slashMenu.idx])
      } else if (e.key === "Escape") {
        e.preventDefault()
        setSlashMenu(null)
      }
      return
    }
    if (mentionMenu) {
      const list = mentionMenu.kind === "person" ? filteredPeople : filteredChannels
      if (list.length > 0) {
        if (e.key === "ArrowDown") {
          e.preventDefault()
          setMentionMenu({ ...mentionMenu, idx: (mentionMenu.idx + 1) % list.length })
        } else if (e.key === "ArrowUp") {
          e.preventDefault()
          setMentionMenu({ ...mentionMenu, idx: (mentionMenu.idx - 1 + list.length) % list.length })
        } else if (e.key === "Enter") {
          e.preventDefault()
          const picked = list[mentionMenu.idx]
          if (mentionMenu.kind === "person") applyMention((picked as (typeof WIKI_PEOPLE)[number]).name, "person")
          else applyMention((picked as (typeof WIKI_CHANNELS)[number]).label, "channel")
        } else if (e.key === "Escape") {
          e.preventDefault()
          setMentionMenu(null)
        }
      }
    }
  }

  const copyExport = (type: "html" | "text") => {
    if (!editor) return
    const content = type === "html" ? editor.getHTML() : editor.getText()
    navigator.clipboard?.writeText(content).catch(() => {})
    setMenuOpen(false)
    showToast(type === "html" ? "HTML copied to clipboard" : "Plain text copied")
  }

  const clearPage = () => {
    if (!editor) return
    editor.commands.setContent("<h1>Untitled Page</h1><p></p>")
    setIsCleared(true)
    setMenuOpen(false)
    showToast("Page cleared")
  }

  const restorePage = () => {
    if (!editor) return
    editor.commands.setContent(INITIAL_WIKI_HTML)
    setIsCleared(false)
    setEditedLabel("Edited Sep 26")
    setSaveState("Saved")
    showToast("Playbook restored")
  }

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      {/* Single-line Wiki Header (exact match to rich-text-editor-2) */}
      <header className="relative z-20 flex h-13 shrink-0 items-center justify-between border-b px-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold tracking-tight">{pageTitle}</span>
            {locked && (
              <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                <Lock className="size-2.5" /> Locked
              </span>
            )}
            {isCleared && (
              <button
                type="button"
                onClick={restorePage}
                className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium text-foreground hover:bg-muted"
              >
                <RotateCcw className="size-3" /> Restore sample
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span>Support wiki</span>
            <span>·</span>
            <span>{editedLabel}</span>
            <span>·</span>
            <span>{saveState}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Collaborator avatar stack */}
          <div className="flex -space-x-2">
            {WIKI_PEOPLE.map((p) => (
              <div
                key={p.id}
                title={`${p.name} — ${p.role}`}
                className={cn(
                  "flex size-6.5 items-center justify-center rounded-full text-[10px] font-semibold text-white ring-2 ring-background",
                  p.bg
                )}
              >
                {p.initials}
              </div>
            ))}
          </div>

          <div className="ml-1 flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => editor?.chain().focus().undo().run()}
              disabled={locked || !editor?.can().undo()}
              title="Undo"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-35"
            >
              <Undo2 className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().redo().run()}
              disabled={locked || !editor?.can().redo()}
              title="Redo"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-35"
            >
              <Redo2 className="size-3.5" />
            </button>

            {/* Page options ... menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Page options"
                className={cn(
                  "flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground",
                  menuOpen && "bg-muted text-foreground"
                )}
              >
                <MoreHorizontal className="size-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-9 z-40 w-48 rounded-xl border bg-popover p-1.5 text-xs text-popover-foreground shadow-lg">
                  <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">Page</div>
                  <button
                    type="button"
                    onClick={() => setFullWidth((v) => !v)}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 hover:bg-muted"
                  >
                    <span className="flex items-center gap-2">
                      <MoveHorizontal className="size-3.5 text-muted-foreground" /> Full Width
                    </span>
                    {fullWidth && <Check className="size-3.5 text-foreground" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSmallText((v) => !v)}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 hover:bg-muted"
                  >
                    <span className="flex items-center gap-2">
                      <Type className="size-3.5 text-muted-foreground" /> Small Text
                    </span>
                    {smallText && <Check className="size-3.5 text-foreground" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLocked((v) => !v)
                      setMenuOpen(false)
                      showToast(locked ? "Page unlocked" : "Page locked (read-only)")
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 hover:bg-muted"
                  >
                    <span className="flex items-center gap-2">
                      {locked ? (
                        <LockOpen className="size-3.5 text-muted-foreground" />
                      ) : (
                        <Lock className="size-3.5 text-muted-foreground" />
                      )}
                      {locked ? "Unlock Page" : "Lock Page"}
                    </span>
                    {locked && <Check className="size-3.5 text-foreground" />}
                  </button>

                  <div className="my-1.5 h-px bg-border" />
                  <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">Export</div>
                  <button
                    type="button"
                    onClick={() => copyExport("html")}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
                  >
                    <FileCode2 className="size-3.5 text-muted-foreground" /> Copy HTML
                  </button>
                  <button
                    type="button"
                    onClick={() => copyExport("text")}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
                  >
                    <FileText className="size-3.5 text-muted-foreground" /> Copy Text
                  </button>

                  <div className="my-1.5 h-px bg-border" />
                  <button
                    type="button"
                    onClick={clearPage}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-3.5" /> Clear Page
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Scroll Canvas */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => {
          if (!blockMenuOpen) setHoveredBlock(null)
        }}
        onKeyDown={handleKeyDown}
        onClick={() => {
          if (menuOpen) setMenuOpen(false)
        }}
        className={cn(
          "rwpe-editor relative flex-1 overflow-y-auto px-8 py-8",
          smallText && "rwpe-small"
        )}
      >
        <div
          className={cn(
            "relative mx-auto pl-10 pr-8 pb-20 transition-[max-width] duration-200",
            fullWidth ? "max-w-[1040px]" : "max-w-[680px]"
          )}
        >
          <WikiTocContext.Provider
            value={{ headings, activeIdx: activeHeadingIdx, onSelect: scrollToHeading }}
          >
            <EditorContent editor={editor} />
          </WikiTocContext.Provider>
        </div>

        {/* Hover left gutter (+ & 6-dot drag/action grip) */}
        {hoveredBlock && !locked && (
          <div
            style={{ top: hoveredBlock.top, left: hoveredBlock.left }}
            className="absolute z-20 flex items-center gap-0.5 transition-[top] duration-100"
          >
            <button
              type="button"
              onClick={() => runBlockAction("add")}
              title="Insert block below"
              className="flex size-5.5 items-center justify-center rounded text-muted-foreground/70 hover:bg-muted hover:text-foreground"
            >
              <Plus className="size-3.5" />
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setBlockMenuOpen((v) => !v)}
                title="Block options"
                className="flex size-5.5 items-center justify-center rounded text-muted-foreground/70 hover:bg-muted hover:text-foreground"
              >
                <GripVertical className="size-3.5" />
              </button>
              {blockMenuOpen && (
                <div className="absolute left-0 top-7 z-40 w-40 rounded-xl border bg-popover p-1 text-xs text-popover-foreground shadow-lg">
                  <button
                    type="button"
                    onClick={() => runBlockAction("up")}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
                  >
                    <ArrowUp className="size-3.5 text-muted-foreground" /> Move up
                  </button>
                  <button
                    type="button"
                    onClick={() => runBlockAction("down")}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
                  >
                    <ArrowDown className="size-3.5 text-muted-foreground" /> Move down
                  </button>
                  <button
                    type="button"
                    onClick={() => runBlockAction("dup")}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
                  >
                    <Copy className="size-3.5 text-muted-foreground" /> Duplicate
                  </button>
                  <div className="my-1 h-px bg-border" />
                  <button
                    type="button"
                    onClick={() => runBlockAction("del")}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-3.5" /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Compact Selection Bubble Bar */}
        {bubble && editor && !locked && (
          <div
            style={{ top: bubble.top, left: bubble.left }}
            onMouseDown={(e) => e.preventDefault()}
            className="absolute z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
          >
            {[
              { k: "bold", a: editor.isActive("bold"), i: Bold, fn: () => editor.chain().focus().toggleBold().run() },
              { k: "italic", a: editor.isActive("italic"), i: Italic, fn: () => editor.chain().focus().toggleItalic().run() },
              { k: "underline", a: editor.isActive("underline"), i: UnderlineIcon, fn: () => editor.chain().focus().toggleUnderline().run() },
              { k: "strike", a: editor.isActive("strike"), i: Strikethrough, fn: () => editor.chain().focus().toggleStrike().run() },
              { k: "code", a: editor.isActive("code"), i: Code, fn: () => editor.chain().focus().toggleCode().run() },
              { k: "highlight", a: editor.isActive("highlight"), i: Highlighter, fn: () => editor.chain().focus().toggleHighlight().run() },
            ].map((b) => (
              <button
                key={b.k}
                type="button"
                onClick={b.fn}
                className={cn(
                  "flex size-6.5 items-center justify-center rounded-md transition-colors",
                  b.a ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <b.i className="size-3.5" />
              </button>
            ))}
          </div>
        )}

        {/* Slash Command Popover (/) */}
        {slashMenu && (
          <div
            style={{ top: slashMenu.top, left: slashMenu.left }}
            onMouseDown={(e) => e.preventDefault()}
            className="absolute z-40 max-h-60 w-56 overflow-y-auto rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg"
          >
            <div className="px-2 py-1 text-[10px] font-medium text-muted-foreground">Insert block</div>
            {filteredSlash.length === 0 ? (
              <div className="px-2 py-1.5 text-xs text-muted-foreground">No matches</div>
            ) : (
              filteredSlash.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => applySlash(item)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs",
                    i === slashMenu.idx ? "bg-muted" : "hover:bg-muted/60"
                  )}
                >
                  <item.icon className="size-3.5 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <div className="font-medium leading-tight">{item.label}</div>
                    <div className="truncate text-[10px] text-muted-foreground">{item.desc}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {/* @ People & # Channel Mention Popover (exact match to wiki-mention.png) */}
        {mentionMenu && (
          <div
            style={{ top: mentionMenu.top, left: mentionMenu.left }}
            onMouseDown={(e) => e.preventDefault()}
            className="absolute z-40 w-60 rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-lg"
          >
            <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
              {mentionMenu.kind === "person" ? "People" : "Channels"}
            </div>
            {mentionMenu.kind === "person" ? (
              filteredPeople.length === 0 ? (
                <div className="px-2 py-1.5 text-xs text-muted-foreground">No matching people</div>
              ) : (
                filteredPeople.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyMention(p.name, "person")}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs",
                      i === mentionMenu.idx ? "bg-muted" : "hover:bg-muted/60"
                    )}
                  >
                    <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white", p.bg)}>
                      {p.initials}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-medium leading-tight">{p.name}</div>
                      <div className="truncate text-[11px] text-muted-foreground">{p.role}</div>
                    </div>
                  </button>
                ))
              )
            ) : filteredChannels.length === 0 ? (
              <div className="px-2 py-1.5 text-xs text-muted-foreground">No matching channels</div>
            ) : (
              filteredChannels.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => applyMention(c.label, "channel")}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs",
                    i === mentionMenu.idx ? "bg-muted" : "hover:bg-muted/60"
                  )}
                >
                  <Hash className="size-3.5 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <div className="truncate font-mono text-[12px] font-medium">{c.label}</div>
                    <div className="truncate text-[10px] text-muted-foreground">{c.desc}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Right-edge Minimal Outline Rail (exact match to wiki-toc.png) */}
      {headings.length > 0 && (
        <div
          onMouseEnter={() => setTocOpen(true)}
          onMouseLeave={() => setTocOpen(false)}
          className="absolute right-4 top-20 z-20 flex flex-col items-end"
        >
          <div className="flex flex-col items-end gap-2 py-2 pl-4">
            {headings.map((h, i) => (
              <button
                key={h.id}
                type="button"
                onClick={() => scrollToHeading(i)}
                aria-label={h.text}
                className={cn(
                  "h-[2px] rounded-full transition-all",
                  h.level === 1 ? "w-4" : h.level === 2 ? "w-2.5" : "w-1.5",
                  i === activeHeadingIdx
                    ? "w-4! bg-foreground"
                    : "bg-muted-foreground/30 hover:bg-muted-foreground/70"
                )}
              />
            ))}
          </div>

          {tocOpen && (
            <div className="absolute right-0 top-0 w-52 rounded-xl border bg-popover/95 p-2 shadow-lg backdrop-blur-md">
              <div className="space-y-0.5">
                {headings.map((h, i) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => scrollToHeading(i)}
                    style={{ paddingLeft: `${(h.level - 1) * 10 + 8}px` }}
                    className={cn(
                      "block w-full truncate rounded-md py-1 pr-2 text-left text-xs transition-colors",
                      i === activeHeadingIdx
                        ? "bg-muted font-medium text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    {h.text}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {toastMsg && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-foreground px-3.5 py-1.5 text-xs font-medium text-background shadow-md">
          {toastMsg}
        </div>
      )}
    </div>
  )
}
