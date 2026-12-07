import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import enData from "emojibase-data/en/data.json"
import enMessages from "emojibase-data/en/messages.json"
import enGithubShortcodes from "emojibase-data/en/shortcodes/github.json"

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

export type EmojiPickerSkinTone = 0 | 1 | 2 | 3 | 4 | 5

export type EmojiPickerCategory =
  | "smileys"
  | "people"
  | "nature"
  | "food"
  | "travel"
  | "activities"
  | "objects"
  | "symbols"
  | "flags"

export type EmojiPickerEmoji = {
  id: string
  emoji: string
  label: string
  tags: string[]
  shortcodes: string[]
  category: string
  version: number
  skins?: string[]
  skinVersion?: number
  src?: string
}

export type EmojiPickerCustomEmoji = {
  id: string
  label: string
  src: string
  tags?: string[]
  shortcodes?: string[]
  category?: string
}

export type EmojiPickerCustomCategory = {
  id: string
  label: string
  icon?: ReactNode
}

export type EmojiPickerData = {
  locale: string
  emojis: EmojiPickerEmoji[]
  categories: Partial<Record<EmojiPickerCategory, string>>
}

export type EmojiPickerSelection = {
  value: string
  emoji: EmojiPickerEmoji
  skinTone: EmojiPickerSkinTone
}

export type EmojiPickerRecentEntry = { id: string; count: number }

export type EmojiPickerShortcodePreset =
  | "github"
  | "iamcal"
  | "emojibase"
  | "cldr"

export type EmojiPickerSize = "sm" | "default" | "lg"

export type EmojiPickerDataStatus = "idle" | "loading" | "ready" | "error"

export type EmojiPickerLabels = {
  trigger: string
  panel: string
  search: string
  clearSearch: string
  list: string
  categories: string
  frequent: string
  recent: string
  searchResults: string
  custom: string
  smileys: string
  people: string
  nature: string
  food: string
  travel: string
  activities: string
  objects: string
  symbols: string
  flags: string
  skinTone: string
  skinTones: [string, string, string, string, string, string]
  empty: string
  emptyHint: string
  loading: string
  error: string
  retry: string
  preview: string
}

export type EmojiPickerFunctions = {
  formatResultCount: (count: number) => string
  formatSelected: (label: string) => string
  formatLabel: (label: string) => string
}

export type EmojiPickerI18nConfig = {
  labels: EmojiPickerLabels
  functions: EmojiPickerFunctions
}

export type EmojiPickerI18nOverrides = {
  labels?: Partial<EmojiPickerLabels>
  functions?: Partial<EmojiPickerFunctions>
}

export const DEFAULT_EMOJI_PICKER_I18N: EmojiPickerI18nConfig = {
  labels: {
    trigger: "Add emoji",
    panel: "Emoji picker",
    search: "Search emoji",
    clearSearch: "Clear search",
    list: "Emoji",
    categories: "Emoji categories",
    frequent: "Frequently used",
    recent: "Recently used",
    searchResults: "Search results",
    custom: "Custom",
    smileys: "Smileys & emotion",
    people: "People & body",
    nature: "Animals & nature",
    food: "Food & drink",
    travel: "Travel & places",
    activities: "Activities",
    objects: "Objects",
    symbols: "Symbols",
    flags: "Flags",
    skinTone: "Skin tone",
    skinTones: [
      "Default",
      "Light",
      "Medium-light",
      "Medium",
      "Medium-dark",
      "Dark",
    ],
    empty: "No emoji found",
    emptyHint: "Try another word or a shortcode",
    loading: "Loading emoji",
    error: "Couldn't load emoji",
    retry: "Try again",
    preview: "Pick an emoji",
  },
  functions: {
    formatResultCount: (count) =>
      count === 1 ? "1 emoji found" : `${count} emoji found`,
    formatSelected: (label) => `${label} selected`,
    formatLabel: (label) =>
      label.charAt(0).toLocaleUpperCase() + label.slice(1),
  },
}

