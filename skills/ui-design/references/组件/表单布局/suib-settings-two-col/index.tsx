// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/application-pro/forms/settings-form-two-col，不是原作代码
// 布局类迷你应用框（560px 高），复刻左标签与辅助说明 / 右输入控件的双栏设置表单，补充真实提交校验、保存反馈与桌面/窄屏视图切换。

import * as React from "react"
import { CheckCircle2, RotateCcw } from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"
import { Input } from "@/ui/input"
import { Label } from "@/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select"

const TIMEZONES = [
  "UTC +00:00",
  "Europe / London (UTC+01:00)",
  "Europe / Berlin (UTC+02:00)",
  "America / New York (UTC-04:00)",
  "America / Los Angeles (UTC-07:00)",
] as const

const SESSION_TIMEOUTS = [
  "1 hour",
  "4 hours",
  "8 hours",
  "24 hours",
  "Never",
] as const

const VIEWPORTS = [
  { key: "desktop", label: "桌面双栏" },
  { key: "narrow", label: "窄屏单列" },
] as const

type ViewportMode = (typeof VIEWPORTS)[number]["key"]

interface SettingsValues {
  workspaceName: string
  supportEmail: string
  timezone: string
  sessionTimeout: string
}

const INITIAL_VALUES: SettingsValues = {
  workspaceName: "Acme",
  supportEmail: "support@acme.com",
  timezone: "Europe / Berlin (UTC+02:00)",
  sessionTimeout: "8 hours",
}

