// 来源: https://ui.tinkererslabs.com/docs/components/annotation-layer/ | 许可证: MIT
// 移植说明: 原作演示引用 /demo/documents/page-1.png，改用同坐标系内联 SVG 合同样张确保离线渲染与高亮框精确对齐；保留 AnnotationLayer 源码不变，并在 Demo 增加可框选 / 只读模式切换与新建批注文字编辑。

import * as React from "react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"
import { Input } from "@/ui/input"
import {
  agreementRegion,
  pageImage,
  paymentRegion,
} from "./document-fixtures"
import { AnnotationLayer, type Annotation } from "./annotation-layer"

const MODES = [
  { key: "editable", label: "框选批注" },
  { key: "readonly", label: "只读查看" },
] as const

const INITIAL_NOTES: Annotation[] = [
  {
    id: "net30",
    ...paymentRegion,
    note: "Finance asked whether this should be net 45.",
    author: "Priya",
  },
  {
    id: "agreement-no",
    ...agreementRegion,
    note: "Verify contract reference matches the signed SOW.",
    author: "Marcus",
  },
]

export default function MischiefAnnotationLayerDemo() {
  const [mode, setMode] = React.useState<(typeof MODES)[number]["key"]>("editable")
  const [notes, setNotes] = React.useState<Annotation[]>(INITIAL_NOTES)
  const [activeId, setActiveId] = React.useState<string | null>("net30")
  const [draftNote, setDraftNote] = React.useState("")
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const seqRef = React.useRef(INITIAL_NOTES.length + 1)

  const readOnly = mode === "readonly"

  return (
    <div className="flex w-full max-w-[420px] flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <VariantTabs items={MODES} value={mode} onChange={setMode} />
        <span className="text-xs text-muted-foreground tabular-nums">
          {notes.length} 条批注
        </span>
      </div>

      <AnnotationLayer
        className="w-full"
        alt="Master Services Agreement, page 1"
        annotations={notes}
        activeId={activeId}
        onActiveChange={(id) => {
          setActiveId(id)
          if (id !== editingId) setEditingId(null)
        }}
        readOnly={readOnly}
        src={pageImage}
        onCreate={(rect) => {
          const nextId = `note-${seqRef.current++}`
          setNotes((current) => [
            ...current,
            {
              id: nextId,
              ...rect,
              note: "New annotation region",
              author: "You",
            },
          ])
          setActiveId(nextId)
          setEditingId(nextId)
          setDraftNote("")
        }}
        onDelete={(id) => {
          setNotes((current) => current.filter((note) => note.id !== id))
          if (editingId === id) setEditingId(null)
        }}
      />

      {editingId && !readOnly ? (
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const trimmed = draftNote.trim()
            if (trimmed) {
              setNotes((current) =>
                current.map((n) =>
                  n.id === editingId ? { ...n, note: trimmed } : n
                )
              )
            }
            setEditingId(null)
            setDraftNote("")
          }}
        >
          <Input
            value={draftNote}
            onChange={(e) => setDraftNote(e.target.value)}
            placeholder="为新框选区域输入批注说明…"
            className="h-8 text-xs"
          />
          <Button type="submit" size="sm" className="h-8 px-2.5 text-xs">
            保存
          </Button>
        </form>
      ) : null}
    </div>
  )
}
