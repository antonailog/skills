// 来源：https://brioui.com/docs/components/contact-form ｜ 许可证：MIT（brio-ui/brio-ui）
// 移植改动：抽离内联样式至 brio-conditional-form.css 并全部加上 .bcf-* / bcf-spin 前缀，补充深色模式变量；
// 外层包入 560px 迷你应用框，顶部附演示切换（正常提交 / 模拟失败）与预填按钮，方便验证全部交互状态。

import {
  AnimatePresence,
  animate,
  motion,
  useAnimate,
  useMotionValue,
  type MotionValue,
  type Transition,
} from "motion/react"
import {
  createElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FormEvent,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"
import "./brio-conditional-form.css"

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)"
function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY)
  mq.addEventListener("change", onChange)
  return () => mq.removeEventListener("change", onChange)
}
const getReduced = () => window.matchMedia(REDUCED_QUERY).matches
const getServerReduced = () => false

const UI_ICONS = {
  suitcase: [
    [
      "path",
      {
        d: "M8 7H4C2.89543 7 2 7.89543 2 9V19C2 20.1046 2.89543 21 4 21H20C21.1046 21 22 20.1046 22 19V9C22 7.89543 21.1046 7 20 7H16M8 7V3.6C8 3.26863 8.26863 3 8.6 3H15.4C15.7314 3 16 3.26863 16 3.6V7M8 7H16",
      },
    ],
  ],
  "headset-help": [
    [
      "path",
      {
        d: "M4 11.4998L3.51493 11.6211C2.62459 11.8437 2 12.6436 2 13.5614V15.4382C2 16.356 2.62459 17.1559 3.51493 17.3785L5.25448 17.8134C5.63317 17.9081 6 17.6217 6 17.2313V11.7683C6 11.3779 5.63317 11.0915 5.25448 11.1862L4 11.4998ZM4 11.4998V11C4 6.58172 7.58172 3 12 3C16.4183 3 20 6.58172 20 11V11.4998M20 11.4998L20.4851 11.6211C21.3754 11.8437 22 12.6436 22 13.5614V15.4382C22 16.356 21.3754 17.1559 20.4851 17.3785L20 17.4998M20 11.4998L18.7455 11.1862C18.3668 11.0915 18 11.3779 18 11.7683V17.2313C18 17.6217 18.3668 17.9081 18.7455 17.8134L20 17.4998M15 20.5H18C19.1046 20.5 20 19.6046 20 18.5V18V17.4998M15 20.5C15 19.6716 14.3284 19 13.5 19H10.5C9.67157 19 9 19.6716 9 20.5C9 21.3284 9.67157 22 10.5 22H13.5C14.3284 22 15 21.3284 15 20.5Z",
      },
    ],
  ],
  megaphone: [
    [
      "path",
      {
        d: "M14 14V6M14 14L20.1023 17.487C20.5023 17.7156 21 17.4268 21 16.9661V3.03391C21 2.57321 20.5023 2.28439 20.1023 2.51296L14 6M14 14H7C4.79086 14 3 12.2091 3 10V10C3 7.79086 4.79086 6 7 6H14",
      },
    ],
    [
      "path",
      {
        d: "M7.75716 19.3001L7 14H11L11.6772 18.7401C11.8476 19.9329 10.922 21 9.71716 21C8.73186 21 7.8965 20.2755 7.75716 19.3001Z",
      },
    ],
  ],
  "chat-lines": [
    ["path", { d: "M8 10L12 10L16 10" }],
    ["path", { d: "M8 14L10 14L12 14" }],
    [
      "path",
      {
        d: "M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.8214 2.48697 15.5291 3.33782 17L2.5 21.5L7 20.6622C8.47087 21.513 10.1786 22 12 22Z",
      },
    ],
  ],
  clock: [
    ["path", { d: "M12 6L12 12L18 12" }],
    [
      "path",
      {
        d: "M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z",
      },
    ],
  ],
  "check-circle": [
    ["path", { d: "M7 12.5L10 15.5L17 8.5" }],
    [
      "path",
      {
        d: "M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z",
      },
    ],
  ],
  "refresh-double": [
    [
      "path",
      {
        d: "M21.1679 8C19.6247 4.46819 16.1006 2 11.9999 2C6.81459 2 2.55104 5.94668 2.04932 11",
      },
    ],
    ["path", { d: "M17 8H21.4C21.7314 8 22 7.73137 22 7.4V3" }],
    [
      "path",
      {
        d: "M2.88146 16C4.42458 19.5318 7.94874 22 12.0494 22C17.2347 22 21.4983 18.0533 22 13",
      },
    ],
    ["path", { d: "M7.04932 16H2.64932C2.31795 16 2.04932 16.2686 2.04932 16.6V21" }],
  ],
  "send-diagonal": [
    ["path", { d: "M22.1525 3.55321L11.1772 21.0044L9.50686 12.4078L2.00002 7.89795L22.1525 3.55321Z" }],
    ["path", { d: "M9.45557 12.4436L22.1524 3.55321" }],
  ],
  "warning-circle": [
    ["path", { d: "M12 7L12 13" }],
    ["path", { d: "M12 17.01L12.01 16.9989" }],
    [
      "path",
      {
        d: "M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z",
      },
    ],
  ],
  building: [
    ["path", { d: "M10 9.01L10.01 8.99889" }],
    ["path", { d: "M14 9.01L14.01 8.99889" }],
    ["path", { d: "M10 13.01L10.01 12.9989" }],
    ["path", { d: "M14 13.01L14.01 12.9989" }],
    ["path", { d: "M10 17.01L10.01 16.9989" }],
    ["path", { d: "M14 17.01L14.01 16.9989" }],
    [
      "path",
      {
        d: "M6 20.4V5.6C6 5.26863 6.26863 5 6.6 5H12V3.6C12 3.26863 12.2686 3 12.6 3H17.4C17.7314 3 18 3.26863 18 3.6V20.4C18 20.7314 17.7314 21 17.4 21H6.6C6.26863 21 6 20.7314 6 20.4Z",
      },
    ],
  ],
} as const satisfies Record<string, readonly (readonly [string, Record<string, string>])[]>

