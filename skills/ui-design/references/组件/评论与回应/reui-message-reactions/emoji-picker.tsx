"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import type {
  ComponentProps,
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  ReactNode,
  Ref,
  RefObject,
} from "react"
import {
  CarIcon,
  ClockIcon,
  CoffeeIcon,
  FlagIcon,
  HeartIcon,
  LeafIcon,
  LightbulbIcon,
  SearchIcon,
  SmileIcon,
  SmilePlusIcon,
  SparklesIcon,
  UserRoundIcon,
  VolleyballIcon,
  XIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/ui/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover"
import { Skeleton } from "@/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/ui/tabs"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./empty"
import {
  bare,
  buildLayout,
  cellKey,
  DEFAULT_EMOJI_PICKER_I18N,
  EMOJI_PICKER_CATEGORIES,
  EMOJI_PICKER_DATA_URL,
  FALLBACK_HEIGHT,
  findEmoji,
  getEmojiValue,
  indexAt,
  isEmojiValue,
  isRegionalFlag,
  loadEmojiPickerData,
  mergeEmojiPickerI18n,
  normalizeEmojibaseData,
  OVERSCAN,
  PADDING,
  parseRecent,
  parseTone,
  RECENT_CAP,
  searchEmojis,
  SIZES,
  useEmojiPickerData,
  useEmojiSupport,
  useStored,
  VISIBLE_ROWS,
  writeStored,
  type EmojiPickerCategory,
  type EmojiPickerCustomCategory,
  type EmojiPickerCustomEmoji,
  type EmojiPickerData,
  type EmojiPickerDataOptions,
  type EmojiPickerDataState,
  type EmojiPickerDataStatus,
  type EmojiPickerEmoji,
  type EmojiPickerFunctions,
  type EmojiPickerI18nConfig,
  type EmojiPickerI18nOverrides,
  type EmojiPickerLabels,
  type EmojiPickerRecentEntry,
  type EmojiPickerSelection,
  type EmojiPickerShortcodePreset,
  type EmojiPickerSize,
  type EmojiPickerSkinTone as SkinToneValue,
  type Layout,
  type Section,
  type SizeTokens,
  type UseEmojiPickerDataOptions,
} from "./emoji-picker-core"

export type EmojiPickerSkinTone = SkinToneValue

export {
  DEFAULT_EMOJI_PICKER_I18N,
  EMOJI_PICKER_CATEGORIES,
  EMOJI_PICKER_DATA_URL,
  findEmoji,
  getEmojiValue,
  isEmojiValue,
  loadEmojiPickerData,
  mergeEmojiPickerI18n,
  normalizeEmojibaseData,
  searchEmojis,
  useEmojiPickerData,
  type EmojiPickerCategory,
  type EmojiPickerCustomCategory,
  type EmojiPickerCustomEmoji,
  type EmojiPickerData,
  type EmojiPickerDataOptions,
  type EmojiPickerDataState,
  type EmojiPickerDataStatus,
  type EmojiPickerEmoji,
  type EmojiPickerFunctions,
  type EmojiPickerI18nConfig,
  type EmojiPickerI18nOverrides,
  type EmojiPickerLabels,
  type EmojiPickerRecentEntry,
  type EmojiPickerSelection,
  type EmojiPickerShortcodePreset,
  type EmojiPickerSize,
  type UseEmojiPickerDataOptions,
}

/* -------------------------------------------------------------------------- */
/*                                    Icons                                   */
/* -------------------------------------------------------------------------- */

const CATEGORY_ICONS: Record<string, ReactNode> = {
  recent: <ClockIcon aria-hidden="true" />,
  smileys: <SmileIcon aria-hidden="true" />,
  people: <UserRoundIcon aria-hidden="true" />,
  nature: <LeafIcon aria-hidden="true" />,
  food: <CoffeeIcon aria-hidden="true" />,
  travel: <CarIcon aria-hidden="true" />,
  activities: <VolleyballIcon aria-hidden="true" />,
  objects: <LightbulbIcon aria-hidden="true" />,
  symbols: <HeartIcon aria-hidden="true" />,
  flags: <FlagIcon aria-hidden="true" />,
  custom: <SparklesIcon aria-hidden="true" />,
}

const TRIGGER_ICON = <SmilePlusIcon aria-hidden="true" />
const SEARCH_ICON = <SearchIcon aria-hidden="true" />
const CLEAR_ICON = <XIcon aria-hidden="true" />

/* -------------------------------------------------------------------------- */
/*                                   Context                                  */
/* -------------------------------------------------------------------------- */

type ActiveCell = {
  section: string
  id: string
  source: "keyboard" | "pointer"
}

type Move =
  | "next"
  | "prev"
  | "up"
  | "down"
  | "pageUp"
  | "pageDown"
  | "first"
  | "last"
  | "visible"

type EmojiPickerContextValue = {
  id: string
  listId: string
  data: EmojiPickerData | null
  status: EmojiPickerDataStatus
  retry: () => void
  requestData: () => void
  emojis: EmojiPickerEmoji[]
  i18n: EmojiPickerI18nConfig
  size: SizeTokens
  columns: number | "auto"
  columnCount: number
  setMeasuredColumns: (columns: number) => void
  query: string
  setQuery: (query: string) => void
  skinTone: EmojiPickerSkinTone
  setSkinTone: (tone: EmojiPickerSkinTone) => void
  tabs: Section[]
  placeholderTabs: Section[]
  layout: Layout
  active: ActiveCell | null
  activePosition: { row: number; col: number } | undefined
  activeEmoji: EmojiPickerEmoji | null
  setActive: (cell: ActiveCell | null) => void
  activeSection: string | null
  setActiveSection: (id: string | null) => void
  jump: string | null
  setJump: (id: string | null) => void
  jumpTo: (id: string) => void
  setPageRows: (rows: number) => void
  navigate: (
    event: ReactKeyboardEvent<HTMLElement>,
    fromSearch: boolean
  ) => void
  move: (to: Move) => void
  releaseKeyboard: () => void
  focused: boolean
  setFocused: (focused: boolean) => void
  pick: (emoji: EmojiPickerEmoji, event?: { shiftKey?: boolean }) => void
  clear: () => void
  isSelected: (emoji: EmojiPickerEmoji) => boolean
  full: boolean
  valueMode: boolean
  multiple: boolean
  values: string[]
  findByValue: (value: string) => EmojiPickerEmoji | undefined
  renderEmoji?: (emoji: EmojiPickerEmoji, value: string) => ReactNode
  announcement: string
  disabled: boolean
  invalid: boolean
  label: string | undefined
  labelledBy: string | undefined
  describedBy: string | undefined
  open: boolean
  setOpen: (open: boolean) => void
  hasSearch: boolean
  setHasSearch: (present: boolean) => void
  searchRef: RefObject<HTMLInputElement | null>
  listRef: RefObject<HTMLDivElement | null>
  registerFocusTarget: (node: HTMLElement | null) => void
}

const EmojiPickerContext = createContext<EmojiPickerContextValue | null>(null)
const SurfaceContext = createContext<"inline" | "popup">("inline")

function useEmojiPickerContext(part: string) {
  const context = useContext(EmojiPickerContext)
  if (!context) throw new Error(`${part} must be used within an EmojiPicker`)
  return context
}

export type EmojiPickerApi = {
  data: EmojiPickerData | null
  status: EmojiPickerDataStatus
  retry: () => void
  emojis: EmojiPickerEmoji[]
  query: string
  setQuery: (query: string) => void
  skinTone: EmojiPickerSkinTone
  setSkinTone: (tone: EmojiPickerSkinTone) => void
  activeEmoji: EmojiPickerEmoji | null
  value: string | null
  values: string[]
  recent: EmojiPickerEmoji[]
  select: (emoji: EmojiPickerEmoji) => void
  clear: () => void
  open: boolean
  setOpen: (open: boolean) => void
}

/* -------------------------------------------------------------------------- */
/*                                    Root                                    */
/* -------------------------------------------------------------------------- */

type EmojiPickerSingleProps = {
  multiple?: false
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  max?: never
}

type EmojiPickerMultipleProps = {
  multiple: true
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  max?: number
}

export type EmojiPickerProps = (
  | EmojiPickerSingleProps
  | EmojiPickerMultipleProps
) & {
  onEmojiSelect?: (selection: EmojiPickerSelection) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  closeOnSelect?: boolean
  data?: EmojiPickerData
  locale?: string
  dataUrl?: string
  shortcodes?: EmojiPickerShortcodePreset | EmojiPickerShortcodePreset[] | false
  emojiVersion?: number | "auto"
  categories?: string[]
  filter?: (emoji: EmojiPickerEmoji) => boolean
  customEmojis?: EmojiPickerCustomEmoji[]
  customCategories?: EmojiPickerCustomCategory[]
  recentMode?: "frequent" | "recent"
  recentLimit?: number
  recent?: EmojiPickerRecentEntry[]
  defaultRecent?: EmojiPickerRecentEntry[]
  onRecentChange?: (recent: EmojiPickerRecentEntry[]) => void
  recentStorageKey?: string | null
  skinTone?: EmojiPickerSkinTone
  defaultSkinTone?: EmojiPickerSkinTone
  onSkinToneChange?: (tone: EmojiPickerSkinTone) => void
  skinToneStorageKey?: string | null
  query?: string
  onQueryChange?: (query: string) => void
  size?: EmojiPickerSize
  columns?: number | "auto"
  renderEmoji?: (emoji: EmojiPickerEmoji, value: string) => ReactNode
  disabled?: boolean
  invalid?: boolean
  name?: string
  form?: string
  required?: boolean
  inputRef?: Ref<HTMLInputElement>
  id?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  i18n?: EmojiPickerI18nOverrides
  className?: string
  children?: ReactNode
}

const EMPTY_RECENT: EmojiPickerRecentEntry[] = []

const toValues = (value: string | string[] | null | undefined) =>
  Array.isArray(value) ? value : value ? [value] : []

function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node)
  else if (ref) ref.current = node
}

