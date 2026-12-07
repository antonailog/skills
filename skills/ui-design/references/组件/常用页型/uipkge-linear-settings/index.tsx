// 来源：https://uipkge.dev/blocks/settings-page（uday-a/uipkge-registry），许可证 MIT
// 移植：将外层 min-h-svh 适配进 560px 迷你应用框；补充内联 SectionCard 原语；
// 危险区删除弹窗改用框内 absolute 遮罩与面板（不锁死外层页面）；顶部增加「桌面 / 窄屏」切换以演示窄屏横向标签带折叠效果。
import * as React from "react"
import {
  Bell,
  Building2,
  Check,
  CreditCard,
  Palette,
  TriangleAlert,
  User,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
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
import { Separator } from "@/ui/separator"
import { Switch } from "@/ui/switch"
import { Textarea } from "@/ui/textarea"

type SectionId =
  | "profile"
  | "notifications"
  | "appearance"
  | "workspace"
  | "billing"
  | "danger"

export interface SettingsSection {
  id: SectionId
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const defaultSections: SettingsSection[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "workspace", label: "Workspace", icon: Building2 },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "danger", label: "Danger zone", icon: TriangleAlert },
]

function SectionCard({
  title,
  description,
  children,
  className,
}: {
  title: string
  description?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card text-card-foreground",
        className
      )}
    >
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="p-6">{children}</div>
    </div>
  )
}

function ToggleRow({
  title,
  description,
  checked,
  onCheckedChange,
}: {
  title: string
  description: string
  checked: boolean
  onCheckedChange: (value: boolean) => void
}) {
  return (
    <li
      data-slot="settings-page"
      className="flex items-center justify-between gap-4 py-4"
    >
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label={`Toggle ${title.toLowerCase()}`}
      />
    </li>
  )
}

const VIEWS = [
  { key: "desktop", label: "桌面布局" },
  { key: "mobile", label: "窄屏横向导航" },
] as const

