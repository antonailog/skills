import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import type { IconComponent } from "./boardui-primitives"

export function SettingsCard({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        "flex w-full flex-col rounded-2xl bg-(--bui-bg-secondary) ps-3",
        className
      )}
    >
      {children}
    </div>
  )
}

export function SettingsSectionLabel({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <p
      className={cn(
        "w-full px-3 text-[13px] font-medium text-(--bui-text-secondary)",
        className
      )}
    >
      {children}
    </p>
  )
}

export function SettingsRow({
  label,
  description,
  children,
}: {
  label: string
  description?: string
  children?: ReactNode
}) {
  return (
    <div
      className={cn(
        "flex min-h-[52px] w-full items-center justify-between gap-4 py-2.5 pe-2.5",
        "border-b border-(--bui-separator) last:border-b-0"
      )}
    >
      <div className="flex min-w-0 flex-col">
        <p className="text-[14px] leading-5 text-(--bui-text-primary)">{label}</p>
        {description && (
          <p className="text-[13px] leading-[18px] text-(--bui-text-secondary)">
            {description}
          </p>
        )}
      </div>
      {children}
    </div>
  )
}

export function SettingsValueField({
  icon: Icon,
  children,
  muted = false,
  className,
}: {
  icon?: IconComponent
  children: ReactNode
  muted?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex h-8 w-[202px] shrink-0 items-center gap-0.5 rounded-[10px] bg-(--bui-bg-tertiary) px-1.5",
        className
      )}
    >
      {Icon && (
        <Icon
          className="size-5 shrink-0 text-(--bui-icon-secondary)"
          aria-hidden
        />
      )}
      <span
        className={cn(
          "truncate ps-1 text-[13px]",
          muted ? "text-(--bui-text-secondary)" : "text-(--bui-text-primary)"
        )}
      >
        {children}
      </span>
    </div>
  )
}
