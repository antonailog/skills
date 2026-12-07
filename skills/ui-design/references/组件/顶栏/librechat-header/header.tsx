// LibreChat 顶栏：Header.tsx + Menus/*（ModelSelector、PresetsMenu、BookmarkMenu、NewChat、OpenSidebar、HeaderMenu）+ ExportAndShareMenu、TemporaryChat、AddMultiConvo
// 移植：recoil / jotai / react-query / react-router / i18n / 权限判断全部换成 Demo 传下来的本地状态；文案用原作 en 翻译；
// Ariakit 菜单换成 @/ui 的 dropdown-menu（Radix），预设本来就是 Radix Popover，换 @/ui 的 popover；外观按原作 className，主题色写成 --lc-* 变量
import * as React from "react"
import {
  Archive,
  BookCopy,
  BookmarkPlus,
  Check,
  CheckCircle2,
  CopyPlus,
  Ellipsis,
  FileUp,
  FileX2,
  HatGlasses,
  Pen,
  Pin,
  PinOff,
  PlusCircle,
  SettingsIcon,
  Share2,
  Trash,
  Trash2,
  Upload,
} from "lucide-react"
import { RxBookmark, RxBookmarkFilled } from "react-icons/rx"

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
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip"

import { NewChatIcon, SidebarIcon } from "./icons"
import { ENDPOINTS, endpointOf, type Preset, useLc } from "./state"

const SCOPE = "librechat-header-scope"

/* ---------- 通用零件 ---------- */

/** TooltipAnchor：@librechat/client 的悬浮提示，换成 @/ui 的 Tooltip */
function TooltipAnchor({ description, children }: { description: string; children: React.ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="bottom">{description}</TooltipContent>
    </Tooltip>
  )
}

/** Button variant="header-action" size="icon"（packages/client Button.tsx） */
const headerAction =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-(--lc-border-light) bg-(--lc-presentation) text-(--lc-text-primary) transition-colors duration-0 outline-none hover:bg-(--lc-surface-active-alt) hover:text-(--lc-text-primary) focus-visible:ring-2 focus-visible:ring-(--lc-text-primary) disabled:pointer-events-none disabled:opacity-50"

const HeaderButton = React.forwardRef<HTMLButtonElement, React.ComponentProps<"button">>(function HeaderButton(
  { className, ...props },
  ref,
) {
  return <button ref={ref} type="button" className={cn(headerAction, className)} {...props} />
})

/** DropdownPopup 的菜单面板和菜单项（packages/client DropdownPopup.tsx） */
type MenuItemProps = {
  id?: string
  label?: string
  icon?: React.ReactNode
  onClick?: () => void
  hideOnClick?: boolean
  ariaChecked?: boolean
  disabled?: boolean
  className?: string
  separate?: boolean
  show?: boolean
  subItems?: MenuItemProps[]
}

function popupItemClass(small: boolean) {
  return cn(
    "group flex w-full cursor-pointer items-center gap-2 rounded-lg text-sm text-(--lc-text-primary) outline-hidden hover:bg-(--lc-surface-hover) focus:bg-(--lc-surface-hover) focus:text-(--lc-text-primary) data-[state=open]:bg-(--lc-surface-hover) data-[disabled]:opacity-50",
    small ? "px-3 py-3.5" : "px-2.5 py-2",
  )
}

function PopupItems({ items, small }: { items: MenuItemProps[]; small: boolean }) {
  return (
    <>
      {items
        .filter((item) => item.show !== false)
        .map((item, index) => {
          if (item.separate) {
            return <DropdownMenuSeparator key={index} className="mx-0 my-1 h-px bg-(--lc-border-medium)" />
          }
          const icon =
            item.icon != null ? (
              <span className="me-2 size-4 [&>svg]:size-full" aria-hidden="true">
                {item.icon}
              </span>
            ) : null
          if (item.subItems && item.subItems.length > 0) {
            return (
              <DropdownMenuSub key={item.id ?? index}>
                <DropdownMenuSubTrigger className={cn(popupItemClass(small), "justify-between [&>svg:last-child]:opacity-75")}>
                  <span className="flex items-center gap-2">
                    {icon}
                    {item.label}
                  </span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent sideOffset={14} className={cn(SCOPE, "librechat-header-popover max-h-96 min-w-44")}>
                  <PopupItems items={item.subItems} small={small} />
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            )
          }
          return (
            <DropdownMenuItem
              key={item.id ?? index}
              disabled={item.disabled}
              {...(item.ariaChecked !== undefined ? { role: "menuitemcheckbox" } : {})}
              aria-checked={item.ariaChecked}
              className={cn(popupItemClass(small), item.className)}
              onSelect={(event) => {
                item.onClick?.()
                if (item.hideOnClick === false) event.preventDefault()
              }}
            >
              {icon}
              {item.label}
            </DropdownMenuItem>
          )
        })}
    </>
  )
}

