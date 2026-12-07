// LibreChat Menus/Endpoints/：ModelSelector + CustomMenu + components/*（EndpointItem、EndpointModelItem、ModelSpecItem、CustomGroup、SearchResults、Marketplace）
// 移植：Ariakit 菜单 / combobox 换成 @/ui 的 dropdown-menu（Radix），外观照原作 className，主题色写成 --lc-* 变量；
// recoil / jotai / react-query 的状态收成组件内 state；react-virtualized 不要了（列表本来就短，原作 100 行以上才虚拟化）；
// MorphIcon（图钉 ↔ 取消图钉的路径变形）用 motion 的旋转淡入淡出近似
import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckCircle2, EarthIcon, LayoutGrid, Pin, PinOff, SettingsIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip"

import { ENDPOINTS, MODEL_SPECS, endpointOf, modelLabel, type Endpoint, type ModelSpec } from "./data"

export const SCOPE = "librechat-model-selector-scope"

/* ---------- 状态（ModelSelectorContext + useFavorites） ---------- */

export type SelectedValues = { endpoint: string; model: string; modelSpec: string }

type Ctx = {
  selected: SelectedValues
  selectSpec: (spec: ModelSpec) => void
  selectModel: (endpoint: Endpoint, model: string) => void
  favorites: string[]
  toggleFavorite: (key: string) => void
  openKeyDialog: (endpoint: Endpoint) => void
  loadState: Record<string, "loading" | "done">
  requestLoad: (endpoint: Endpoint) => void
}

const SelectorContext = React.createContext<Ctx | null>(null)
function useSelector() {
  const ctx = React.useContext(SelectorContext)
  if (!ctx) throw new Error("useSelector must be used within ModelSelector")
  return ctx
}

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)
export const SHORTCUT_DISPLAY = isMac ? "⌘ ⇧ M" : "Ctrl+Shift+M"

/* ---------- 通用零件 ---------- */

/** CustomMenuItem：左侧细条标出当前项（原作 data-[active-item]:before:bg-text-primary） */
const customItem =
  "relative flex w-full min-w-0 cursor-default scroll-m-1 items-center gap-2 rounded-lg px-2 py-1 text-(--lc-text-primary) outline-hidden! hover:bg-(--lc-surface-hover) focus:bg-(--lc-surface-hover) focus:text-(--lc-text-primary) data-[highlighted]:bg-(--lc-surface-hover) aria-selected:bg-(--lc-surface-hover) sm:text-sm before:absolute before:top-1 before:bottom-1 before:start-0 before:w-0.5 before:rounded-full before:bg-transparent hover:before:bg-(--lc-text-primary) data-[highlighted]:before:bg-(--lc-text-primary)"

/** 原作 combobox 是虚拟焦点：悬停不把焦点从搜索框抢走 */
const keepFocus = {
  onPointerMove: (event: React.PointerEvent) => event.preventDefault(),
  onPointerLeave: (event: React.PointerEvent) => event.preventDefault(),
}

const menuPanel =
  "z-40 flex max-h-[min(28.125rem,var(--radix-dropdown-menu-content-available-height))] min-w-[min(18.75rem,90vw)] max-w-[calc(100vw-4rem)] flex-col overflow-auto rounded-xl border border-(--lc-border-menu) bg-(--lc-surface-menu) p-0 text-sm text-(--lc-text-primary) shadow-lg sm:max-h-[65vh] sm:max-w-[25rem]"

