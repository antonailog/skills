// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/application-pro/forms/unsaved-changes-form，不是原作代码
// 布局类迷你应用框（560px 高），实现全 4 个字段的真实脏态检测（• Edited 标记）、单字段独立撤回、原值对照（Saved value）、底栏汇总计数以及全局 Discard all / Save changes。

import * as React from "react"
import { CheckCircle2, RotateCcw } from "lucide-react"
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
import { Switch } from "@/ui/switch"

const TIMEZONES = [
  "UTC +00:00",
  "Europe / London (UTC+01:00)",
  "Europe / Berlin (UTC+02:00)",
  "America / New York (UTC-04:00)",
] as const

interface ProfileValues {
  workspaceName: string
  supportEmail: string
  weeklyDigest: boolean
  timezone: string
}

const INITIAL_SAVED: ProfileValues = {
  workspaceName: "Acme Analytics",
  supportEmail: "support@acme.com",
  weeklyDigest: false,
  timezone: "Europe / Berlin (UTC+02:00)",
}

// 初始默认带有 2 处未保存改动，还原原站首屏预览状态
const INITIAL_DRAFT: ProfileValues = {
  workspaceName: "Acme Analytics EU",
  supportEmail: "support@acme.com",
  weeklyDigest: true,
  timezone: "Europe / Berlin (UTC+02:00)",
}

function EditedIndicator({
  fieldLabel,
  onRevert,
}: {
  fieldLabel: string
  onRevert: () => void
}) {
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-foreground" aria-hidden="true" />
        Edited
      </span>
      <button
        type="button"
        onClick={onRevert}
        title={`Revert ${fieldLabel}`}
        aria-label={`Revert ${fieldLabel}`}
        className="inline-flex size-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <RotateCcw className="size-3.5" />
      </button>
    </div>
  )
}

