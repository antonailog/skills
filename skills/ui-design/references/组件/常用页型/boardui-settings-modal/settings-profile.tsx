import { useRef, useState, type ComponentProps } from "react"
import { CalendarDate } from "@internationalized/date"
import {
  RiCalendarLine,
  RiExternalLinkLine,
  RiLogoutCircleLine,
  RiMailLine,
} from "@remixicon/react"

import { cn } from "@/lib/utils"
import { Button, DatePicker, Input, Switch } from "./boardui-primitives"
import {
  SettingsCard,
  SettingsRow,
  SettingsValueField,
} from "./settings-rows"

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

function formatBirthDate(date: CalendarDate) {
  return `${date.day} ${MONTHS[date.month - 1]} ${date.year}`
}

function SavableInput({
  initialValue,
  onSaved,
  ...inputProps
}: { initialValue: string; onSaved?: () => void } & Omit<
  ComponentProps<typeof Input>,
  "value" | "onChange" | "defaultValue"
>) {
  const [value, setValue] = useState(initialValue)
  const committed = useRef(initialValue)

  return (
    <Input
      size="small"
      {...inputProps}
      value={value}
      onChange={setValue}
      onKeyDown={(event) => {
        if (event.key === "Enter") (event.target as HTMLElement).blur()
      }}
      onBlur={() => {
        if (value !== committed.current) {
          committed.current = value
          onSaved?.()
        }
      }}
      className={cn("w-[202px] shrink-0", inputProps.className)}
    />
  )
}

export function SettingsProfile({ onSaved }: { onSaved?: () => void } = {}) {
  const [birthDate, setBirthDate] = useState<CalendarDate>(
    new CalendarDate(1997, 7, 28)
  )
  const [birthOpen, setBirthOpen] = useState(false)
  const birthTriggerRef = useRef<HTMLButtonElement>(null)
  const [publicProfile, setPublicProfile] = useState(true)

  return (
    <div className="flex w-full flex-col gap-6">
      <SettingsCard>
        <SettingsRow label="Email">
          <SavableInput
            aria-label="Email"
            type="email"
            leadingIcon={RiMailLine}
            initialValue="hi@mertcan.works"
            onSaved={onSaved}
          />
        </SettingsRow>
        <SettingsRow label="First name">
          <SavableInput
            aria-label="First name"
            initialValue="Mertcan"
            onSaved={onSaved}
          />
        </SettingsRow>
        <SettingsRow label="Last name">
          <SavableInput
            aria-label="Last name"
            initialValue="Esmergül"
            onSaved={onSaved}
          />
        </SettingsRow>
        <SettingsRow label="Date of birth">
          <div className="relative">
            <button
              ref={birthTriggerRef}
              type="button"
              onClick={() => setBirthOpen((o) => !o)}
              className={cn(
                "flex h-8 w-[202px] shrink-0 cursor-pointer items-center gap-1 rounded-[10px] px-2",
                "border border-(--bui-border-button) bg-(--bui-bg-primary) shadow-2xs",
                "transition-colors duration-150 hover:bg-(--bui-bg-primary-hover)",
                "outline-none focus-visible:ring-2 focus-visible:ring-(--bui-focus-ring)"
              )}
            >
              <RiCalendarLine
                className="size-[18px] shrink-0 text-(--bui-icon-primary)"
                aria-hidden
              />
              <span className="px-0.5 text-[13px] whitespace-nowrap text-(--bui-text-primary)">
                {formatBirthDate(birthDate)}
              </span>
            </button>
            <DatePicker
              aria-label="Date of birth"
              triggerRef={birthTriggerRef}
              isOpen={birthOpen}
              onOpenChange={setBirthOpen}
              value={birthDate}
              onChange={(next) => {
                setBirthDate(next)
                onSaved?.()
              }}
            />
          </div>
        </SettingsRow>
      </SettingsCard>

      <SettingsCard>
        <SettingsRow label="BoardUI account">
          <Button
            variant="secondary"
            size="small"
            leadingIcon={RiExternalLinkLine}
            onClick={onSaved}
          >
            Manage
          </Button>
        </SettingsRow>
        <SettingsRow
          label="Public profile"
          description="When enabled your profile page will be visible to anyone"
        >
          <Switch
            aria-label="Public profile"
            isSelected={publicProfile}
            onChange={(val) => {
              setPublicProfile(val)
              onSaved?.()
            }}
          />
        </SettingsRow>
        <SettingsRow label="Device ID">
          <SettingsValueField muted>
            593e2611-b9e3-44e2-1289-ab3f9d21
          </SettingsValueField>
        </SettingsRow>
        <SettingsRow label="Log out from all devices">
          <Button
            variant="secondary"
            size="small"
            leadingIcon={RiLogoutCircleLine}
            onClick={onSaved}
          >
            Logout
          </Button>
        </SettingsRow>
      </SettingsCard>
    </div>
  )
}