function normalizeCustom(emoji: EmojiPickerCustomEmoji): EmojiPickerEmoji {
  return {
    id: emoji.id,
    emoji: "",
    label: emoji.label,
    tags: emoji.tags ?? [],
    shortcodes: emoji.shortcodes?.length ? emoji.shortcodes : [emoji.id],
    category: emoji.category ?? "custom",
    version: 0,
    src: emoji.src,
  }
}

function categoryLabel(
  key: string,
  labels: EmojiPickerLabels,
  overrides: EmojiPickerI18nOverrides | undefined,
  data: EmojiPickerData | null
) {
  if (!(EMOJI_PICKER_CATEGORIES as string[]).includes(key)) return undefined
  const category = key as EmojiPickerCategory
  return (
    overrides?.labels?.[category] ??
    (data && data.locale !== "en" ? data.categories[category] : undefined) ??
    labels[category]
  )
}

export function EmojiPicker(props: EmojiPickerProps) {
  const {
    onEmojiSelect,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    data: dataProp,
    locale = "en",
    dataUrl,
    shortcodes = "github",
    emojiVersion = "auto",
    categories,
    filter,
    customEmojis,
    customCategories,
    recentMode = "frequent",
    recentLimit,
    recent: recentProp,
    defaultRecent,
    onRecentChange,
    recentStorageKey = "reui-emoji-picker-recent",
    skinTone: skinToneProp,
    defaultSkinTone = 0,
    onSkinToneChange,
    skinToneStorageKey = "reui-emoji-picker-skin-tone",
    query: queryProp,
    onQueryChange,
    size = "default",
    columns = 8,
    renderEmoji,
    disabled = false,
    invalid = false,
    name,
    form,
    required = false,
    inputRef,
    id: idProp,
    "aria-label": label,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    i18n: i18nProp,
    className,
    children,
  } = props
  const multiple = props.multiple === true
  const max = props.multiple ? props.max : undefined
  const closeOnSelect = props.closeOnSelect ?? !multiple
  const generatedId = useId()
  const id = idProp ?? generatedId
  const listId = `${id}-list`
  const tokens = SIZES[size]

  const [uncontrolled, setUncontrolled] = useState(() =>
    toValues(props.defaultValue)
  )
  const [initialValues] = useState(uncontrolled)
  const values =
    props.value !== undefined ? toValues(props.value) : uncontrolled
  const valueMode =
    props.value !== undefined ||
    props.defaultValue !== undefined ||
    multiple ||
    !!name

  const [openState, setOpenState] = useState(defaultOpen)
  const open = openProp ?? openState
  const [queryState, setQueryState] = useState("")
  const query = queryProp ?? queryState
  const [active, setActive] = useState<ActiveCell | null>(null)
  const [focused, setFocused] = useState(false)
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [jump, setJump] = useState<string | null>(null)
  const [measuredColumns, setMeasuredColumns] = useState<number | null>(null)
  const [hasSearch, setHasSearch] = useState(false)
  const [wanted, setWanted] = useState(false)
  const [announcement, setAnnouncement] = useState("")
  const [seenOpen, setSeenOpen] = useState(open)
  const [pinnedRecent, setPinnedRecent] = useState<
    EmojiPickerRecentEntry[] | null
  >(null)

  if (seenOpen !== open) {
    setSeenOpen(open)
    setQueryState("")
    setActive(null)
    setFocused(false)
    setJump(null)
    setAnnouncement("")
    setPinnedRecent(null)
  }

  const [seenLocale, setSeenLocale] = useState(locale)
  if (seenLocale !== locale) {
    setSeenLocale(locale)
    setAnnouncement("")
  }

  const searchRef = useRef<HTMLInputElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)
  const focusTarget = useRef<HTMLElement | null>(null)
  const fieldRef = useRef<HTMLInputElement | null>(null)
  const resetRef = useRef(() => {})
  const pageRows = useRef(VISIBLE_ROWS)
  const goalColumn = useRef<number | null>(null)

  const requestData = useCallback(() => setWanted(true), [])
  const { data, status, retry } = useEmojiPickerData({
    data: dataProp,
    locale,
    url: dataUrl,
    shortcodes,
    enabled: wanted || open,
  })
  const support = useEmojiSupport(data, emojiVersion)
  const i18n = useMemo(() => mergeEmojiPickerI18n(i18nProp), [i18nProp])
  const { labels } = i18n
  const columnCount =
    columns === "auto" ? (measuredColumns ?? 8) : Math.max(1, columns)

  const unicode = useMemo(() => {
    if (!data) return []
    return data.emojis.flatMap((emoji) => {
      if (emoji.version > support.version) return []
      if (!support.flags && isRegionalFlag(emoji.emoji)) return []
      if (filter && !filter(emoji)) return []
      return emoji.skins && (emoji.skinVersion ?? 0) > support.version
        ? [{ ...emoji, skins: undefined, skinVersion: undefined }]
        : [emoji]
    })
  }, [data, support, filter])

  const custom = useMemo(
    () =>
      (customEmojis ?? [])
        .map(normalizeCustom)
        .filter((emoji) => !filter || filter(emoji)),
    [customEmojis, filter]
  )
  const all = useMemo(() => [...custom, ...unicode], [custom, unicode])
  const byId = useMemo(
    () => new Map(all.map((emoji) => [emoji.id, emoji])),
    [all]
  )
  const byValue = useMemo(() => {
    const map = new Map<string, EmojiPickerEmoji>()
    for (const emoji of [...custom, ...(data?.emojis ?? [])]) {
      map.set(bare(getEmojiValue(emoji)), emoji)
      emoji.skins?.forEach((skin) => map.set(bare(skin), emoji))
    }
    return map
  }, [custom, data])

  const storedRecent = useStored(
    recentProp === undefined ? recentStorageKey : null
  )
  const parsedRecent = useMemo(() => parseRecent(storedRecent), [storedRecent])
  const [memoryRecent, setMemoryRecent] = useState(
    defaultRecent ?? EMPTY_RECENT
  )
  const recentEntries =
    recentProp ??
    (recentStorageKey
      ? (parsedRecent ?? defaultRecent ?? EMPTY_RECENT)
      : memoryRecent)
  const shownRecent = recentLimit ?? columnCount * 2
  const shownEntries = pinnedRecent ?? recentEntries
  const recent = useMemo(() => {
    const ordered =
      recentMode === "frequent"
        ? [...shownEntries].sort((a, b) => b.count - a.count)
        : shownEntries
    return ordered
      .flatMap((entry) => byId.get(entry.id) ?? [])
      .slice(0, shownRecent)
  }, [shownEntries, recentMode, byId, shownRecent])

  const storedTone = useStored(
    skinToneProp === undefined ? skinToneStorageKey : null
  )
  const [memoryTone, setMemoryTone] = useState(defaultSkinTone)
  const skinTone =
    skinToneProp ??
    (skinToneStorageKey
      ? (parseTone(storedTone) ?? defaultSkinTone)
      : memoryTone)

  const tabs = useMemo(() => {
    const customIds = [
      ...new Set([
        ...(customCategories ?? []).map((category) => category.id),
        ...custom.map((emoji) => emoji.category),
      ]),
    ]
    const order = categories ?? [
      "recent",
      ...customIds,
      ...EMOJI_PICKER_CATEGORIES,
    ]
    const grouped = new Map<string, EmojiPickerEmoji[]>()
    for (const emoji of all) {
      const list = grouped.get(emoji.category)
      if (list) list.push(emoji)
      else grouped.set(emoji.category, [emoji])
    }
    const sections: Section[] = []
    for (const key of new Set(order)) {
      const emojis = key === "recent" ? recent : grouped.get(key)
      if (!emojis?.length) continue
      const customCategory = customCategories?.find((item) => item.id === key)
      sections.push({
        id: key,
        label:
          key === "recent"
            ? labels[recentMode]
            : (customCategory?.label ??
              categoryLabel(key, labels, i18nProp, data) ??
              labels.custom),
        emojis,
        icon:
          customCategory?.icon ?? CATEGORY_ICONS[key] ?? CATEGORY_ICONS.custom,
      })
    }
    return sections
  }, [
    all,
    recent,
    categories,
    customCategories,
    custom,
    labels,
    recentMode,
    i18nProp,
    data,
  ])

  const placeholderTabs = useMemo(
    () =>
      (categories ?? EMOJI_PICKER_CATEGORIES).flatMap((key) =>
        (EMOJI_PICKER_CATEGORIES as string[]).includes(key)
          ? [
              {
                id: key,
                label: labels[key as EmojiPickerCategory],
                emojis: [],
                icon: CATEGORY_ICONS[key],
              },
            ]
          : []
      ),
    [categories, labels]
  )

  const results = useMemo(
    () => (query.trim() ? searchEmojis(all, query) : null),
    [all, query]
  )
  const sections = useMemo<Section[]>(
    () =>
      results
        ? results.length
          ? [
              {
                id: "search",
                label: labels.searchResults,
                emojis: results,
                icon: null,
              },
            ]
          : []
        : tabs,
    [results, tabs, labels]
  )
  const layout = useMemo(
    () => buildLayout(sections, columnCount, tokens),
    [sections, columnCount, tokens]
  )

  let activePosition = active
    ? layout.positions.get(cellKey(active.section, active.id))
    : undefined
  if (!activePosition && results && layout.rows.length) {
    activePosition = { row: 0, col: 0 }
  }
  const activeEmoji = activePosition
    ? layout.rows[activePosition.row].cells[activePosition.col]
    : null

  const selected = useMemo(() => new Set(values.map(bare)), [values])
  const isSelected = (emoji: EmojiPickerEmoji) =>
    selected.has(bare(getEmojiValue(emoji))) ||
    !!emoji.skins?.some((skin) => selected.has(bare(skin)))
  const full = multiple && max !== undefined && values.length >= max

  const setOpen = (next: boolean) => {
    if (next && disabled) return
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  const setQuery = (next: string) => {
    if (queryProp === undefined) setQueryState(next)
    onQueryChange?.(next)
    setActive(null)
    setAnnouncement("")
  }

  const setSkinTone = (tone: EmojiPickerSkinTone) => {
    if (skinToneProp === undefined) {
      if (skinToneStorageKey) writeStored(skinToneStorageKey, String(tone))
      else setMemoryTone(tone)
    }
    onSkinToneChange?.(tone)
  }

  const commitValues = (next: string[]) => {
    if (
      next.length === values.length &&
      next.every((v, i) => v === values[i])
    ) {
      return
    }
    if (props.value === undefined) setUncontrolled(next)
    if (props.multiple) props.onValueChange?.(next)
    else props.onValueChange?.(next[0] ?? null)
  }

  const recordRecent = (emojiId: string) => {
    if (pinnedRecent === null) setPinnedRecent(recentEntries)
    const previous = recentEntries.find((entry) => entry.id === emojiId)
    const next = [
      { id: emojiId, count: (previous?.count ?? 0) + 1 },
      ...recentEntries.filter((entry) => entry.id !== emojiId),
    ].slice(0, RECENT_CAP)
    if (recentProp === undefined) {
      if (recentStorageKey) writeStored(recentStorageKey, JSON.stringify(next))
      else setMemoryRecent(next)
    }
    onRecentChange?.(next)
  }

  const pick = (emoji: EmojiPickerEmoji, event?: { shiftKey?: boolean }) => {
    if (disabled) return
    const tone = emoji.skins ? skinTone : 0
    const value = getEmojiValue(emoji, tone)
    if (multiple && isSelected(emoji)) {
      commitValues(values.filter((item) => !isEmojiValue(emoji, item)))
      return
    }
    if (full) return
    commitValues(multiple ? [...values, value] : [value])
    onEmojiSelect?.({ value, emoji, skinTone: tone })
    recordRecent(emoji.id)
    const close = closeOnSelect && !event?.shiftKey && open
    if (close) setOpen(false)
    else
      setAnnouncement(
        i18n.functions.formatSelected(i18n.functions.formatLabel(emoji.label))
      )
  }

  const move = (to: Move) => {
    const { rows } = layout
    if (rows.length === 0) return
    const at = activePosition
    let row = 0
    let col = 0
    if (!at && to !== "first" && to !== "last") to = "visible"
    if (to === "visible") {
      const offset = (listRef.current?.scrollTop ?? 0) + tokens.header - 1
      row = indexAt(rows, offset)
      if (rows[row].top < offset && row + 1 < rows.length) row++
      goalColumn.current = null
    } else if (at && to !== "first" && to !== "last") {
      row = at.row
      col = at.col
      const vertical =
        to === "up" || to === "down" || to === "pageUp" || to === "pageDown"
      if (vertical) col = goalColumn.current ?? col
      if (to === "next") {
        if (col + 1 < rows[row].cells.length) col++
        else if (row + 1 < rows.length) [row, col] = [row + 1, 0]
      } else if (to === "prev") {
        if (col > 0) col--
        else if (row > 0) [row, col] = [row - 1, rows[row - 1].cells.length - 1]
      } else if (to === "down") row = Math.min(row + 1, rows.length - 1)
      else if (to === "pageDown")
        row = Math.min(row + pageRows.current, rows.length - 1)
      else if (to === "pageUp") row = Math.max(row - pageRows.current, 0)
      else if (to === "up") {
        if (row === 0 && !results) {
          setActive(null)
          return
        }
        row = Math.max(row - 1, 0)
      }
      goalColumn.current = vertical ? col : null
      col = Math.min(col, rows[row].cells.length - 1)
    } else if (to === "last") {
      row = rows.length - 1
      col = rows[row].cells.length - 1
      goalColumn.current = null
    } else {
      goalColumn.current = null
    }
    const cell = rows[row].cells[col]
    setActive({
      section: layout.sections[rows[row].section].section.id,
      id: cell.id,
      source: "keyboard",
    })
  }

  const navigate = (
    event: ReactKeyboardEvent<HTMLElement>,
    fromSearch: boolean
  ) => {
    if (
      event.nativeEvent.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return
    const inGrid = !fromSearch || active?.source === "keyboard"
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const run = (to: Move) => {
      event.preventDefault()
      move(to)
    }
    switch (event.key) {
      case "ArrowDown":
        return run(activePosition ? "down" : "visible")
      case "ArrowUp":
        if (activePosition) return run("up")
        return fromSearch ? undefined : run("visible")
      case "ArrowRight":
      case "ArrowLeft":
        if (!inGrid) return
        return run((event.key === "ArrowRight") !== rtl ? "next" : "prev")
      case "PageDown":
        return run("pageDown")
      case "PageUp":
        return run("pageUp")
      case "Home":
      case "End":
        if (fromSearch) return
        return run(event.key === "Home" ? "first" : "last")
      case "Enter":
      case " ":
        if (event.key === " " && fromSearch) return
        if (!activeEmoji) return
        event.preventDefault()
        return pick(activeEmoji, event)
    }
  }

  const context: EmojiPickerContextValue = {
    id,
    listId,
    data,
    status,
    retry,
    requestData,
    emojis: all,
    i18n,
    size: tokens,
    columns,
    columnCount,
    setMeasuredColumns,
    query,
    setQuery,
    skinTone,
    setSkinTone,
    tabs,
    placeholderTabs,
    layout,
    active,
    activePosition,
    activeEmoji,
    setActive: (cell) => {
      goalColumn.current = null
      setActive(cell)
    },
    activeSection,
    setActiveSection,
    jump,
    setJump,
    jumpTo: (sectionId) => {
      if (results) setQuery("")
      setActive(null)
      setJump(sectionId)
    },
    setPageRows: (rows) => {
      pageRows.current = rows
    },
    navigate,
    move,
    releaseKeyboard: () =>
      setActive((current) =>
        current?.source === "keyboard"
          ? { ...current, source: "pointer" }
          : current
      ),
    focused,
    setFocused,
    pick,
    clear: () => commitValues([]),
    isSelected,
    full,
    valueMode,
    multiple,
    values,
    findByValue: (value) => byValue.get(bare(value)),
    renderEmoji,
    announcement,
    disabled,
    invalid,
    label,
    labelledBy,
    describedBy,
    open,
    setOpen,
    hasSearch,
    setHasSearch,
    searchRef,
    listRef,
    registerFocusTarget: (node) => {
      if (node) focusTarget.current = node
    },
  }

  useEffect(() => {
    resetRef.current = () => commitValues(initialValues)
  })

  const hasField = !!name || required
  useEffect(() => {
    const root = fieldRef.current?.getRootNode()
    if (!root) return
    let pending = 0
    const onReset = (event: Event) => {
      if (event.target !== fieldRef.current?.form) return
      pending = window.setTimeout(() => {
        if (!event.defaultPrevented) resetRef.current()
      })
    }
    root.addEventListener("reset", onReset, true)
    return () => {
      root.removeEventListener("reset", onReset, true)
      window.clearTimeout(pending)
    }
  }, [hasField])

  return (
    <EmojiPickerContext.Provider value={context}>
      <Popover open={open} onOpenChange={(next) => setOpen(next)} modal={false}>
        {children === undefined ? (
          <>
            <EmojiPickerTrigger className={className} />
            <EmojiPickerContent />
          </>
        ) : (
          children
        )}
      </Popover>
      {hasField && (
        <input
          ref={(node) => {
            fieldRef.current = node
            assignRef(inputRef, node)
          }}
          type="text"
          name={name}
          form={form}
          required={required}
          disabled={disabled}
          value={values.join(",")}
          onChange={() => {}}
          tabIndex={-1}
          aria-hidden="true"
          data-slot="emoji-picker-field"
          onFocus={(event) => {
            const target = focusTarget.current ?? searchRef.current
            if (target) target.focus()
            else event.currentTarget.blur()
          }}
          className="pointer-events-none absolute size-px max-w-px opacity-0"
        />
      )}
    </EmojiPickerContext.Provider>
  )
}

export function useEmojiPicker(): EmojiPickerApi {
  const context = useEmojiPickerContext("useEmojiPicker")
  return {
    data: context.data,
    status: context.status,
    retry: context.retry,
    emojis: context.emojis,
    query: context.query,
    setQuery: context.setQuery,
    skinTone: context.skinTone,
    setSkinTone: context.setSkinTone,
    activeEmoji: context.activeEmoji,
    value: context.values[0] ?? null,
    values: context.values,
    recent:
      context.tabs.find((section) => section.id === "recent")?.emojis ?? [],
    select: (emoji) => context.pick(emoji),
    clear: context.clear,
    open: context.open,
    setOpen: context.setOpen,
  }
}

/* -------------------------------------------------------------------------- */
/*                                    Glyph                                   */
/* -------------------------------------------------------------------------- */

const EMOJI_FONT_CLASS =
  "font-[family-name:var(--emoji-picker-font,Apple_Color_Emoji,Twemoji_Mozilla,Segoe_UI_Emoji,Segoe_UI_Symbol,Noto_Color_Emoji,sans-serif)] leading-none"

function EmojiGlyph({
  emoji,
  value,
  className,
}: {
  emoji: EmojiPickerEmoji | undefined | null
  value: string
  className?: string
}) {
  const context = useContext(EmojiPickerContext)
  if (emoji && context?.renderEmoji)
    return <>{context.renderEmoji(emoji, value)}</>
  if (emoji?.src) {
    return (
      <img
        src={emoji.src}
        alt=""
        width={64}
        height={64}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={cn("size-[1em] object-contain", className)}
      />
    )
  }
  return <span className={cn(EMOJI_FONT_CLASS, className)}>{value}</span>
}

export type EmojiPickerValueProps = Omit<ComponentProps<"span">, "children"> & {
  value?: string | null
  placeholder?: ReactNode
}

export function EmojiPickerValue({
  value: valueProp,
  placeholder,
  className,
  ...props
}: EmojiPickerValueProps) {
  const context = useEmojiPickerContext("EmojiPickerValue")
  const value =
    valueProp === undefined ? (context.values[0] ?? null) : valueProp
  return (
    <span
      data-slot="emoji-picker-value"
      data-placeholder={value ? undefined : ""}
      className={cn("inline-flex items-center justify-center", className)}
      {...props}
    >
      {value ? (
        <EmojiGlyph emoji={context.findByValue(value)} value={value} />
      ) : (
        placeholder
      )}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Trigger                                  */
/* -------------------------------------------------------------------------- */

export type EmojiPickerTriggerProps = ComponentProps<typeof Button>

export function EmojiPickerTrigger({
  className,
  variant = "outline",
  size = "icon",
  children,
  ref,
  onPointerEnter,
  onFocus,
  ...props
}: EmojiPickerTriggerProps) {
  const context = useEmojiPickerContext("EmojiPickerTrigger")
  const value = context.multiple ? null : (context.values[0] ?? null)
  const emoji = value ? context.findByValue(value) : undefined
  const name = context.label ?? context.i18n.labels.trigger
  const buttonProps = {
    type: "button" as const,
    variant,
    size,
    disabled: context.disabled,
    "aria-label": context.labelledBy
      ? undefined
      : emoji
        ? `${name}: ${context.i18n.functions.formatLabel(emoji.label)}`
        : value
          ? `${name}: ${value}`
          : name,
    "aria-labelledby": context.labelledBy,
    "aria-describedby": context.describedBy,
    ...(context.invalid && { "aria-invalid": true, "data-invalid": "" }),
    ...props,
    id: context.id,
    ref: (node: HTMLButtonElement | null) => {
      context.registerFocusTarget(node)
      assignRef(ref, node)
    },
    onPointerEnter: (
      event: Parameters<NonNullable<typeof onPointerEnter>>[0]
    ) => {
      onPointerEnter?.(event)
      context.requestData()
    },
    onFocus: (event: Parameters<NonNullable<typeof onFocus>>[0]) => {
      onFocus?.(event)
      context.requestData()
    },
    "data-slot": "emoji-picker-trigger",
    "data-placeholder": value ? undefined : "",
    className: cn(value && children === undefined && "text-lg", className),
  }
  const content =
    children === undefined ? (
      value ? (
        <EmojiPickerValue />
      ) : (
        TRIGGER_ICON
      )
    ) : (
      children
    )

  return (
    <PopoverTrigger asChild>
      <Button {...buttonProps}>{content}</Button>
    </PopoverTrigger>
  )
}

/* -------------------------------------------------------------------------- */
/*                                Content, Panel                              */
/* -------------------------------------------------------------------------- */

const TABBABLE =
  'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'

const isTouch = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(pointer: coarse)").matches

function openFocusTarget(context: EmojiPickerContextValue): HTMLElement | null {
  return (
    (isTouch() ? null : context.searchRef.current) ??
    context.listRef.current ??
    null
  )
}

export type EmojiPickerContentProps = ComponentProps<typeof PopoverContent> & {
  returnFocus?: RefObject<HTMLElement | null>
}

export function EmojiPickerContent({
  className,
  align = "start",
  returnFocus,
  onKeyDown,
  onClick,
  onOpenAutoFocus,
  onCloseAutoFocus,
  children,
  ...props
}: EmojiPickerContentProps) {
  const context = useEmojiPickerContext("EmojiPickerContent")
  return (
    <PopoverContent
      align={align}
      aria-labelledby={context.labelledBy}
      aria-label={
        context.labelledBy
          ? undefined
          : (context.label ?? context.i18n.labels.panel)
      }
      className={cn(
        "max-h-[min(var(--available-height,100dvh),var(--radix-popover-content-available-height,100dvh))] w-auto gap-0 overflow-hidden p-0",
        className
      )}
      onOpenAutoFocus={(event) => {
        onOpenAutoFocus?.(event)
        if (event.defaultPrevented) return
        const target = openFocusTarget(context)
        if (target) {
          event.preventDefault()
          target.focus({ preventScroll: true })
        }
      }}
      onCloseAutoFocus={(event) => {
        onCloseAutoFocus?.(event)
        if (event.defaultPrevented) return
        if (returnFocus?.current) {
          event.preventDefault()
          returnFocus.current.focus()
        }
      }}
      onClick={(event) => {
        onClick?.(event)
        event.stopPropagation()
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.key !== "Tab") return
        if (event.altKey || event.ctrlKey || event.metaKey) return
        const items = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(TABBABLE)
        ).filter((item) => item.tabIndex >= 0)
        const activeElement = event.currentTarget.ownerDocument.activeElement
        const first = items[0]
        const last = items[items.length - 1]
        if (!event.shiftKey && activeElement === last) {
          event.preventDefault()
          first?.focus()
        } else if (event.shiftKey && activeElement === first) {
          event.preventDefault()
          last?.focus()
        }
      }}
      {...props}
    >
      <SurfaceContext.Provider value="popup">
        <EmojiPickerPanel>{children}</EmojiPickerPanel>
      </SurfaceContext.Provider>
    </PopoverContent>
  )
}

export type EmojiPickerPanelProps = ComponentProps<"div">

export function EmojiPickerPanel({
  className,
  style,
  children,
  ...props
}: EmojiPickerPanelProps) {
  const context = useEmojiPickerContext("EmojiPickerPanel")
  const inline = useContext(SurfaceContext) === "inline"
  const { requestData } = context
  const { cell, emoji, header, gutter } = context.size

  useEffect(() => {
    requestData()
  }, [requestData])

  return (
    <div
      role={inline ? "group" : undefined}
      aria-labelledby={inline ? context.labelledBy : undefined}
      aria-label={
        inline && !context.labelledBy
          ? (context.label ?? context.i18n.labels.panel)
          : undefined
      }
      data-slot="emoji-picker-panel"
      data-columns={context.columns === "auto" ? "auto" : undefined}
      data-disabled={context.disabled ? "" : undefined}
      style={
        {
          "--emoji-picker-cell": `${cell}px`,
          "--emoji-picker-emoji": `${emoji}px`,
          "--emoji-picker-header": `${header}px`,
          "--emoji-picker-gutter": `${gutter}px`,
          "--emoji-picker-padding": `${PADDING}px`,
          "--emoji-picker-columns": context.columnCount,
          "--emoji-picker-list-height": `${header + VISIBLE_ROWS * cell + gutter}px`,
          ...style,
        } as CSSProperties
      }
      className={cn(
        "flex min-h-0 w-[calc(var(--emoji-picker-columns)*var(--emoji-picker-cell)+var(--emoji-picker-gutter)*2)] max-w-full min-w-0 flex-col data-disabled:pointer-events-none data-disabled:opacity-50 data-[columns=auto]:w-full",
        inline
          ? "[--emoji-picker-surface:var(--color-card)]"
          : "[--emoji-picker-surface:var(--color-popover)]",
        className
      )}
      {...props}
    >
      {children === undefined ? (
        <>
          <EmojiPickerHeader>
            <EmojiPickerSearch />
          </EmojiPickerHeader>
          <EmojiPickerCategories />
          <EmojiPickerList />
          <EmojiPickerFooter>
            <EmojiPickerPreview />
            <EmojiPickerSkinTone />
          </EmojiPickerFooter>
        </>
      ) : (
        children
      )}
    </div>
  )
}

export type EmojiPickerHeaderProps = ComponentProps<"div">

export function EmojiPickerHeader({
  className,
  ...props
}: EmojiPickerHeaderProps) {
  return (
    <div
      data-slot="emoji-picker-header"
      className={cn(
        "flex items-center gap-2 px-(--emoji-picker-padding) pt-(--emoji-picker-padding) pb-2",
        className
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Search                                   */
/* -------------------------------------------------------------------------- */

export type EmojiPickerSearchProps = Omit<
  ComponentProps<typeof InputGroupInput>,
  "value" | "defaultValue"
>

export function EmojiPickerSearch({
  className,
  placeholder,
  onChange,
  onKeyDown,
  onFocus,
  onBlur,
  ref,
  ...props
}: EmojiPickerSearchProps) {
  const context = useEmojiPickerContext("EmojiPickerSearch")
  const { setHasSearch, searchRef } = context
  const { labels } = context.i18n
  const activeId = context.activePosition
    ? optionId(context.listId, context.activePosition)
    : undefined

  useEffect(() => {
    setHasSearch(true)
    return () => setHasSearch(false)
  }, [setHasSearch])

  return (
    <InputGroup
      data-slot="emoji-picker-search"
      className={cn("flex-1", className)}
    >
      <InputGroupAddon>{SEARCH_ICON}</InputGroupAddon>
      <InputGroupInput
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls={context.listId}
        aria-activedescendant={activeId}
        aria-autocomplete="list"
        aria-label={labels.search}
        placeholder={placeholder ?? labels.search}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="search"
        disabled={context.disabled}
        value={context.query}
        onChange={(event) => {
          onChange?.(event)
          context.setQuery(event.target.value)
        }}
        onFocus={(event) => {
          onFocus?.(event)
          context.setFocused(true)
        }}
        onBlur={(event) => {
          onBlur?.(event)
          context.setFocused(false)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented) return
          if (event.key === "Escape" && context.query && !context.open) {
            event.preventDefault()
            context.setQuery("")
            return
          }
          context.navigate(event, true)
        }}
        {...props}
        ref={(node: HTMLInputElement | null) => {
          searchRef.current = node
          assignRef(ref, node)
        }}
      />
      {context.query && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            type="button"
            size="icon-xs"
            aria-label={labels.clearSearch}
            data-slot="emoji-picker-search-clear"
            onClick={() => {
              context.setQuery("")
              searchRef.current?.focus()
            }}
          >
            {CLEAR_ICON}
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}

/* -------------------------------------------------------------------------- */
/*                                  Skin tone                                 */
/* -------------------------------------------------------------------------- */

const HAND = "✋"
const TONE_MODIFIERS = [
  "",
  "\u{1F3FB}",
  "\u{1F3FC}",
  "\u{1F3FD}",
  "\u{1F3FE}",
  "\u{1F3FF}",
]
const TONES = [0, 1, 2, 3, 4, 5] as const

function ToneGlyph({ tone }: { tone: EmojiPickerSkinTone }) {
  return (
    <span aria-hidden="true" className={cn(EMOJI_FONT_CLASS, "text-base")}>
      {HAND + TONE_MODIFIERS[tone]}
    </span>
  )
}

export type EmojiPickerSkinToneProps = ComponentProps<typeof Button>

export function EmojiPickerSkinTone({
  variant = "ghost",
  size = "icon-sm",
  ref,
  ...props
}: EmojiPickerSkinToneProps) {
  const context = useEmojiPickerContext("EmojiPickerSkinTone")
  const { labels } = context.i18n
  const tone = context.skinTone
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const buttonProps = {
    type: "button" as const,
    variant,
    size,
    disabled: context.disabled,
    "aria-label": `${labels.skinTone}: ${labels.skinTones[tone]}`,
    "data-slot": "emoji-picker-skin-tone",
    ...props,
    ref: (node: HTMLButtonElement | null) => {
      triggerRef.current = node
      assignRef(ref, node)
    },
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button {...buttonProps}>
          <ToneGlyph tone={tone} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{labels.skinTone}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={String(tone)}
            onValueChange={(next) =>
              context.setSkinTone(Number(next) as EmojiPickerSkinTone)
            }
          >
            {TONES.map((option) => (
              <DropdownMenuRadioItem key={option} value={String(option)}>
                <ToneGlyph tone={option} />
                {labels.skinTones[option]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 Categories                                 */
/* -------------------------------------------------------------------------- */

const TAB_CLASS = "max-w-9 min-w-0 px-0"

export type EmojiPickerCategoriesProps = ComponentProps<"div">

export function EmojiPickerCategories({
  className,
  ...props
}: EmojiPickerCategoriesProps) {
  const context = useEmojiPickerContext("EmojiPickerCategories")
  const searching = !!context.query.trim()
  const placeholder = context.status !== "ready"
  const tabs = placeholder ? context.placeholderTabs : context.tabs
  const current = searching ? "" : (context.activeSection ?? tabs[0]?.id ?? "")

  return (
    <div
      data-slot="emoji-picker-categories"
      className={cn(
        "shrink-0 border-b px-(--emoji-picker-padding) first:pt-(--emoji-picker-padding) last:pb-(--emoji-picker-padding) [[data-slot=emoji-picker-list]~&]:border-t [[data-slot=emoji-picker-list]~&]:border-b-0 [[data-slot=emoji-picker-list]~&]:pt-1",
        className
      )}
      {...props}
    >
      <Tabs value={current}>
        <TabsList
          variant="line"
          aria-label={context.i18n.labels.categories}
          className="w-full justify-between"
        >
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              aria-label={tab.label}
              aria-controls={context.listId}
              title={tab.label}
              disabled={placeholder || context.disabled}
              data-slot="emoji-picker-category"
              data-category={tab.id}
              className={TAB_CLASS}
              onClick={() => context.jumpTo(tab.id)}
            >
              {tab.icon}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                    List                                    */
/* -------------------------------------------------------------------------- */

const optionId = (listId: string, at: { row: number; col: number }) =>
  `${listId}-${at.row}-${at.col}`

const SECTION_HEADER_CLASS =
  "sticky top-0 z-1 flex h-(--emoji-picker-header) items-center bg-(--emoji-picker-surface) px-(--emoji-picker-padding) pt-1 text-xs text-muted-foreground select-none font-medium"

const CELL_CLASS =
  "mx-auto flex size-(--emoji-picker-cell) cursor-default items-center justify-center text-(length:--emoji-picker-emoji) transition-colors duration-100 select-none data-active:bg-muted aria-disabled:opacity-40 data-selected:bg-primary/10 data-selected:inset-ring-1 data-selected:inset-ring-primary/30 dark:data-selected:bg-primary/20 forced-colors:data-active:outline-2 forced-colors:data-active:outline-solid rounded-md"

const CELL_FOCUS_CLASS =
  "data-keyboard:z-2 data-keyboard:border data-keyboard:border-ring data-keyboard:ring-[length:min(3px,var(--emoji-picker-gutter))] data-keyboard:ring-ring/50"

const LIST_CLASS =
  "relative h-(--emoji-picker-list-height) min-h-[calc(var(--emoji-picker-header)+var(--emoji-picker-cell)*2)] overflow-y-auto overscroll-contain outline-none [scrollbar-width:none] data-keyboard:[--emoji-picker-fade-size:0px] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_bottom,#000_var(--emoji-picker-header),transparent_var(--emoji-picker-header),#000_calc(var(--emoji-picker-header)+var(--emoji-picker-fade-start,0px)),#000_calc(100%-var(--emoji-picker-fade-end,0px)),transparent)] data-overflow-start:[--emoji-picker-fade-start:var(--emoji-picker-fade-size,calc(var(--emoji-picker-cell)*2/3))] data-overflow-end:[--emoji-picker-fade-end:var(--emoji-picker-fade-size,calc(var(--emoji-picker-cell)*2/3))]"

function scrollGrid(
  list: HTMLElement,
  top: number,
  mark: RefObject<number | null>
) {
  list.scrollTop = top
  mark.current = list.scrollTop
}

export type EmojiPickerListProps = ComponentProps<"div">

export function EmojiPickerList({
  className,
  onKeyDown,
  onFocus,
  onBlur,
  onPointerDown,
  onScroll,
  ...props
}: EmojiPickerListProps) {
  const context = useEmojiPickerContext("EmojiPickerList")
  const {
    layout,
    size,
    requestData,
    setActiveSection,
    setMeasuredColumns,
    setJump,
    listRef,
    jump,
  } = context
  const { labels, functions } = context.i18n
  const [range, setRange] = useState({ start: 0, end: VISIBLE_ROWS + OVERSCAN })
  const updateRef = useRef(() => {})
  const pointerDown = useRef(false)
  const scrolledTo = useRef<number | null>(null)

  const update = () => {
    const list = listRef.current
    if (!list) return
    const height = list.clientHeight || FALLBACK_HEIGHT
    const top = list.scrollTop
    const last = Math.max(0, layout.rows.length - 1)
    const start = Math.max(0, indexAt(layout.rows, top) - OVERSCAN)
    const end = Math.min(last, indexAt(layout.rows, top + height) + OVERSCAN)
    setRange((previous) =>
      previous.start === start && previous.end === end
        ? previous
        : { start, end }
    )
    context.setPageRows(
      Math.max(1, Math.floor((height - size.header) / size.cell))
    )
    list.toggleAttribute("data-overflow-start", top > 1)
    list.toggleAttribute(
      "data-overflow-end",
      top + list.clientHeight < list.scrollHeight - 1
    )
    setActiveSection(
      layout.sections[indexAt(layout.sections, top + 1)]?.section.id ?? null
    )
  }

  useLayoutEffect(() => {
    updateRef.current = update
  })

  useEffect(() => {
    requestData()
  }, [requestData])

  useLayoutEffect(() => {
    if (listRef.current) scrollGrid(listRef.current, 0, scrolledTo)
    updateRef.current()
  }, [context.query, listRef])

  useLayoutEffect(() => {
    updateRef.current()
  }, [layout])

  useLayoutEffect(() => {
    const list = listRef.current
    if (!jump || !list) return
    const section = layout.sections.find((item) => item.section.id === jump)
    if (!section) return
    scrollGrid(list, section.top, scrolledTo)
    updateRef.current()
    setJump(null)
  }, [jump, layout, listRef, setJump])

  const { active, activePosition } = context
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list || active?.source !== "keyboard" || !activePosition) return
    const row = layout.rows[activePosition.row]
    if (!row) return
    const height = list.clientHeight || FALLBACK_HEIGHT
    if (row.top - size.header < list.scrollTop) {
      scrollGrid(list, row.top - size.header, scrolledTo)
    } else if (row.top + size.cell + size.gutter > list.scrollTop + height) {
      scrollGrid(list, row.top + size.cell + size.gutter - height, scrolledTo)
    }
    updateRef.current()
  }, [active, activePosition, layout, listRef, size])

  const { columns } = context
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      if (columns === "auto" && list.clientWidth > 0) {
        setMeasuredColumns(
          Math.max(
            1,
            Math.floor((list.clientWidth - size.gutter * 2) / size.cell)
          )
        )
      }
      updateRef.current()
    }
    measure()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [columns, listRef, setMeasuredColumns, size])

  const rendered = new Set<number>()
  for (
    let row = range.start;
    row <= range.end && row < layout.rows.length;
    row++
  ) {
    rendered.add(row)
  }
  if (activePosition) rendered.add(activePosition.row)
  const rowsBySection = new Map<number, number[]>()
  for (const row of [...rendered].sort((a, b) => a - b)) {
    const section = layout.rows[row]?.section
    if (section === undefined) continue
    const list = rowsBySection.get(section)
    if (list) list.push(row)
    else rowsBySection.set(section, [row])
  }

  const searching = !!context.query.trim()
  const ready = context.status === "ready"
  const empty = ready && layout.rows.length === 0
  const keyboard =
    context.focused && context.active?.source === "keyboard" && !!activePosition
  const status =
    searching && ready
      ? functions.formatResultCount(
          layout.rows.reduce((sum, row) => sum + row.cells.length, 0)
        )
      : ""

  return (
    <>
      <div
        ref={listRef}
        id={context.listId}
        role="listbox"
        aria-label={labels.list}
        aria-multiselectable={context.multiple || undefined}
        aria-busy={!ready || undefined}
        aria-activedescendant={
          activePosition ? optionId(context.listId, activePosition) : undefined
        }
        tabIndex={context.disabled || !ready || empty ? -1 : 0}
        data-slot="emoji-picker-list"
        data-keyboard={keyboard ? "" : undefined}
        className={cn(LIST_CLASS, className)}
        onScroll={(event) => {
          onScroll?.(event)
          const mark = scrolledTo.current
          if (
            mark === null ||
            Math.abs(event.currentTarget.scrollTop - mark) > 1
          )
            context.releaseKeyboard()
          update()
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event)
          if (!event.defaultPrevented) pointerDown.current = true
        }}
        onFocus={(event) => {
          onFocus?.(event)
          context.setFocused(true)
          if (event.target !== event.currentTarget) return
          const fromPointer = pointerDown.current || isTouch()
          pointerDown.current = false
          if (!fromPointer && context.active?.source !== "keyboard") {
            context.move("visible")
          }
        }}
        onBlur={(event) => {
          onBlur?.(event)
          pointerDown.current = false
          context.setFocused(false)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.target !== event.currentTarget)
            return
          const search = context.searchRef.current
          const typed =
            (event.key.length === 1 && event.key !== " ") ||
            event.key === "Backspace"
          if (
            search &&
            typed &&
            !event.nativeEvent.isComposing &&
            !event.altKey &&
            !event.ctrlKey &&
            !event.metaKey
          ) {
            search.focus()
            return
          }
          context.navigate(event, false)
        }}
        {...props}
      >
        {ready && (
          <div className="relative" style={{ height: layout.height }}>
            {layout.sections.map((section, sectionIndex) => {
              const rows = rowsBySection.get(sectionIndex)
              if (!rows) return null
              const headerId = `${context.listId}-${sectionIndex}`
              return (
                <div
                  key={section.section.id}
                  role="group"
                  aria-labelledby={headerId}
                  data-slot="emoji-picker-section"
                  data-section={section.section.id}
                  className="absolute inset-x-0"
                  style={{ top: section.top, height: section.height }}
                >
                  <div
                    id={headerId}
                    data-slot="emoji-picker-section-header"
                    className={SECTION_HEADER_CLASS}
                  >
                    {section.section.label}
                  </div>
                  {rows.map((rowIndex) => {
                    const row = layout.rows[rowIndex]
                    const first =
                      (rowIndex - section.firstRow) * context.columnCount
                    return (
                      <div
                        key={rowIndex}
                        role="presentation"
                        className="absolute inset-x-(--emoji-picker-gutter) grid grid-cols-[repeat(var(--emoji-picker-columns),minmax(0,1fr))]"
                        style={{ top: row.top - section.top }}
                      >
                        {row.cells.map((emoji, col) => {
                          const at = { row: rowIndex, col }
                          const isActive =
                            activePosition?.row === rowIndex &&
                            activePosition.col === col
                          const isSelected = context.isSelected(emoji)
                          const refused = context.full && !isSelected
                          const value = getEmojiValue(
                            emoji,
                            emoji.skins ? context.skinTone : 0
                          )
                          return (
                            <div
                              key={emoji.id}
                              id={optionId(context.listId, at)}
                              role="option"
                              aria-label={functions.formatLabel(emoji.label)}
                              aria-selected={
                                context.valueMode ? isSelected : isActive
                              }
                              aria-disabled={refused || undefined}
                              aria-posinset={first + col + 1}
                              aria-setsize={section.section.emojis.length}
                              data-slot="emoji-picker-emoji"
                              data-active={isActive ? "" : undefined}
                              data-keyboard={
                                keyboard && isActive ? "" : undefined
                              }
                              data-selected={
                                isSelected && context.valueMode
                                  ? "true"
                                  : undefined
                              }
                              className={cn(CELL_CLASS, CELL_FOCUS_CLASS)}
                              onPointerDown={(event) => {
                                event.preventDefault()
                                const { searchRef, listRef } = context
                                const focused =
                                  event.currentTarget.ownerDocument
                                    .activeElement
                                if (
                                  focused === searchRef.current ||
                                  focused === listRef.current
                                )
                                  return
                                const target =
                                  event.pointerType === "touch"
                                    ? listRef.current
                                    : (searchRef.current ?? listRef.current)
                                if (target === listRef.current) {
                                  pointerDown.current = true
                                }
                                target?.focus({ preventScroll: true })
                              }}
                              onPointerMove={() => {
                                if (
                                  isActive &&
                                  context.active?.source === "pointer"
                                )
                                  return
                                context.setActive({
                                  section: section.section.id,
                                  id: emoji.id,
                                  source: "pointer",
                                })
                              }}
                              onClick={(event) => {
                                if (!refused) context.pick(emoji, event)
                              }}
                            >
                              <EmojiGlyph emoji={emoji} value={value} />
                            </div>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        )}
        {!ready && context.status !== "error" && (
          <div
            role="status"
            aria-label={labels.loading}
            className="flex flex-col"
          >
            <div className="flex h-(--emoji-picker-header) items-center px-(--emoji-picker-padding) pt-1">
              <Skeleton className="h-3 w-24" />
            </div>
            <div className="grid grid-cols-[repeat(var(--emoji-picker-columns),minmax(0,1fr))] px-(--emoji-picker-gutter)">
              {Array.from({ length: context.columnCount * 5 }, (_, index) => (
                <div
                  key={index}
                  className="flex size-(--emoji-picker-cell) items-center justify-center"
                >
                  <Skeleton className="size-(--emoji-picker-emoji) rounded-full" />
                </div>
              ))}
            </div>
          </div>
        )}
        {context.status === "error" && (
          <Empty className="h-full">
            <EmptyHeader>
              <EmptyTitle>{labels.error}</EmptyTitle>
            </EmptyHeader>
            <EmptyContent>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={context.retry}
              >
                {labels.retry}
              </Button>
            </EmptyContent>
          </Empty>
        )}
        {empty && (
          <Empty data-slot="emoji-picker-empty" className="h-full">
            <EmptyHeader>
              <EmptyMedia variant="icon">{SEARCH_ICON}</EmptyMedia>
              <EmptyTitle>{labels.empty}</EmptyTitle>
              <EmptyDescription>{labels.emptyHint}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        {context.announcement || status}
      </div>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Preview                                  */
/* -------------------------------------------------------------------------- */

export type EmojiPickerFooterProps = ComponentProps<"div">

export function EmojiPickerFooter({
  className,
  ...props
}: EmojiPickerFooterProps) {
  return (
    <div
      data-slot="emoji-picker-footer"
      className={cn(
        "flex h-10 shrink-0 items-center gap-2 border-t px-(--emoji-picker-padding)",
        className
      )}
      {...props}
    />
  )
}

export type EmojiPickerPreviewProps = ComponentProps<"div">

export function EmojiPickerPreview({
  className,
  ...props
}: EmojiPickerPreviewProps) {
  const context = useEmojiPickerContext("EmojiPickerPreview")
  const { labels, functions } = context.i18n
  const fallback =
    !context.multiple && context.values[0]
      ? context.findByValue(context.values[0])
      : undefined
  const emoji = context.activeEmoji ?? fallback ?? null
  const value = emoji
    ? context.activeEmoji
      ? getEmojiValue(emoji, emoji.skins ? context.skinTone : 0)
      : (context.values[0] as string)
    : ""
  const shortcode = emoji?.shortcodes[0]

  return (
    <div
      aria-hidden="true"
      data-slot="emoji-picker-preview"
      className={cn(
        "flex min-w-0 flex-1 items-center gap-2 select-none",
        className
      )}
      {...props}
    >
      {emoji ? (
        <>
          <EmojiGlyph
            emoji={emoji}
            value={value}
            className="shrink-0 text-[22px]"
          />
          <span className="flex h-5 min-w-0 flex-1 flex-wrap items-baseline gap-x-2 overflow-hidden">
            <span className="max-w-full truncate text-sm leading-5 font-medium">
              {functions.formatLabel(emoji.label)}
            </span>
            {shortcode && (
              <span className="text-muted-foreground text-xs leading-5">
                :{shortcode}:
              </span>
            )}
          </span>
        </>
      ) : (
        <>
          <span className="text-muted-foreground flex size-[22px] shrink-0 items-center justify-center [&_svg]:size-5">
            {TRIGGER_ICON}
          </span>
          <span className="text-muted-foreground truncate text-sm">
            {labels.preview}
          </span>
        </>
      )}
    </div>
  )
}
