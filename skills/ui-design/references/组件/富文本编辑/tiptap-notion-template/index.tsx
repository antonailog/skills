// 自建仿制：参考 https://templates.tiptap.dev/，不是原作代码
// 使用 @tiptap/react v3 + StarterKit + Highlight + Color + TableKit + 自定义 TaskItem/Banner 节点实现 Notion 风格块编辑器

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
import { TextStyle } from "@tiptap/extension-text-style"
import Color from "@tiptap/extension-color"
import Placeholder from "@tiptap/extension-placeholder"
import Typography from "@tiptap/extension-typography"
import { TableKit } from "@tiptap/extension-table"
import {
  ArrowDown,
  ArrowUp,
  Bold,
  Check,
  CheckSquare,
  ChevronDown,
  Code,
  Code2,
  Copy,
  GripVertical,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Moon,
  MoreVertical,
  Pilcrow,
  Plus,
  Quote,
  Redo2,
  RotateCcw,
  Sparkles,
  Strikethrough,
  Sun,
  Table as TableIcon,
  Trash2,
  Underline as UnderlineIcon,
  Undo2,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"
import "./styles.css"

/* ---------- Custom Tiptap Nodes: TaskList, TaskItem, PlaceholderImage, InlineMention ---------- */

const TaskListNode = Node.create({
  name: "taskList",
  group: "block list",
  content: "taskItem+",
  parseHTML() {
    return [{ tag: 'ul[data-type="tnt-task-list"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "ul",
      mergeAttributes(HTMLAttributes, {
        "data-type": "tnt-task-list",
        class: "list-none! pl-0! space-y-1.5 my-3",
      }),
      0,
    ]
  },
})

function TaskItemView({
  node,
  updateAttributes,
}: {
  node: { attrs: { checked?: boolean } }
  updateAttributes: (attrs: Record<string, unknown>) => void
}) {
  const checked = Boolean(node.attrs.checked)
  return (
    <NodeViewWrapper
      as="li"
      className="flex items-start gap-2.5 leading-relaxed list-none"
    >
      <button
        type="button"
        contentEditable={false}
        onClick={() => updateAttributes({ checked: !checked })}
        aria-label="Toggle task"
        className={cn(
          "mt-1 flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
          checked
            ? "border-[#6246ea] bg-[#6246ea] text-white"
            : "border-zinc-300 bg-transparent hover:border-zinc-500 dark:border-zinc-600"
        )}
      >
        {checked && <Check className="size-3 stroke-[2.8]" />}
      </button>
      <NodeViewContent
        className={cn(
          "min-w-0 flex-1 [&>p]:my-0!",
          checked && "text-zinc-400 line-through dark:text-zinc-500"
        )}
      />
    </NodeViewWrapper>
  )
}

const TaskItemNode = Node.create({
  name: "taskItem",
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
    return [{ tag: 'li[data-type="tnt-task-item"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ["li", mergeAttributes(HTMLAttributes, { "data-type": "tnt-task-item" }), 0]
  },
  addNodeView() {
    return ReactNodeViewRenderer(TaskItemView as never)
  },
})

function PlaceholderBannerView() {
  return (
    <NodeViewWrapper className="my-5 select-none">
      <div className="tnt-placeholder-banner relative flex h-[220px] w-full flex-col items-center justify-center overflow-hidden rounded-xl px-6 text-center text-white shadow-sm">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold tracking-tight opacity-95">
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-white/15 text-[11px]">
            ≡
          </span>
          <span>Tiptap</span>
        </div>
        <div className="text-[32px] font-bold leading-none tracking-tight">
          Placeholder
        </div>
        <div className="mt-1 font-serif text-[32px] italic leading-none opacity-95">
          Image
        </div>
        <div className="mt-3 text-xs font-semibold tracking-wide text-white/90">
          tiptap.dev/ui-components
        </div>
        <div className="mt-1.5 text-[10px] text-white/60">
          Uploading images is disabled in this demo for copyright protection.
        </div>
      </div>
    </NodeViewWrapper>
  )
}

const PlaceholderBannerNode = Node.create({
  name: "placeholderBanner",
  group: "block",
  atom: true,
  parseHTML() {
    return [{ tag: 'div[data-type="tnt-banner"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "tnt-banner" })]
  },
  addNodeView() {
    return ReactNodeViewRenderer(PlaceholderBannerView)
  },
})

const InlineMentionNode = Node.create({
  name: "inlineMention",
  group: "inline",
  inline: true,
  atom: true,
  addAttributes() {
    return {
      label: { default: "Alice Johnson" },
    }
  },
  parseHTML() {
    return [{ tag: 'span[data-type="tnt-mention"]' }]
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-type": "tnt-mention",
        class: "tnt-mention",
      }),
      `@${node.attrs.label}`,
    ]
  },
})

/* ---------- Initial Document Content (matches templates.tiptap.dev) ---------- */

const INITIAL_HTML = `
<h1>Welcome to Notion-like template ✨</h1>
<blockquote>
  <p><strong>💌 Invite your colleagues to make this fun!</strong></p>
  <p>Just copy the URL from your browser and share it – everyone with the link can join in and collaborate in real time.</p>
</blockquote>
<p>Start writing your thoughts here … ✏️<br/>Try some <strong>Markdown:</strong></p>
<pre><code># Headings
- Lists
&gt; Quotes
\`Inline code\`</code></pre>
<p>Or type <code>/</code> to open the command menu and discover blocks, formatting, and hidden features.</p>
<hr />
<h2>Make it yours</h2>
<ul>
  <li><p><strong>Select text</strong> to reveal a floating toolbar:<br/><em>Quickly italicize, <span style="color: #0e7490">color</span>, add <a href="#links">links</a>, or <mark data-color="#dcfce7" style="background-color: #dcfce7; color: #166534">highlight text</mark> just as you're used to..</em></p></li>
  <li><p><strong>Hover near any block</strong> to reveal the context handle <code>⠿</code><br/><em>Click to open the context menu (duplicate, delete, reset formatting, and more) or simply drag to move your content anywhere you like!</em></p></li>
  <li><p>Mention teammates with <code>@</code> and add some fun with emoji <code>:</code> 🥳</p></li>
  <li><p>Switch between ☀️ light and 🌑 dark mode – whatever fits your mood.</p></li>
</ul>
<div data-type="tnt-banner"></div>
<blockquote>
  <p><strong>Need a spark? ✨</strong></p>
  <p>Summon the AI Assistant with <code>/ask ai</code> from the context menu, or by selecting text and choosing <code>Improve</code>. Polish your writing, or try a ready-made prompt—the AI menu appears with helpful suggestions.</p>
</blockquote>
<h2>✅ Interactive Tables Included</h2>
<p>This template comes with the full-featured table component. Use the quick extend buttons below the table to add rows or columns, and edit any cell directly.</p>
<table>
  <tbody>
    <tr><th>Name</th><th>Role</th><th>Department</th><th>Location</th></tr>
    <tr><td>Alice Johnson</td><td>Senior Developer</td><td>Engineering</td><td>San Francisco</td></tr>
    <tr><td>Bob Smith</td><td>Product Manager</td><td>Product</td><td>New York</td></tr>
    <tr><td>Carol White</td><td>UX Designer</td><td>Design</td><td>London</td></tr>
    <tr><td>David Chen</td><td>Data Analyst</td><td>Analytics</td><td>Remote</td></tr>
  </tbody>
</table>
<h2>Checklist</h2>
<ul data-type="tnt-task-list">
  <li data-type="tnt-task-item" data-checked="true"><p>Read up to this point</p></li>
  <li data-type="tnt-task-item" data-checked="false"><p>Try a slash command</p></li>
  <li data-type="tnt-task-item" data-checked="false"><p>Mention someone</p></li>
  <li data-type="tnt-task-item" data-checked="false"><p>Use the floating toolbar</p></li>
  <li data-type="tnt-task-item" data-checked="false"><p>Add a color highlight</p></li>
  <li data-type="tnt-task-item" data-checked="false"><p>Explore the context menu &amp; drag blocks</p></li>
  <li data-type="tnt-task-item" data-checked="false"><p>Ask the AI for help</p></li>
</ul>
<h2>Developer quickstart</h2>
<p>Ready to build your own editor? Just run:</p>
<pre><code>npx @tiptap/cli init</code></pre>
<blockquote>
  <p><strong>Did you know?</strong></p>
  <p>Many features here are powered by open-source Tiptap UI Components. Some advanced tools – like the AI Assistant, advanced color palettes, or context menus – are exclusive to paid users.</p>
</blockquote>
<h3>Short description</h3>
<ul>
  <li><p>Content blocks = Node Components</p></li>
  <li><p>Toolbars, menus, and buttons = UI Components</p></li>
</ul>
<hr />
<h3>P.S.</h3>
<p>You’re using the Notion-like template, recreated for interactive preview.</p>
`

/* ---------- Data Constants ---------- */

const TEXT_COLORS = [
  { label: "Default", value: "" },
  { label: "Slate", value: "#52525b" },
  { label: "Cyan", value: "#0e7490" },
  { label: "Indigo", value: "#6246ea" },
  { label: "Emerald", value: "#15803d" },
  { label: "Amber", value: "#b45309" },
  { label: "Rose", value: "#be123c" },
]

const HIGHLIGHT_COLORS = [
  { label: "None", value: "" },
  { label: "Green", value: "#dcfce7" },
  { label: "Yellow", value: "#fef9c3" },
  { label: "Blue", value: "#dbeafe" },
  { label: "Purple", value: "#f3e8ff" },
  { label: "Pink", value: "#fce7f3" },
]

const TEAMMATES = [
  { name: "Alice Johnson", role: "Senior Developer", initials: "AJ", bg: "bg-indigo-500" },
  { name: "Bob Smith", role: "Product Manager", initials: "BS", bg: "bg-emerald-500" },
  { name: "Carol White", role: "UX Designer", initials: "CW", bg: "bg-amber-500" },
  { name: "David Chen", role: "Data Analyst", initials: "DC", bg: "bg-sky-500" },
]

interface HeadingItem {
  id: string
  text: string
  level: number
  index: number
}

interface SlashCommandItem {
  id: string
  title: string
  desc: string
  group: "AI" | "Style" | "Insert"
  icon: React.ComponentType<{ className?: string }>
}

const SLASH_COMMANDS: SlashCommandItem[] = [
  { id: "ask-ai", title: "Ask AI", desc: "Polish or expand your writing", group: "AI", icon: Sparkles },
  { id: "paragraph", title: "Text", desc: "Start writing with plain text", group: "Style", icon: Pilcrow },
  { id: "h1", title: "Heading 1", desc: "Big section heading", group: "Style", icon: Heading1 },
  { id: "h2", title: "Heading 2", desc: "Medium section heading", group: "Style", icon: Heading2 },
  { id: "h3", title: "Heading 3", desc: "Small section heading", group: "Style", icon: Heading3 },
  { id: "bullet", title: "Bullet List", desc: "Simple bulleted list", group: "Style", icon: List },
  { id: "ordered", title: "Numbered List", desc: "Ordered list with numbers", group: "Style", icon: ListOrdered },
  { id: "checklist", title: "Checklist", desc: "Track tasks with checkboxes", group: "Style", icon: CheckSquare },
  { id: "quote", title: "Blockquote", desc: "Callout or quotation bar", group: "Style", icon: Quote },
  { id: "code", title: "Code Block", desc: "Capture formatted code", group: "Insert", icon: Code2 },
  { id: "table", title: "Table", desc: "Insert a 3×3 table", group: "Insert", icon: TableIcon },
  { id: "divider", title: "Divider", desc: "Visually separate blocks", group: "Insert", icon: Minus },
]

const AI_ACTIONS = [
  { id: "improve", label: "Improve writing", transform: (t: string) => `${t.trim().replace(/\.$/, "")} — refined for clarity and conciseness.` },
  { id: "shorter", label: "Make shorter", transform: (t: string) => t.split(/\s+/).slice(0, Math.max(4, Math.ceil(t.split(/\s+/).length * 0.65))).join(" ") + "." },
  { id: "longer", label: "Make longer", transform: (t: string) => `${t.trim()} This gives teams immediate visibility and reduces handoff friction across every stage.` },
  { id: "fix", label: "Fix spelling & grammar", transform: (t: string) => t.replace(/\.\./g, ".").replace(/\s+/g, " ").trim() },
]

export default function TiptapNotionTemplateDemo() {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)

  const [themeOverride, setThemeOverride] = React.useState<"auto" | "light" | "dark">("auto")
  const [headings, setHeadings] = React.useState<HeadingItem[]>([])
  const [activeHeadingIdx, setActiveHeadingIdx] = React.useState(0)
  const [tocOpen, setTocOpen] = React.useState(false)
  const [collabOpen, setCollabOpen] = React.useState(false)
  const [toastMsg, setToastMsg] = React.useState<string | null>(null)

  // Floating selection bubble state
  const [bubble, setBubble] = React.useState<{ top: number; left: number; text: string } | null>(null)
  const [bubbleSub, setBubbleSub] = React.useState<"none" | "turn" | "color" | "link" | "ai" | "more">("none")
  const [linkDraft, setLinkDraft] = React.useState("https://tiptap.dev")
  const [aiPreview, setAiPreview] = React.useState<{ loading: boolean; result: string } | null>(null)

  // Hover block gutter + context menu
  const [hoveredBlock, setHoveredBlock] = React.useState<{
    index: number
    top: number
    left: number
  } | null>(null)
  const [blockMenuOpen, setBlockMenuOpen] = React.useState(false)

  // Slash command & @mention popup
  const [slashMenu, setSlashMenu] = React.useState<{
    top: number
    left: number
    query: string
    from: number
    selectedIndex: number
  } | null>(null)
  const [mentionMenu, setMentionMenu] = React.useState<{
    top: number
    left: number
    query: string
    from: number
    selectedIndex: number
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
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      Typography,
      Placeholder.configure({
        placeholder: "Type '/' for commands…",
      }),
      TableKit,
      TaskListNode,
      TaskItemNode,
      PlaceholderBannerNode,
      InlineMentionNode,
    ],
    content: INITIAL_HTML,
    autofocus: false,
    immediatelyRender: false,
    onUpdate({ editor: ed }) {
      extractHeadings(ed)
      checkTriggers(ed)
    },
    onSelectionUpdate({ editor: ed }) {
      updateBubble(ed)
      checkTriggers(ed)
    },
  })

  const extractHeadings = React.useCallback((ed: NonNullable<typeof editor>) => {
    const list: HeadingItem[] = []
    let idx = 0
    ed.state.doc.descendants((node) => {
      if (node.type.name === "heading") {
        const text = node.textContent.trim()
        if (text) {
          list.push({
            id: `tnt-h-${idx}`,
            text: text.replace(/^[✅✨💌]\s*/, ""),
            level: node.attrs.level as number,
            index: idx,
          })
          idx++
        }
      }
    })
    setHeadings(list)
  }, [])

  const updateBubble = React.useCallback((ed: NonNullable<typeof editor>) => {
    const { from, to, empty } = ed.state.selection
    if (empty || from === to || !scrollRef.current) {
      setBubble(null)
      setBubbleSub("none")
      setAiPreview(null)
      return
    }
    const text = ed.state.doc.textBetween(from, to, " ")
    if (!text.trim()) {
      setBubble(null)
      return
    }
    try {
      const start = ed.view.coordsAtPos(from)
      const end = ed.view.coordsAtPos(to)
      const box = scrollRef.current.getBoundingClientRect()
      const midX = (start.left + end.right) / 2 - box.left
      const topY = start.top - box.top + scrollRef.current.scrollTop - 48
      setBubble({
        top: Math.max(8, topY),
        left: Math.max(200, Math.min(box.width - 210, midX)),
        text,
      })
    } catch {
      setBubble(null)
    }
  }, [])

  const checkTriggers = React.useCallback((ed: NonNullable<typeof editor>) => {
    const { from, empty } = ed.state.selection
    if (!empty || !scrollRef.current) {
      setSlashMenu(null)
      setMentionMenu(null)
      return
    }
    const $pos = ed.state.doc.resolve(from)
    const textBefore = $pos.parent.textBetween(0, $pos.parentOffset, undefined, "\ufffc")
    const slashMatch = /(?:^|\s)\/([a-zA-Z0-9 ]*)$/.exec(textBefore)
    const mentionMatch = /(?:^|\s)@([a-zA-Z0-9 ]*)$/.exec(textBefore)

    const getCoords = () => {
      const coords = ed.view.coordsAtPos(from)
      const box = scrollRef.current!.getBoundingClientRect()
      return {
        top: coords.bottom - box.top + scrollRef.current!.scrollTop + 6,
        left: Math.max(24, Math.min(box.width - 260, coords.left - box.left)),
      }
    }

    if (slashMatch) {
      const { top, left } = getCoords()
      setSlashMenu({
        top,
        left,
        query: slashMatch[1],
        from: from - slashMatch[1].length - 1,
        selectedIndex: 0,
      })
      setMentionMenu(null)
    } else if (mentionMatch) {
      const { top, left } = getCoords()
      setMentionMenu({
        top,
        left,
        query: mentionMatch[1],
        from: from - mentionMatch[1].length - 1,
        selectedIndex: 0,
      })
      setSlashMenu(null)
    } else {
      setSlashMenu(null)
      setMentionMenu(null)
    }
  }, [])

  React.useEffect(() => {
    if (editor) extractHeadings(editor)
  }, [editor, extractHeadings])

  // Sync active heading on scroll
  const handleScroll = React.useCallback(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    const headingEls = scroller.querySelectorAll(".ProseMirror h1, .ProseMirror h2, .ProseMirror h3")
    const scrollerTop = scroller.getBoundingClientRect().top
    let best = 0
    headingEls.forEach((el, idx) => {
      const rect = el.getBoundingClientRect()
      if (rect.top - scrollerTop <= 130) {
        best = idx
      }
    })
    setActiveHeadingIdx(best)
  }, [])

  const scrollToHeading = (idx: number) => {
    const scroller = scrollRef.current
    if (!scroller) return
    const headingEls = scroller.querySelectorAll(".ProseMirror h1, .ProseMirror h2, .ProseMirror h3")
    const target = headingEls[idx] as HTMLElement | undefined
    if (target) {
      const top =
        target.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop -
        32
      scroller.scrollTo({ top, behavior: "smooth" })
      setActiveHeadingIdx(idx)
    }
  }

  // Track hovered top-level block for left context handle
  const handleEditorMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (blockMenuOpen || !scrollRef.current) return
    const pm = scrollRef.current.querySelector(".ProseMirror")
    if (!pm) return
    const children = Array.from(pm.children) as HTMLElement[]
    const scrollerRect = scrollRef.current.getBoundingClientRect()
    for (let i = 0; i < children.length; i++) {
      const r = children[i].getBoundingClientRect()
      if (e.clientY >= r.top - 4 && e.clientY <= r.bottom + 4) {
        setHoveredBlock({
          index: i,
          top: r.top - scrollerRect.top + scrollRef.current.scrollTop + 2,
          left: Math.max(10, r.left - scrollerRect.left - 54),
        })
        return
      }
    }
  }

  const getBlockPosRange = (blockIndex: number) => {
    if (!editor) return null
    let pos = 0
    const doc = editor.state.doc
    if (blockIndex < 0 || blockIndex >= doc.childCount) return null
    for (let i = 0; i < blockIndex; i++) {
      pos += doc.child(i).nodeSize
    }
    const node = doc.child(blockIndex)
    return { pos, end: pos + node.nodeSize, node }
  }

  const handleBlockAction = (action: "duplicate" | "delete" | "up" | "down" | "reset" | "insertBelow") => {
    if (!editor || !hoveredBlock) return
    const info = getBlockPosRange(hoveredBlock.index)
    if (!info) return
    const { pos, end, node } = info

    if (action === "insertBelow") {
      editor.chain().focus().insertContentAt(end, { type: "paragraph" }).setTextSelection(end + 1).run()
      setBlockMenuOpen(false)
      return
    }
    if (action === "duplicate") {
      editor.chain().focus().insertContentAt(end, node.toJSON()).run()
      showToast("Block duplicated")
    } else if (action === "delete") {
      editor.chain().focus().deleteRange({ from: pos, to: end }).run()
      showToast("Block deleted")
    } else if (action === "reset") {
      editor.chain().focus().setTextSelection({ from: pos + 1, to: Math.max(pos + 1, end - 1) }).unsetAllMarks().setParagraph().run()
      showToast("Formatting reset")
    } else if (action === "up" && hoveredBlock.index > 0) {
      const prev = getBlockPosRange(hoveredBlock.index - 1)
      if (prev) {
        const json = node.toJSON()
        editor.chain().focus().deleteRange({ from: pos, to: end }).insertContentAt(prev.pos, json).run()
        setHoveredBlock({ ...hoveredBlock, index: hoveredBlock.index - 1 })
      }
    } else if (action === "down" && hoveredBlock.index < editor.state.doc.childCount - 1) {
      const next = getBlockPosRange(hoveredBlock.index + 1)
      if (next) {
        const json = node.toJSON()
        const targetPos = next.end - node.nodeSize
        editor.chain().focus().deleteRange({ from: pos, to: end }).insertContentAt(targetPos, json).run()
        setHoveredBlock({ ...hoveredBlock, index: hoveredBlock.index + 1 })
      }
    }
    setBlockMenuOpen(false)
  }

  const filteredSlash = React.useMemo(() => {
    if (!slashMenu) return []
    const q = slashMenu.query.trim().toLowerCase()
    if (!q) return SLASH_COMMANDS
    return SLASH_COMMANDS.filter(
      (c) => c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q)
    )
  }, [slashMenu])

  const filteredMentions = React.useMemo(() => {
    if (!mentionMenu) return []
    const q = mentionMenu.query.trim().toLowerCase()
    if (!q) return TEAMMATES
    return TEAMMATES.filter(
      (m) => m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q)
    )
  }, [mentionMenu])

  const runSlashCommand = (item: SlashCommandItem) => {
    if (!editor || !slashMenu) return
    const { to } = editor.state.selection
    const chain = editor.chain().focus().deleteRange({ from: slashMenu.from, to })
    switch (item.id) {
      case "ask-ai":
        chain.insertContent("✨ AI Draft: Summarize the key decisions and next owners for this workspace.").run()
        showToast("AI Assistant inserted draft")
        break
      case "paragraph":
        chain.setParagraph().run()
        break
      case "h1":
        chain.setHeading({ level: 1 }).run()
        break
      case "h2":
        chain.setHeading({ level: 2 }).run()
        break
      case "h3":
        chain.setHeading({ level: 3 }).run()
        break
      case "bullet":
        chain.toggleBulletList().run()
        break
      case "ordered":
        chain.toggleOrderedList().run()
        break
      case "checklist":
        chain.insertContent({
          type: "taskList",
          content: [{ type: "taskItem", attrs: { checked: false }, content: [{ type: "paragraph", content: [{ type: "text", text: "New task item" }] }] }],
        }).run()
        break
      case "quote":
        chain.toggleBlockquote().run()
        break
      case "code":
        chain.toggleCodeBlock().run()
        break
      case "table":
        chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
        break
      case "divider":
        chain.setHorizontalRule().run()
        break
    }
    setSlashMenu(null)
  }

  const runMention = (person: (typeof TEAMMATES)[number]) => {
    if (!editor || !mentionMenu) return
    const { to } = editor.state.selection
    editor
      .chain()
      .focus()
      .deleteRange({ from: mentionMenu.from, to })
      .insertContent([
        { type: "inlineMention", attrs: { label: person.name } },
        { type: "text", text: " " },
      ])
      .run()
    setMentionMenu(null)
  }

  const triggerAiAction = (action: (typeof AI_ACTIONS)[number]) => {
    if (!bubble) return
    setAiPreview({ loading: true, result: "" })
    const target = action.transform(bubble.text)
    window.setTimeout(() => {
      setAiPreview({ loading: false, result: target })
    }, 520)
  }

  const handleEditorKeyDown = (e: React.KeyboardEvent) => {
    if (slashMenu && filteredSlash.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSlashMenu({ ...slashMenu, selectedIndex: (slashMenu.selectedIndex + 1) % filteredSlash.length })
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSlashMenu({
          ...slashMenu,
          selectedIndex: (slashMenu.selectedIndex - 1 + filteredSlash.length) % filteredSlash.length,
        })
      } else if (e.key === "Enter") {
        e.preventDefault()
        runSlashCommand(filteredSlash[slashMenu.selectedIndex])
      } else if (e.key === "Escape") {
        e.preventDefault()
        setSlashMenu(null)
      }
      return
    }
    if (mentionMenu && filteredMentions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setMentionMenu({ ...mentionMenu, selectedIndex: (mentionMenu.selectedIndex + 1) % filteredMentions.length })
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setMentionMenu({
          ...mentionMenu,
          selectedIndex: (mentionMenu.selectedIndex - 1 + filteredMentions.length) % filteredMentions.length,
        })
      } else if (e.key === "Enter") {
        e.preventDefault()
        runMention(filteredMentions[mentionMenu.selectedIndex])
      } else if (e.key === "Escape") {
        e.preventDefault()
        setMentionMenu(null)
      }
    }
  }

  const toggleTheme = () => {
    setThemeOverride((prev) => {
      if (prev === "dark") return "light"
      if (prev === "light") return "dark"
      const isDocDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark")
      return isDocDark ? "light" : "dark"
    })
  }

  const isLocalDark =
    themeOverride === "dark" ||
    (themeOverride === "auto" &&
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark"))

  const currentBlockLabel = editor?.isActive("heading", { level: 1 })
    ? "Heading 1"
    : editor?.isActive("heading", { level: 2 })
      ? "Heading 2"
      : editor?.isActive("heading", { level: 3 })
        ? "Heading 3"
        : editor?.isActive("blockquote")
          ? "Quote"
          : "Text"

  return (
    <div
      ref={containerRef}
      className={cn(
        "tnt-root relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background transition-colors",
        themeOverride === "dark" && "dark tnt-force-dark",
        themeOverride === "light" && "tnt-force-light"
      )}
    >
      {/* Ultra-minimal top header matching templates.tiptap.dev */}
      <header className="relative z-20 flex h-11 shrink-0 items-center justify-end gap-1.5 border-b border-black/[0.06] px-4 dark:border-white/[0.08]">
        <button
          type="button"
          onClick={() => editor?.chain().focus().undo().run()}
          disabled={!editor?.can().undo()}
          title="Undo"
          className="flex size-7 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-35 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <Undo2 className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor?.chain().focus().redo().run()}
          disabled={!editor?.can().redo()}
          title="Redo"
          className="flex size-7 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-35 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <Redo2 className="size-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-black/[0.08] dark:bg-white/[0.1]" />

        <button
          type="button"
          onClick={toggleTheme}
          title="Toggle light/dark mode"
          className={cn(
            "flex size-7 items-center justify-center rounded-md transition-colors",
            isLocalDark
              ? "bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
              : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
          )}
        >
          {isLocalDark ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
        </button>

        <div className="mx-1 h-4 w-px bg-black/[0.08] dark:bg-white/[0.1]" />

        <div className="relative">
          <button
            type="button"
            onClick={() => setCollabOpen((v) => !v)}
            title="Live collaborators"
            className="flex size-7 items-center justify-center rounded-full bg-amber-100 text-[11px] font-semibold text-amber-800 ring-2 ring-lime-400/70 transition-transform hover:scale-105 dark:bg-amber-900/60 dark:text-amber-200"
          >
            AJ
          </button>
          {collabOpen && (
            <div className="absolute right-0 top-9 z-40 w-56 rounded-xl border border-black/[0.08] bg-white p-2.5 shadow-lg dark:border-white/[0.1] dark:bg-zinc-900">
              <div className="mb-2 flex items-center justify-between px-1 text-[11px] font-medium text-zinc-500">
                <span className="flex items-center gap-1.5">
                  <Users className="size-3" /> Active now (2)
                </span>
                <span className="size-1.5 rounded-full bg-emerald-500" />
              </div>
              <div className="space-y-1.5">
                {TEAMMATES.slice(0, 2).map((t) => (
                  <div key={t.name} className="flex items-center gap-2 rounded-lg px-1.5 py-1 text-xs">
                    <span className={cn("flex size-5 items-center justify-center rounded-full text-[10px] font-semibold text-white", t.bg)}>
                      {t.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{t.name}</div>
                      <div className="truncate text-[10px] text-zinc-400">{t.role}</div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setCollabOpen(false)
                  showToast("Share link copied")
                }}
                className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-black/[0.08] py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-white/[0.1] dark:hover:bg-zinc-800"
              >
                <Copy className="size-3" /> Copy room link
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main editor scroll region */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        onMouseMove={handleEditorMouseMove}
        onMouseLeave={() => {
          if (!blockMenuOpen) setHoveredBlock(null)
        }}
        onKeyDown={handleEditorKeyDown}
        className="tnt-editor relative flex-1 overflow-y-auto px-6 py-8"
      >
        <div className="relative mx-auto max-w-[650px] pl-10 pr-6 pb-20">
          <EditorContent editor={editor} />

          {/* Table quick-extend row / col controls */}
          {editor?.isActive("table") && (
            <div className="mt-1.5 flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => editor.chain().focus().addRowAfter().run()}
                className="inline-flex items-center gap-1 rounded-md border border-black/[0.08] bg-zinc-50 px-2 py-1 text-[11px] font-medium text-zinc-600 hover:bg-zinc-100 dark:border-white/[0.1] dark:bg-zinc-900 dark:text-zinc-300"
              >
                <Plus className="size-3" /> Add row
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().addColumnAfter().run()}
                className="inline-flex items-center gap-1 rounded-md border border-black/[0.08] bg-zinc-50 px-2 py-1 text-[11px] font-medium text-zinc-600 hover:bg-zinc-100 dark:border-white/[0.1] dark:bg-zinc-900 dark:text-zinc-300"
              >
                <Plus className="size-3" /> Add column
              </button>
              <button
                type="button"
                onClick={() => editor.chain().focus().deleteRow().run()}
                className="inline-flex items-center gap-1 rounded-md border border-black/[0.08] bg-zinc-50 px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50 dark:border-white/[0.1] dark:bg-zinc-900 dark:text-rose-400"
              >
                <Trash2 className="size-3" /> Delete row
              </button>
            </div>
          )}
        </div>

        {/* Left hover block handle (+ & 6-dot grip) */}
        {hoveredBlock && (
          <div
            style={{ top: hoveredBlock.top, left: hoveredBlock.left }}
            className="absolute z-20 flex items-center gap-0.5 transition-[top] duration-100"
          >
            <button
              type="button"
              onClick={() => handleBlockAction("insertBelow")}
              title="Add block below"
              className="flex size-6 items-center justify-center rounded text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <Plus className="size-3.5" />
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setBlockMenuOpen((v) => !v)}
                title="Click for block actions"
                className="flex size-6 items-center justify-center rounded text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <GripVertical className="size-3.5" />
              </button>
              {blockMenuOpen && (
                <div className="absolute left-0 top-7 z-40 w-44 rounded-xl border border-black/[0.08] bg-white p-1.5 text-xs shadow-xl dark:border-white/[0.1] dark:bg-zinc-900">
                  <button
                    type="button"
                    onClick={() => handleBlockAction("up")}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <ArrowUp className="size-3.5 text-zinc-500" /> Move up
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBlockAction("down")}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <ArrowDown className="size-3.5 text-zinc-500" /> Move down
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBlockAction("duplicate")}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <Copy className="size-3.5 text-zinc-500" /> Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBlockAction("reset")}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <RotateCcw className="size-3.5 text-zinc-500" /> Reset formatting
                  </button>
                  <div className="my-1 h-px bg-black/[0.06] dark:bg-white/[0.08]" />
                  <button
                    type="button"
                    onClick={() => handleBlockAction("delete")}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
                  >
                    <Trash2 className="size-3.5" /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Selection Floating Bubble Toolbar (exact match to templates.tiptap.dev) */}
        {bubble && editor && (
          <div
            style={{ top: bubble.top, left: bubble.left }}
            onMouseDown={(e) => e.preventDefault()}
            className="absolute z-30 -translate-x-1/2"
          >
            <div className="flex items-center gap-0.5 rounded-xl border border-black/[0.08] bg-white px-1.5 py-1 shadow-[0_8px_24px_rgba(0,0,0,0.09)] dark:border-white/[0.12] dark:bg-zinc-900">
              <button
                type="button"
                onClick={() => setBubbleSub((s) => (s === "ai" ? "none" : "ai"))}
                className={cn(
                  "flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors",
                  bubbleSub === "ai"
                    ? "bg-[#6246ea]/12 text-[#6246ea]"
                    : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                )}
              >
                <Sparkles className="size-3.5 text-[#6246ea]" />
                <span>Improve</span>
              </button>

              <div className="mx-0.5 h-4 w-px bg-black/[0.08] dark:bg-white/[0.1]" />

              <button
                type="button"
                onClick={() => setBubbleSub((s) => (s === "turn" ? "none" : "turn"))}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <span>{currentBlockLabel}</span>
                <ChevronDown className="size-3 opacity-60" />
              </button>

              <div className="mx-0.5 h-4 w-px bg-black/[0.08] dark:bg-white/[0.1]" />

              {[
                { key: "bold", active: editor.isActive("bold"), icon: Bold, run: () => editor.chain().focus().toggleBold().run() },
                { key: "italic", active: editor.isActive("italic"), icon: Italic, run: () => editor.chain().focus().toggleItalic().run() },
                { key: "underline", active: editor.isActive("underline"), icon: UnderlineIcon, run: () => editor.chain().focus().toggleUnderline().run() },
                { key: "strike", active: editor.isActive("strike"), icon: Strikethrough, run: () => editor.chain().focus().toggleStrike().run() },
                { key: "code", active: editor.isActive("code"), icon: Code, run: () => editor.chain().focus().toggleCode().run() },
              ].map((btn) => (
                <button
                  key={btn.key}
                  type="button"
                  onClick={btn.run}
                  className={cn(
                    "flex size-7 items-center justify-center rounded-lg transition-colors",
                    btn.active
                      ? "bg-[#6246ea]/12 text-[#6246ea]"
                      : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  )}
                >
                  <btn.icon className="size-3.5" />
                </button>
              ))}

              <div className="mx-0.5 h-4 w-px bg-black/[0.08] dark:bg-white/[0.1]" />

              <button
                type="button"
                onClick={() => setBubbleSub((s) => (s === "link" ? "none" : "link"))}
                className={cn(
                  "flex size-7 items-center justify-center rounded-lg transition-colors",
                  editor.isActive("link") || bubbleSub === "link"
                    ? "bg-[#6246ea]/12 text-[#6246ea]"
                    : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                )}
              >
                <Link2 className="size-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setBubbleSub((s) => (s === "color" ? "none" : "color"))}
                className={cn(
                  "flex items-center gap-0.5 rounded-lg px-1.5 py-1 text-xs font-medium transition-colors",
                  bubbleSub === "color"
                    ? "bg-[#6246ea]/12 text-[#6246ea]"
                    : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                )}
              >
                <span className="flex size-4 items-center justify-center rounded-full border border-zinc-300 text-[10px] font-semibold dark:border-zinc-600">
                  A
                </span>
                <ChevronDown className="size-2.5 opacity-60" />
              </button>

              <button
                type="button"
                onClick={() => setBubbleSub((s) => (s === "more" ? "none" : "more"))}
                className="flex size-7 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <MoreVertical className="size-3.5" />
              </button>
            </div>

            {/* Sub-panels for Bubble Toolbar */}
            {bubbleSub === "ai" && (
              <div className="mt-1.5 w-72 rounded-xl border border-black/[0.08] bg-white p-2 text-xs shadow-xl dark:border-white/[0.12] dark:bg-zinc-900">
                {!aiPreview ? (
                  <div className="space-y-0.5">
                    <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      AI Assistant
                    </div>
                    {AI_ACTIONS.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => triggerAiAction(a)}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      >
                        <Sparkles className="size-3.5 text-[#6246ea]" />
                        <span>{a.label}</span>
                      </button>
                    ))}
                  </div>
                ) : aiPreview.loading ? (
                  <div className="flex items-center gap-2 px-2 py-2.5 text-zinc-500">
                    <Sparkles className="size-3.5 animate-pulse text-[#6246ea]" />
                    <span>Refining selection…</span>
                  </div>
                ) : (
                  <div className="space-y-2 p-1">
                    <div className="rounded-lg bg-[#6246ea]/[0.06] p-2 text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
                      {aiPreview.result}
                    </div>
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setAiPreview(null)}
                        className="rounded-md px-2 py-1 text-[11px] text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      >
                        Discard
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          editor.chain().focus().insertContent(aiPreview.result).run()
                          setAiPreview(null)
                          setBubble(null)
                          showToast("AI suggestion applied")
                        }}
                        className="rounded-md bg-[#6246ea] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#5238d3]"
                      >
                        Replace
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {bubbleSub === "turn" && (
              <div className="mt-1.5 w-44 rounded-xl border border-black/[0.08] bg-white p-1.5 text-xs shadow-xl dark:border-white/[0.12] dark:bg-zinc-900">
                {[
                  { label: "Text", icon: Pilcrow, run: () => editor.chain().focus().setParagraph().run() },
                  { label: "Heading 1", icon: Heading1, run: () => editor.chain().focus().setHeading({ level: 1 }).run() },
                  { label: "Heading 2", icon: Heading2, run: () => editor.chain().focus().setHeading({ level: 2 }).run() },
                  { label: "Heading 3", icon: Heading3, run: () => editor.chain().focus().setHeading({ level: 3 }).run() },
                  { label: "Bullet list", icon: List, run: () => editor.chain().focus().toggleBulletList().run() },
                  { label: "Blockquote", icon: Quote, run: () => editor.chain().focus().toggleBlockquote().run() },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      opt.run()
                      setBubbleSub("none")
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <opt.icon className="size-3.5 text-zinc-500" />
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            )}

            {bubbleSub === "color" && (
              <div className="mt-1.5 w-56 rounded-xl border border-black/[0.08] bg-white p-2.5 text-xs shadow-xl dark:border-white/[0.12] dark:bg-zinc-900">
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Text color
                </div>
                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {TEXT_COLORS.map((c) => (
                    <button
                      key={c.label}
                      type="button"
                      title={c.label}
                      onClick={() => {
                        if (c.value) editor.chain().focus().setColor(c.value).run()
                        else editor.chain().focus().unsetColor().run()
                        setBubbleSub("none")
                      }}
                      className="flex size-6 items-center justify-center rounded-md border border-black/10 text-[11px] font-semibold hover:scale-105 dark:border-white/15"
                      style={{ color: c.value || undefined }}
                    >
                      A
                    </button>
                  ))}
                </div>
                <div className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  <Highlighter className="size-3" /> Highlight
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {HIGHLIGHT_COLORS.map((h) => (
                    <button
                      key={h.label}
                      type="button"
                      title={h.label}
                      onClick={() => {
                        if (h.value) editor.chain().focus().toggleHighlight({ color: h.value }).run()
                        else editor.chain().focus().unsetHighlight().run()
                        setBubbleSub("none")
                      }}
                      className="size-6 rounded-md border border-black/10 hover:scale-105 dark:border-white/15"
                      style={{ backgroundColor: h.value || "transparent" }}
                    />
                  ))}
                </div>
              </div>
            )}

            {bubbleSub === "link" && (
              <div
                onMouseDown={(e) => e.stopPropagation()}
                className="mt-1.5 flex items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white p-1.5 shadow-xl dark:border-white/[0.12] dark:bg-zinc-900"
              >
                <input
                  value={linkDraft}
                  onChange={(e) => setLinkDraft(e.target.value)}
                  placeholder="https://..."
                  className="w-44 rounded-md border border-black/10 bg-transparent px-2 py-1 text-xs outline-none dark:border-white/15"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (linkDraft.trim()) {
                      editor.chain().focus().setLink({ href: linkDraft.trim() }).run()
                    } else {
                      editor.chain().focus().unsetLink().run()
                    }
                    setBubbleSub("none")
                  }}
                  className="rounded-md bg-[#6246ea] px-2 py-1 text-xs font-medium text-white"
                >
                  Apply
                </button>
              </div>
            )}

            {bubbleSub === "more" && (
              <div className="mt-1.5 w-44 rounded-xl border border-black/[0.08] bg-white p-1.5 text-xs shadow-xl dark:border-white/[0.12] dark:bg-zinc-900">
                <button
                  type="button"
                  onClick={() => {
                    editor.chain().focus().unsetAllMarks().run()
                    setBubbleSub("none")
                    showToast("Formatting cleared")
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <RotateCcw className="size-3.5 text-zinc-500" /> Clear formatting
                </button>
              </div>
            )}
          </div>
        )}

        {/* Slash Command Menu (/) */}
        {slashMenu && (
          <div
            style={{ top: slashMenu.top, left: slashMenu.left }}
            onMouseDown={(e) => e.preventDefault()}
            className="absolute z-40 max-h-64 w-60 overflow-y-auto rounded-xl border border-black/[0.08] bg-white p-1.5 shadow-xl dark:border-white/[0.12] dark:bg-zinc-900"
          >
            {filteredSlash.length === 0 ? (
              <div className="px-2.5 py-2 text-xs text-zinc-400">No matching commands</div>
            ) : (
              filteredSlash.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => runSlashCommand(item)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs transition-colors",
                    idx === slashMenu.selectedIndex
                      ? "bg-zinc-100 dark:bg-zinc-800"
                      : "hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-md border border-black/[0.07] bg-white dark:border-white/[0.08] dark:bg-zinc-950",
                      item.group === "AI" && "text-[#6246ea]"
                    )}
                  >
                    <item.icon className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-medium leading-tight">{item.title}</div>
                    <div className="truncate text-[10px] text-zinc-400">{item.desc}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {/* @ Mention Popup */}
        {mentionMenu && (
          <div
            style={{ top: mentionMenu.top, left: mentionMenu.left }}
            onMouseDown={(e) => e.preventDefault()}
            className="absolute z-40 w-56 rounded-xl border border-black/[0.08] bg-white p-1.5 shadow-xl dark:border-white/[0.12] dark:bg-zinc-900"
          >
            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Mention teammate
            </div>
            {filteredMentions.length === 0 ? (
              <div className="px-2 py-1.5 text-xs text-zinc-400">No people found</div>
            ) : (
              filteredMentions.map((person, idx) => (
                <button
                  key={person.name}
                  type="button"
                  onClick={() => runMention(person)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs",
                    idx === mentionMenu.selectedIndex
                      ? "bg-zinc-100 dark:bg-zinc-800"
                      : "hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                  )}
                >
                  <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white", person.bg)}>
                    {person.initials}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-medium">{person.name}</div>
                    <div className="truncate text-[10px] text-zinc-400">{person.role}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Right-edge Minimal TOC Tick Rail + Hover Card (matches tiptap-toc.png) */}
      {headings.length > 0 && (
        <div
          onMouseEnter={() => setTocOpen(true)}
          onMouseLeave={() => setTocOpen(false)}
          className="absolute right-4 top-16 z-20 flex flex-col items-end"
        >
          <div className="flex flex-col items-end gap-2.5 py-2 pl-4">
            {headings.map((h, i) => {
              const isActive = i === activeHeadingIdx
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => scrollToHeading(i)}
                  aria-label={h.text}
                  className={cn(
                    "h-[2px] rounded-full transition-all",
                    h.level === 1 ? "w-4" : h.level === 2 ? "w-3" : "w-2",
                    isActive
                      ? "w-4! bg-zinc-900 dark:bg-white"
                      : "bg-zinc-300 hover:bg-zinc-500 dark:bg-zinc-700 dark:hover:bg-zinc-400"
                  )}
                />
              )
            })}
          </div>

          {tocOpen && (
            <div className="absolute right-0 top-0 w-56 rounded-2xl border border-black/[0.08] bg-white/95 p-3 shadow-[0_12px_32px_rgba(0,0,0,0.09)] backdrop-blur-md dark:border-white/[0.1] dark:bg-zinc-900/95">
              <div className="space-y-0.5">
                {headings.map((h, i) => {
                  const isActive = i === activeHeadingIdx
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => scrollToHeading(i)}
                      style={{ paddingLeft: `${(h.level - 1) * 12 + 8}px` }}
                      className={cn(
                        "block w-full truncate rounded-lg py-1 pr-2 text-left text-xs transition-colors",
                        isActive
                          ? "font-medium text-[#6246ea] dark:text-[#9c87ff]"
                          : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      )}
                    >
                      {h.text}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subtle in-frame toast feedback */}
      {toastMsg && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white shadow-lg dark:bg-zinc-100 dark:text-zinc-900">
          {toastMsg}
        </div>
      )}
    </div>
  )
}