/* ---------- ModelSelector（Menus/Endpoints/ModelSelector.tsx + CustomMenu.tsx） ---------- */

/** CustomMenuItem 的样式：左侧细条标出键盘焦点 */
const customItem =
  "relative flex w-full min-w-0 cursor-default items-center gap-2 rounded-lg px-2 py-1 outline-hidden! hover:bg-(--lc-surface-hover) focus:bg-(--lc-surface-hover) focus:text-(--lc-text-primary) data-[highlighted]:bg-(--lc-surface-hover) sm:text-sm before:absolute before:top-1 before:bottom-1 before:start-0 before:w-0.5 before:rounded-full before:bg-transparent focus-visible:before:bg-(--lc-text-primary)"

/** 带浮动标签的搜索框（Ariakit Combobox + label） */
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
          onChange={(event) => onChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            // Radix 菜单会把字符键当作 typeahead 抢走，搜索框里的按键不往上传；↓ 进入列表
            if (event.key === "ArrowDown") {
              event.preventDefault()
              const menu = event.currentTarget.closest("[role=menu]")
              menu?.querySelector<HTMLElement>("[role=menuitem]:not([data-disabled])")?.focus()
              return
            }
            if (event.key !== "Escape" && event.key !== "Tab") event.stopPropagation()
          }}
          className="peer flex h-10 w-full items-center justify-center rounded-lg border-none bg-transparent px-2 text-base text-(--lc-text-primary) focus:ring-0 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-(--lc-text-primary) sm:h-8 sm:text-sm"
        />
        <label className="pointer-events-none absolute start-2.5 top-2.5 text-sm text-(--lc-text-secondary) transition-all duration-200 peer-[:not(:placeholder-shown)]:-top-1.5 peer-[:not(:placeholder-shown)]:start-1.5 peer-[:not(:placeholder-shown)]:bg-(--lc-surface-menu) peer-[:not(:placeholder-shown)]:text-xs sm:top-1.5">
          {label}
        </label>
      </div>
    </div>
  )
}

const menuPanel =
  "z-40 flex max-h-[min(28.125rem,var(--radix-dropdown-menu-content-available-height))] min-w-[min(18.75rem,90vw)] max-w-[calc(100vw-4rem)] flex-col overflow-auto rounded-xl border border-(--lc-border-menu) bg-(--lc-surface-menu) p-0 text-sm text-(--lc-text-primary) shadow-lg sm:max-w-[25rem]"

/** 悬停不抢焦点：保持焦点留在搜索框里（原作 Ariakit 的 combobox 是虚拟焦点） */
const keepFocus = { onPointerMove: (event: React.PointerEvent) => event.preventDefault(), onPointerLeave: (event: React.PointerEvent) => event.preventDefault() }