export default function SuibUnsavedChangesFormDemo() {
  const idPrefix = React.useId()
  const [saved, setSaved] = React.useState<ProfileValues>(INITIAL_SAVED)
  const [draft, setDraft] = React.useState<ProfileValues>(INITIAL_DRAFT)
  const [justSaved, setJustSaved] = React.useState(false)

  const dirtyFields = {
    workspaceName: draft.workspaceName !== saved.workspaceName,
    supportEmail: draft.supportEmail !== saved.supportEmail,
    weeklyDigest: draft.weeklyDigest !== saved.weeklyDigest,
    timezone: draft.timezone !== saved.timezone,
  }

  const dirtyCount = Object.values(dirtyFields).filter(Boolean).length
  const isDirty = dirtyCount > 0

  function updateField<K extends keyof ProfileValues>(
    key: K,
    value: ProfileValues[K]
  ) {
    setDraft((prev) => ({ ...prev, [key]: value }))
    if (justSaved) setJustSaved(false)
  }

  function revertField<K extends keyof ProfileValues>(key: K) {
    setDraft((prev) => ({ ...prev, [key]: saved[key] }))
  }

  function handleDiscardAll() {
    setDraft(saved)
    setJustSaved(false)
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isDirty) return
    setSaved(draft)
    setJustSaved(true)
  }

  function handleReplayDemo() {
    setSaved(INITIAL_SAVED)
    setDraft(INITIAL_DRAFT)
    setJustSaved(false)
  }

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <header className="flex h-11 shrink-0 items-center justify-between gap-3 border-b bg-background/95 px-5">
        <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">
            {saved.workspaceName || "Acme Analytics"}
          </span>
          <span>/</span>
          <span>Settings</span>
          <span>/</span>
          <span className="truncate text-foreground">Workspace profile</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={handleReplayDemo}
          className="text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3" />
          恢复初始脏态
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto bg-muted/20 px-6 py-4">
        <div className="mx-auto w-full max-w-[680px]">
          <form
            onSubmit={handleSave}
            noValidate
            className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
          >
            <div className="border-b border-border/80 px-6 py-4">
              <h2 className="text-base font-semibold tracking-tight text-card-foreground">
                Workspace profile
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {isDirty
                  ? "You have edits on this page that are not saved yet."
                  : "All workspace profile settings are saved and up to date."}
              </p>
            </div>

            <div className="space-y-4 px-6 py-4">
              {/* Workspace name */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor={`${idPrefix}-workspace-name`}
                    className="text-sm font-medium text-card-foreground"
                  >
                    Workspace name
                  </Label>
                  {dirtyFields.workspaceName && (
                    <EditedIndicator
                      fieldLabel="Workspace name"
                      onRevert={() => revertField("workspaceName")}
                    />
                  )}
                </div>
                <Input
                  id={`${idPrefix}-workspace-name`}
                  value={draft.workspaceName}
                  onChange={(e) => updateField("workspaceName", e.target.value)}
                  className="h-9 rounded-lg bg-background"
                />
                <p className="text-xs text-muted-foreground">
                  {dirtyFields.workspaceName
                    ? `Saved value: ${saved.workspaceName || "(empty)"}`
                    : "Displayed in the navigation bar and team invites."}
                </p>
              </div>

              {/* Support email */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor={`${idPrefix}-support-email`}
                    className="text-sm font-medium text-card-foreground"
                  >
                    Support email
                  </Label>
                  {dirtyFields.supportEmail && (
                    <EditedIndicator
                      fieldLabel="Support email"
                      onRevert={() => revertField("supportEmail")}
                    />
                  )}
                </div>
                <Input
                  id={`${idPrefix}-support-email`}
                  type="email"
                  value={draft.supportEmail}
                  onChange={(e) => updateField("supportEmail", e.target.value)}
                  className="h-9 rounded-lg bg-background"
                />
                <p className="text-xs text-muted-foreground">
                  {dirtyFields.supportEmail
                    ? `Saved value: ${saved.supportEmail || "(empty)"}`
                    : "Replies to system emails go to this address."}
                </p>
              </div>

              {/* Weekly digest */}
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border px-4 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Label
                      htmlFor={`${idPrefix}-weekly-digest`}
                      className="cursor-pointer text-sm font-medium text-card-foreground"
                    >
                      Weekly digest
                    </Label>
                    {dirtyFields.weeklyDigest && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span
                          className="size-1.5 rounded-full bg-foreground"
                          aria-hidden="true"
                        />
                        Edited
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {dirtyFields.weeklyDigest
                      ? `Saved value: ${saved.weeklyDigest ? "On" : "Off"}. A summary email lands every Monday at 9:00 in the workspace timezone.`
                      : "A summary email lands every Monday at 9:00 in the workspace timezone."}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  {dirtyFields.weeklyDigest && (
                    <button
                      type="button"
                      onClick={() => revertField("weeklyDigest")}
                      title="Revert Weekly digest"
                      aria-label="Revert Weekly digest"
                      className="inline-flex size-6 items-center justify-center rounded text-foreground/80 transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <RotateCcw className="size-3.5" />
                    </button>
                  )}
                  <Switch
                    id={`${idPrefix}-weekly-digest`}
                    checked={draft.weeklyDigest}
                    onCheckedChange={(checked) =>
                      updateField("weeklyDigest", checked)
                    }
                  />
                </div>
              </div>

              {/* Timezone */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor={`${idPrefix}-timezone`}
                    className="text-sm font-medium text-card-foreground"
                  >
                    Timezone
                  </Label>
                  {dirtyFields.timezone && (
                    <EditedIndicator
                      fieldLabel="Timezone"
                      onRevert={() => revertField("timezone")}
                    />
                  )}
                </div>
                <Select
                  value={draft.timezone}
                  onValueChange={(next) => updateField("timezone", next)}
                >
                  <SelectTrigger
                    id={`${idPrefix}-timezone`}
                    className="h-9 w-full rounded-lg bg-background"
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
                <p className="text-xs text-muted-foreground">
                  {dirtyFields.timezone
                    ? `Saved value: ${saved.timezone}`
                    : "Used for digests, scheduled jobs, and export timestamps."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/80 bg-muted/25 px-6 py-3.5">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs">
                {isDirty ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                      <span
                        className="size-1.5 rounded-full bg-foreground"
                        aria-hidden="true"
                      />
                      {dirtyCount} unsaved{" "}
                      {dirtyCount === 1 ? "change" : "changes"}
                    </span>
                    <span className="text-muted-foreground">
                      Edits are kept locally until you save.
                    </span>
                  </>
                ) : justSaved ? (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400"
                  >
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    Changes saved to workspace profile.
                  </span>
                ) : (
                  <span className="text-muted-foreground">
                    No unsaved changes. Edit any field above to compare with
                    saved values.
                  </span>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!isDirty}
                  onClick={handleDiscardAll}
                  className="h-9 rounded-lg px-3.5"
                >
                  Discard all
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={!isDirty}
                  className="h-9 rounded-lg px-4"
                >
                  Save changes
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