export function mergeEmojiPickerI18n(
  overrides?: EmojiPickerI18nOverrides
): EmojiPickerI18nConfig {
  if (!overrides?.labels && !overrides?.functions) {
    return DEFAULT_EMOJI_PICKER_I18N
  }
  return {
    labels: { ...DEFAULT_EMOJI_PICKER_I18N.labels, ...overrides.labels },
    functions: {
      ...DEFAULT_EMOJI_PICKER_I18N.functions,
      ...overrides.functions,
    },
  }
}

/* -------------------------------------------------------------------------- */
/*                                    Data                                    */
/* -------------------------------------------------------------------------- */

export const EMOJI_PICKER_DATA_URL =
  "https://cdn.jsdelivr.net/npm/emojibase-data@17.0.0"

export const EMOJI_PICKER_CATEGORIES: EmojiPickerCategory[] = [
  "smileys",
  "people",
  "nature",
  "food",
  "travel",
  "activities",
  "objects",
  "symbols",
  "flags",
]

const GROUPS: Array<EmojiPickerCategory | null> = [
  "smileys",
  "people",
  null,
  "nature",
  "food",
  "travel",
  "activities",
  "objects",
  "symbols",
  "flags",
]

const MESSAGE_GROUPS: Record<string, EmojiPickerCategory> = {
  "smileys-emotion": "smileys",
  "people-body": "people",
  "animals-nature": "nature",
  "food-drink": "food",
  "travel-places": "travel",
  activities: "activities",
  objects: "objects",
  symbols: "symbols",
  flags: "flags",
}

const ENGLISH_ONLY_SHORTCODES = new Set(["github", "iamcal"])
const LOCALE_PATTERN = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i

export type EmojiPickerDataOptions = {
  locale?: string
  url?: string
  shortcodes?: EmojiPickerShortcodePreset | EmojiPickerShortcodePreset[] | false
}

type RawSkin = { emoji?: unknown; tone?: unknown; version?: unknown }
type RawEmoji = {
  label?: unknown
  hexcode?: unknown
  emoji?: unknown
  tags?: unknown
  group?: unknown
  order?: unknown
  version?: unknown
  skins?: unknown
}

export const asNumber = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? value : 0

const asStrings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : typeof value === "string"
      ? [value]
      : []

export function normalizeEmojibaseData(
  raw: unknown,
  options: { locale?: string; messages?: unknown; shortcodes?: unknown[] } = {}
): EmojiPickerData {
  if (!Array.isArray(raw)) throw new Error("Unexpected emoji data")
  const locale = options.locale ?? "en"
  const codes = new Map<string, string[]>()
  for (const map of options.shortcodes ?? []) {
    if (!map || typeof map !== "object") continue
    for (const [hexcode, value] of Object.entries(map)) {
      const known = codes.get(hexcode) ?? []
      const added = asStrings(value).filter((code) => !known.includes(code))
      codes.set(hexcode, [...known, ...added])
    }
  }
  const sorted: Array<EmojiPickerEmoji & { order: number }> = []
  for (const item of raw as RawEmoji[]) {
    const category =
      typeof item?.group === "number" ? GROUPS[item.group] : undefined
    if (!category) continue
    if (typeof item.emoji !== "string" || typeof item.hexcode !== "string") {
      continue
    }
    const skins: string[] = []
    let skinVersion = 0
    for (const skin of (Array.isArray(item.skins)
      ? item.skins
      : []) as RawSkin[]) {
      const tone = skin?.tone
      if (typeof tone !== "number" || tone < 1 || tone > 5) continue
      if (typeof skin.emoji !== "string") continue
      skins[tone - 1] = skin.emoji
      skinVersion = Math.max(skinVersion, asNumber(skin.version))
    }
    const version = asNumber(item.version)
    sorted.push({
      id: item.hexcode,
      emoji: item.emoji,
      label: typeof item.label === "string" ? item.label : "",
      tags: asStrings(item.tags),
      shortcodes: codes.get(item.hexcode) ?? [],
      category,
      version,
      order: asNumber(item.order),
      ...(skins.filter(Boolean).length === 5 && {
        skins,
        ...(skinVersion > version && { skinVersion }),
      }),
    })
  }
  sorted.sort((a, b) => a.order - b.order)
  const emojis = sorted.map(({ order: _order, ...emoji }) => emoji)

  const categories: EmojiPickerData["categories"] = {}
  const groups = (options.messages as { groups?: unknown } | undefined)?.groups
  for (const group of Array.isArray(groups) ? groups : []) {
    const key = MESSAGE_GROUPS[group?.key]
    if (key && typeof group.message === "string" && group.message) {
      categories[key] =
        group.message.charAt(0).toLocaleUpperCase(locale) +
        group.message.slice(1)
    }
  }
  return { locale, emojis, categories }
}