function ModelRow({ endpoint, model }: { endpoint: string; model: string }) {
  const { selected, selectModel, favorites, toggleFavorite } = useLc()
  const ep = endpointOf(endpoint)
  const isSelected = selected.endpoint === endpoint && selected.model === model
  const isFavorite = favorites.includes(`${endpoint}:${model}`)
  return (
    <DropdownMenuItem
      {...keepFocus}
      onSelect={() => selectModel(endpoint, model)}
      aria-selected={isSelected || undefined}
      className={cn(customItem, "group flex w-full cursor-pointer items-center justify-between rounded-lg px-2 text-sm")}
    >
      <div className="flex w-full min-w-0 items-center gap-2 px-1 py-1">
        <div className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full" aria-hidden="true">
          <ep.Icon className="size-4 text-(--lc-text-primary)" />
        </div>
        <span className="truncate">{model}</span>
      </div>
      <button
        type="button"
        aria-label={isFavorite ? "Unpin" : "Pin"}
        onClick={(event) => {
          event.stopPropagation()
          event.preventDefault()
          toggleFavorite(`${endpoint}:${model}`)
        }}
        className={cn(
          "rounded-md p-1 text-(--lc-text-secondary) hover:bg-(--lc-surface-hover) focus-visible:ring-2 focus-visible:outline-hidden focus-visible:ring-inset",
          isFavorite ? "visible" : "invisible group-hover:visible group-focus-within:visible group-data-[highlighted]:visible",
        )}
      >
        {isFavorite ? <PinOff className="h-4 w-4 text-(--lc-text-secondary)" /> : <Pin className="h-4 w-4 text-(--lc-text-secondary)" />}
      </button>
      {isSelected && <CheckCircle2 className="size-4 shrink-0 text-(--lc-text-primary)" aria-hidden="true" />}
    </DropdownMenuItem>
  )
}

