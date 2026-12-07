// Source: https://ui.watermelon.sh/animated-components/inline-edit | License: MIT (WatermelonCorp/watermelon-platform)
// Port notes: Removed mount-time autoFocus on readOnly inputs so the demo does not steal page focus, focusing programmatically when entering edit mode; restored draft values when clicking Cancel or Reset; replaced 92vw with w-full max-w-[440px] inside a 560px layout mini app frame.

import { useEffect, useId, useRef, useState, type FC } from "react"
import { AnimatePresence, motion, type Transition } from "motion/react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  AlarmClockFreeIcons,
  Calendar03Icon,
  Cancel01Icon,
  Edit03Icon,
  Link01Icon,
  Menu02Icon,
  Tick02Icon,
  Ticket02Icon,
} from "@hugeicons/core-free-icons"
import { RotateCcw } from "lucide-react"

interface EditableRowProps {
  icon: Parameters<typeof HugeiconsIcon>[0]["icon"]
  label: string
  value: string
  secondaryValue?: string
  onSave?: (value: string) => void
  onSaveRange?: (v1: string, v2: string) => void
  type?: "text" | "time" | "url"
  multiline?: boolean
}

export interface EventData {
  event: string
  date: string
  start: string
  end: string
  location: string
  url: string
  desc: string
}

interface InlineEditCardProps {
  data: EventData
  onDataChange: (data: EventData) => void
  title?: string
}

const spring: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 28,
  mass: 0.6,
}

const EditableRow: FC<EditableRowProps> = ({
  icon,
  label,
  value,
  secondaryValue,
  onSave,
  onSaveRange,
  type = "text",
  multiline = false,
}) => {
  const [editing, setEditing] = useState(false)
  const [v1, setV1] = useState(value)
  const [v2, setV2] = useState(secondaryValue || "")
  const inputId = useId()
  const secondaryInputId = useId()
  const primaryRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null)
  const isTime = type === "time"

  useEffect(() => {
    setV1(value)
    setV2(secondaryValue || "")
  }, [value, secondaryValue])

  const startEditing = () => {
    setV1(value)
    setV2(secondaryValue || "")
    setEditing(true)
    requestAnimationFrame(() => {
      primaryRef.current?.focus({ preventScroll: true })
    })
  }

  const handleSave = () => {
    if (isTime && onSaveRange) onSaveRange(v1, v2)
    else if (onSave) onSave(v1)
    setEditing(false)
  }

  const handleCancel = () => {
    setV1(value)
    setV2(secondaryValue || "")
    setEditing(false)
  }

  return (
    <motion.div
      layout
      transition={spring}
      className={`relative flex w-full ${multiline ? "flex-col items-start gap-4" : "flex-col gap-2 sm:flex-row sm:items-center sm:gap-4"}`}
    >
      <div
        className={`flex shrink-0 items-center gap-3 ${multiline ? "w-full" : "w-full sm:w-[130px]"}`}
      >
        <HugeiconsIcon
          icon={icon}
          size={24}
          color="#9ca3af"
          strokeWidth={1.5}
        />
        <label
          htmlFor={inputId}
          onClick={() => !editing && startEditing()}
          className="cursor-pointer text-[16px] font-medium text-gray-500 dark:text-gray-400"
        >
          {label}
        </label>
      </div>

      <div className="relative w-full bg-white transition-colors dark:bg-zinc-950">
        <motion.div
          layout
          className="group/content w-full rounded-xl px-2 hover:bg-gray-50 sm:px-3 dark:hover:bg-zinc-900/50"
        >
          <motion.div
            layout
            transition={spring}
            className={`relative flex min-h-[40px] w-full gap-2 overflow-hidden ${multiline ? "flex-col py-2.5" : "items-center"}`}
          >
            {isTime ? (
              <div className="flex w-full gap-2">
                <input
                  ref={(el) => {
                    primaryRef.current = el
                  }}
                  id={inputId}
                  type="text"
                  readOnly={!editing}
                  value={v1}
                  onClick={() => !editing && startEditing()}
                  onChange={(e) => setV1(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSave()
                    if (e.key === "Escape") handleCancel()
                  }}
                  className="h-10 w-full rounded-xl border border-transparent bg-transparent text-[16px] leading-relaxed font-medium text-gray-900 outline-none focus:border-gray-200 dark:text-gray-100 dark:focus:border-zinc-800"
                />
                <input
                  id={secondaryInputId}
                  type="text"
                  readOnly={!editing}
                  value={v2}
                  onClick={() => !editing && startEditing()}
                  onChange={(e) => setV2(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSave()
                    if (e.key === "Escape") handleCancel()
                  }}
                  className="h-10 w-full rounded-xl border border-transparent bg-transparent text-[16px] leading-relaxed font-medium text-gray-900 outline-none focus:border-gray-200 dark:text-gray-100 dark:focus:border-zinc-800"
                />
              </div>
            ) : multiline ? (
              <textarea
                ref={(el) => {
                  primaryRef.current = el
                }}
                id={inputId}
                readOnly={!editing}
                rows={3}
                value={v1}
                onClick={() => !editing && startEditing()}
                onChange={(e) => setV1(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") handleCancel()
                }}
                className="w-full resize-none rounded-xl bg-transparent px-0 py-0 text-[16px] leading-relaxed font-medium text-gray-900 outline-none dark:text-gray-100"
              />
            ) : (
              <input
                ref={(el) => {
                  primaryRef.current = el
                }}
                id={inputId}
                type="text"
                readOnly={!editing}
                value={v1}
                onClick={() => !editing && startEditing()}
                onChange={(e) => setV1(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave()
                  if (e.key === "Escape") handleCancel()
                }}
                className="h-10 w-full rounded-xl bg-transparent text-[15px] font-medium text-gray-900 outline-none sm:text-base dark:text-gray-100"
              />
            )}

            <div className="mr-0.5 flex shrink-0 items-center justify-end">
              <AnimatePresence mode="popLayout" initial={false}>
                {editing ? (
                  <motion.div
                    key="edit"
                    className="flex gap-1"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 40 }}
                    transition={{
                      duration: 0.4,
                      ease: [0.19, 1, 0.22, 1],
                    }}
                  >
                    <motion.button
                      type="button"
                      aria-label={`Save ${label}`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleSave}
                      className="flex size-7 cursor-pointer items-center justify-center rounded-lg bg-gray-900 text-white dark:bg-gray-100 dark:text-black"
                    >
                      <HugeiconsIcon icon={Tick02Icon} size={18} />
                    </motion.button>

                    <motion.button
                      type="button"
                      aria-label={`Cancel ${label}`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleCancel}
                      className="flex size-7 cursor-pointer items-center justify-center rounded-lg bg-gray-900 text-white dark:bg-zinc-800"
                    >
                      <HugeiconsIcon
                        icon={Cancel01Icon}
                        size={18}
                        color="#ffffff"
                      />
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.button
                    type="button"
                    aria-label={`Edit ${label}`}
                    exit={{ opacity: 1 }}
                    key="view"
                    className={`flex size-7 cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white opacity-0 shadow-sm transition-opacity group-hover/content:opacity-100 focus-visible:opacity-100 dark:border-zinc-800 dark:bg-zinc-900 ${multiline ? "mt-1 self-end" : ""}`}
                    onClick={startEditing}
                  >
                    <HugeiconsIcon
                      icon={Edit03Icon}
                      size={18}
                      color="#9ca3af"
                    />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  )
}