type UiIconName = keyof typeof UI_ICONS

function UiIcon({ name, size = 16, className }: { name: UiIconName; size?: number; className?: string }) {
  return (
    <svg
      className={["bcf-icon", className].filter(Boolean).join(" ")}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {UI_ICONS[name].map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  )
}

type ContactTopic = {
  id: string
  label: string
  icon?: ReactNode
  fields?: ("company" | "size")[]
  placeholder?: string
  replyWithin?: number
}

type ContactData = {
  topic: string
  name: string
  email: string
  company?: string
  size?: string
  message: string
}

type ContactHours = {
  days?: number[]
  start?: number
  end?: number
  timeZone?: string
}

type ContactFormLabels = {
  title: string
  topic: string
  topicShort: string
  name: string
  email: string
  company: string
  size: string
  message: string
  namePlaceholder: string
  emailPlaceholder: string
  companyPlaceholder: string
  messagePlaceholder: string
  fromEmail: string
  left: (n: number) => string
  required: string
  invalidEmail: string
  tooShort: string
  submit: string
  sending: string
  replyBy: (when: string) => string
  online: string
  back: (when: string) => string
  draftRestored: string
  discardDraft: string
  sentTitle: string
  sentBody: (topic: string, email: string) => string
  reference: (ref: string) => string
  sendAnother: string
  failed: string
  retry: string
}

type ContactFormProps = {
  onSubmit?: (
    data: ContactData
  ) => void | { reference?: string } | Promise<void | { reference?: string }>
  topics?: ContactTopic[]
  defaultTopic?: string
  sizes?: string[]
  replyWithin?: number
  hours?: ContactHours
  now?: Date
  messageLimit?: number
  defaultValues?: Partial<Pick<ContactData, "name" | "email" | "company" | "message">>
  storageKey?: string | null
  locale?: string
  labels?: Partial<ContactFormLabels>
  className?: string
  style?: CSSProperties
}

const DEFAULT_LABELS: ContactFormLabels = {
  title: "Get in touch",
  topic: "What is this about?",
  topicShort: "Topic",
  name: "Name",
  email: "Work email",
  company: "Company",
  size: "Team size",
  message: "Message",
  namePlaceholder: "Dana Whitfield",
  emailPlaceholder: "dana@company.com",
  companyPlaceholder: "Company name",
  messagePlaceholder: "How can we help?",
  fromEmail: "from your email",
  left: (n) => `${n} left`,
  required: "Required",
  invalidEmail: "Check this address",
  tooShort: "A few more words?",
  submit: "Send message",
  sending: "Sending…",
  replyBy: (w) => `Expect a reply by ${w}`,
  online: "We're online now",
  back: (w) => `Back ${w}`,
  draftRestored: "Draft restored",
  discardDraft: "Discard",
  sentTitle: "Message sent",
  sentBody: (t, e) =>
    `Your ${t ? `${t.toLowerCase()} ` : ""}message is on its way. We'll reply to ${e}.`,
  reference: (r) => `Reference ${r}`,
  sendAnother: "Send another",
  failed: "Couldn't send your message. Nothing was lost.",
  retry: "Try again",
}

const DEFAULT_TOPICS: ContactTopic[] = [
  {
    id: "sales",
    label: "Sales",
    fields: ["company", "size"],
    placeholder: "Tell us about your team and what you need.",
  },
  {
    id: "support",
    label: "Support",
    placeholder: "What happened, and what did you expect?",
  },
  {
    id: "press",
    label: "Press",
    fields: ["company"],
    placeholder: "Your outlet, deadline and question.",
  },
  { id: "other", label: "Other" },
]
const TOPIC_ICONS: Record<string, UiIconName> = {
  sales: "suitcase",
  support: "headset-help",
  press: "megaphone",
  other: "chat-lines",
}
const DEFAULT_SIZES = ["1–10", "11–50", "51–200", "201–1,000", "1,000+"]

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const SPRING = { type: "spring" as const, visualDuration: 0.38, bounce: 0.12 }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const FREE_MAIL = new Set(
  "gmail.com googlemail.com yahoo.com ymail.com yahoo.co.uk outlook.com hotmail.com live.com msn.com icloud.com me.com mac.com aol.com proton.me protonmail.com pm.me gmx.com gmx.de gmx.net web.de mail.ru yandex.ru yandex.com zoho.com qq.com 163.com 126.com hey.com fastmail.com tutanota.com tuta.io duck.com".split(
    " "
  )
)

function companyFromEmail(email: string): string | null {
  const domain = email.split("@")[1]?.toLowerCase().trim()
  if (!domain || !domain.includes(".") || FREE_MAIL.has(domain)) return null
  const parts = domain.split(".")
  const sld =
    parts.length >= 3 &&
    parts[parts.length - 1].length === 2 &&
    ["co", "com", "org", "net", "ac", "gov", "edu"].includes(parts[parts.length - 2])
  const name = parts[parts.length - (sld ? 3 : 2)]
  if (!name || name.length < 2 || name.startsWith("xn--")) return null
  return name
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ")
}

const HOUR = 3_600_000

function wallClock(t: number, timeZone?: string) {
  try {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", {
        timeZone,
        hourCycle: "h23",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        weekday: "short",
      })
        .formatToParts(t)
        .map((x) => [x.type, x.value])
    )
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute)
  } catch {
    return null
  }
}