function EndpointItem({ value }: { value: string }) {
  const { selected, toast } = useLc()
  const ep = endpointOf(value)
  const [search, setSearch] = React.useState("")
  const isEndpointSelected = selected.endpoint === value
  const models = search ? ep.models.filter((m) => m.toLowerCase().includes(search.toLowerCase())) : ep.models
  const placeholder = ep.isAgents ? `Search ${ep.label}` : `Search ${ep.label} models`
  return (
    <DropdownMenuSub onOpenChange={(open) => !open && setSearch("")}>
      <DropdownMenuSubTrigger
        className={cn(customItem, "data-[state=open]:bg-(--lc-surface-hover) [&>svg:last-child]:text-(--lc-text-primary) [&>svg:last-child]:opacity-75")}
      >
        <div className="group flex w-full min-w-0 items-center justify-between gap-1.5 py-1 text-sm">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex shrink-0 items-center justify-center" aria-hidden="true">
              <ep.Icon className="size-5 text-(--lc-text-primary)" />
            </div>
            <span className="truncate text-start">{ep.label}</span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {ep.userKey && (
              <button
                type="button"
                aria-label={`Set API Key ${ep.label}`}
                onClick={(event) => {
                  event.stopPropagation()
                  event.preventDefault()
                  toast(`Set API Key for ${ep.label}`)
                }}
                className="group/button -my-0.5 flex min-h-6 items-center justify-center gap-1.5 rounded-md px-1.5 text-(--lc-text-secondary) transition-colors duration-150 hover:bg-(--lc-surface-tertiary) hover:text-(--lc-text-primary)"
              >
                <SettingsIcon className="size-4 shrink-0 text-current" aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="grid grid-cols-[0fr] overflow-hidden opacity-0 transition-all duration-150 ease-out group-hover/button:grid-cols-[1fr] group-hover/button:opacity-100"
                >
                  <span className="min-w-0 truncate pe-0.5">Set API Key</span>
                </span>
              </button>
            )}
            {isEndpointSelected && <CheckCircle2 className="size-4 shrink-0 text-(--lc-text-primary)" aria-hidden="true" />}
          </div>
        </div>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        sideOffset={-4}
        className={cn(SCOPE, menuPanel, "max-h-[min(28.125rem,var(--radix-dropdown-menu-content-available-height))] p-0")}
      >
        <MenuSearch value={search} onChange={setSearch} label={placeholder} />
        <div className="p-0.5 pt-0">
          {models.map((model) => (
            <ModelRow key={model} endpoint={value} model={model} />
          ))}
          {models.length === 0 && <div className="cursor-default p-2 text-(--lc-text-secondary) sm:py-1 sm:text-sm">No results found</div>}
        </div>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}

function ModelSelector({ small }: { small: boolean }) {
  const { selected } = useLc()
  const [search, setSearch] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const ep = endpointOf(selected.endpoint)
  const query = search.trim().toLowerCase()
  const results = query
    ? ENDPOINTS.map((e) => ({
        endpoint: e,
        models: e.models.filter((m) => m.toLowerCase().includes(query) || e.label.toLowerCase().includes(query)),
      })).filter((r) => r.models.length > 0)
    : null

  return (
    <div className={cn("relative flex min-w-0 flex-col items-center gap-2", small ? "max-w-[60vw]" : "max-w-xs")}>
      <DropdownMenu
        modal={false}
        onOpenChange={(open) => {
          if (!open) setSearch("")
          // 原作打开即聚焦搜索框（Ariakit combobox autoSelect）；Radix 先聚焦面板，这里下一帧再移到搜索框
          else requestAnimationFrame(() => inputRef.current?.focus())
        }}
      >
        <TooltipAnchor description="Select a model (Ctrl+Shift+/)">
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              data-testid="model-selector-button"
              aria-label="Select a model"
              className="flex h-9 max-w-full items-center gap-2 rounded-xl border border-(--lc-border-light) bg-(--lc-presentation) px-3 py-2 text-sm text-(--lc-text-primary) outline-none hover:bg-(--lc-surface-active-alt) focus-visible:ring-2 focus-visible:ring-(--lc-text-primary) data-[state=open]:bg-(--lc-surface-active-alt)"
            >
              <div className="flex shrink-0 items-center justify-center overflow-hidden">
                <ep.Icon className="size-5" />
              </div>
              <span className="truncate text-start">{selected.model}</span>
            </button>
          </DropdownMenuTrigger>
        </TooltipAnchor>
        <DropdownMenuContent
          align="start"
          sideOffset={4}
          className={cn(SCOPE, menuPanel)}
        >
          <MenuSearch inputRef={inputRef} value={search} onChange={setSearch} label="Search models" />
          <div className="p-0.5 pt-0">
            {results ? (
              results.length === 0 ? (
                <div className="cursor-default p-2 text-(--lc-text-secondary) sm:py-1 sm:text-sm">No results found</div>
              ) : (
                results.map(({ endpoint, models }) => (
                  <React.Fragment key={endpoint.value}>
                    <div className="flex items-center gap-2 px-3 py-1 text-sm font-medium">
                      <div className="flex items-center justify-center overflow-hidden rounded-full p-1">
                        <endpoint.Icon className="size-4" />
                      </div>
                      {endpoint.label}
                    </div>
                    {models.map((model) => (
                      <ModelRow key={model} endpoint={endpoint.value} model={model} />
                    ))}
                  </React.Fragment>
                ))
              )
            ) : (
              ENDPOINTS.map((e) => <EndpointItem key={e.value} value={e.value} />)
            )}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

/* ---------- PresetsMenu + PresetItems ---------- */

function PresetRowAction({
  label,
  onClick,
  alwaysVisible,
  children,
}: {
  label: string
  onClick: () => void
  alwaysVisible?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "flex",
        !alwaysVisible &&
          "sm:pointer-events-none sm:opacity-0 sm:transition-opacity sm:group-focus-within:pointer-events-auto sm:group-focus-within:opacity-100 sm:group-hover:pointer-events-auto sm:group-hover:opacity-100",
      )}
    >
      <TooltipAnchor description={label}>
        <button
          type="button"
          aria-label={label}
          className="m-0 inline-flex h-full items-center justify-center rounded-full p-2 text-(--lc-text-tertiary) hover:bg-(--lc-surface-hover) hover:text-(--lc-text-primary) focus:text-(--lc-text-primary)"
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onClick()
          }}
        >
          {children}
        </button>
      </TooltipAnchor>
    </div>
  )
}

