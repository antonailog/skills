import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type FocusEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
  type TextareaHTMLAttributes,
} from "react"
import { Check, ChevronsUpDown, Copy, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import {
  Checkbox as RadixCheckbox,
  DropdownMenu as RadixMenu,
  Select as RadixSelect,
} from "radix-ui"

import { cn } from "@/lib/utils"
import { copyText, usePortalContainer } from "./runtime"

/* ── Avatar ── */
function hueOf(name: string) {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) | 0
  return `var(--pui-series-${(Math.abs(h) % 8) + 1})`
}

function initialsOf(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter((w) => /[\p{L}\d]/u.test(w[0] ?? ""))
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "?"
  )
}

export function BsdAvatar({
  name,
  src,
  size = "sm",
  className,
}: {
  name: string
  src?: string
  size?: "xs" | "sm"
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  return (
    <span
      data-slot="avatar"
      role="img"
      aria-label={name}
      className={cn(
        "bsd-avatar",
        size === "xs" ? "bsd-avatar-xs" : "bsd-avatar-sm",
        className
      )}
      style={{ "--pui-avatar-hue": hueOf(name) } as CSSProperties}
    >
      <span aria-hidden className="bsd-avatar-face">
        {initialsOf(name)}
        {src && !failed && (
          <img
            src={src}
            alt=""
            draggable={false}
            onError={() => setFailed(true)}
            className="absolute inset-0 size-full object-cover"
          />
        )}
      </span>
    </span>
  )
}

/* ── Badge ── */
export function BsdBadge({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span data-slot="badge" className={cn("bsd-badge bsd-m-tag", className)}>
      {children}
    </span>
  )
}

/* ── Button ── */
export type BsdButtonVariant = "primary" | "secondary" | "ghost"

export function BsdButton({
  variant = "primary",
  size = "md",
  loading = false,
  iconOnly = false,
  className,
  children,
  disabled,
  type = "button",
  onClick,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BsdButtonVariant
  size?: "sm" | "md"
  loading?: boolean
  iconOnly?: boolean
}) {
  const roleClass =
    variant === "primary"
      ? "bsd-m-solid bsd-btn-primary"
      : variant === "secondary"
        ? "bsd-m-control bsd-btn-secondary"
        : "bsd-btn-ghost"

  return (
    <button
      type={type}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      data-loading={loading ? "" : undefined}
      onClick={(e) => {
        if (loading) {
          e.preventDefault()
          return
        }
        onClick?.(e)
      }}
      className={cn(
        "bsd-btn",
        roleClass,
        size === "sm" && "bsd-btn-sm",
        iconOnly && "bsd-btn-icon",
        className
      )}
      {...props}
    >
      {loading && <span aria-hidden className="bsd-spinner" />}
      {children}
    </button>
  )
}

/* ── CopyButton ── */
const COPY_ICONS = { idle: Copy, copied: Check, failed: X } as const

export function BsdCopyButton({
  value,
  label = "Copy link",
  copiedLabel = "Copied",
  variant = "secondary",
  size = "sm",
  onCopied,
}: {
  value: string
  label?: string
  copiedLabel?: string
  variant?: BsdButtonVariant
  size?: "sm" | "md"
  onCopied?: () => void
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle")
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const run = async () => {
    const ok = await copyText(value)
    setState(ok ? "copied" : "failed")
    if (ok) onCopied?.()
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState("idle"), ok ? 1600 : 2800)
  }

  const Icon = COPY_ICONS[state]
  const text =
    state === "copied" ? copiedLabel : state === "failed" ? "Failed" : label

  return (
    <BsdButton
      variant={variant}
      size={size}
      onClick={run}
      className={cn(
        state === "copied" && "[&_svg]:text-(--pui-green)",
        state === "failed" && "[&_svg]:text-(--pui-red)"
      )}
    >
      <span className="relative grid size-4 place-items-center" aria-hidden>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={state}
            className="grid place-items-center"
            initial={{ opacity: 0, scale: 0.5, filter: "blur(2px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.5, filter: "blur(2px)" }}
            transition={{ duration: 0.16 }}
          >
            <Icon className="size-4" />
          </motion.span>
        </AnimatePresence>
      </span>
      <span>{text}</span>
    </BsdButton>
  )
}

/* ── Checkbox ── */
export function BsdCheckbox({
  label,
  checked,
  onCheckedChange,
  disabled,
}: {
  label: ReactNode
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
}) {
  const id = useId()
  return (
    <div className="bsd-checkbox-row">
      <RadixCheckbox.Root
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(c) => onCheckedChange(c === true)}
        className="bsd-checkbox-box"
      >
        <svg viewBox="0 0 12 12" aria-hidden className="bsd-checkbox-glyph">
          <path className="bsd-checkbox-check" d="M2.5 6.2 5 8.6l4.6-5" />
        </svg>
      </RadixCheckbox.Root>
      <label htmlFor={id} className="bsd-checkbox-label">
        {label}
      </label>
    </div>
  )
}

/* ── FieldFrame & FieldChip ── */
export function BsdFieldFrame({
  invalid,
  disabled,
  multiline,
  trailing,
  className,
  children,
}: {
  invalid?: boolean
  disabled?: boolean
  multiline?: boolean
  trailing?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <div
      data-slot="field-control"
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "bsd-field-frame bsd-m-field",
        multiline && "bsd-field-frame-multiline",
        className
      )}
      onPointerDown={(e) => {
        const t = e.target as HTMLElement
        if (t === e.currentTarget) {
          e.preventDefault()
          e.currentTarget
            .querySelector<HTMLElement>("input, textarea")
            ?.focus()
        }
      }}
    >
      {children}
      {trailing && (
        <span className="inline-flex shrink-0 items-center self-center">
          {trailing}
        </span>
      )}
    </div>
  )
}