function schedule(now: number, within: number | undefined, hours: ContactHours | undefined) {
  const days = Array.isArray(hours?.days)
    ? hours.days
    : hours
      ? [1, 2, 3, 4, 5]
      : [0, 1, 2, 3, 4, 5, 6]
  const start = hours ? Math.max(0, Math.min(24, hours.start ?? 9)) : 0
  const end = hours ? Math.max(start, Math.min(24, hours.end ?? 17)) : 24
  const wall = wallClock(now, hours?.timeZone) ?? now
  const offset = wall - now
  const dayOf = (w: number) => Math.floor(w / 86_400_000) * 86_400_000
  const isOpenAt = (w: number) =>
    days.includes(new Date(w).getUTCDay()) &&
    w >= dayOf(w) + start * HOUR &&
    w < dayOf(w) + end * HOUR
  const open = end > start && isOpenAt(wall)
  let opens: number | null = null
  let due: number | null = null
  if (end > start) {
    let remaining =
      within != null && Number.isFinite(within) ? Math.max(0, within) * HOUR : null
    let cursor = wall
    for (
      let i = 0;
      i < 400 && (opens === null || (remaining !== null && due === null));
      i++
    ) {
      const d = dayOf(cursor)
      if (days.includes(new Date(d).getUTCDay())) {
        const from = Math.max(cursor, d + start * HOUR)
        const to = d + end * HOUR
        if (from < to) {
          if (opens === null && from > wall) opens = from - offset
          if (remaining !== null && due === null) {
            if (remaining <= to - from) due = from + remaining - offset
            else remaining -= to - from
          }
        }
      }
      cursor = d + 86_400_000
    }
  }
  return { open, opens, due }
}

function daySeparator(locale: string | undefined) {
  try {
    const script = new Intl.Locale(
      new Intl.DateTimeFormat(locale).resolvedOptions().locale
    ).maximize().script
    if (script === "Arab") return "، "
    if (script === "Jpan" || script === "Hans" || script === "Hant" || script === "Kore")
      return " "
  } catch {
    /* ignore */
  }
  return ", "
}

function whenText(t: number, now: number, locale: string | undefined) {
  const a = new Date(t)
  const b = new Date(now)
  const diff = Math.round(
    (new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime() -
      new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime()) /
      86_400_000
  )
  const time = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
  }).format(a)
  const day =
    diff <= 1
      ? new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(diff, "day")
      : diff <= 6
        ? new Intl.DateTimeFormat(locale, { weekday: "long" }).format(a)
        : new Intl.DateTimeFormat(locale, {
            weekday: "short",
            month: "short",
            day: "numeric",
            ...(a.getFullYear() !== b.getFullYear() ? { year: "numeric" } : {}),
          }).format(a)
  return `\u2068${day}${daySeparator(locale)}${time}\u2069`
}

function clip(text: string, n: number) {
  if (text.length <= n) return text
  const cut = text.slice(0, n)
  return /[\uD800-\uDBFF]$/.test(cut) ? cut.slice(0, -1) : cut
}

type Field = "name" | "email" | "company" | "message"
type Phase = "form" | "sending" | "sent" | "error"
type Draft = {
  topic: string
  name: string
  email: string
  company: string
  size: string
  message: string
}
type SavedDraft = Draft & { auto?: boolean }