function PresetsMenu() {
  const { presets, setPresets, defaultPresetId, setDefaultPresetId, selectModel, selected, toast } = useLc()
  const [open, setOpen] = React.useState(false)
  const [optionsOpen, setOptionsOpen] = React.useState(false)
  const defaultPreset = presets.find((p) => p.id === defaultPresetId)
  const hasPresets = presets.length > 0

  const saveAsPreset = () => {
    const preset: Preset = { id: `p${Date.now()}`, title: `${selected.model} preset`, endpoint: selected.endpoint, model: selected.model }
    setPresets((list) => [...list, preset])
    toast("Preset saved")
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <TooltipAnchor description="Presets">
        <PopoverTrigger asChild>
          <HeaderButton aria-label="Presets" className="size-9 shrink-0 data-[state=open]:bg-(--lc-surface-active-alt)">
            <BookCopy className="size-5" aria-hidden="true" />
          </HeaderButton>
        </PopoverTrigger>
      </TooltipAnchor>
      <PopoverContent
        side="bottom"
        align="center"
        sideOffset={8}
        collisionPadding={16}
        aria-label="Presets"
        className={cn(
          SCOPE,
          "z-50 max-h-[min(30.9375rem,80vh)] w-auto gap-0 overflow-x-hidden rounded-2xl border border-(--lc-border-menu) bg-(--lc-surface-menu) p-0 text-(--lc-text-primary) shadow-lg md:min-w-[min(25rem,90vw)]",
        )}
      >
        <div className="flex min-w-[min(18.75rem,90vw)] items-center gap-3 border-b border-(--lc-border-light) bg-(--lc-surface-secondary) px-3 py-2 md:min-w-[min(25rem,90vw)]">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-(--lc-text-primary)">Presets</p>
            {hasPresets && (
              <p className="truncate text-xs text-(--lc-text-secondary)">
                {defaultPreset ? `Default: ${defaultPreset.title}` : "No default preset active."}
              </p>
            )}
          </div>
          <DropdownMenu open={optionsOpen} onOpenChange={setOptionsOpen}>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="More Options"
                className={cn(
                  "inline-flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-(--lc-surface-hover) hover:text-(--lc-text-primary) focus-visible:ring-2 focus-visible:ring-(--lc-text-primary) focus-visible:outline-hidden",
                  optionsOpen ? "bg-(--lc-surface-hover) text-(--lc-text-primary)" : "text-(--lc-text-secondary)",
                )}
              >
                <Ellipsis className="size-5" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className={cn(SCOPE, "librechat-header-popover z-[125] min-w-40")}>
              <PopupItems
                small={false}
                items={[
                  { label: "Import", icon: <FileUp className="text-(--lc-text-primary)" />, onClick: () => toast("Choose a preset .json file") },
                  {
                    label: "Clear all",
                    icon: <FileX2 className="text-current" />,
                    className: "text-(--lc-text-destructive) focus:text-(--lc-text-destructive)",
                    show: hasPresets,
                    onClick: () => {
                      setPresets([])
                      setDefaultPresetId(null)
                    },
                  },
                ]}
              />
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {!hasPresets && (
          <div className="flex min-h-40 flex-col items-center justify-center gap-3 px-6 py-8 text-center">
            <div className="rounded-full bg-(--lc-surface-secondary) p-2.5 text-(--lc-text-secondary)">
              <BookCopy className="size-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-(--lc-text-primary)">No presets yet</p>
              <p className="max-w-sm text-xs leading-5 text-(--lc-text-secondary)">
                Save your favorite model and settings as a preset to reuse them in new conversations.
              </p>
            </div>
            <button
              type="button"
              onClick={saveAsPreset}
              className="inline-flex h-8 items-center justify-center rounded-xl bg-(--lc-text-primary) px-3 text-sm font-medium text-(--lc-presentation) hover:opacity-90"
            >
              Save As Preset
            </button>
          </div>
        )}

        {presets.map((preset, i) => {
          const ep = endpointOf(preset.endpoint)
          const isDefault = defaultPresetId === preset.id
          return (
            <div key={preset.id}>
              <div className="group m-1.5 flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm hover:bg-(--lc-surface-hover)">
                <button
                  type="button"
                  className="flex h-auto min-w-0 flex-1 items-center justify-start gap-1 rounded-xl p-2 text-start text-xs font-normal hover:bg-transparent"
                  onClick={() => {
                    selectModel(preset.endpoint, preset.model)
                    setOpen(false)
                  }}
                  aria-label={preset.title}
                >
                  <ep.Icon className="me-1 size-5 shrink-0" />
                  <span className="truncate">
                    {preset.title}: {preset.model}
                  </span>
                </button>
                <div className="flex items-center justify-end gap-1">
                  <PresetRowAction
                    label={isDefault ? "Unpin" : "Pin"}
                    alwaysVisible={isDefault}
                    onClick={() => setDefaultPresetId(isDefault ? null : preset.id)}
                  >
                    {isDefault ? <PinOff className="size-4" /> : <Pin className="size-4" />}
                  </PresetRowAction>
                  <PresetRowAction label="Edit" onClick={() => toast(`Edit preset: ${preset.title}`)}>
                    <Pen className="size-4" />
                  </PresetRowAction>
                  <PresetRowAction
                    label="Delete"
                    onClick={() => {
                      setPresets((list) => list.filter((p) => p.id !== preset.id))
                      if (isDefault) setDefaultPresetId(null)
                    }}
                  >
                    <Trash2 className="size-4" />
                  </PresetRowAction>
                </div>
              </div>
              {i !== presets.length - 1 && <div className="mx-1.5 h-px bg-(--lc-border-light)" />}
            </div>
          )
        })}
      </PopoverContent>
    </Popover>
  )
}