let bundledEnData: EmojiPickerData | null = null
export function getBundledEmojiPickerData(): EmojiPickerData {
  if (!bundledEnData) {
    bundledEnData = normalizeEmojibaseData(enData, {
      locale: "en",
      messages: enMessages,
      shortcodes: [enGithubShortcodes],
    })
  }
  return bundledEnData
}

const dataCache = new Map<string, Promise<EmojiPickerData>>()
const dataReady = new Map<string, EmojiPickerData>()

function presetsOf(shortcodes: EmojiPickerDataOptions["shortcodes"]) {
  return shortcodes === false ? [] : [shortcodes ?? "github"].flat()
}

function dataKey(options: EmojiPickerDataOptions) {
  const presets = presetsOf(options.shortcodes)
  return [
    options.url ?? EMOJI_PICKER_DATA_URL,
    options.locale ?? "en",
    presets.join("+"),
  ].join("|")
}

async function fetchEmojiPickerData(
  options: EmojiPickerDataOptions
): Promise<EmojiPickerData> {
  const locale = options.locale ?? "en"
  if (!LOCALE_PATTERN.test(locale)) {
    throw new Error(`Invalid emoji locale: ${locale}`)
  }
  if (!options.url && locale === "en") {
    return getBundledEmojiPickerData()
  }
  const base = (options.url ?? EMOJI_PICKER_DATA_URL).replace(/\/+$/, "")
  const json = async (path: string) => {
    const response = await fetch(`${base}/${path}`)
    if (!response.ok) throw new Error(`${response.status} for ${path}`)
    return response.json() as Promise<unknown>
  }
  const optional = (path: string) => json(path).catch(() => undefined)
  const [raw, messages, ...shortcodes] = await Promise.all([
    json(`${locale}/data.json`),
    optional(`${locale}/messages.json`),
    ...presetsOf(options.shortcodes).map((preset) =>
      optional(
        `${ENGLISH_ONLY_SHORTCODES.has(preset) ? "en" : locale}/shortcodes/${preset}.json`
      )
    ),
  ])
  return normalizeEmojibaseData(raw, { locale, messages, shortcodes })
}

export function loadEmojiPickerData(
  options: EmojiPickerDataOptions = {}
): Promise<EmojiPickerData> {
  const key = dataKey(options)
  let pending = dataCache.get(key)
  if (!pending) {
    pending = fetchEmojiPickerData(options).then(
      (data) => {
        dataReady.set(key, data)
        return data
      },
      (error: unknown) => {
        dataCache.delete(key)
        throw error
      }
    )
    dataCache.set(key, pending)
  }
  return pending
}

export type UseEmojiPickerDataOptions = EmojiPickerDataOptions & {
  data?: EmojiPickerData
  enabled?: boolean
}

export type EmojiPickerDataState = {
  data: EmojiPickerData | null
  status: EmojiPickerDataStatus
  error: unknown
  retry: () => void
}

