// 自建仿制：参考 https://hextaui.com/blocks/settings，不是原作代码
// 布局类迷你应用框（1500×560）：还原 HextaUI Pro Settings 的双栏结构、可搜索三段导航、提示横幅、分组开关卡、多设置子页与变更后浮现的底部保存栏。
import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightToLine,
  ArrowUpCircle,
  ArrowUpRight,
  BookOpen,
  Bot,
  Box,
  Check,
  ChevronDown,
  CircleHelp,
  CircleUserRound,
  Cloud,
  CreditCard,
  Database,
  FlaskConical,
  GitBranch,
  GitFork,
  Globe,
  Info,
  Loader2,
  Palette,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Upload,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"

type NavId =
  | "general"
  | "profile"
  | "appearance"
  | "plan"
  | "agents"
  | "models"
  | "git"
  | "worktrees"
  | "browser"
  | "tab"
  | "intelligence"
  | "beta"

interface NavItem {
  id: NavId | "cloud-agents" | "docs"
  label: string
  icon: React.ComponentType<{ className?: string }>
  external?: boolean
  keywords: string[]
}

const NAV_GROUPS: NavItem[][] = [
  [
    {
      id: "general",
      label: "General",
      icon: Settings,
      keywords: ["account", "startup", "tips", "window", "restoration", "notifications", "approval"],
    },
    {
      id: "profile",
      label: "Profile",
      icon: CircleUserRound,
      keywords: ["name", "photo", "avatar", "email", "handle", "links", "sessions"],
    },
    {
      id: "appearance",
      label: "Appearance",
      icon: Palette,
      keywords: ["theme", "dark", "light", "system", "contrast", "density", "font"],
    },
  ],
  [
    {
      id: "plan",
      label: "Plan & usage",
      icon: CreditCard,
      keywords: ["billing", "upgrade", "pro", "free", "quota", "runs", "invoice"],
    },
    {
      id: "agents",
      label: "Agents",
      icon: Bot,
      keywords: ["conversation", "enter", "environment", "effort", "parallel", "defaults"],
    },
    {
      id: "cloud-agents",
      label: "Cloud agents",
      icon: Cloud,
      external: true,
      keywords: ["remote", "sandbox", "background", "cloud"],
    },
    {
      id: "models",
      label: "Models",
      icon: Box,
      keywords: ["subagent", "explore", "picker", "nova", "claude", "gpt", "gemini"],
    },
    {
      id: "git",
      label: "Git & PRs",
      icon: GitBranch,
      keywords: ["pull request", "github", "gitlab", "attribution", "branch", "commit"],
    },
    {
      id: "worktrees",
      label: "Worktrees",
      icon: GitFork,
      keywords: ["isolation", "cleanup", "directory", "parallel"],
    },
  ],
  [
    {
      id: "browser",
      label: "Browser & network",
      icon: Globe,
      keywords: ["proxy", "localhost", "headless", "preview", "ssl"],
    },
    {
      id: "tab",
      label: "Tab completions",
      icon: ArrowRightToLine,
      keywords: ["autocomplete", "inline", "ghost text", "delay"],
    },
    {
      id: "intelligence",
      label: "Code intelligence",
      icon: Database,
      keywords: ["index", "symbols", "lsp", "embeddings", "codebase"],
    },
    {
      id: "beta",
      label: "Beta",
      icon: FlaskConical,
      keywords: ["experimental", "preview", "early access", "voice"],
    },
  ],
]

const DOCS_ITEM: NavItem = {
  id: "docs",
  label: "Docs",
  icon: BookOpen,
  external: true,
  keywords: ["documentation", "help", "guides", "reference"],
}

interface SettingsState {
  // General
  tips: boolean
  windowRestoration: string
  continueInterrupted: boolean
  systemNotifications: boolean
  approvalBanners: boolean
  // Profile
  firstName: string
  lastName: string
  handle: string
  avatarTone: number
  // Appearance
  themeMode: "system" | "light" | "dark" | "high-contrast"
  toolDensity: "compact" | "balanced" | "detailed"
  fontSize: string
  // Plan
  planTier: "free" | "pro"
  billingCycle: "monthly" | "annual"
  // Agents
  sendWithCmdEnter: boolean
  defaultEnv: string
  defaultAgentModel: string
  defaultEffort: string
  // Models
  exploreSubagent: string
  enabledModels: Record<string, boolean>
  // Git & PRs
  reviewProvider: string
  prLinks: string
  commitAttribution: boolean
  autoDraftPr: boolean
  // Worktrees
  autoCreateWorktree: boolean
  pruneMergedWorktrees: boolean
  worktreeBase: string
  // Browser & network
  allowLocalhostPreview: boolean
  proxyMode: string
  // Tab completions
  tabEnabled: boolean
  tabInComments: boolean
  tabDelay: string
  // Code intelligence
  autoIndexRepo: boolean
  semanticSearch: boolean
  // Beta
  betaMultiRepo: boolean
  betaVoiceMode: boolean
}

