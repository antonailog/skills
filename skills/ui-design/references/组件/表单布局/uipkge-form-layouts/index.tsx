// 来源：https://uipkge.dev/blocks/form-layouts ｜ 许可证：MIT（uday-a/uipkge-registry）
// 移植改动：外层包入 560px 迷你应用框并在内部滚动；补充本地 card / radio-group / section-card；
// 将 Textarea 改为标准 onChange；为 Cancel 补充重置逻辑、为提交补充卡片内确认反馈提示。

import * as React from "react"
import { CheckCircle2, Globe, Link2, Lock } from "lucide-react"
import { Button } from "@/ui/button"
import { Input } from "@/ui/input"
import { Label } from "@/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select"
import { Switch } from "@/ui/switch"
import { Textarea } from "@/ui/textarea"
import { RadioGroup, RadioGroupItem } from "./radio-group"
import { SectionCard } from "./section-card"

const DESCRIPTION_LIMIT = 280

function FormLayouts({ className }: { className?: string }) {
  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [visibility, setVisibility] = React.useState("internal")
  const [startDate, setStartDate] = React.useState("")
  const [budget, setBudget] = React.useState("")
  const [access, setAccess] = React.useState<"link" | "restricted">("link")
  const [notifications, setNotifications] = React.useState(true)
  const [comments, setComments] = React.useState(true)
  const [submitted, setSubmitted] = React.useState(false)
  const [createdSlug, setCreatedSlug] = React.useState<string | null>(null)

  const slug =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "your-project"

  const showNameError = submitted && name.trim() === ""

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (name.trim() === "") {
      setCreatedSlug(null)
      return
    }
    setCreatedSlug(slug)
  }

  function handleReset() {
    setName("")
    setDescription("")
    setVisibility("internal")
    setStartDate("")
    setBudget("")
    setAccess("link")
    setNotifications(true)
    setComments(true)
    setSubmitted(false)
    setCreatedSlug(null)
  }

  return (
    <div data-slot="form-layouts" className={`mx-auto w-full max-w-2xl ${className ?? ""}`}>
      <form className="space-y-6" noValidate onSubmit={handleSubmit}>
        <SectionCard
          title="Project details"
          description="Name your project and describe what it covers."
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="uipkge-fl-name">Name</Label>
              <Input
                id="uipkge-fl-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  if (createdSlug) setCreatedSlug(null)
                }}
                placeholder="Q3 launch site"
                autoComplete="off"
                aria-invalid={showNameError || undefined}
              />
              {showNameError && (
                <p role="alert" className="text-xs text-destructive">
                  Project name is required.
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 rounded-md border border-border bg-muted/40 px-3 py-2">
              <Globe className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <p className="min-w-0 truncate text-xs">
                <span className="text-muted-foreground">acme.uipkge.app/</span>
                <span className="font-medium text-foreground">{slug}</span>
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="uipkge-fl-description">Description</Label>
              <Textarea
                id="uipkge-fl-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                placeholder="What is this project about?"
              />
              <p
                className={`text-right text-xs ${
                  description.length > DESCRIPTION_LIMIT
                    ? "text-destructive"
                    : "text-muted-foreground"
                }`}
              >
                {description.length}/{DESCRIPTION_LIMIT}
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Configuration"
          description="Visibility, schedule and budget for the project."
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="uipkge-fl-visibility">Visibility</Label>
              <Select value={visibility} onValueChange={setVisibility}>
                <SelectTrigger id="uipkge-fl-visibility" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="internal">Internal</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="uipkge-fl-start-date">Start date</Label>
              <Input
                id="uipkge-fl-start-date"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="uipkge-fl-budget">Budget</Label>
              <Input
                id="uipkge-fl-budget"
                type="number"
                min={0}
                step={500}
                placeholder="5000"
                className="text-left"
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Access"
          description="Decide who can open the project and what they can do."
        >
          <div className="space-y-5">
            <RadioGroup
              value={access}
              onValueChange={(value) => setAccess(value as "link" | "restricted")}
              className="gap-3"
            >
              <div className="flex items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-accent/50 has-data-[state=checked]:border-primary">
                <RadioGroupItem id="uipkge-fl-access-link" value="link" className="mt-0.5" />
                <label htmlFor="uipkge-fl-access-link" className="flex-1 cursor-pointer select-none">
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    <Link2 className="size-4" aria-hidden="true" />
                    Anyone with the link
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    Guests can view without signing in.
                  </span>
                </label>
              </div>
              <div className="flex items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-accent/50 has-data-[state=checked]:border-primary">
                <RadioGroupItem
                  id="uipkge-fl-access-restricted"
                  value="restricted"
                  className="mt-0.5"
                />
                <label
                  htmlFor="uipkge-fl-access-restricted"
                  className="flex-1 cursor-pointer select-none"
                >
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    <Lock className="size-4" aria-hidden="true" />
                    Restricted
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    Only invited members can open the project.
                  </span>
                </label>
              </div>
            </RadioGroup>

            <div className="divide-y rounded-lg border">
              <div className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium">Notifications</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Email the team on status changes and mentions.
                  </p>
                </div>
                <Switch
                  checked={notifications}
                  onCheckedChange={setNotifications}
                  aria-label="Toggle notifications"
                />
              </div>
              <div className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium">Comments</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Let viewers comment on tasks and updates.
                  </p>
                </div>
                <Switch
                  checked={comments}
                  onCheckedChange={setComments}
                  aria-label="Toggle comments"
                />
              </div>
            </div>
          </div>
        </SectionCard>

        <div className="sticky bottom-0 -mx-1 flex items-center justify-between gap-2 rounded-b-xl border-t border-border bg-background/90 px-2 py-3.5 backdrop-blur">
          <div className="min-w-0">
            {createdSlug && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300"
              >
                <CheckCircle2 className="size-3.5 shrink-0" />
                <span className="truncate">
                  Created <code className="font-mono">acme.uipkge.app/{createdSlug}</code>
                </span>
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={name.trim() === ""}>
              Create project
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}

export default function UipkgeFormLayoutsDemo() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="flex h-full flex-col">
        <header className="flex h-12 shrink-0 items-center justify-between border-b bg-background/95 px-6">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Acme</span>
            <span>/</span>
            <span>Projects</span>
            <span>/</span>
            <span className="text-foreground">New project</span>
          </div>
          <span className="text-xs text-muted-foreground">3 sections · sticky action bar</span>
        </header>
        <div className="flex-1 overflow-y-auto bg-muted/20 px-6 pt-6">
          <FormLayouts />
        </div>
      </div>
    </div>
  )
}