export function useEmojiPickerData(
  options: UseEmojiPickerDataOptions = {}
): EmojiPickerDataState {
  const { data: provided, enabled = true, locale = "en", url } = options
  const presetKey = presetsOf(options.shortcodes).join("+")
  const key = dataKey({ locale, url, shortcodes: options.shortcodes })
  const [result, setResult] = useState<{
    key: string
    data?: EmojiPickerData
    error?: unknown
  } | null>(null)
  const [attempt, setAttempt] = useState(0)

  const syncFallback =
    !provided && !url && locale === "en" ? getBundledEmojiPickerData() : null
  const ready = dataReady.get(key) ?? syncFallback

  useEffect(() => {
    if (provided || !enabled || ready) return
    let alive = true
    const shortcodes = presetKey
      ? (presetKey.split("+") as EmojiPickerShortcodePreset[])
      : false
    loadEmojiPickerData({ locale, url, shortcodes }).then(
      (data) => alive && setResult({ key, data }),
      (error: unknown) => alive && setResult({ key, error })
    )
    return () => {
      alive = false
    }
  }, [provided, enabled, key, locale, url, presetKey, attempt, ready])

  const current = result?.key === key ? result : null
  const data = provided ?? current?.data ?? ready ?? null
  return {
    data,
    status: data
      ? "ready"
      : current?.error !== undefined
        ? "error"
        : enabled
          ? "loading"
          : "idle",
    error: current?.error,
    retry: () => {
      setResult(null)
      setAttempt((count) => count + 1)
    },
  }
}

/* -------------------------------------------------------------------------- */
/*                                   Support                                  */
/* -------------------------------------------------------------------------- */

const EMOJI_FONT =
  '"Apple Color Emoji", "Twemoji Mozilla", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", sans-serif'

type EmojiSupport = { version: number; flags: boolean }

const FULL_SUPPORT: EmojiSupport = { version: Infinity, flags: true }
const supportCache = new WeakMap<EmojiPickerEmoji[], EmojiSupport>()
const PROBE = 20

function drawsAsEmoji(context: CanvasRenderingContext2D, text: string) {
  const draw = (color: string) => {
    context.clearRect(0, 0, PROBE * 2, PROBE * 2)
    context.fillStyle = color
    context.fillText(text, 0, 0)
    return context.getImageData(0, 0, PROBE * 2, PROBE).data
  }
  const red = draw("#f00")
  const blue = draw("#00f")
  let ink = false
  for (let index = 3; index < red.length; index += 4) {
    if (!red[index] && !blue[index]) continue
    ink = true
    if (
      red[index - 3] !== blue[index - 3] ||
      red[index - 1] !== blue[index - 1]
    ) {
      return false
    }
  }
  return ink && context.measureText(text).width < PROBE * 1.6
}

export function isRegionalFlag(text: string) {
  return /^(?:[\u{1F1E6}-\u{1F1FF}]{2}|\u{1F3F4}[\u{E0060}-\u{E007F}]+)$/u.test(
    text
  )
}

function detectSupport(emojis: EmojiPickerEmoji[]): EmojiSupport {
  const cached = supportCache.get(emojis)
  if (cached) return cached
  let support = FULL_SUPPORT
  const canvas =
    typeof document === "undefined" ? null : document.createElement("canvas")
  canvas?.setAttribute("width", String(PROBE * 2))
  canvas?.setAttribute("height", String(PROBE * 2))
  const context = canvas?.getContext("2d", { willReadFrequently: true })
  if (context) {
    context.font = `${PROBE}px ${EMOJI_FONT}`
    context.textBaseline = "top"
    const samples = new Map<number, string>()
    for (const emoji of emojis) {
      if (emoji.src || isRegionalFlag(emoji.emoji)) continue
      if (!samples.has(emoji.version)) samples.set(emoji.version, emoji.emoji)
    }
    const versions = [...samples.keys()].sort((a, b) => b - a)
    const found = versions.find((version) =>
      drawsAsEmoji(context, samples.get(version) as string)
    )
    if (found !== undefined) {
      support = {
        version: found === versions[0] ? Infinity : found,
        flags: drawsAsEmoji(context, "\u{1F1EA}\u{1F1FA}"),
      }
    }
  }
  supportCache.set(emojis, support)
  return support
}

const subscribeNothing = () => () => {}