const INITIAL_SETTINGS: SettingsState = {
  tips: true,
  windowRestoration: "Default",
  continueInterrupted: true,
  systemNotifications: true,
  approvalBanners: true,
  firstName: "Mia",
  lastName: "Chen",
  handle: "mia",
  avatarTone: 0,
  themeMode: "system",
  toolDensity: "balanced",
  fontSize: "14px",
  planTier: "free",
  billingCycle: "monthly",
  sendWithCmdEnter: true,
  defaultEnv: "Last used",
  defaultAgentModel: "Hexta default",
  defaultEffort: "Balanced",
  exploreSubagent: "Default",
  enabledModels: {
    "Nova 3": true,
    "Nova 3 Mini": true,
    "Claude Sonnet 4.6": true,
    "GPT-5.2": true,
    "Gemini 2.5 Pro": false,
    "DeepSeek R2": false,
  },
  reviewProvider: "GitHub",
  prLinks: "Inside Hexta",
  commitAttribution: true,
  autoDraftPr: false,
  autoCreateWorktree: true,
  pruneMergedWorktrees: true,
  worktreeBase: ".hexta/worktrees",
  allowLocalhostPreview: true,
  proxyMode: "System proxy",
  tabEnabled: true,
  tabInComments: false,
  tabDelay: "Balanced (120ms)",
  autoIndexRepo: true,
  semanticSearch: true,
  betaMultiRepo: false,
  betaVoiceMode: false,
}

const MODEL_CATALOG = [
  { name: "Nova 3", tag: "Flagship reasoning · 200k" },
  { name: "Nova 3 Mini", tag: "Fast edits & subagents · 128k" },
  { name: "Claude Sonnet 4.6", tag: "Balanced coding · 200k" },
  { name: "GPT-5.2", tag: "General & tool use · 256k" },
  { name: "Gemini 2.5 Pro", tag: "Long context · 1M" },
  { name: "DeepSeek R2", tag: "Open weights · 128k" },
]

const AVATAR_TONES = [
  "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200",
  "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-200",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200",
  "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
]

function HextaSwitch({
  checked,
  onChange,
  ariaLabel,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  ariaLabel: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-[24px] w-[42px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        checked
          ? "bg-zinc-900 dark:bg-zinc-100"
          : "bg-zinc-200 dark:bg-zinc-700"
      )}
    >
      <span
        className={cn(
          "pointer-events-none block size-[20px] rounded-full bg-white shadow-xs transition-transform duration-150 dark:bg-zinc-950",
          checked ? "translate-x-[18px]" : "translate-x-0"
        )}
      />
    </button>
  )
}

function HextaSelect({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: string
  options: string[]
  onChange: (next: string) => void
  ariaLabel: string
}) {
  const [open, setOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) return
    function handleOutside(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleOutside)
    return () => document.removeEventListener("mousedown", handleOutside)
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-[34px] cursor-pointer items-center gap-2 rounded-lg border border-border/80 bg-background px-3 text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:bg-muted/50"
      >
        <span>{value}</span>
        <ChevronDown className={cn("size-3.5 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div
          role="listbox"
          className="absolute right-0 top-[calc(100%+6px)] z-30 min-w-[168px] rounded-xl border border-border bg-popover p-1 shadow-lg"
        >
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              role="option"
              aria-selected={opt === value}
              onClick={() => {
                onChange(opt)
                setOpen(false)
              }}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors",
                opt === value
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              )}
            >
              <span>{opt}</span>
              {opt === value && <Check className="size-3.5 text-foreground" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function SettingsCard({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "divide-y divide-border/60 rounded-2xl bg-zinc-50/90 dark:bg-zinc-900/70",
        className
      )}
    >
      {children}
    </div>
  )
}

function SettingsRow({
  title,
  description,
  control,
  className,
}: {
  title: string
  description?: string
  control: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4 px-5 py-4", className)}>
      <div className="min-w-0">
        <div className="text-[14px] font-medium text-foreground leading-snug">{title}</div>
        {description && (
          <p className="mt-0.5 text-[13px] text-muted-foreground leading-relaxed">{description}</p>
        )}
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-2.5 mt-6 text-[13px] font-medium text-muted-foreground first:mt-0">
      {children}
    </h3>
  )
}