export const InlineEditCard: FC<InlineEditCardProps> = ({
  data,
  onDataChange,
  title = "Update Details",
}) => {
  return (
    <div className="h-fit w-full max-w-[440px] rounded-[34px] border border-gray-200 bg-gray-50 p-1.5 shadow-sm transition-colors dark:border-zinc-800 dark:bg-zinc-900">
      <div className="w-full overflow-hidden rounded-[28px] border border-gray-200 bg-white transition-colors dark:border-zinc-800 dark:bg-zinc-950">
        <div className="rounded-t-[32px] border-b border-gray-200 bg-gray-50 px-8 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <h4 className="text-[15px] font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400">
            {title}
          </h4>
        </div>

        <div className="space-y-4 px-4 py-3 sm:space-y-1">
          <EditableRow
            icon={Ticket02Icon}
            label="Event"
            value={data.event}
            onSave={(v) => onDataChange({ ...data, event: v })}
          />
          <EditableRow
            icon={Calendar03Icon}
            label="Date"
            value={data.date}
            onSave={(v) => onDataChange({ ...data, date: v })}
          />
          <EditableRow
            icon={AlarmClockFreeIcons}
            label="Time"
            type="time"
            value={data.start}
            secondaryValue={data.end}
            onSaveRange={(a, b) => onDataChange({ ...data, start: a, end: b })}
          />
          <EditableRow
            icon={Link01Icon}
            label="URL"
            type="url"
            value={data.url}
            onSave={(v) => onDataChange({ ...data, url: v })}
          />
          <div className="mt-2 border-t border-gray-100 pt-4 dark:border-zinc-900">
            <EditableRow
              icon={Menu02Icon}
              label="Description"
              multiline
              value={data.desc}
              onSave={(v) => onDataChange({ ...data, desc: v })}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

const INITIAL_EVENT: EventData = {
  event: "Design Review",
  date: "Thu, Nov 28",
  start: "10:00 AM",
  end: "11:30 AM",
  location: "Studio B",
  url: "https://watermelon.sh/ux",
  desc: "Walk through inline editing micro-interactions, keyboard save/cancel states, and final token contrast checks.",
}

export default function WatermelonInlineEditCardDemo() {
  const [data, setData] = useState<EventData>(INITIAL_EVENT)
  const [saveCount, setSaveCount] = useState(0)

  const handleChange = (next: EventData) => {
    setData(next)
    setSaveCount((c) => c + 1)
  }

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-center justify-between border-b bg-background px-5 py-2.5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Calendar Event</span>
            <span>·</span>
            <span>Hover or click any field to edit in place</span>
          </div>
          <div className="flex items-center gap-3">
            {saveCount > 0 && (
              <span className="text-xs text-muted-foreground tabular-nums">
                {saveCount} saved
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setData(INITIAL_EVENT)
                setSaveCount(0)
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <RotateCcw className="size-3" />
              Reset
            </button>
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center overflow-y-auto bg-muted/30 p-6">
          <InlineEditCard data={data} onDataChange={handleChange} />
        </div>
      </div>
    </div>
  )
}