export function BsdFieldChip({
  children,
  onRemove,
  removeLabel,
  active,
  disabled,
  flip,
}: {
  children: ReactNode
  onRemove?: () => void
  removeLabel: string
  active?: boolean
  disabled?: boolean
  flip?: string
}) {
  return (
    <span
      data-slot="field-chip"
      data-flip={flip}
      data-active={active ? "" : undefined}
      className="bsd-chip"
    >
      <span className="truncate">{children}</span>
      {onRemove && (
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          aria-label={removeLabel}
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className="bsd-icon-action"
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  )
}

/* ── Textarea ── */
export function BsdTextarea({
  label,
  rows = 3,
  disabled,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <BsdFieldFrame multiline disabled={disabled}>
      <textarea
        aria-label={label}
        rows={rows}
        disabled={disabled}
        className="bsd-field-control resize-none leading-normal"
        {...props}
      />
    </BsdFieldFrame>
  )
}

/* ── Highlight & GlidePlate & Listbox ── */
export interface ListOption {
  value: string
  label: string
  description?: string
  keywords?: string[]
  icon?: ReactNode
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase()
  const at = q ? text.toLowerCase().indexOf(q) : -1
  if (at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark className="bg-transparent font-medium text-(--pui-ink)">
        {text.slice(at, at + q.length)}
      </mark>
      {text.slice(at + q.length)}
    </>
  )
}

export function GlidePlate({
  list,
  selector,
  reset,
}: {
  list: RefObject<HTMLElement | null>
  selector: string | null
  reset?: unknown
}) {
  const [plate, setPlate] = useState<{
    y: number
    h: number
    jump: boolean
  } | null>(null)
  const lastReset = useRef(reset)
  const self = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const host = list.current ?? self.current?.parentElement
    const row = selector ? host?.querySelector<HTMLElement>(selector) : null
    const fresh = lastReset.current !== reset
    lastReset.current = reset
    if (!row) {
      setPlate((p) => (p && p.h ? { ...p, h: 0 } : p))
      return
    }
    const y = row.offsetTop
    const h = row.offsetHeight
    setPlate((p) =>
      p && p.y === y && p.h === h && !fresh
        ? p
        : { y, h, jump: fresh || !p?.h }
    )
  })

  return (
    <span
      ref={self}
      aria-hidden
      className="bsd-glide"
      data-on={plate?.h ? "" : undefined}
      data-jump={plate?.jump ? "" : undefined}
      style={
        plate
          ? { transform: `translateY(${plate.y}px)`, height: plate.h || undefined }
          : undefined
      }
    />
  )
}

export function BsdListbox({
  id,
  label,
  options,
  query,
  active,
  onActive,
  onPick,
  emptyText,
}: {
  id: string
  label: string
  options: ListOption[]
  query: string
  active: number
  onActive: (i: number) => void
  onPick: (option: ListOption) => void
  emptyText?: ReactNode
}) {
  const list = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={list}
      id={id}
      role="listbox"
      aria-label={label}
      className="relative max-h-[240px] overflow-y-auto p-1"
    >
      <GlidePlate
        list={list}
        selector={options.length ? '[role="option"][data-active]' : null}
        reset={query}
      />
      {options.length === 0 && (
        <div className="px-3 py-5 text-center text-sm text-(--pui-ink-3)">
          {emptyText}
        </div>
      )}
      {options.map((o, i) => (
        <div
          key={o.value}
          id={`${id}-${i}`}
          role="option"
          aria-selected={false}
          data-active={i === active ? "" : undefined}
          data-glide=""
          className={cn("bsd-menu-item", o.description && "py-1.5")}
          onPointerMove={() => {
            if (i !== active) onActive(i)
          }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onPick(o)}
        >
          {o.icon}
          <span className="grid min-w-0 flex-1 gap-px leading-snug">
            <span className="truncate">
              <Highlight text={o.label} query={query} />
            </span>
            {o.description && (
              <span className="truncate text-xs text-(--pui-ink-3)">
                {o.description}
              </span>
            )}
          </span>
        </div>
      ))}
    </div>
  )
}