function Spinner() {
  return (
    <svg className="size-4 animate-spin text-(--lc-text-primary)" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function VisuallyHidden({ children }: { children: React.ReactNode }) {
  return <span className="sr-only">{children}</span>
}

function SelectedCheck({ className }: { className?: string }) {
  return (
    <>
      <CheckCircle2 className={cn("size-4 shrink-0 text-(--lc-text-primary)", className)} aria-hidden="true" />
      <VisuallyHidden>Selected</VisuallyHidden>
    </>
  )
}

/** 带浮动标签的搜索框（Ariakit Combobox + label）；回车选第一项（原作 combobox autoSelect） */
function MenuSearch({
  value,
  onChange,
  label,
  inputRef,
}: {
  value: string
  onChange: (value: string) => void
  label: string
  inputRef?: React.Ref<HTMLInputElement>
}) {
  return (
    <div className="sticky top-0 z-10 bg-inherit p-1">
      <div className="relative">
        <input
          ref={inputRef}
          value={value}
          placeholder=" "
          aria-label={label}
          onChange={(event) => onChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            const menu = event.currentTarget.closest("[role=menu]")
            const first = menu?.querySelector<HTMLElement>("[role=menuitem]:not([data-disabled])")
            if (event.key === "ArrowDown") {
              event.preventDefault()
              first?.focus()
              return
            }
            if (event.key === "Enter") {
              event.preventDefault()
              first?.click()
              return
            }
            // Radix 菜单会把字符键当 typeahead 抢走，搜索框里的按键不往上传
            if (event.key !== "Escape" && event.key !== "Tab") event.stopPropagation()
          }}
          className="peer flex h-10 w-full items-center justify-center rounded-lg border-none bg-transparent px-2 text-base text-(--lc-text-primary) focus:ring-0 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-(--lc-border-medium) sm:h-8 sm:text-sm"
        />
        <label className="pointer-events-none absolute start-2.5 top-2.5 text-sm text-(--lc-text-secondary) transition-all duration-200 peer-[:not(:placeholder-shown)]:-top-1.5 peer-[:not(:placeholder-shown)]:start-1.5 peer-[:not(:placeholder-shown)]:bg-(--lc-surface-menu) peer-[:not(:placeholder-shown)]:text-xs sm:top-1.5">
          {label}
        </label>
      </div>
    </div>
  )
}

/** 图钉按钮：收藏后常驻，未收藏只在悬停 / 高亮时出现 */
function PinButton({ isFavorite, onToggle }: { isFavorite: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={(event) => {
        event.stopPropagation()
        event.preventDefault()
        onToggle()
      }}
      aria-label={isFavorite ? "Unpin" : "Pin"}
      className={cn(
        "rounded-md p-1 text-(--lc-text-secondary) hover:bg-(--lc-surface-hover) focus-visible:ring-2 focus-visible:outline-hidden focus-visible:ring-inset",
        isFavorite ? "visible" : "invisible group-focus-within:visible group-hover:visible group-data-[highlighted]:visible",
      )}
    >
      <span className="relative flex size-4 items-center justify-center">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={isFavorite ? "off" : "on"}
            className="flex"
            initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.5, rotate: 45 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {isFavorite ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  )
}

/* ---------- 行 ---------- */

function SpecIcon({ spec }: { spec: ModelSpec }) {
  const ep = endpointOf(spec.preset.endpoint)
  if (!ep) return null
  return (
    <div className="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full">
      <ep.Icon className="size-4 text-(--lc-text-primary)" />
    </div>
  )
}

function SpecDescription({ description }: { description?: string }) {
  if (!description) return null
  return <span className="text-xs font-normal break-words text-(--lc-text-secondary)">{description}</span>
}

/** components/ModelSpecItem.tsx */
function ModelSpecItem({ spec, withPin = true, rootList }: { spec: ModelSpec; withPin?: boolean; rootList?: boolean }) {
  const { selected, selectSpec, favorites, toggleFavorite } = useSelector()
  const isSelected = selected.modelSpec === spec.name
  const favKey = `spec:${spec.name}`
  return (
    <DropdownMenuItem
      {...(rootList ? keepFocus : {})}
      onSelect={() => selectSpec(spec)}
      aria-selected={isSelected || undefined}
      className={cn(customItem, "group flex w-full cursor-pointer items-center justify-between rounded-lg px-2 text-sm")}
    >
      <div className={cn("flex w-full min-w-0 gap-2 px-1 py-1", spec.description ? "items-start" : "items-center")}>
        <div className="shrink-0">
          <SpecIcon spec={spec} />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="truncate text-start">{spec.label}</span>
          <SpecDescription description={spec.description} />
        </div>
      </div>
      {withPin && <PinButton isFavorite={favorites.includes(favKey)} onToggle={() => toggleFavorite(favKey)} />}
      {isSelected && <SelectedCheck className="self-center" />}
    </DropdownMenuItem>
  )
}

/** components/EndpointModelItem.tsx */
function EndpointModelItem({ endpoint, modelId, isGlobal, rootList }: { endpoint: Endpoint; modelId: string; isGlobal?: boolean; rootList?: boolean }) {
  const { selected, selectModel, favorites, toggleFavorite } = useSelector()
  const isSelected = !selected.modelSpec && selected.endpoint === endpoint.value && selected.model === modelId
  const favKey = `${endpoint.value}:${modelId}`
  return (
    <DropdownMenuItem
      {...(rootList ? keepFocus : {})}
      onSelect={() => selectModel(endpoint, modelId)}
      aria-selected={isSelected || undefined}
      className={cn(customItem, "group flex w-full cursor-pointer items-center justify-between rounded-lg px-2 text-sm")}
    >
      <div className="flex w-full min-w-0 items-center gap-2 px-1 py-1">
        <div aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full">
          <endpoint.Icon className="size-4 text-(--lc-text-primary)" />
        </div>
        <span className="truncate">{modelLabel(endpoint, modelId)}</span>
        {isGlobal && <EarthIcon className="ms-1 size-4 text-(--lc-surface-submit)" />}
      </div>
      <PinButton isFavorite={favorites.includes(favKey)} onToggle={() => toggleFavorite(favKey)} />
      {isSelected && <SelectedCheck />}
    </DropdownMenuItem>
  )
}

/** components/Marketplace.tsx */
function MarketplaceItem({ className, rootList, onPick }: { className?: string; rootList?: boolean; onPick: () => void }) {
  return (
    <DropdownMenuItem
      {...(rootList ? keepFocus : {})}
      onSelect={onPick}
      aria-label="Agent Marketplace"
      className={cn(customItem, "flex w-full cursor-pointer items-center justify-between rounded-lg px-2 text-sm", className)}
    >
      <div className="flex w-full min-w-0 items-center gap-2 px-1 py-1">
        <div className="flex h-5 w-5 shrink-0 items-center justify-center">
          <LayoutGrid className="h-5 w-5 text-(--lc-text-primary)" aria-hidden="true" />
        </div>
        <span className="truncate text-start">Agent Marketplace</span>
      </div>
    </DropdownMenuItem>
  )
}

const marketplaceMatches = (q: string) => {
  const t = q.trim().toLowerCase()
  return !t || ["agent marketplace", "marketplace"].some((l) => l.includes(t))
}

function filterModels(endpoint: Endpoint, q: string) {
  const t = q.trim().toLowerCase()
  if (!t) return endpoint.models
  return endpoint.models.filter((m) => modelLabel(endpoint, m.name).toLowerCase().includes(t))
}

/** components/EndpointItem.tsx 里的 SettingsButton：悬停时「Set API Key」字样展开 */
function SettingsButton({ endpoint }: { endpoint: Endpoint }) {
  const { openKeyDialog } = useSelector()
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation()
        event.preventDefault()
        openKeyDialog(endpoint)
      }}
      aria-label={`Set API Key ${endpoint.label}`}
      className="group/button -my-0.5 flex min-h-6 items-center justify-center gap-1.5 rounded-md px-1.5 text-(--lc-text-secondary) transition-colors duration-150 hover:bg-(--lc-surface-tertiary) hover:text-(--lc-text-primary) focus-visible:bg-(--lc-surface-tertiary) focus-visible:text-(--lc-text-primary) focus-visible:ring-2 focus-visible:ring-(--lc-text-primary) focus-visible:ring-offset-1 focus-visible:outline-hidden"
    >
      <SettingsIcon className="size-4 shrink-0 text-current" aria-hidden="true" />
      <span
        aria-hidden="true"
        className="grid grid-cols-[0fr] overflow-hidden opacity-0 transition-all duration-150 ease-out group-hover/button:grid-cols-[1fr] group-hover/button:opacity-100 group-focus-visible/button:grid-cols-[1fr] group-focus-visible/button:opacity-100"
      >
        <span className="min-w-0 truncate pe-0.5">Set API Key</span>
      </span>
    </button>
  )
}