export function useEmojiSupport(
  data: EmojiPickerData | null,
  setting: number | "auto"
): EmojiSupport {
  const detected = useSyncExternalStore(
    subscribeNothing,
    () =>
      setting === "auto" && data ? detectSupport(data.emojis) : FULL_SUPPORT,
    () => FULL_SUPPORT
  )
  return useMemo(
    () => (setting === "auto" ? detected : { version: setting, flags: true }),
    [setting, detected]
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Search                                   */
/* -------------------------------------------------------------------------- */

const fold = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[\u3041-\u3096]/g, (kana) =>
      String.fromCharCode(kana.charCodeAt(0) + 0x60)
    )

type SearchIndex = {
  label: string
  words: string[]
  tags: string[]
  shortcodes: string[]
}

const searchIndexCache = new WeakMap<EmojiPickerEmoji, SearchIndex>()

function searchIndexOf(emoji: EmojiPickerEmoji) {
  let index = searchIndexCache.get(emoji)
  if (!index) {
    const label = fold(emoji.label)
    index = {
      label,
      words: label.split(/[\s:,-]+/).filter(Boolean),
      tags: emoji.tags.map(fold),
      shortcodes: emoji.shortcodes.map(fold),
    }
    searchIndexCache.set(emoji, index)
  }
  return index
}

function scoreTerm(index: SearchIndex, term: string) {
  let best = 0
  const take = (score: number) => {
    if (score > best) best = score
  }
  if (index.label === term) take(100)
  for (const code of index.shortcodes) {
    if (code === term) take(100)
    else if (code.startsWith(term)) take(80)
    else if (code.includes(term)) take(30)
  }
  if (index.label.startsWith(term)) take(75)
  for (const word of index.words) if (word.startsWith(term)) take(70)
  for (const tag of index.tags) {
    if (tag === term) take(60)
    else if (tag.startsWith(term)) take(50)
    else if (tag.includes(term)) take(20)
  }
  if (best === 0 && index.label.includes(term)) take(35)
  return best
}

export function searchEmojis(
  emojis: EmojiPickerEmoji[],
  query: string,
  options: { limit?: number } = {}
): EmojiPickerEmoji[] {
  const terms = fold(query).replace(/:/g, " ").split(/\s+/).filter(Boolean)
  if (terms.length === 0) return []
  const exact = query.trim()
  const scored: Array<{ emoji: EmojiPickerEmoji; score: number; at: number }> =
    []
  emojis.forEach((emoji, at) => {
    if (exact && isEmojiValue(emoji, exact)) {
      scored.push({ emoji, score: 1000, at })
      return
    }
    const index = searchIndexOf(emoji)
    let score = 0
    for (const term of terms) {
      const termScore = scoreTerm(index, term)
      if (termScore === 0) return
      score += termScore
    }
    scored.push({ emoji, score, at })
  })
  scored.sort((a, b) => b.score - a.score || a.at - b.at)
  const ranked = scored.map((entry) => entry.emoji)
  return options.limit === undefined ? ranked : ranked.slice(0, options.limit)
}

export function getEmojiValue(
  emoji: EmojiPickerEmoji,
  skinTone: EmojiPickerSkinTone = 0
): string {
  if (emoji.src) return `:${emoji.shortcodes[0] ?? emoji.id}:`
  return (skinTone > 0 && emoji.skins?.[skinTone - 1]) || emoji.emoji
}

export const bare = (text: string) => text.replace(/\uFE0F/g, "")

export function isEmojiValue(emoji: EmojiPickerEmoji, value: string) {
  const target = bare(value)
  return (
    bare(getEmojiValue(emoji)) === target ||
    !!emoji.skins?.some((skin) => bare(skin) === target)
  )
}

export function findEmoji(
  emojis: EmojiPickerEmoji[],
  value: string | null | undefined
): EmojiPickerEmoji | undefined {
  if (!value) return undefined
  return emojis.find((emoji) => isEmojiValue(emoji, value))
}

/* -------------------------------------------------------------------------- */
/*                                   Storage                                  */
/* -------------------------------------------------------------------------- */

const storageListeners = new Map<string, Set<() => void>>()
const storageMemory = new Map<string, string>()

function readStored(key: string): string | null {
  if (storageMemory.has(key)) return storageMemory.get(key) as string
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeStored(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
    storageMemory.delete(key)
  } catch {
    storageMemory.set(key, value)
  }
  storageListeners.get(key)?.forEach((listener) => listener())
}

function subscribeStored(key: string, listener: () => void) {
  let listeners = storageListeners.get(key)
  if (!listeners) {
    listeners = new Set()
    storageListeners.set(key, listeners)
  }
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== key && event.key !== null) return
    storageMemory.delete(key)
    listener()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

export function useStored(key: string | null) {
  const subscribe = useCallback(
    (listener: () => void) => (key ? subscribeStored(key, listener) : () => {}),
    [key]
  )
  return useSyncExternalStore(
    subscribe,
    () => (key ? readStored(key) : null),
    () => null
  )
}

export function parseRecent(raw: string | null): EmojiPickerRecentEntry[] | null {
  if (!raw) return null
  try {
    const list: unknown = JSON.parse(raw)
    if (!Array.isArray(list)) return null
    return list.flatMap((entry) =>
      entry && typeof entry.id === "string"
        ? [{ id: entry.id, count: Math.max(1, asNumber(entry.count)) }]
        : []
    )
  } catch {
    return null
  }
}

export function parseTone(raw: string | null): EmojiPickerSkinTone | null {
  const tone = Number(raw)
  return raw !== null && Number.isInteger(tone) && tone >= 0 && tone <= 5
    ? (tone as EmojiPickerSkinTone)
    : null
}

/* -------------------------------------------------------------------------- */
/*                                   Layout                                   */
/* -------------------------------------------------------------------------- */

export const PADDING = 8

const sizeOf = (cell: number, emoji: number, header: number) => ({
  cell,
  emoji,
  header,
  gutter: PADDING - (cell - emoji) / 2,
})

export type SizeTokens = ReturnType<typeof sizeOf>

export const SIZES: Record<EmojiPickerSize, SizeTokens> = {
  sm: sizeOf(26, 16, 28),
  default: sizeOf(30, 20, 28),
  lg: sizeOf(38, 26, 32),
}

export const VISIBLE_ROWS = 7
export const OVERSCAN = 4
export const RECENT_CAP = 48
export const FALLBACK_HEIGHT = 320

export type Section = {
  id: string
  label: string
  emojis: EmojiPickerEmoji[]
  icon: ReactNode
}

export type LayoutSection = {
  section: Section
  top: number
  height: number
  firstRow: number
}

export type LayoutRow = { section: number; top: number; cells: EmojiPickerEmoji[] }

export type Layout = {
  sections: LayoutSection[]
  rows: LayoutRow[]
  height: number
  positions: Map<string, { row: number; col: number }>
}

export const cellKey = (section: string, id: string) => `${section}\u0000${id}`

export function buildLayout(
  sections: Section[],
  columns: number,
  size: SizeTokens
): Layout {
  const layoutSections: LayoutSection[] = []
  const rows: LayoutRow[] = []
  const positions = new Map<string, { row: number; col: number }>()
  let top = 0
  sections.forEach((section, index) => {
    const firstRow = rows.length
    const count = Math.ceil(section.emojis.length / columns)
    for (let row = 0; row < count; row++) {
      const cells = section.emojis.slice(row * columns, (row + 1) * columns)
      cells.forEach((emoji, col) =>
        positions.set(cellKey(section.id, emoji.id), { row: rows.length, col })
      )
      rows.push({
        section: index,
        top: top + size.header + row * size.cell,
        cells,
      })
    }
    const height = size.header + count * size.cell
    layoutSections.push({ section, top, height, firstRow })
    top += height
  })
  return {
    sections: layoutSections,
    rows,
    height: top + size.gutter,
    positions,
  }
}

export function indexAt(items: Array<{ top: number }>, offset: number) {
  let low = 0
  let high = items.length - 1
  let found = 0
  while (low <= high) {
    const middle = (low + high) >> 1
    if (items[middle].top <= offset) {
      found = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return found
}