export default function SuibSettingsTwoColDemo() {
  const idPrefix = React.useId()
  const [viewport, setViewport] = React.useState<ViewportMode>("desktop")
  const [values, setValues] = React.useState<SettingsValues>(INITIAL_VALUES)
  const [savedValues, setSavedValues] =
    React.useState<SettingsValues>(INITIAL_VALUES)
  const [error, setError] = React.useState<string | null>(null)
  const [savedNotice, setSavedNotice] = React.useState(false)

  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const isDirty =
    values.workspaceName !== savedValues.workspaceName ||
    values.supportEmail !== savedValues.supportEmail ||
    values.timezone !== savedValues.timezone ||
    values.sessionTimeout !== savedValues.sessionTimeout

  function updateField<K extends keyof SettingsValues>(
    key: K,
    nextValue: SettingsValues[K]
  ) {
    setValues((prev) => ({ ...prev, [key]: nextValue }))
    if (error) setError(null)
    if (savedNotice) setSavedNotice(false)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (values.workspaceName.trim() === "") {
      setError("Workspace name cannot be empty.")
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.supportEmail.trim())) {
      setError("Enter a valid support email address.")
      return
    }

    setError(null)
    setSavedValues({
      ...values,
      workspaceName: values.workspaceName.trim(),
      supportEmail: values.supportEmail.trim(),
    })
    setSavedNotice(true)
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }
    timerRef.current = window.setTimeout(() => {
      setSavedNotice(false)
    }, 2600)
  }

  function handleResetDemo() {
    setValues(INITIAL_VALUES)
    setSavedValues(INITIAL_VALUES)
    setError(null)
    setSavedNotice(false)
  }

  const isNarrow = viewport === "narrow"

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <header className="flex h-11 shrink-0 items-center justify-between gap-3 border-b bg-background/95 px-5">
        <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">
            {savedValues.workspaceName || "Acme"}
          </span>
          <span>/</span>
          <span>Settings</span>
          <span>/</span>
          <span className="truncate text-foreground">General</span>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <VariantTabs
            items={VIEWPORTS}
            value={viewport}
            onChange={setViewport}
            ariaLabel="视图宽度"
          />
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleResetDemo}
            className="text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            重置
          </Button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto bg-muted/20 px-6 py-5">
        <div
          className={cn(
            "mx-auto w-full transition-[max-width] duration-200",
            isNarrow ? "max-w-[420px]" : "max-w-[920px]"
          )}
        >
          <form
            onSubmit={handleSubmit}
            noValidate
            className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
          >
            <div className="border-b border-border/80 px-7 py-5">
              <h2 className="text-base font-semibold tracking-tight text-card-foreground">
                General settings
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Workspace-level preferences. Changes apply immediately after
                save.
              </p>
            </div>

            <div className="divide-y divide-border/80">
              <div
                className={cn(
                  "grid gap-3 px-7 py-5",
                  !isNarrow &&
                    "md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:items-center md:gap-8"
                )}
              >
                <div className="min-w-0">
                  <Label
                    htmlFor={`${idPrefix}-workspace-name`}
                    className="text-sm font-medium text-card-foreground"
                  >
                    Workspace name
                  </Label>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Shown in the header and in teammate invitation emails. Keep
                    it short.
                  </p>
                </div>
                <div className="min-w-0">
                  <Input
                    id={`${idPrefix}-workspace-name`}
                    value={values.workspaceName}
                    onChange={(e) =>
                      updateField("workspaceName", e.target.value)
                    }
                    className="h-10 rounded-lg bg-background"
                    aria-invalid={
                      error !== null && values.workspaceName.trim() === ""
                        ? true
                        : undefined
                    }
                  />
                </div>
              </div>

              <div
                className={cn(
                  "grid gap-3 px-7 py-5",
                  !isNarrow &&
                    "md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:items-center md:gap-8"
                )}
              >
                <div className="min-w-0">
                  <Label
                    htmlFor={`${idPrefix}-support-email`}
                    className="text-sm font-medium text-card-foreground"
                  >
                    Support email
                  </Label>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Replies to system emails (receipts, alerts) go here. Use a
                    monitored inbox.
                  </p>
                </div>
                <div className="min-w-0">
                  <Input
                    id={`${idPrefix}-support-email`}
                    type="email"
                    value={values.supportEmail}
                    onChange={(e) =>
                      updateField("supportEmail", e.target.value)
                    }
                    className="h-10 rounded-lg bg-background"
                    aria-invalid={
                      error !== null &&
                      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                        values.supportEmail.trim()
                      )
                        ? true
                        : undefined
                    }
                  />
                </div>
              </div>

              <div
                className={cn(
                  "grid gap-3 px-7 py-5",
                  !isNarrow &&
                    "md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:items-center md:gap-8"
                )}
              >
                <div className="min-w-0">
                  <Label
                    htmlFor={`${idPrefix}-timezone`}
                    className="text-sm font-medium text-card-foreground"
                  >
                    Timezone
                  </Label>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Used for scheduled jobs, digest emails, and CSV export
                    timestamps.
                  </p>
                </div>
                <div className="min-w-0">
                  <Select
                    value={values.timezone}
                    onValueChange={(next) => updateField("timezone", next)}
                  >
                    <SelectTrigger
                      id={`${idPrefix}-timezone`}
                      className="h-10 w-full rounded-lg bg-background"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz} value={tz}>
                          {tz}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div
                className={cn(
                  "grid gap-3 px-7 py-5",
                  !isNarrow &&
                    "md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:items-center md:gap-8"
                )}
              >
                <div className="min-w-0">
                  <Label
                    htmlFor={`${idPrefix}-session-timeout`}
                    className="text-sm font-medium text-card-foreground"
                  >
                    Session timeout
                  </Label>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Idle sessions sign out automatically. Shorter values improve
                    security.
                  </p>
                </div>
                <div className="min-w-0">
                  <Select
                    value={values.sessionTimeout}
                    onValueChange={(next) =>
                      updateField("sessionTimeout", next)
                    }
                  >
                    <SelectTrigger
                      id={`${idPrefix}-session-timeout`}
                      className="h-10 w-full rounded-lg bg-background"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {SESSION_TIMEOUTS.map((timeout) => (
                        <SelectItem key={timeout} value={timeout}>
                          {timeout}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/80 bg-muted/30 px-7 py-4">
              <div className="min-w-0 text-xs">
                {error ? (
                  <span role="alert" className="font-medium text-destructive">
                    {error}
                  </span>
                ) : savedNotice ? (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400"
                  >
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    Workspace settings saved.
                  </span>
                ) : (
                  <span className="text-muted-foreground">
                    Settings are workspace-wide and visible to all admins.
                    {isDirty ? " (Unsaved edits)" : ""}
                  </span>
                )}
              </div>
              <Button type="submit" className="h-9 rounded-lg px-4">
                Save changes
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