const subTriggerClass = cn(
  customItem,
  "data-[state=open]:bg-(--lc-surface-hover) [&>svg:last-child]:text-(--lc-text-primary) [&>svg:last-child]:opacity-75",
)

/** components/EndpointItem.tsx：一级菜单里的厂商行 + 二级子菜单（自带搜索） */
function EndpointItem({ endpoint, onMarketplace }: { endpoint: Endpoint; onMarketplace: () => void }) {
  const { selected, loadState, requestLoad } = useSelector()
  const [search, setSearch] = React.useState("")
  const isEndpointSelected = !selected.modelSpec && selected.endpoint === endpoint.value
  const specs = MODEL_SPECS.filter((s) => s.group === endpoint.value)
  const loading = endpoint.lazy && loadState[endpoint.value] !== "done"
  const models = filterModels(endpoint, search)
  const showMarketplace = endpoint.showMarketplace === true && marketplaceMatches(search)
  const placeholder = endpoint.isAgents ? `Search ${endpoint.label}` : `Search ${endpoint.label} models`

  return (
    <DropdownMenuSub
      onOpenChange={(open) => {
        if (open) requestLoad(endpoint)
        else setSearch("")
      }}
    >
      <DropdownMenuSubTrigger className={subTriggerClass}>
        <div className="group flex w-full min-w-0 items-center justify-between gap-1.5 py-1 text-sm">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex shrink-0 items-center justify-center" aria-hidden="true">
              <endpoint.Icon className="size-5 text-(--lc-text-primary)" />
            </div>
            <span className="truncate text-start">{endpoint.label}</span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {endpoint.userKey && <SettingsButton endpoint={endpoint} />}
            {isEndpointSelected && <SelectedCheck />}
          </div>
        </div>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent sideOffset={8} className={cn(SCOPE, menuPanel)}>
        <MenuSearch value={search} onChange={setSearch} label={placeholder} />
        <div className="p-0.5 pt-0">
          {loading ? (
            <div className="flex items-center justify-center p-2" role="status" aria-label="Loading...">
              <Spinner />
            </div>
          ) : (
            <>
              {showMarketplace && <MarketplaceItem onPick={onMarketplace} />}
              {showMarketplace && (specs.length > 0 || models.length > 0) && (
                <DropdownMenuSeparator className="mx-0 my-0.5 h-0 w-full border-t border-(--lc-border-light) bg-transparent" />
              )}
              {specs.map((spec) => (
                <ModelSpecItem key={spec.name} spec={spec} />
              ))}
              {models.map((m) => (
                <EndpointModelItem key={m.name} endpoint={endpoint} modelId={m.name} isGlobal={m.isGlobal} />
              ))}
              {!showMarketplace && specs.length === 0 && models.length === 0 && (
                <div className="cursor-default p-2 text-(--lc-text-secondary) sm:py-1 sm:text-sm">No results found</div>
              )}
            </>
          )}
        </div>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}

/** components/CustomGroup.tsx：管理员自定义分组（不属于任何端点的 modelSpecs） */
function CustomGroup({ name, specs }: { name: string; specs: ModelSpec[] }) {
  const GroupIcon = specs.find((s) => s.groupIcon)?.groupIcon
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className={cn(subTriggerClass, "transition-opacity duration-200 ease-in-out")}>
        <div className="group flex w-full shrink cursor-pointer items-center justify-between rounded-xl px-1 py-1 text-sm">
          <div className="flex items-center gap-2">
            {GroupIcon && (
              <div className="relative m-0.5 flex size-5 shrink-0 items-center justify-center" aria-hidden="true">
                <GroupIcon className="size-5 text-(--lc-text-primary)" />
              </div>
            )}
            <span className="truncate text-start">{name}</span>
          </div>
        </div>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent sideOffset={8} className={cn(SCOPE, menuPanel, "px-0.5 py-0.5")}>
        {specs.map((spec) => (
          <ModelSpecItem key={spec.name} spec={spec} />
        ))}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}

/** components/SearchResults.tsx：顶部搜索框跨厂商的结果 */
function SearchResults({ query, onMarketplace }: { query: string; onMarketplace: () => void }) {
  const q = query.trim().toLowerCase()
  const specs = MODEL_SPECS.filter((s) => s.label.toLowerCase().includes(q) || s.name.toLowerCase().includes(q))
  const groups = ENDPOINTS.flatMap((endpoint) => {
    const endpointMatches = endpoint.label.toLowerCase().includes(q) || endpoint.value.toLowerCase().includes(q)
    const showMarketplace = endpoint.showMarketplace === true && (endpointMatches || marketplaceMatches(q))
    const models = endpointMatches ? endpoint.models : filterModels(endpoint, q)
    if (!models.length && !showMarketplace) return []
    return [{ endpoint, models, showMarketplace }]
  })
  const count = specs.length + groups.length

  if (count === 0) {
    return (
      <>
        <div role="alert" aria-live="polite" className="sr-only">
          No results found
        </div>
        <div className="cursor-default p-2 sm:py-1 sm:text-sm">No results found</div>
      </>
    )
  }

  return (
    <>
      <div role="alert" aria-live="polite" className="sr-only">
        {count === 1 ? "1 result found" : `${count} results found`}
      </div>
      {specs.map((spec) => (
        <ModelSpecItem key={spec.name} spec={spec} withPin={false} rootList />
      ))}
      {groups.map(({ endpoint, models, showMarketplace }) => (
        <React.Fragment key={endpoint.value}>
          <div className="flex items-center gap-2 px-3 py-1 text-sm font-medium">
            <div className="flex items-center justify-center overflow-hidden rounded-full p-1">
              <endpoint.Icon className="size-4" />
            </div>
            {endpoint.label}
          </div>
          {showMarketplace && <MarketplaceItem className="px-3 py-2 ps-6" rootList onPick={onMarketplace} />}
          {models.map((m) => (
            <EndpointModelItem key={m.name} endpoint={endpoint} modelId={m.name} isGlobal={m.isGlobal} rootList />
          ))}
        </React.Fragment>
      ))}
    </>
  )
}

/* ---------- ModelSelector ---------- */

function getDisplay(selected: SelectedValues) {
  if (selected.modelSpec) {
    const spec = MODEL_SPECS.find((s) => s.name === selected.modelSpec)
    return { label: spec?.label ?? "Select a model", Icon: spec ? endpointOf(spec.preset.endpoint)?.Icon : undefined }
  }
  const ep = endpointOf(selected.endpoint)
  if (ep && selected.model) return { label: modelLabel(ep, selected.model), Icon: ep.Icon }
  return { label: ep?.label ?? "Select a model", Icon: ep?.Icon }
}


export function ModelSelector({
  selected,
  onSelectedChange,
  favorites,
  onToggleFavorite,
  onOpenKeyDialog,
  onMarketplace,
  open,
  onOpenChange,
}: {
  selected: SelectedValues
  onSelectedChange: (v: SelectedValues) => void
  favorites: string[]
  onToggleFavorite: (key: string) => void
  onOpenKeyDialog: (endpoint: Endpoint) => void
  onMarketplace: () => void
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [input, setInput] = React.useState("")
  const [searchValue, setSearchValue] = React.useState("")
  const [loadState, setLoadState] = React.useState<Record<string, "loading" | "done">>({})
  const inputRef = React.useRef<HTMLInputElement>(null)
  const timers = React.useRef<number[]>([])

  React.useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  // 原作打开即聚焦搜索框（Ariakit combobox autoSelect）；Radix 先聚焦面板，这里下一帧再移到搜索框
  React.useEffect(() => {
    if (!open) return
    const raf = requestAnimationFrame(() => inputRef.current?.focus())
    return () => cancelAnimationFrame(raf)
  }, [open])

  // 原作 setSearchValue 有 200ms 防抖
  React.useEffect(() => {
    const t = window.setTimeout(() => setSearchValue(input), 200)
    return () => window.clearTimeout(t)
  }, [input])

  const ctx: Ctx = {
    selected,
    selectSpec: (spec) => onSelectedChange({ endpoint: spec.preset.endpoint, model: spec.preset.model, modelSpec: spec.name }),
    selectModel: (endpoint, model) => onSelectedChange({ endpoint: endpoint.value, model, modelSpec: "" }),
    favorites,
    toggleFavorite: onToggleFavorite,
    openKeyDialog: (endpoint) => {
      onOpenChange(false)
      onOpenKeyDialog(endpoint)
    },
    loadState,
    requestLoad: (endpoint) => {
      if (!endpoint.lazy || loadState[endpoint.value]) return
      setLoadState((s) => ({ ...s, [endpoint.value]: "loading" }))
      timers.current.push(window.setTimeout(() => setLoadState((s) => ({ ...s, [endpoint.value]: "done" })), 1200))
    },
  }

  const { label, Icon } = getDisplay(selected)
  const ungrouped = MODEL_SPECS.filter((s) => !s.group)
  const customGroups = Object.entries(
    MODEL_SPECS.reduce<Record<string, ModelSpec[]>>((acc, s) => {
      if (!s.group || endpointOf(s.group)) return acc
      ;(acc[s.group] ??= []).push(s)
      return acc
    }, {}),
  )
  const marketplace = () => {
    onOpenChange(false)
    onMarketplace()
  }

  return (
    <SelectorContext.Provider value={ctx}>
      <div className="relative flex max-w-[60vw] min-w-0 flex-col items-center gap-2 sm:max-w-xs">
        <DropdownMenu
          modal={false}
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next)
            if (!next) {
              setInput("")
              setSearchValue("")
            }
          }}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  data-testid="model-selector-button"
                  aria-keyshortcuts={isMac ? "Meta+Shift+M" : "Control+Shift+M"}
                  aria-label="Select a model"
                  className="flex h-9 max-w-full items-center gap-2 rounded-xl border border-(--lc-border-light) bg-(--lc-presentation) px-3 py-2 text-sm text-(--lc-text-primary) outline-none hover:bg-(--lc-surface-active-alt) focus-visible:ring-2 focus-visible:ring-(--lc-text-primary) data-[state=open]:bg-(--lc-surface-active-alt)"
                >
                  {Icon && (
                    <div className="flex shrink-0 items-center justify-center overflow-hidden">
                      <Icon className="size-5" />
                    </div>
                  )}
                  <span className="truncate text-start">{label}</span>
                </button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent side="bottom">Select a model ({SHORTCUT_DISPLAY})</TooltipContent>
          </Tooltip>
          <DropdownMenuContent
            align="start"
            sideOffset={4}
            className={cn(SCOPE, menuPanel)}
          >
            <MenuSearch inputRef={inputRef} value={input} onChange={setInput} label="Search models" />
            <div className="p-0.5 pt-0">
              {searchValue.trim() ? (
                <SearchResults query={searchValue} onMarketplace={marketplace} />
              ) : (
                <>
                  {ungrouped.map((spec) => (
                    <ModelSpecItem key={spec.name} spec={spec} rootList />
                  ))}
                  {ENDPOINTS.map((endpoint) => (
                    <EndpointItem key={endpoint.value} endpoint={endpoint} onMarketplace={marketplace} />
                  ))}
                  {customGroups.map(([name, specs]) => (
                    <CustomGroup key={name} name={name} specs={specs} />
                  ))}
                </>
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </SelectorContext.Provider>
  )
}