/* ---------- 书签（BookmarkMenu + useBookmarkItems） ---------- */

function useBookmarkItems(): { items: MenuItemProps[]; hasBookmarks: boolean } {
  const { tags, convoTags, toggleTag, openNewBookmark } = useLc()
  const items: MenuItemProps[] = [
    { id: "new-bookmark", label: "New Bookmark", icon: <BookmarkPlus className="size-4" />, hideOnClick: false, onClick: openNewBookmark },
    ...tags.map((tag) => {
      const isSelected = convoTags.includes(tag)
      return {
        id: tag,
        label: tag,
        hideOnClick: false,
        ariaChecked: isSelected,
        icon: isSelected ? <RxBookmarkFilled className="size-4" /> : <RxBookmark className="size-4" />,
        onClick: () => toggleTag(tag),
      }
    }),
  ]
  return { items, hasBookmarks: convoTags.length > 0 }
}

function BookmarkMenu() {
  const [open, setOpen] = React.useState(false)
  const { items, hasBookmarks } = useBookmarkItems()
  const { convoTags } = useLc()
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <TooltipAnchor description="Add Bookmarks">
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={hasBookmarks ? `${convoTags.length} selected` : "Add Bookmarks"}
            aria-pressed={hasBookmarks}
            className={cn(
              "flex size-9 shrink-0 items-center justify-center gap-2 rounded-xl border border-(--lc-border-light) bg-(--lc-presentation) text-sm text-(--lc-text-primary) transition-colors duration-200 outline-none hover:bg-(--lc-surface-hover)",
              open ? "bg-(--lc-surface-hover)" : "",
            )}
          >
            {hasBookmarks ? <RxBookmarkFilled className="size-5" aria-hidden="true" /> : <RxBookmark className="size-5" aria-hidden="true" />}
          </button>
        </DropdownMenuTrigger>
      </TooltipAnchor>
      <DropdownMenuContent align="start" sideOffset={8} className={cn(SCOPE, "librechat-header-popover min-w-48")}>
        <PopupItems items={items} small={false} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/* ---------- 导出与分享（ExportAndShareMenu + useChatOptions + useExportShare） ---------- */

function useChatOptions(): MenuItemProps[] {
  const { isPinned, setIsPinned, openShare, openRename, openDelete, toast, archive } = useLc()
  const iconClass = "size-4 text-(--lc-text-secondary)"
  return [
    { label: "Share", icon: <Share2 className={iconClass} />, onClick: openShare },
    { label: "Export", icon: <Upload className={iconClass} />, onClick: () => toast("Exported conversation as Markdown") },
    { separate: true },
    { label: "Rename", icon: <Pen className={iconClass} />, onClick: openRename },
    { label: isPinned ? "Unpin" : "Pin", icon: <Pin className={iconClass} />, onClick: () => setIsPinned(!isPinned) },
    { label: "Duplicate", icon: <CopyPlus className={iconClass} />, onClick: () => toast("Conversation duplicated successfully") },
    { separate: true },
    { label: "Archive", icon: <Archive className={iconClass} />, onClick: archive },
    { label: "Delete", icon: <Trash className={iconClass} />, onClick: openDelete },
  ]
}

function SharedLinkDot() {
  return (
    <span
      className="absolute -end-0.5 -top-0.5 size-2 rounded-full bg-(--lc-status-info) ring-2 ring-(--lc-presentation)"
      aria-hidden="true"
    />
  )
}

function ExportAndShareMenu() {
  const { hasSharedLink } = useLc()
  const [open, setOpen] = React.useState(false)
  const items = useChatOptions()
  const description = hasSharedLink ? "Chat options (shared link active)" : "Chat options"
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <TooltipAnchor description={description}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={description}
            className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-(--lc-border-light) bg-(--lc-presentation) text-(--lc-text-primary) transition-all ease-in-out outline-none hover:bg-(--lc-surface-active-alt) aria-expanded:bg-(--lc-surface-active-alt)"
          >
            <Ellipsis className="size-5 text-(--lc-text-primary)" aria-hidden="true" />
            {hasSharedLink && <SharedLinkDot />}
          </button>
        </DropdownMenuTrigger>
      </TooltipAnchor>
      <DropdownMenuContent align="end" sideOffset={8} className={cn(SCOPE, "librechat-header-popover min-w-48")}>
        <PopupItems items={items} small={false} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/* ---------- 临时对话、并排对话、新对话、打开侧栏 ---------- */

function TemporaryChat() {
  const { isTemporary, setIsTemporary } = useLc()
  return (
    <div className="relative flex flex-wrap items-center gap-2">
      <TooltipAnchor description="Temporary Chat (Ctrl+Shift+T)">
        <button
          type="button"
          onClick={() => setIsTemporary(!isTemporary)}
          aria-label="Temporary Chat"
          aria-pressed={isTemporary}
          className={cn(
            "inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-(--lc-border-light) text-(--lc-text-primary) transition-all ease-in-out",
            isTemporary ? "bg-(--lc-surface-active)" : "bg-(--lc-presentation) shadow-xs hover:bg-(--lc-surface-active-alt)",
          )}
        >
          <HatGlasses className="size-5" aria-hidden="true" />
        </button>
      </TooltipAnchor>
    </div>
  )
}

/** Chip tone="neutral" size="theme" shape="theme" */
function TemporaryChatIndicator({ small }: { small: boolean }) {
  return (
    <span
      role="status"
      className="inline-flex h-9 max-w-full shrink-0 items-center gap-1.5 rounded-xl border border-(--lc-status-neutral-border) bg-(--lc-status-neutral-subtle) px-3 text-xs font-medium text-(--lc-status-neutral)"
    >
      <HatGlasses className="size-4 shrink-0" aria-hidden="true" />
      <span className={cn("min-w-0 truncate", small && "sr-only")}>Temporary Chat</span>
    </span>
  )
}

function AddMultiConvo() {
  const { addConversation } = useLc()
  return (
    <TooltipAnchor description="Add multi-conversation">
      <HeaderButton aria-label="Add multi-conversation" onClick={addConversation}>
        <PlusCircle className="size-4" aria-hidden="true" />
      </HeaderButton>
    </TooltipAnchor>
  )
}

function NewChat() {
  const { newChat } = useLc()
  return (
    <TooltipAnchor description="New chat (Ctrl+Shift+O)">
      <HeaderButton aria-label="New chat" className="size-9 shrink-0" onClick={newChat}>
        <NewChatIcon className="size-5" />
      </HeaderButton>
    </TooltipAnchor>
  )
}

function OpenSidebar() {
  const { setNavVisible } = useLc()
  return (
    <TooltipAnchor description="Open sidebar (Ctrl+Shift+S)">
      <HeaderButton aria-label="Open sidebar" aria-expanded={false} onClick={() => setNavVisible(true)}>
        <SidebarIcon className="size-5" />
      </HeaderButton>
    </TooltipAnchor>
  )
}

/** 窄屏的溢出菜单：把书签、并排对话、导出分享、临时对话收进一个按钮 */
function HeaderMenu() {
  const { isNewChat, hasSharedLink, addConversation, isTemporary, setIsTemporary } = useLc()
  const [open, setOpen] = React.useState(false)
  const bookmarks = useBookmarkItems()
  const chatOptions = useChatOptions()
  const items: MenuItemProps[] = []
  const pushGroup = (...group: MenuItemProps[]) => {
    if (items.length > 0) items.push({ separate: true })
    items.push(...group)
  }
  if (!isNewChat) {
    items.push({
      id: "header-bookmarks",
      label: "Bookmarks",
      icon: bookmarks.hasBookmarks ? <RxBookmarkFilled className="size-4 text-(--lc-text-secondary)" /> : <RxBookmark className="size-4 text-(--lc-text-secondary)" />,
      subItems: bookmarks.items,
    })
  }
  items.push({ id: "header-compare", label: "Add multi-conversation", icon: <PlusCircle className="size-4 text-(--lc-text-secondary)" />, onClick: addConversation })
  if (!isNewChat) pushGroup(...chatOptions)
  if (isNewChat) {
    pushGroup({
      id: "header-temporary",
      label: "Temporary Chat",
      ariaChecked: isTemporary,
      className: isTemporary ? "bg-(--lc-surface-active)" : undefined,
      icon: isTemporary ? <Check className="size-4 text-(--lc-text-primary)" /> : <HatGlasses className="size-4 text-(--lc-text-secondary)" />,
      onClick: () => setIsTemporary(!isTemporary),
    })
  }
  const description = hasSharedLink ? "Chat options (shared link active)" : "More Options"
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <TooltipAnchor description={description}>
        <DropdownMenuTrigger asChild>
          <HeaderButton aria-label={description} className="relative size-9 shrink-0">
            <Ellipsis className="size-5" aria-hidden="true" />
            {hasSharedLink && <SharedLinkDot />}
          </HeaderButton>
        </DropdownMenuTrigger>
      </TooltipAnchor>
      <DropdownMenuContent align="end" sideOffset={8} className={cn(SCOPE, "librechat-header-popover min-w-56")}>
        <PopupItems items={items} small />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/* ---------- Header ---------- */

export function Header() {
  const { isSmallScreen, navVisible, isNewChat, isTemporary } = useLc()
  // 窄屏时侧栏抽屉盖住顶栏，控件移出 Tab 顺序
  const hiddenBehindNav = navVisible && isSmallScreen && "hidden"

  return (
    <div
      className={cn(
        "absolute top-0 z-20 flex h-[3.25rem] w-full items-center gap-2 bg-gradient-to-b to-transparent p-2 font-semibold text-(--lc-text-primary)",
        // 原作按视口断点：窄屏 from-canvas via-canvas/70，md 以上 /80 /50；这里按 Demo 的「窄屏」切换给定
        isSmallScreen ? "from-(--lc-surface-canvas) via-(--lc-surface-canvas)/70" : "from-(--lc-surface-canvas)/80 via-(--lc-surface-canvas)/50",
      )}
    >
      <div className={cn("flex-shrink-0 items-center", isSmallScreen ? "flex" : "hidden")}>
        <OpenSidebar />
      </div>

      <div className={cn("flex min-w-0 flex-1 items-center gap-2", !isSmallScreen && "ps-3 transition-all duration-200 ease-in-out", hiddenBehindNav)}>
        <ModelSelector small={isSmallScreen} />
        <PresetsMenu />
        {!isNewChat && (
          <div className={cn("items-center empty:hidden", isSmallScreen ? "hidden" : "flex")}>
            <BookmarkMenu />
          </div>
        )}
        <div className={cn("items-center empty:hidden", isSmallScreen ? "hidden" : "flex")}>
          <AddMultiConvo />
        </div>
      </div>

      <div className={cn("flex shrink-0 items-center gap-2", hiddenBehindNav)}>
        {!isNewChat && isTemporary && <TemporaryChatIndicator small={isSmallScreen} />}
        {!isNewChat && isSmallScreen && <NewChat />}
        {isSmallScreen && <HeaderMenu />}
        <div className={cn("items-center gap-2", isSmallScreen ? "hidden" : "flex")}>
          {!isNewChat && <ExportAndShareMenu />}
          {isNewChat && <TemporaryChat />}
        </div>
      </div>
    </div>
  )
}
