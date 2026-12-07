import { useState } from "react"
import { Button, Select, SelectItem, Switch } from "./boardui-primitives"
import { PlanArtFlame } from "./plan-art-flame"
import {
  SettingsCard,
  SettingsRow,
  SettingsSectionLabel,
} from "./settings-rows"

const SELECT_TRIGGER = "h-8 w-auto gap-1 rounded-lg px-2 py-1.5"

export function SettingsGeneral({
  planArtSrc,
  onSaved,
}: {
  planArtSrc?: string
  onSaved?: () => void
}) {
  const [toggles, setToggles] = useState({
    critical: true,
    system: false,
    sound: false,
    dispatch: false,
  })

  const setToggle = (key: keyof typeof toggles) => (value: boolean) => {
    setToggles((t) => ({ ...t, [key]: value }))
    onSaved?.()
  }

  return (
    <div className="flex w-full flex-col gap-6">
      {/* Current plan */}
      <div className="relative w-full overflow-hidden rounded-2xl bg-(--bui-bg-secondary)">
        <div
          aria-hidden
          className="absolute -top-[11px] start-[328px] size-[277px]"
        >
          <PlanArtFlame src={planArtSrc} className="size-full object-cover" />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(closest-side at center,
                color-mix(in srgb, var(--bui-bg-secondary) 0%, transparent) 13%,
                color-mix(in srgb, var(--bui-bg-secondary) 13%, transparent) 37%,
                color-mix(in srgb, var(--bui-bg-secondary) 85%, transparent) 86%,
                var(--bui-bg-secondary) 100%)`,
            }}
          />
        </div>

        <div className="relative flex flex-col gap-2.5 py-3 pe-2.5 ps-3">
          <div className="flex flex-col gap-2">
            <span className="inline-flex w-fit items-center rounded-md bg-(--bui-bg-tertiary) px-1.5 py-0.5 text-[12px] font-medium text-(--bui-text-secondary)">
              Current plan
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="text-[18px] leading-6 font-medium text-(--bui-text-primary)">
                Ultra $149/mo
              </p>
              <p className="text-[13px] text-(--bui-text-secondary)">
                You are on 7x more usage than Regular.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="small"
            className="w-fit"
            onClick={onSaved}
          >
            Upgrade to Max
          </Button>
        </div>
      </div>

      {/* Limits */}
      <SettingsCard>
        <SettingsRow
          label="Limits"
          description="You are on 7x more usage than Premium"
        >
          <Button variant="secondary" size="small" onClick={onSaved}>
            Manage limits
          </Button>
        </SettingsRow>
      </SettingsCard>

      {/* Pull Requests */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Pull Requests</SettingsSectionLabel>
        <SettingsCard>
          <SettingsRow
            label="Review provider"
            description="Select Github or other providers for reviews"
          >
            <Select
              aria-label="Review provider"
              defaultSelectedKey="github"
              triggerClassName={SELECT_TRIGGER}
              onSelectionChange={() => onSaved?.()}
            >
              <SelectItem id="github">GitHub</SelectItem>
              <SelectItem id="gitlab">GitLab</SelectItem>
              <SelectItem id="bitbucket">Bitbucket</SelectItem>
            </Select>
          </SettingsRow>
          <SettingsRow
            label="PR destination"
            description="Open pull request links inside your app"
          >
            <Select
              aria-label="PR destination"
              defaultSelectedKey="inside"
              triggerClassName={SELECT_TRIGGER}
              onSelectionChange={() => onSaved?.()}
            >
              <SelectItem id="inside">Inside BoardUI</SelectItem>
              <SelectItem id="browser">In the browser</SelectItem>
            </Select>
          </SettingsRow>
        </SettingsCard>
      </div>

      {/* Notifications */}
      <div className="flex w-full flex-col gap-2">
        <SettingsSectionLabel>Notifications</SettingsSectionLabel>
        <SettingsCard>
          <SettingsRow
            label="Critical requests"
            description="Get notified when the mode needs to make a critical decision"
          >
            <Switch
              aria-label="Critical requests"
              isSelected={toggles.critical}
              onChange={setToggle("critical")}
            />
          </SettingsRow>
          <SettingsRow
            label="System notifications"
            description="Show fundamental notifications when an agent completes a task"
          >
            <Switch
              aria-label="System notifications"
              isSelected={toggles.system}
              onChange={setToggle("system")}
            />
          </SettingsRow>
          <SettingsRow
            label="Completion sound"
            description="Sound effect a task is completed"
          >
            <Switch
              aria-label="Completion sound"
              isSelected={toggles.sound}
              onChange={setToggle("sound")}
            />
          </SettingsRow>
          <SettingsRow
            label="Dispatch alerts"
            description="Push notification on your phone when BoardUI messages you"
          >
            <Switch
              aria-label="Dispatch alerts"
              isSelected={toggles.dispatch}
              onChange={setToggle("dispatch")}
            />
          </SettingsRow>
        </SettingsCard>
      </div>
    </div>
  )
}