export default function HextaSettingsPageDemo() {
  const [activeNav, setActiveNav] = React.useState<NavId>("general")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [bannerDismissed, setBannerDismissed] = React.useState(false)
  const [savedState, setSavedState] = React.useState<SettingsState>(INITIAL_SETTINGS)
  const [draft, setDraft] = React.useState<SettingsState>(INITIAL_SETTINGS)
  const [saving, setSaving] = React.useState(false)
  const [toastMsg, setToastMsg] = React.useState<string | null>(null)
  const [modelSearch, setModelSearch] = React.useState("")
  const contentRef = React.useRef<HTMLDivElement>(null)
  const toastTimerRef = React.useRef<number | null>(null)

  const isDirty = React.useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(savedState),
    [draft, savedState]
  )

  const showToast = React.useCallback((msg: string) => {
    setToastMsg(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400)
  }, [])

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  const updateDraft = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  const switchSection = (id: NavId) => {
    setActiveNav(id)
    contentRef.current?.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleSave = () => {
    setSaving(true)
    window.setTimeout(() => {
      setSavedState(draft)
      setSaving(false)
      showToast("Settings saved")
    }, 450)
  }

  const handleReset = () => {
    setDraft(savedState)
    showToast("Changes discarded")
  }

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filterNav = (items: NavItem[]) =>
    !normalizedQuery
      ? items
      : items.filter(
          (item) =>
            item.label.toLowerCase().includes(normalizedQuery) ||
            item.keywords.some((kw) => kw.includes(normalizedQuery))
        )

  const filteredGroups = NAV_GROUPS.map(filterNav).filter((g) => g.length > 0)
  const showDocsItem =
    !normalizedQuery ||
    DOCS_ITEM.label.toLowerCase().includes(normalizedQuery) ||
    DOCS_ITEM.keywords.some((kw) => kw.includes(normalizedQuery))

  const initials = `${draft.firstName.charAt(0) || "M"}${draft.lastName.charAt(0) || "C"}`.toUpperCase()

  const filteredModels = MODEL_CATALOG.filter(
    (m) =>
      !modelSearch.trim() ||
      m.name.toLowerCase().includes(modelSearch.trim().toLowerCase()) ||
      m.tag.toLowerCase().includes(modelSearch.trim().toLowerCase())
  )

  return (
    <div className="relative flex h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground">
      <div className="mx-auto flex h-full w-full max-w-[1040px]">
        {/* Left Navigation Sidebar */}
        <aside className="flex h-full w-[252px] shrink-0 flex-col px-5 py-5">
          <button
            type="button"
            onClick={() => {
              if (activeNav !== "general") {
                switchSection("general")
              } else {
                showToast("Back to Hexta workspace")
              }
            }}
            className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-[13.5px] font-medium text-foreground/85 transition-colors hover:bg-muted/70 hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back</span>
          </button>

          {/* Search box */}
          <div className="relative mt-3.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search settings"
              className="h-[36px] w-full rounded-xl border border-border/90 bg-background pl-8.5 pr-7 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-foreground/30 focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Grouped navigation */}
          <nav className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1" aria-label="Settings sections">
            {filteredGroups.length === 0 && !showDocsItem ? (
              <div className="px-2 py-6 text-center text-[12.5px] text-muted-foreground">
                No matching sections
              </div>
            ) : (
              <>
                {filteredGroups.map((group, groupIdx) => (
                  <div key={groupIdx} className="space-y-0.5">
                    {group.map((item) => {
                      const Icon = item.icon
                      const isActive = !item.external && activeNav === item.id
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (item.external) {
                              showToast(`Opening ${item.label} in new tab…`)
                            } else {
                              switchSection(item.id as NavId)
                            }
                          }}
                          className={cn(
                            "flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-[7px] text-[13.5px] transition-colors",
                            isActive
                              ? "bg-muted font-medium text-foreground"
                              : "text-foreground/80 hover:bg-muted/60 hover:text-foreground"
                          )}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <Icon className="size-[15px] shrink-0 text-foreground/75" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.external && (
                            <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                ))}

                {showDocsItem && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => showToast("Opening Hexta Docs…")}
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-[7px] text-[13.5px] text-foreground/80 transition-colors hover:bg-muted/60 hover:text-foreground"
                    >
                      <span className="flex items-center gap-2.5">
                        <BookOpen className="size-[15px] shrink-0 text-foreground/75" />
                        <span>Docs</span>
                      </span>
                      <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" />
                    </button>
                  </div>
                )}
              </>
            )}
          </nav>

          {/* Bottom upgrade button & user badge */}
          <div className="mt-3 space-y-2.5 border-t border-transparent pt-2">
            <button
              type="button"
              onClick={() => switchSection("plan")}
              className="flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border/90 bg-background text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:bg-muted/50"
            >
              <ArrowUpCircle className="size-4" />
              <span>{draft.planTier === "pro" ? "Pro plan active" : "Upgrade to Pro"}</span>
            </button>

            <button
              type="button"
              onClick={() => switchSection("profile")}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-1.5 py-1 text-left transition-colors hover:bg-muted/50"
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                  AVATAR_TONES[draft.avatarTone]
                )}
              >
                {initials}
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[13px] font-medium text-foreground">
                  {draft.firstName} {draft.lastName}
                </span>
                <span className="block text-[11.5px] text-muted-foreground">
                  {draft.planTier === "pro" ? "Pro plan" : "Free plan"}
                </span>
              </span>
            </button>
          </div>
        </aside>

        {/* Right Scrollable Content Pane */}
        <main
          ref={contentRef}
          className="flex-1 overflow-y-auto px-8 py-6 pb-20"
        >
          <div className="max-w-[640px]">
            {activeNav === "general" && (
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight">General</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                  Account, startup and notifications.
                </p>

                {/* Dismissible migration notice banner */}
                <AnimatePresence initial={false}>
                  {!bannerDismissed && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: "auto", marginTop: 20 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="flex items-center justify-between gap-4 rounded-2xl bg-zinc-50/90 px-5 py-4 dark:bg-zinc-900/70">
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-medium text-foreground">
                              Model choices have moved to Models
                            </div>
                            <p className="mt-0.5 text-[13px] text-muted-foreground leading-relaxed">
                              Pick which models show up and which one explores your code.
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setBannerDismissed(true)}
                            className="cursor-pointer rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
                          >
                            Dismiss
                          </button>
                          <button
                            type="button"
                            onClick={() => switchSection("models")}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border/80 bg-background px-3 py-1.5 text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:bg-muted/50"
                          >
                            <span>Open Models</span>
                            <ArrowRight className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Account & Upgrade card */}
                <SettingsCard className="mt-5">
                  <SettingsRow
                    title="Hexta account"
                    description="Your plan, usage and billing."
                    control={
                      <button
                        type="button"
                        onClick={() => switchSection("plan")}
                        className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-border/80 bg-background px-3 text-[13px] font-medium text-foreground shadow-2xs transition-colors hover:bg-muted/50"
                      >
                        <span>Open</span>
                        <ArrowRight className="size-3.5" />
                      </button>
                    }
                  />
                  <SettingsRow
                    title={draft.planTier === "pro" ? "Pro plan enabled" : "Upgrade to Pro"}
                    description={
                      draft.planTier === "pro"
                        ? "You have access to premium models and parallel agents."
                        : "Premium models, more parallel agents and longer runs."
                    }
                    control={
                      <button
                        type="button"
                        onClick={() => {
                          if (draft.planTier === "free") {
                            updateDraft("planTier", "pro")
                            showToast("Switched draft to Pro plan — click Save changes")
                          } else {
                            switchSection("plan")
                          }
                        }}
                        className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                      >
                        <ArrowUpCircle className="size-3.5" />
                        <span>{draft.planTier === "pro" ? "Manage" : "Upgrade"}</span>
                      </button>
                    }
                  />
                </SettingsCard>

                {/* Startup */}
                <SectionLabel>Startup</SectionLabel>
                <SettingsCard>
                  <SettingsRow
                    title="Tips"
                    description="Show a rotating tip on the empty screen."
                    control={
                      <HextaSwitch
                        checked={draft.tips}
                        onChange={(v) => updateDraft("tips", v)}
                        ariaLabel="Tips"
                      />
                    }
                  />
                  <SettingsRow
                    title="Window restoration"
                    description="Which windows reopen when Hexta starts."
                    control={
                      <HextaSelect
                        value={draft.windowRestoration}
                        options={["Default", "All windows", "Last active", "None"]}
                        onChange={(v) => updateDraft("windowRestoration", v)}
                        ariaLabel="Window restoration"
                      />
                    }
                  />
                  <SettingsRow
                    title="Continue interrupted agents"
                    description="Pick agents and their subagents back up after a reload or restart."
                    control={
                      <HextaSwitch
                        checked={draft.continueInterrupted}
                        onChange={(v) => updateDraft("continueInterrupted", v)}
                        ariaLabel="Continue interrupted agents"
                      />
                    }
                  />
                </SettingsCard>

                {/* Notifications */}
                <SectionLabel>Notifications</SectionLabel>
                <SettingsCard>
                  <SettingsRow
                    title="System notifications"
                    description="When an agent finishes or needs your attention."
                    control={
                      <HextaSwitch
                        checked={draft.systemNotifications}
                        onChange={(v) => updateDraft("systemNotifications", v)}
                        ariaLabel="System notifications"
                      />
                    }
                  />
                  <SettingsRow
                    title="Approval banners while focused"
                    description="Also show the approval banner while Hexta is in front. The request always shows in the conversation."
                    control={
                      <HextaSwitch
                        checked={draft.approvalBanners}
                        onChange={(v) => updateDraft("approvalBanners", v)}
                        ariaLabel="Approval banners while focused"
                      />
                    }
                  />
                </SettingsCard>
              </div>
            )}

            {activeNav === "profile" && (
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight">Profile</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                  Your name, photo, links and sessions.
                </p>

                <SettingsCard className="mt-5">
                  <SettingsRow
                    title="Email"
                    control={<span className="text-[13.5px] text-muted-foreground">mia@hexta.app</span>}
                  />
                  <SettingsRow
                    title="Photo"
                    description="PNG, JPEG or WebP, up to 2 MB."
                    control={
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "flex size-9 items-center justify-center rounded-full text-[12px] font-semibold",
                            AVATAR_TONES[draft.avatarTone]
                          )}
                        >
                          {initials}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateDraft("avatarTone", (draft.avatarTone + 1) % AVATAR_TONES.length)}
                          className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-border/80 bg-background px-3 text-[13px] font-medium shadow-2xs transition-colors hover:bg-muted/50"
                        >
                          <Upload className="size-3.5" />
                          <span>Upload</span>
                        </button>
                      </div>
                    }
                  />
                  <SettingsRow
                    title="First name"
                    control={
                      <input
                        type="text"
                        value={draft.firstName}
                        onChange={(e) => updateDraft("firstName", e.target.value)}
                        aria-label="First name"
                        className="h-[34px] w-[200px] rounded-lg border border-border/80 bg-background px-3 text-[13.5px] focus:border-foreground/30 focus:outline-none"
                      />
                    }
                  />
                  <SettingsRow
                    title="Last name"
                    control={
                      <input
                        type="text"
                        value={draft.lastName}
                        onChange={(e) => updateDraft("lastName", e.target.value)}
                        aria-label="Last name"
                        className="h-[34px] w-[200px] rounded-lg border border-border/80 bg-background px-3 text-[13.5px] focus:border-foreground/30 focus:outline-none"
                      />
                    }
                  />
                </SettingsCard>

                <SettingsCard className="mt-5">
                  <SettingsRow
                    title="Handle"
                    description="Used for shared sessions and cloud agent links."
                    control={
                      <div className="flex items-center rounded-lg border border-border/80 bg-background px-2.5 text-[13px]">
                        <span className="text-muted-foreground">hexta.app/@</span>
                        <input
                          type="text"
                          value={draft.handle}
                          onChange={(e) => updateDraft("handle", e.target.value)}
                          aria-label="Handle"
                          className="h-[32px] w-[96px] bg-transparent pl-0.5 text-foreground focus:outline-none"
                        />
                      </div>
                    }
                  />
                </SettingsCard>
              </div>
            )}

            {activeNav === "appearance" && (
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight">Appearance</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                  Theme, colors and font sizes.
                </p>

                <div className="mt-5 rounded-2xl bg-zinc-50/90 p-5 dark:bg-zinc-900/70">
                  <div className="text-[14px] font-medium">Theme</div>
                  <div className="mt-3.5 grid grid-cols-4 gap-3">
                    {(
                      [
                        { id: "system", label: "System" },
                        { id: "light", label: "Light" },
                        { id: "dark", label: "Dark" },
                        { id: "high-contrast", label: "High contrast" },
                      ] as const
                    ).map((opt) => {
                      const active = draft.themeMode === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateDraft("themeMode", opt.id)}
                          className="group cursor-pointer text-left"
                        >
                          <div
                            className={cn(
                              "relative h-[66px] overflow-hidden rounded-xl border transition-all",
                              active
                                ? "border-foreground ring-1 ring-foreground"
                                : "border-border/80 hover:border-foreground/40"
                            )}
                          >
                            {opt.id === "system" && (
                              <div className="relative h-full w-full bg-white">
                                <div
                                  className="absolute inset-0 bg-zinc-900"
                                  style={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }}
                                />
                                <div className="relative flex h-full gap-1.5 p-2">
                                  <div className="w-3 space-y-1 pt-1">
                                    <div className="h-1 rounded-full bg-zinc-300" />
                                    <div className="h-1 rounded-full bg-zinc-300" />
                                  </div>
                                  <div className="flex-1 space-y-1.5">
                                    <div className="ml-auto h-2 w-7 rounded-full bg-zinc-500/70" />
                                    <div className="h-1.5 w-10 rounded-full bg-zinc-300/80" />
                                    <div className="h-1.5 w-8 rounded-full bg-zinc-500/60" />
                                  </div>
                                </div>
                              </div>
                            )}
                            {opt.id === "light" && (
                              <div className="flex h-full gap-1.5 bg-white p-2">
                                <div className="w-3 space-y-1 pt-1">
                                  <div className="h-1 rounded-full bg-zinc-200" />
                                  <div className="h-1 rounded-full bg-zinc-200" />
                                </div>
                                <div className="flex-1 space-y-1.5">
                                  <div className="ml-auto h-2 w-7 rounded-full bg-zinc-600" />
                                  <div className="h-1.5 w-10 rounded-full bg-zinc-200" />
                                  <div className="h-1.5 w-8 rounded-full bg-zinc-200" />
                                </div>
                              </div>
                            )}
                            {opt.id === "dark" && (
                              <div className="flex h-full gap-1.5 bg-zinc-900 p-2">
                                <div className="w-3 space-y-1 pt-1">
                                  <div className="h-1 rounded-full bg-zinc-700" />
                                  <div className="h-1 rounded-full bg-zinc-700" />
                                </div>
                                <div className="flex-1 space-y-1.5">
                                  <div className="ml-auto h-2 w-7 rounded-full bg-zinc-300" />
                                  <div className="h-1.5 w-10 rounded-full bg-zinc-700" />
                                  <div className="h-1.5 w-8 rounded-full bg-zinc-700" />
                                </div>
                              </div>
                            )}
                            {opt.id === "high-contrast" && (
                              <div className="flex h-full gap-1.5 bg-black p-2">
                                <div className="w-3 space-y-1 pt-1">
                                  <div className="h-1 rounded-full bg-white/80" />
                                  <div className="h-1 rounded-full bg-white/80" />
                                </div>
                                <div className="flex-1 space-y-1.5">
                                  <div className="ml-auto h-2 w-7 rounded-full bg-white" />
                                  <div className="h-1.5 w-10 rounded-full bg-zinc-600" />
                                  <div className="h-1.5 w-8 rounded-full bg-zinc-600" />
                                </div>
                              </div>
                            )}
                          </div>
                          <div
                            className={cn(
                              "mt-2 text-[12.5px]",
                              active ? "font-medium text-foreground" : "text-muted-foreground"
                            )}
                          >
                            {opt.label}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <SectionLabel>Agent conversations</SectionLabel>
                <div className="rounded-2xl bg-zinc-50/90 p-5 dark:bg-zinc-900/70">
                  <div className="text-[14px] font-medium">Tool call density</div>
                  <p className="mt-0.5 text-[13px] text-muted-foreground">
                    How much of each tool call shows while an agent works.
                  </p>
                  <div className="mt-3.5 grid grid-cols-3 gap-3">
                    {(
                      [
                        { id: "compact", label: "Compact", lines: 1 },
                        { id: "balanced", label: "Balanced", lines: 2 },
                        { id: "detailed", label: "Detailed", lines: 3 },
                      ] as const
                    ).map((opt) => {
                      const active = draft.toolDensity === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateDraft("toolDensity", opt.id)}
                          className="cursor-pointer text-left"
                        >
                          <div
                            className={cn(
                              "rounded-xl border bg-background p-3 transition-all",
                              active
                                ? "border-foreground ring-1 ring-foreground"
                                : "border-border/80 hover:border-foreground/40"
                            )}
                          >
                            <div className="space-y-1.5">
                              {Array.from({ length: opt.lines }).map((_, i) => (
                                <div key={i} className="flex items-center gap-1.5">
                                  <span className="size-1.5 rounded-full bg-zinc-400" />
                                  <span
                                    className="h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700"
                                    style={{ width: `${78 - i * 16}%` }}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                          <div
                            className={cn(
                              "mt-2 text-[12.5px]",
                              active ? "font-medium text-foreground" : "text-muted-foreground"
                            )}
                          >
                            {opt.label}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <SettingsCard className="mt-4">
                  <SettingsRow
                    title="Interface font size"
                    description="Applies to prompts, transcripts and code diffs."
                    control={
                      <HextaSelect
                        value={draft.fontSize}
                        options={["13px", "14px", "15px", "16px"]}
                        onChange={(v) => updateDraft("fontSize", v)}
                        ariaLabel="Interface font size"
                      />
                    }
                  />
                </SettingsCard>
              </div>
            )}

            {activeNav === "plan" && (
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight">Plan & usage</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                  What you’ve used and what you pay.
                </p>

                <SettingsCard className="mt-5">
                  <SettingsRow
                    title={draft.planTier === "pro" ? "Pro plan · $20 / mo" : "Free plan · $0 / mo"}
                    description={
                      draft.planTier === "pro"
                        ? "Unlimited fast completions and 8 parallel cloud agents."
                        : "Includes 100 agent runs and 2,000 tab completions each month."
                    }
                    control={
                      <button
                        type="button"
                        onClick={() => updateDraft("planTier", draft.planTier === "pro" ? "free" : "pro")}
                        className={cn(
                          "inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-[13px] font-medium transition-colors",
                          draft.planTier === "pro"
                            ? "border border-border/80 bg-background text-foreground hover:bg-muted/50"
                            : "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
                        )}
                      >
                        <Sparkles className="size-3.5" />
                        <span>{draft.planTier === "pro" ? "Switch to Free" : "Upgrade to Pro"}</span>
                      </button>
                    }
                  />
                  <div className="space-y-3.5 px-5 py-4">
                    <div>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-medium">Agent runs</span>
                        <span className="tabular-nums text-muted-foreground">
                          {draft.planTier === "pro" ? "42 / 500" : "42 / 100"}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-200/80 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-zinc-900 transition-all dark:bg-zinc-100"
                          style={{ width: draft.planTier === "pro" ? "8%" : "42%" }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-medium">Tab completions</span>
                        <span className="tabular-nums text-muted-foreground">
                          {draft.planTier === "pro" ? "1,280 / Unlimited" : "1,280 / 2,000"}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-200/80 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-zinc-900 transition-all dark:bg-zinc-100"
                          style={{ width: draft.planTier === "pro" ? "16%" : "64%" }}
                        />
                      </div>
                    </div>
                  </div>
                </SettingsCard>
              </div>
            )}

            {activeNav === "agents" && (
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight">Agents</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                  Defaults for new agents and conversations.
                </p>

                <SectionLabel>Conversation</SectionLabel>
                <SettingsCard>
                  <SettingsRow
                    title="Send with ⌘ Enter"
                    description="Enter adds a line, and ⌘ Enter sends."
                    control={
                      <HextaSwitch
                        checked={draft.sendWithCmdEnter}
                        onChange={(v) => updateDraft("sendWithCmdEnter", v)}
                        ariaLabel="Send with Cmd Enter"
                      />
                    }
                  />
                  <SettingsRow
                    title="Default environment"
                    description="Where new agents start."
                    control={
                      <HextaSelect
                        value={draft.defaultEnv}
                        options={["Last used", "Local workspace", "Cloud sandbox"]}
                        onChange={(v) => updateDraft("defaultEnv", v)}
                        ariaLabel="Default environment"
                      />
                    }
                  />
                  <SettingsRow
                    title="Default model"
                    description="What new agents use."
                    control={
                      <HextaSelect
                        value={draft.defaultAgentModel}
                        options={["Hexta default", "Nova 3", "Claude Sonnet 4.6", "GPT-5.2"]}
                        onChange={(v) => updateDraft("defaultAgentModel", v)}
                        ariaLabel="Default model"
                      />
                    }
                  />
                  <SettingsRow
                    title="Default effort"
                    description="How long an agent thinks before editing files."
                    control={
                      <HextaSelect
                        value={draft.defaultEffort}
                        options={["Fast", "Balanced", "High", "Max"]}
                        onChange={(v) => updateDraft("defaultEffort", v)}
                        ariaLabel="Default effort"
                      />
                    }
                  />
                </SettingsCard>
              </div>
            )}

            {activeNav === "models" && (
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight">Models</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                  Which models show up and when.
                </p>

                <SectionLabel>Task models</SectionLabel>
                <SettingsCard>
                  <SettingsRow
                    title="Explore subagent"
                    description="The model that reads your codebase before a task. Default picks by cost and availability."
                    control={
                      <div className="flex items-center gap-2">
                        <HextaSelect
                          value={draft.exploreSubagent}
                          options={["Default", "Nova 3 Mini", "Claude Sonnet 4.6", "Gemini 2.5 Pro"]}
                          onChange={(v) => updateDraft("exploreSubagent", v)}
                          ariaLabel="Explore subagent"
                        />
                        <button
                          type="button"
                          onClick={() => showToast("Explore subagents run read-only codebase searches")}
                          aria-label="Learn about explore subagent"
                          className="cursor-pointer rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                        >
                          <CircleHelp className="size-4" />
                        </button>
                      </div>
                    }
                  />
                </SettingsCard>

                <SectionLabel>Model picker</SectionLabel>
                <p className="mb-3 -mt-1.5 text-[13px] text-muted-foreground">
                  Choose which models show up when you start a chat.
                </p>

                <SettingsCard>
                  <div className="flex items-center gap-2 px-4 py-3">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={modelSearch}
                        onChange={(e) => setModelSearch(e.target.value)}
                        placeholder="Search or add a model"
                        aria-label="Search models"
                        className="h-[34px] w-full rounded-lg border border-border/80 bg-background pl-8.5 pr-3 text-[13px] placeholder:text-muted-foreground focus:border-foreground/30 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setModelSearch("")
                        updateDraft("enabledModels", { ...INITIAL_SETTINGS.enabledModels })
                        showToast("Model list reset to defaults")
                      }}
                      aria-label="Reset model list"
                      className="inline-flex size-[34px] cursor-pointer items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                    >
                      <RotateCcw className="size-3.5" />
                    </button>
                  </div>

                  {filteredModels.map((model) => (
                    <SettingsRow
                      key={model.name}
                      title={model.name}
                      description={model.tag}
                      control={
                        <HextaSwitch
                          checked={!!draft.enabledModels[model.name]}
                          onChange={(checked) =>
                            updateDraft("enabledModels", {
                              ...draft.enabledModels,
                              [model.name]: checked,
                            })
                          }
                          ariaLabel={`Enable ${model.name}`}
                        />
                      }
                    />
                  ))}
                </SettingsCard>
              </div>
            )}

            {activeNav === "git" && (
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight">Git & PRs</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                  Pull requests, attribution and branches.
                </p>

                <SectionLabel>Pull requests</SectionLabel>
                <SettingsCard>
                  <SettingsRow
                    title="Review provider"
                    description="Where pull request links open on the web and desktop."
                    control={
                      <HextaSelect
                        value={draft.reviewProvider}
                        options={["GitHub", "GitLab", "Bitbucket"]}
                        onChange={(v) => updateDraft("reviewProvider", v)}
                        ariaLabel="Review provider"
                      />
                    }
                  />
                  <SettingsRow
                    title="Pull request links"
                    description="Open them in Hexta or in your default browser."
                    control={
                      <HextaSelect
                        value={draft.prLinks}
                        options={["Inside Hexta", "Default browser"]}
                        onChange={(v) => updateDraft("prLinks", v)}
                        ariaLabel="Pull request links"
                      />
                    }
                  />
                </SettingsCard>

                <SectionLabel>Attribution</SectionLabel>
                <SettingsCard>
                  <SettingsRow
                    title="Commit attribution"
                    description="Add a Co-Authored-By trailer when an agent creates commits."
                    control={
                      <HextaSwitch
                        checked={draft.commitAttribution}
                        onChange={(v) => updateDraft("commitAttribution", v)}
                        ariaLabel="Commit attribution"
                      />
                    }
                  />
                  <SettingsRow
                    title="Open new PRs as draft"
                    description="Keep agent-generated pull requests in draft until reviewed."
                    control={
                      <HextaSwitch
                        checked={draft.autoDraftPr}
                        onChange={(v) => updateDraft("autoDraftPr", v)}
                        ariaLabel="Open new PRs as draft"
                      />
                    }
                  />
                </SettingsCard>
              </div>
            )}

            {activeNav === "worktrees" && (
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight">Worktrees</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                  Isolated Git directories for parallel agent runs.
                </p>
                <SettingsCard className="mt-5">
                  <SettingsRow
                    title="Create worktree per parallel agent"
                    description="Avoid branch conflicts when running multiple tasks at once."
                    control={
                      <HextaSwitch
                        checked={draft.autoCreateWorktree}
                        onChange={(v) => updateDraft("autoCreateWorktree", v)}
                        ariaLabel="Create worktree per parallel agent"
                      />
                    }
                  />
                  <SettingsRow
                    title="Prune merged worktrees"
                    description="Remove temporary folders automatically after a branch merges."
                    control={
                      <HextaSwitch
                        checked={draft.pruneMergedWorktrees}
                        onChange={(v) => updateDraft("pruneMergedWorktrees", v)}
                        ariaLabel="Prune merged worktrees"
                      />
                    }
                  />
                  <SettingsRow
                    title="Base directory"
                    description="Relative to the repository root."
                    control={
                      <input
                        type="text"
                        value={draft.worktreeBase}
                        onChange={(e) => updateDraft("worktreeBase", e.target.value)}
                        aria-label="Worktree base directory"
                        className="h-[34px] w-[190px] rounded-lg border border-border/80 bg-background px-3 font-mono text-[12.5px] focus:border-foreground/30 focus:outline-none"
                      />
                    }
                  />
                </SettingsCard>
              </div>
            )}

            {activeNav === "browser" && (
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight">Browser & network</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                  Local preview access and proxy routing.
                </p>
                <SettingsCard className="mt-5">
                  <SettingsRow
                    title="Allow localhost preview"
                    description="Let agents inspect dev servers running on 127.0.0.1."
                    control={
                      <HextaSwitch
                        checked={draft.allowLocalhostPreview}
                        onChange={(v) => updateDraft("allowLocalhostPreview", v)}
                        ariaLabel="Allow localhost preview"
                      />
                    }
                  />
                  <SettingsRow
                    title="Network proxy"
                    description="Choose how outbound model requests connect."
                    control={
                      <HextaSelect
                        value={draft.proxyMode}
                        options={["System proxy", "Direct", "Custom PAC"]}
                        onChange={(v) => updateDraft("proxyMode", v)}
                        ariaLabel="Network proxy"
                      />
                    }
                  />
                </SettingsCard>
              </div>
            )}

            {activeNav === "tab" && (
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight">Tab completions</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                  Inline multi-line suggestions as you type.
                </p>
                <SettingsCard className="mt-5">
                  <SettingsRow
                    title="Enable Tab completions"
                    description="Predict next edits across open buffers."
                    control={
                      <HextaSwitch
                        checked={draft.tabEnabled}
                        onChange={(v) => updateDraft("tabEnabled", v)}
                        ariaLabel="Enable Tab completions"
                      />
                    }
                  />
                  <SettingsRow
                    title="Suggest inside comments"
                    description="Show inline completions in Markdown and code comments."
                    control={
                      <HextaSwitch
                        checked={draft.tabInComments}
                        onChange={(v) => updateDraft("tabInComments", v)}
                        ariaLabel="Suggest inside comments"
                      />
                    }
                  />
                  <SettingsRow
                    title="Trigger delay"
                    description="Wait time after your last keystroke."
                    control={
                      <HextaSelect
                        value={draft.tabDelay}
                        options={["Instant (40ms)", "Balanced (120ms)", "Relaxed (260ms)"]}
                        onChange={(v) => updateDraft("tabDelay", v)}
                        ariaLabel="Trigger delay"
                      />
                    }
                  />
                </SettingsCard>
              </div>
            )}

            {activeNav === "intelligence" && (
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight">Code intelligence</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                  Repository indexing and symbol navigation.
                </p>
                <SettingsCard className="mt-5">
                  <SettingsRow
                    title="Automatic indexing"
                    description="Keep symbol graphs synced as files change."
                    control={
                      <HextaSwitch
                        checked={draft.autoIndexRepo}
                        onChange={(v) => updateDraft("autoIndexRepo", v)}
                        ariaLabel="Automatic indexing"
                      />
                    }
                  />
                  <SettingsRow
                    title="Semantic search"
                    description="Allow natural-language queries across the workspace."
                    control={
                      <HextaSwitch
                        checked={draft.semanticSearch}
                        onChange={(v) => updateDraft("semanticSearch", v)}
                        ariaLabel="Semantic search"
                      />
                    }
                  />
                </SettingsCard>
              </div>
            )}

            {activeNav === "beta" && (
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight">Beta</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">
                  Opt in to early features still under active iteration.
                </p>
                <SettingsCard className="mt-5">
                  <SettingsRow
                    title="Multi-repository orchestration"
                    description="Coordinate a single agent plan across linked repositories."
                    control={
                      <HextaSwitch
                        checked={draft.betaMultiRepo}
                        onChange={(v) => updateDraft("betaMultiRepo", v)}
                        ariaLabel="Multi-repository orchestration"
                      />
                    }
                  />
                  <SettingsRow
                    title="Voice dictation"
                    description="Hold space in the prompt bar to speak instructions."
                    control={
                      <HextaSwitch
                        checked={draft.betaVoiceMode}
                        onChange={(v) => updateDraft("betaVoiceMode", v)}
                        ariaLabel="Voice dictation"
                      />
                    }
                  />
                </SettingsCard>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Floating Unsaved Changes Save Bar (in-frame absolute) */}
      <AnimatePresence>
        {isDirty && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-border bg-background/95 px-4 py-2.5 shadow-lg backdrop-blur-md"
          >
            <span className="size-2 rounded-full bg-amber-500" />
            <span className="text-[13px] font-medium text-foreground">
              You have unsaved changes
            </span>
            <div className="ml-2 flex items-center gap-1.5">
              <button
                type="button"
                disabled={saving}
                onClick={handleReset}
                className="cursor-pointer rounded-lg px-2.5 py-1 text-[12.5px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                Reset
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1 text-[12.5px] font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-70 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                {saving && <Loader2 className="size-3 animate-spin" />}
                <span>{saving ? "Saving…" : "Save changes"}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle in-frame toast */}
      <AnimatePresence>
        {toastMsg && !isDirty && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            className="absolute bottom-4 right-5 z-30 flex items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2 text-[12.5px] font-medium text-foreground shadow-md"
          >
            <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