/* ── DropdownMenu (non-modal, portal into .bsd-scope) ── */
export interface BsdMenuItem {
  id?: string
  label: ReactNode
  tone?: "danger"
  separatorBefore?: boolean
  checked?: boolean
  type?: "radio"
  onSelect?: () => void
}

export function BsdDropdownMenu({
  label,
  trigger,
  items,
  align = "end",
}: {
  label: string
  trigger: ReactElement
  items: BsdMenuItem[]
  align?: "start" | "center" | "end"
}) {
  const container = usePortalContainer()
  const surface = useRef<HTMLDivElement>(null)
  const [plate, setPlate] = useState<{
    y: number
    h: number
    jump: boolean
  } | null>(null)

  return (
    <RadixMenu.Root modal={false}>
      <RadixMenu.Trigger asChild>{trigger}</RadixMenu.Trigger>
      <RadixMenu.Portal container={container ?? undefined}>
        <RadixMenu.Content
          ref={surface}
          aria-label={label}
          align={align}
          sideOffset={6}
          collisionPadding={8}
          className="bsd-overlay-surface bsd-overlay-menu bsd-m-overlay relative min-w-[12rem]"
          onFocusCapture={(e: FocusEvent<HTMLDivElement>) => {
            const item = (e.target as HTMLElement).closest<HTMLElement>(
              "[data-menu-item]"
            )
            if (!item || !surface.current?.contains(item)) return
            setPlate((p) => ({
              y: item.offsetTop,
              h: item.offsetHeight,
              jump: !p?.h,
            }))
          }}
          onPointerLeave={() =>
            setPlate((p) => (p ? { ...p, h: 0 } : p))
          }
        >
          <span
            aria-hidden
            className="bsd-glide"
            data-on={plate?.h ? "" : undefined}
            data-jump={plate?.jump ? "" : undefined}
            style={
              plate
                ? {
                    transform: `translateY(${plate.y}px)`,
                    height: plate.h || undefined,
                  }
                : undefined
            }
          />
          {items.map((item, i) => (
            <Fragment key={item.id ?? i}>
              {item.separatorBefore && i > 0 && (
                <RadixMenu.Separator className="bsd-menu-separator" />
              )}
              <RadixMenu.Item
                data-menu-item=""
                data-glide=""
                data-tone={item.tone}
                role={item.type === "radio" ? "menuitemradio" : undefined}
                aria-checked={
                  item.type === "radio" ? item.checked : undefined
                }
                onSelect={() => item.onSelect?.()}
                className="bsd-menu-item"
              >
                <span className="min-w-0 flex-1">{item.label}</span>
                {item.checked !== undefined && (
                  <span className="bsd-menu-check">
                    {item.checked && <Check className="size-3.5" />}
                  </span>
                )}
              </RadixMenu.Item>
            </Fragment>
          ))}
        </RadixMenu.Content>
      </RadixMenu.Portal>
    </RadixMenu.Root>
  )
}

/* ── Select (portal into .bsd-scope) ── */
export function BsdSelect({
  label,
  value,
  onValueChange,
  options,
}: {
  label: string
  value: string
  onValueChange: (value: string) => void
  options: { value: string; label: string }[]
}) {
  const container = usePortalContainer()

  return (
    <RadixSelect.Root value={value} onValueChange={onValueChange}>
      <RadixSelect.Trigger
        aria-label={label}
        className="bsd-field-frame bsd-field-frame-sm bsd-m-field inline-flex w-auto max-w-full cursor-pointer items-center justify-between gap-2 text-start"
      >
        <RadixSelect.Value />
        <RadixSelect.Icon>
          <ChevronsUpDown className="size-3.5 text-(--pui-ink-3)" />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal container={container ?? undefined}>
        <RadixSelect.Content
          position="popper"
          sideOffset={6}
          collisionPadding={8}
          className="bsd-overlay-surface bsd-overlay-menu bsd-m-overlay min-w-[var(--radix-select-trigger-width)]"
        >
          <RadixSelect.Viewport className="relative">
            {options.map((o) => (
              <RadixSelect.Item
                key={o.value}
                value={o.value}
                className="bsd-menu-item pe-8"
              >
                <RadixSelect.ItemText>{o.label}</RadixSelect.ItemText>
                <RadixSelect.ItemIndicator className="absolute end-2 inline-flex text-(--pui-accent)">
                  <Check className="size-3.5" />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  )
}