function ContactForm({
  onSubmit,
  topics: topicsProp,
  defaultTopic,
  sizes = DEFAULT_SIZES,
  replyWithin,
  hours,
  now: nowProp,
  messageLimit = 2000,
  defaultValues,
  storageKey = "brio-conditional-form:draft",
  locale = "en-US",
  labels: labelsProp,
  className,
  style,
}: ContactFormProps) {
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, getServerReduced)
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const uid = useId().replace(/[^\w-]/g, "")
  const topics = Array.isArray(topicsProp) ? topicsProp : DEFAULT_TOPICS
  const limit = Math.max(20, Math.round(Number.isFinite(messageLimit) ? messageLimit : 2000))

  const [v, setV] = useState<Draft>(() => ({
    topic: topics.find((t) => t.id === defaultTopic)?.id ?? topics[0]?.id ?? "",
    name: defaultValues?.name ?? "",
    email: defaultValues?.email ?? "",
    company: defaultValues?.company ?? companyFromEmail(defaultValues?.email ?? "") ?? "",
    size: "",
    message: clip(defaultValues?.message ?? "", limit),
  }))
  const topic = topics.find((t) => t.id === v.topic) ?? topics[0]
  const fields = topic?.fields ?? []
  const [companyAuto, setCompanyAuto] = useState(
    () => !defaultValues?.company && !!companyFromEmail(defaultValues?.email ?? "")
  )
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState<Phase>("form")
  const [reference, setReference] = useState<string | null>(null)
  const [failMessage, setFailMessage] = useState<string | null>(null)
  const [restored, setRestored] = useState<Draft | null>(null)

  const [clock, setClock] = useState<number | null>(null)
  useEffect(() => {
    if (!nowProp) setClock(Date.now())
  }, [nowProp])
  const now = nowProp?.getTime() ?? clock
  const within = topic?.replyWithin ?? replyWithin
  const sched = useMemo(
    () => (now != null && (hours || within != null) ? schedule(now, within, hours) : null),
    [now, within, hours]
  )
  const replyLine =
    now != null && sched?.due != null
      ? labels.replyBy(whenText(sched.due, now, locale))
      : null
  const statusLine =
    now != null && hours && sched
      ? sched.open
        ? labels.online
        : sched.opens != null
          ? labels.back(whenText(sched.opens, now, locale))
          : null
      : null

  const errors: Partial<Record<Field, string>> = {}
  if (!v.name.trim()) errors.name = labels.required
  if (!v.email.trim()) errors.email = labels.required
  else if (!EMAIL.test(v.email.trim())) errors.email = labels.invalidEmail
  if (!v.message.trim()) errors.message = labels.required
  else if (v.message.trim().length < 10) errors.message = labels.tooShort
  const shown = (f: Field) => (touched[f] || attempt > 0 ? errors[f] : undefined)

  const set = <K extends keyof Draft>(k: K, value: Draft[K]) =>
    setV((prev) => ({ ...prev, [k]: value }))
  const onEmail = (email: string) => {
    if (!v.company || companyAuto) {
      const guess = companyFromEmail(email)
      setV((prev) => ({
        ...prev,
        email,
        company: guess ?? (companyAuto ? "" : prev.company),
      }))
      setCompanyAuto(!!guess)
    } else set("email", email)
  }

  const draftKey = storageKey ? `${storageKey}` : null
  useEffect(() => {
    if (!draftKey) return
    let saved: SavedDraft | null = null
    try {
      saved = JSON.parse(sessionStorage.getItem(draftKey) ?? "null")
    } catch {
      saved = null
    }
    if (!saved || typeof saved.message !== "string" || !saved.message.trim()) return
    const { auto, ...draft } = saved
    queueMicrotask(() => {
      setV((prev) => ({
        ...prev,
        ...draft,
        topic: topics.some((t) => t.id === draft.topic) ? draft.topic : prev.topic,
        message: clip(draft.message, limit),
      }))
      setCompanyAuto(!!auto && !!draft.company)
      setRestored(draft)
    })
  }, [draftKey]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!draftKey || phase !== "form") return
    const t = setTimeout(() => {
      try {
        if (v.message.trim())
          sessionStorage.setItem(
            draftKey,
            JSON.stringify({ ...v, auto: companyAuto } satisfies SavedDraft)
          )
        else sessionStorage.removeItem(draftKey)
      } catch {
        /* ignore */
      }
    }, 400)
    return () => clearTimeout(t)
  }, [v, companyAuto, draftKey, phase])

  const clearDraft = () => {
    try {
      if (draftKey) sessionStorage.removeItem(draftKey)
    } catch {
      /* ignore */
    }
  }

  const innerRef = useRef<HTMLDivElement>(null)
  const height = useMotionValue<number | "auto">("auto")
  const glide = useRef(false)
  useEffect(() => {
    const el = innerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const h = el.offsetHeight
      if ((glide.current || height.isAnimating()) && !reduced && typeof height.get() === "number")
        animate(height, h, SPRING)
      else height.jump(h)
      glide.current = false
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [height, reduced])

  const msgRef = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const el = msgRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${el.scrollHeight + 2}px`
  }, [v.message, phase])

  const rootRef = useRef<HTMLDivElement>(null)
  const sentRef = useRef<HTMLDivElement>(null)
  const focusNext = useRef<"message" | null>(null)
  useEffect(() => {
    if (phase === "sent") {
      const a = document.activeElement
      if (!a || a === document.body || rootRef.current?.contains(a)) sentRef.current?.focus()
    } else if (focusNext.current === "message" && phase === "form") msgRef.current?.focus()
    focusNext.current = null
  }, [phase, restored])

  const [scope, animateScope] = useAnimate()
  useEffect(() => {
    if (!attempt || !scope.current) return
    const bad = scope.current.querySelectorAll('[aria-invalid="true"]')
    if (!bad.length) return
    ;(bad[0] as HTMLElement).focus()
    if (!reduced)
      animateScope(
        ".bcf-field[data-invalid]",
        { x: [0, -5, 5, -3, 3, 0] },
        { duration: 0.36, ease: "easeOut" }
      )
  }, [attempt]) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e?: FormEvent) => {
    e?.preventDefault()
    if (phase === "sending") return
    if (Object.keys(errors).length) {
      setAttempt((a) => a + 1)
      return
    }
    const data: ContactData = {
      topic: v.topic,
      name: v.name.trim(),
      email: v.email.trim(),
      ...(fields.includes("company") && v.company.trim() ? { company: v.company.trim() } : {}),
      ...(fields.includes("size") && v.size ? { size: v.size } : {}),
      message: v.message.trim(),
    }
    if (phase === "error") glide.current = true
    setPhase("sending")
    try {
      const r = await onSubmit?.(data)
      setReference(r && typeof r === "object" && r.reference ? String(r.reference) : null)
      clearDraft()
      setRestored(null)
      glide.current = true
      setPhase("sent")
    } catch (err) {
      setFailMessage(err instanceof Error && err.message ? err.message : null)
      glide.current = true
      setPhase("error")
    }
  }

  const sendAnother = () => {
    glide.current = true
    focusNext.current = "message"
    setV((prev) => ({ ...prev, message: "" }))
    setAttempt(0)
    setTouched({})
    setPhase("form")
  }
  const discardDraft = () => {
    if (scope.current?.contains(document.activeElement)) focusNext.current = "message"
    clearDraft()
    setRestored(null)
    setV((prev) => ({ ...prev, message: "" }))
  }

  const chooseTopic = (id: string) => {
    if (id === v.topic) return
    const next = topics.find((t) => t.id === id)?.fields ?? []
    if (next.join() !== fields.join()) glide.current = true
    set("topic", id)
  }

  const ids = {
    name: `${uid}-name`,
    email: `${uid}-email`,
    company: `${uid}-company`,
    message: `${uid}-message`,
  }
  const left = limit - v.message.length
  const sending = phase === "sending"
  const titleId = `${uid}-title`

  return (
    <div
      ref={rootRef}
      className={["bcf-root", className].filter(Boolean).join(" ")}
      style={style}
      role="group"
      aria-labelledby={titleId}
      data-phase={phase}
    >
      <div className="bcf-head">
        <div id={titleId} role="heading" aria-level={3} className="bcf-title">
          {labels.title}
        </div>
        {statusLine && (
          <span className="bcf-status" data-open={sched?.open || undefined}>
            <i aria-hidden />
            {statusLine}
          </span>
        )}
      </div>

      <motion.div className="bcf-body" style={{ height }}>
        <div ref={innerRef} className="bcf-inner">
          <AnimatePresence mode="popLayout" initial={false}>
            {phase === "sent" ? (
              <motion.div
                key="sent"
                ref={sentRef}
                tabIndex={-1}
                aria-labelledby={`${uid}-sent`}
                role="group"
                className="bcf-sent"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: reduced ? 0.15 : 0.35,
                  ease: EASE_OUT,
                  delay: reduced ? 0 : 0.08,
                }}
              >
                <svg className="bcf-check" viewBox="0 0 24 24" width={36} height={36} fill="none" aria-hidden>
                  <motion.circle
                    cx="12"
                    cy="12"
                    r="10"
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5, ease: EASE_OUT }}
                  />
                  <motion.path
                    d="M7.5 12.5L10.5 15.5L16.5 9"
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3, ease: EASE_OUT, delay: 0.35 }}
                  />
                </svg>
                <div id={`${uid}-sent`} className="bcf-sent-title">
                  {labels.sentTitle}
                </div>
                <div className="bcf-sent-body">
                  {labels.sentBody(topic?.label ?? "", v.email.trim())}
                </div>
                <dl className="bcf-summary">
                  {[
                    topic && { k: labels.topicShort, v: topic.label },
                    { k: labels.name, v: v.name.trim() },
                    fields.includes("company") &&
                      v.company.trim() && { k: labels.company, v: v.company.trim() },
                    fields.includes("size") && v.size && { k: labels.size, v: v.size },
                    { k: labels.message, v: v.message.trim(), long: true },
                  ]
                    .filter((r): r is { k: string; v: string; long?: boolean } => !!r)
                    .map((r, i) => (
                      <motion.div
                        key={r.k}
                        className="bcf-row"
                        data-long={r.long || undefined}
                        initial={reduced ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.3,
                          ease: EASE_OUT,
                          delay: 0.25 + Math.min(i, 5) * 0.05,
                        }}
                      >
                        <dt>{r.k}</dt>
                        <dd dir="auto">{r.v}</dd>
                      </motion.div>
                    ))}
                </dl>
                {(replyLine || reference) && (
                  <div className="bcf-meta">
                    {replyLine && (
                      <span>
                        <UiIcon name="clock" size={14} />
                        {replyLine}
                      </span>
                    )}
                    {reference && <span className="bcf-ref">{labels.reference(reference)}</span>}
                  </div>
                )}
                <button type="button" className="bcf-ghost" onClick={sendAnother}>
                  <UiIcon name="refresh-double" size={15} />
                  {labels.sendAnother}
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                ref={scope}
                className="bcf-form"
                noValidate
                onSubmit={submit}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10, transition: { duration: 0.2 } }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
              >
                {restored && (
                  <div className="bcf-draft" role="status">
                    <UiIcon name="refresh-double" size={14} />
                    <span>{labels.draftRestored}</span>
                    <button type="button" onClick={discardDraft}>
                      {labels.discardDraft}
                    </button>
                  </div>
                )}

                {topics.length > 0 && (
                  <Chips
                    label={labels.topic}
                    value={v.topic}
                    options={topics.map((t) => ({
                      id: t.id,
                      label: t.label,
                      icon:
                        t.icon ??
                        (TOPIC_ICONS[t.id] ? <UiIcon name={TOPIC_ICONS[t.id]} size={15} /> : null),
                    }))}
                    onChange={chooseTopic}
                    layoutId={`${uid}-pill`}
                    reduced={reduced}
                    disabled={sending}
                  />
                )}

                <div className="bcf-grid">
                  <FieldRow id={ids.name} label={labels.name} error={shown("name")}>
                    <input
                      id={ids.name}
                      className="bcf-input"
                      autoComplete="name"
                      value={v.name}
                      placeholder={labels.namePlaceholder}
                      onChange={(e) => set("name", e.target.value)}
                      onBlur={(e) =>
                        e.currentTarget.value.trim() && setTouched((t) => ({ ...t, name: true }))
                      }
                      aria-invalid={!!shown("name")}
                      aria-describedby={shown("name") ? `${ids.name}-e` : undefined}
                      readOnly={sending}
                    />
                  </FieldRow>
                  <FieldRow id={ids.email} label={labels.email} error={shown("email")}>
                    <input
                      id={ids.email}
                      className="bcf-input"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      spellCheck={false}
                      value={v.email}
                      placeholder={labels.emailPlaceholder}
                      onChange={(e) => onEmail(e.target.value)}
                      onBlur={(e) =>
                        e.currentTarget.value.trim() && setTouched((t) => ({ ...t, email: true }))
                      }
                      aria-invalid={!!shown("email")}
                      aria-describedby={shown("email") ? `${ids.email}-e` : undefined}
                      readOnly={sending}
                      dir="ltr"
                    />
                  </FieldRow>
                </div>

                <AnimatePresence initial={false}>
                  {fields.includes("company") && (
                    <motion.div
                      key="company"
                      className="bcf-extra"
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.12 } }}
                      transition={{ duration: 0.28, ease: EASE_OUT }}
                    >
                      <FieldRow
                        id={ids.company}
                        label={labels.company}
                        hint={companyAuto && v.company ? labels.fromEmail : undefined}
                      >
                        <span className="bcf-with-icon">
                          <UiIcon name="building" size={15} />
                          <input
                            id={ids.company}
                            className="bcf-input"
                            autoComplete="organization"
                            value={v.company}
                            placeholder={labels.companyPlaceholder}
                            onChange={(e) => {
                              setCompanyAuto(false)
                              set("company", e.target.value)
                            }}
                            readOnly={sending}
                            data-auto={(companyAuto && !!v.company) || undefined}
                          />
                        </span>
                      </FieldRow>
                    </motion.div>
                  )}
                  {fields.includes("size") && sizes.length > 0 && (
                    <motion.div
                      key="size"
                      className="bcf-extra"
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.12 } }}
                      transition={{ duration: 0.28, ease: EASE_OUT, delay: reduced ? 0 : 0.04 }}
                    >
                      <Chips
                        label={labels.size}
                        value={v.size}
                        options={sizes.map((s) => ({ id: s, label: s }))}
                        onChange={(s) => set("size", v.size === s ? "" : s)}
                        layoutId={`${uid}-size`}
                        reduced={reduced}
                        disabled={sending}
                        small
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <FieldRow
                  id={ids.message}
                  label={labels.message}
                  error={shown("message")}
                  hint={left <= limit * 0.2 ? labels.left(Math.max(0, left)) : undefined}
                  hintTone={left <= limit * 0.05 ? "warn" : undefined}
                >
                  <textarea
                    ref={msgRef}
                    id={ids.message}
                    className="bcf-input bcf-message"
                    rows={3}
                    maxLength={limit}
                    value={v.message}
                    placeholder={topic?.placeholder ?? labels.messagePlaceholder}
                    onChange={(e) => set("message", e.target.value)}
                    onBlur={(e) =>
                      e.currentTarget.value.trim() && setTouched((t) => ({ ...t, message: true }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit()
                    }}
                    aria-invalid={!!shown("message")}
                    aria-describedby={shown("message") ? `${ids.message}-e` : undefined}
                    readOnly={sending}
                    dir="auto"
                  />
                </FieldRow>

                <AnimatePresence initial={false}>
                  {phase === "error" && (
                    <motion.div
                      key="fail"
                      className="bcf-fail"
                      role="alert"
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.22, ease: EASE_OUT }}
                    >
                      <UiIcon name="warning-circle" size={15} />
                      <span>{failMessage ?? labels.failed}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="bcf-actions">
                  <button
                    type="submit"
                    className="bcf-submit"
                    aria-disabled={sending || undefined}
                    aria-busy={sending || undefined}
                  >
                    <span className="bcf-submit-stack">
                      <span data-on={phase === "form" || undefined} aria-hidden={phase !== "form"}>
                        {labels.submit}
                        <UiIcon name="send-diagonal" size={15} />
                      </span>
                      <span
                        data-on={phase === "error" || undefined}
                        aria-hidden={phase !== "error"}
                      >
                        {labels.retry}
                        <UiIcon name="send-diagonal" size={15} />
                      </span>
                      <span data-on={sending || undefined} aria-hidden={!sending}>
                        <i className="bcf-spinner" aria-hidden />
                        {labels.sending}
                      </span>
                    </span>
                  </button>
                  {replyLine && (
                    <span className="bcf-reply">
                      <UiIcon name="clock" size={14} />
                      {replyLine}
                    </span>
                  )}
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      <span className="bcf-sr" aria-live="polite">
        {sending ? labels.sending : phase === "sent" ? labels.sentTitle : ""}
      </span>
    </div>
  )
}

function FieldRow({
  id,
  label,
  error,
  hint,
  hintTone,
  children,
}: {
  id: string
  label: string
  error?: string
  hint?: string
  hintTone?: "warn"
  children: ReactNode
}) {
  return (
    <div className="bcf-field" data-invalid={error ? "" : undefined}>
      <div className="bcf-label-row">
        <label htmlFor={id}>{label}</label>
        {error ? (
          <span className="bcf-error" id={`${id}-e`}>
            {error}
          </span>
        ) : hint ? (
          <span className="bcf-hint" data-tone={hintTone}>
            {hint}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  )
}

function InkTrack({
  prefix,
  className,
  active,
  reduced,
  transition,
  radius,
  trackRef,
  children,
  ...rest
}: Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  prefix: string
  className: string
  active: string | null
  reduced: boolean
  transition: Transition
  radius: string
  trackRef?: (el: HTMLDivElement | null) => void | (() => void)
  children: (ink: boolean) => ReactNode
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const setRef = useCallback(
    (el: HTMLDivElement | null) => {
      ref.current = el
      return trackRef?.(el)
    },
    [trackRef]
  )
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const w = useMotionValue(0)
  const h = useMotionValue(0)
  const tw = useMotionValue(0)
  const th = useMotionValue(0)
  const [shown, setShown] = useState(false)
  const placed = useRef(false)
  const clipVal = useMotionValue("inset(0 100% 100% 0)")
  useLayoutEffect(() => {
    const sync = () =>
      clipVal.set(
        `inset(${y.get()}px ${tw.get() - x.get() - w.get()}px ${th.get() - y.get() - h.get()}px ${x.get()}px round ${radius})`
      )
    sync()
    const offs = [x, y, w, h, tw, th].map((mv) => mv.on("change", sync))
    return () => offs.forEach((off) => off())
  }, [clipVal, x, y, w, h, tw, th, radius])
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const place = (slide: boolean) => {
      tw.set(el.offsetWidth)
      th.set(el.offsetHeight)
      const t =
        active == null
          ? null
          : el.querySelector<HTMLElement>(`[data-ink="${globalThis.CSS.escape(active)}"]`)
      if (!t) {
        placed.current = false
        setShown(false)
        return
      }
      const to: [MotionValue<number>, number][] = [
        [x, t.offsetLeft],
        [y, t.offsetTop],
        [w, t.offsetWidth],
        [h, t.offsetHeight],
      ]
      for (const [mv, val] of to) {
        if (slide && placed.current && !reduced) animate(mv, val, transition)
        else mv.set(val)
      }
      placed.current = true
      setShown(true)
    }
    place(true)
    const ro = new ResizeObserver(() => place(false))
    ro.observe(el)
    return () => ro.disconnect()
  }, [active, reduced]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={setRef} className={className} {...rest} data-ink-shown={shown || undefined}>
      <motion.span
        className={`${prefix}-ink-pill`}
        aria-hidden
        style={{ x, y, width: w, height: h, borderRadius: radius }}
      />
      {children(false)}
      <motion.div className={`${prefix}-ink-copy`} aria-hidden inert style={{ clipPath: clipVal }}>
        {children(true)}
      </motion.div>
    </div>
  )
}

function Chips({
  label,
  value,
  options,
  onChange,
  layoutId,
  reduced,
  disabled,
  small,
}: {
  label: string
  value: string
  options: { id: string; label: string; icon?: ReactNode }[]
  onChange: (id: string) => void
  layoutId: string
  reduced: boolean
  disabled?: boolean
  small?: boolean
}) {
  const labelId = `${layoutId}-l`
  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = listRef.current
    if (!el) return
    const update = () => {
      const top = el.scrollTop > 4
      const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 6
      const fade = top && bottom ? "both" : top ? "top" : bottom ? "bottom" : null
      if (fade) {
        if (el.dataset.fade !== fade) el.dataset.fade = fade
      } else if (el.dataset.fade) delete el.dataset.fade
    }
    update()
    el.addEventListener("scroll", update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => {
      el.removeEventListener("scroll", update)
      ro.disconnect()
    }
  }, [options.length])
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    }
    if (!(e.key in keys)) return
    e.preventDefault()
    const dir =
      getComputedStyle(e.currentTarget).direction === "rtl" &&
      (e.key === "ArrowRight" || e.key === "ArrowLeft")
        ? -1
        : 1
    const i = Math.max(
      0,
      options.findIndex((o) => o.id === value)
    )
    const ni = (i + keys[e.key] * dir + options.length) % options.length
    onChange(options[ni].id)
    e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[ni]?.focus()
  }
  return (
    <div className="bcf-chips-wrap">
      <div className="bcf-chips-label" id={labelId}>
        {label}
      </div>
      <motion.div ref={listRef} layoutScroll className="bcf-chips" data-small={small || undefined}>
        <InkTrack
          prefix="bcf"
          className="bcf-chips-track"
          role="radiogroup"
          aria-labelledby={labelId}
          onKeyDown={onKeyDown}
          active={value || null}
          reduced={reduced}
          transition={SPRING}
          radius="var(--_pill)"
        >
          {(ink) =>
            options.map((o, i) => {
              const on = o.id === value
              return (
                <button
                  key={o.id}
                  type="button"
                  role={ink ? undefined : "radio"}
                  aria-checked={ink ? undefined : on}
                  tabIndex={ink ? -1 : on || (!value && i === 0) ? 0 : -1}
                  data-id={ink ? undefined : o.id}
                  data-ink={ink ? undefined : o.id}
                  className="bcf-chip"
                  onClick={ink ? undefined : () => onChange(o.id)}
                  disabled={disabled}
                >
                  {o.icon && <span className="bcf-chip-icon">{o.icon}</span>}
                  <span className="bcf-chip-text" dir="auto">
                    {o.label}
                  </span>
                </button>
              )
            })
          }
        </InkTrack>
      </motion.div>
    </div>
  )
}

const MODES = [
  { key: "success", label: "正常提交" },
  { key: "error", label: "模拟失败" },
] as const

type SubmitMode = (typeof MODES)[number]["key"]

const DEMO_STORAGE_KEY = "brio-conditional-form:demo-draft"

export default function BrioConditionalFormDemo() {
  const [mode, setMode] = useState<SubmitMode>("success")
  const [formKey, setFormKey] = useState(0)
  const [prefill, setPrefill] = useState<ContactFormProps["defaultValues"]>(undefined)

  const handleSubmit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 700))
    if (mode === "error") {
      throw new Error("Our mail relay timed out. Nothing was lost.")
    }
    return { reference: `BR-${Math.floor(1000 + Math.random() * 9000)}` }
  }

  const handleSeedDraft = () => {
    try {
      sessionStorage.setItem(
        DEMO_STORAGE_KEY,
        JSON.stringify({
          topic: "sales",
          name: "Dana Whitfield",
          email: "dana@acme-labs.com",
          company: "Acme Labs",
          size: "51–200",
          message: "Looking to roll out SSO and audit logs for our product team next quarter.",
          auto: true,
        })
      )
    } catch {
      /* ignore */
    }
    setPrefill(undefined)
    setFormKey((k) => k + 1)
  }

  const handleResetClean = () => {
    try {
      sessionStorage.removeItem(DEMO_STORAGE_KEY)
    } catch {
      /* ignore */
    }
    setPrefill(undefined)
    setFormKey((k) => k + 1)
  }

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="flex h-full flex-col">
        <header className="flex h-12 shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-background/95 px-4">
          <VariantTabs items={MODES} value={mode} onChange={setMode} ariaLabel="提交结果模拟" />
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="xs" onClick={handleSeedDraft}>
              模拟草稿恢复
            </Button>
            <Button type="button" variant="ghost" size="xs" onClick={handleResetClean}>
              清空重置
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto bg-muted/20 px-4 py-6">
          <div className="mx-auto flex w-full justify-center">
            <ContactForm
              key={formKey}
              className="w-full"
              storageKey={DEMO_STORAGE_KEY}
              defaultValues={prefill}
              replyWithin={4}
              hours={{ days: [1, 2, 3, 4, 5], start: 9, end: 17 }}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