export default function UipkgeLinearSettingsDemo() {
  const [view, setView] = React.useState<string>("desktop")
  const [active, setActive] = React.useState<SectionId>("profile")

  const [displayName, setDisplayName] = React.useState("Amara Osei")
  const [email, setEmail] = React.useState("amara@acme.com")
  const [bio, setBio] = React.useState(
    "Design engineer. Builds systems, breaks assumptions."
  )
  const [role, setRole] = React.useState("editor")
  const [savedNotice, setSavedNotice] = React.useState<string | null>(null)

  const [notifyEmail, setNotifyEmail] = React.useState(true)
  const [notifyPush, setNotifyPush] = React.useState(false)
  const [notifyDigest, setNotifyDigest] = React.useState(true)
  const [themeChoice, setThemeChoice] = React.useState<
    "light" | "dark" | "system"
  >("system")
  const [reducedMotion, setReducedMotion] = React.useState(false)
  const [wsName, setWsName] = React.useState("Acme Inc")
  const [wsSlug, setWsSlug] = React.useState("acme")

  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [deleteConfirm, setDeleteConfirm] = React.useState("")
  const [deletedBanner, setDeletedBanner] = React.useState(false)

  const noticeTimer = React.useRef<number | null>(null)
  const flashNotice = (msg: string) => {
    setSavedNotice(msg)
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setSavedNotice(null), 2200)
  }

  React.useEffect(() => {
    return () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current)
    }
  }, [])

  const isNarrow = view === "mobile"

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />
      <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
        <div
          className={cn(
            "h-full w-full",
            isNarrow && "flex justify-center bg-muted/40"
          )}
        >
          <div
            className={cn(
              "relative flex h-full w-full flex-col bg-background",
              isNarrow
                ? "w-[430px] max-w-full border-x border-border"
                : "lg:flex-row"
            )}
          >
            {/* Nav rail */}
            <nav
              className={cn(
                "shrink-0 border-b border-border p-3",
                !isNarrow && "lg:w-56 lg:border-r lg:border-b-0"
              )}
              aria-label="Settings sections"
            >
              <div
                className={cn(
                  "flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                  !isNarrow && "lg:flex-col lg:overflow-visible"
                )}
              >
                {defaultSections.map((section) => {
                  const Icon = section.icon
                  const isActive = active === section.id
                  return (
                    <button
                      key={section.id}
                      type="button"
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setActive(section.id)}
                      className={cn(
                        "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        isActive
                          ? section.id === "danger"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-accent text-accent-foreground"
                          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                      )}
                    >
                      <Icon className="size-4" />
                      {section.label}
                    </button>
                  )
                })}
              </div>
            </nav>

            {/* Content pane */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              {active === "profile" && (
                <section className="flex min-h-0 flex-1 flex-col">
                  <div className="flex-1 space-y-6 overflow-y-auto p-6">
                    <SectionCard
                      title="Public profile"
                      description="How teammates see you across the workspace."
                    >
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="sp-name">Display name</Label>
                          <Input
                            id="sp-name"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="sp-email">Email</Label>
                          <Input
                            id="sp-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="sp-bio">Bio</Label>
                          <Textarea
                            id="sp-bio"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            rows={3}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="sp-role">Role</Label>
                          <Select value={role} onValueChange={setRole}>
                            <SelectTrigger id="sp-role" className="w-full sm:w-56">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="editor">Editor</SelectItem>
                              <SelectItem value="viewer">Viewer</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </SectionCard>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-2 border-t border-border p-4">
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      {savedNotice && (
                        <>
                          <Check className="size-3.5 text-emerald-600" />
                          {savedNotice}
                        </>
                      )}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setDisplayName("Amara Osei")
                          setEmail("amara@acme.com")
                          setBio(
                            "Design engineer. Builds systems, breaks assumptions."
                          )
                          setRole("editor")
                          flashNotice("Changes discarded")
                        }}
                      >
                        Discard
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => flashNotice("Profile saved")}
                      >
                        Save changes
                      </Button>
                    </div>
                  </div>
                </section>
              )}

              {active === "notifications" && (
                <section className="flex-1 overflow-y-auto p-6">
                  <SectionCard
                    title="Notifications"
                    description="Choose what reaches you and where."
                  >
                    <ul className="-my-4 divide-y divide-border">
                      <ToggleRow
                        title="Email notifications"
                        description="Mentions, assignments and approvals."
                        checked={notifyEmail}
                        onCheckedChange={setNotifyEmail}
                      />
                      <ToggleRow
                        title="Push notifications"
                        description="Real-time browser alerts while you work."
                        checked={notifyPush}
                        onCheckedChange={setNotifyPush}
                      />
                      <ToggleRow
                        title="Weekly digest"
                        description="A summary of everything, every Monday."
                        checked={notifyDigest}
                        onCheckedChange={setNotifyDigest}
                      />
                    </ul>
                  </SectionCard>
                </section>
              )}

              {active === "appearance" && (
                <section className="flex-1 overflow-y-auto p-6">
                  <SectionCard
                    title="Appearance"
                    description="Theme follows your system by default."
                  >
                    <div className="space-y-5">
                      <div className="grid grid-cols-3 gap-3">
                        {(["light", "dark", "system"] as const).map((theme) => (
                          <button
                            key={theme}
                            type="button"
                            onClick={() => setThemeChoice(theme)}
                            className={cn(
                              "rounded-lg border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                              themeChoice === theme
                                ? "border-primary ring-2 ring-primary/20"
                                : "hover:bg-accent/50"
                            )}
                          >
                            <span className="block text-sm font-medium capitalize">
                              {theme}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {theme === "light"
                                ? "Bright surfaces"
                                : theme === "dark"
                                  ? "Low-light friendly"
                                  : "Match device"}
                            </span>
                          </button>
                        ))}
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-medium">Reduced motion</p>
                          <p className="text-xs text-muted-foreground">
                            Collapse animations to instant transitions.
                          </p>
                        </div>
                        <Switch
                          checked={reducedMotion}
                          onCheckedChange={setReducedMotion}
                          aria-label="Toggle reduced motion"
                        />
                      </div>
                    </div>
                  </SectionCard>
                </section>
              )}

              {active === "workspace" && (
                <section className="flex-1 overflow-y-auto p-6">
                  <SectionCard
                    title="Workspace"
                    description="Identity and defaults for everyone here."
                  >
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="sp-ws-name">Workspace name</Label>
                        <Input
                          id="sp-ws-name"
                          value={wsName}
                          onChange={(e) => setWsName(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="sp-ws-url">URL slug</Label>
                        <div className="flex">
                          <span className="flex items-center rounded-l-md border border-r-0 border-border bg-muted px-3 font-mono text-xs text-muted-foreground">
                            acme.uipkge.app
                          </span>
                          <Input
                            id="sp-ws-url"
                            value={wsSlug}
                            onChange={(e) => setWsSlug(e.target.value)}
                            className="rounded-l-none font-mono text-xs"
                          />
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        16 members · 4 pending invites
                      </p>
                    </div>
                  </SectionCard>
                </section>
              )}

              {active === "billing" && (
                <section className="flex-1 overflow-y-auto p-6">
                  <SectionCard
                    title="Billing"
                    description="Plan, seats and invoices."
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium">
                          Team plan · $12 / seat / month
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Next invoice Sep 1, 2026 · 18 seats
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          flashNotice("Billing portal opened (demo)")
                        }
                      >
                        Manage billing
                      </Button>
                    </div>
                    {savedNotice && (
                      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Check className="size-3.5 text-emerald-600" />
                        {savedNotice}
                      </p>
                    )}
                  </SectionCard>
                </section>
              )}

              {active === "danger" && (
                <section className="flex-1 overflow-y-auto p-6">
                  <div className="rounded-xl border border-destructive/40 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-destructive">
                          Delete this workspace
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          All projects, members and data will be permanently
                          removed.
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setDeleteConfirm("")
                          setDeleteOpen(true)
                        }}
                      >
                        Delete…
                      </Button>
                    </div>
                    {deletedBanner && (
                      <div className="mt-4 flex items-center justify-between rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                        <span>
                          Workspace deletion confirmed (demo only — nothing was
                          removed).
                        </span>
                        <button
                          type="button"
                          onClick={() => setDeletedBanner(false)}
                          className="underline"
                        >
                          Reset
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              )}
            </div>

            {/* In-frame confirmation dialog */}
            {deleteOpen && (
              <div
                className="absolute inset-0 z-30 flex items-center justify-center bg-black/50 p-4"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setDeleteOpen(false)
                }}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="uipkge-delete-title"
                  className="relative grid w-full max-w-sm gap-4 rounded-lg border bg-background p-6 shadow-lg"
                >
                  <button
                    type="button"
                    aria-label="Close dialog"
                    onClick={() => setDeleteOpen(false)}
                    className="absolute top-4 right-4 rounded-xs text-muted-foreground opacity-70 transition-opacity hover:opacity-100"
                  >
                    <X className="size-4" />
                  </button>
                  <div className="flex flex-col gap-2">
                    <h3
                      id="uipkge-delete-title"
                      className="text-lg leading-none font-semibold"
                    >
                      Delete workspace?
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      This removes {wsName || "Acme Inc"} and all of its data
                      for every member. This cannot be undone.
                    </p>
                  </div>
                  <Input
                    value={deleteConfirm}
                    onChange={(e) => setDeleteConfirm(e.target.value)}
                    placeholder='Type "DELETE" to confirm'
                  />
                  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={deleteConfirm !== "DELETE"}
                      onClick={() => {
                        setDeleteOpen(false)
                        setDeleteConfirm("")
                        setDeletedBanner(true)
                      }}
                    >
                      Delete forever
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
