// 来源：https://v3.shadcn.com/examples/mail（shadcn-ui/ui v3 examples/mail + v4 ui/resizable），许可证 MIT
// 移植：还原 shadcn/ui 官方三栏可调宽邮箱外壳——左栏账号切换与文件夹导航（往左拖过阈值自动磁吸折为 50px 图标轨，悬停出 Tooltip）、中栏 All/Unread 切换与实时搜索列表、右栏操作条 + 详情 + 回复框。
// 本工程未安装 react-resizable-panels / jotai / date-fns，分屏拖拽与磁吸折叠由本地指针拖拽状态实现（支持键盘微调与双击折叠），状态与日期格式化改用原生 React state / Intl。
import * as React from "react"
import {
  AlertCircle,
  Archive,
  ArchiveX,
  Clock,
  File,
  Forward,
  GripVertical,
  Inbox,
  MessagesSquare,
  MoreVertical,
  Reply,
  ReplyAll,
  Search,
  Send,
  ShoppingCart,
  Trash2,
  Users2,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
import { Avatar, AvatarFallback } from "@/ui/avatar"
import { Badge } from "@/ui/badge"
import { Button, buttonVariants } from "@/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu"
import { Input } from "@/ui/input"
import { Label } from "@/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select"
import { Separator } from "@/ui/separator"
import { Switch } from "@/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs"
import { Textarea } from "@/ui/textarea"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip"

interface MailItem {
  id: string
  name: string
  email: string
  subject: string
  text: string
  date: string
  read: boolean
  labels: string[]
  folder: string
}

const INITIAL_MAILS: MailItem[] = [
  {
    id: "6c84fb90",
    name: "William Smith",
    email: "williamsmith@example.com",
    subject: "Meeting Tomorrow",
    text: "Hi, let's have a meeting tomorrow to discuss the project. I've been reviewing the project details and have some ideas I'd like to share. It's crucial that we align on our next steps to ensure the project's success.\n\nPlease come prepared with any questions or insights you may have. Looking forward to our meeting!\n\nBest regards, William",
    date: "2023-10-22T09:00:00",
    read: true,
    labels: ["meeting", "work", "important"],
    folder: "Inbox",
  },
  {
    id: "110e8400",
    name: "Alice Smith",
    email: "alicesmith@example.com",
    subject: "Re: Project Update",
    text: "Thank you for the project update. It looks great! I've gone through the report, and the progress is impressive. The team has done a fantastic job, and I appreciate the hard work everyone has put in.\n\nI have a few minor suggestions that I'll include in the attached document.\n\nLet's discuss these during our next meeting. Keep up the excellent work!\n\nBest regards, Alice",
    date: "2023-10-22T10:30:00",
    read: true,
    labels: ["work", "important"],
    folder: "Inbox",
  },
  {
    id: "3e7c3f6d",
    name: "Bob Johnson",
    email: "bobjohnson@example.com",
    subject: "Weekend Plans",
    text: "Any plans for the weekend? I was thinking of going hiking in the nearby mountains. It's been a while since we had some outdoor fun.\n\nIf you're interested, let me know, and we can plan the details. It'll be a great way to unwind and enjoy nature.\n\nLooking forward to your response!\n\nBest, Bob",
    date: "2023-04-10T11:45:00",
    read: true,
    labels: ["personal"],
    folder: "Inbox",
  },
  {
    id: "61c35085",
    name: "Emily Davis",
    email: "emilydavis@example.com",
    subject: "Re: Question about Budget",
    text: "I have a question about the budget for the upcoming project. It seems like there's a discrepancy in the allocation of resources.\n\nI've reviewed the budget report and identified a few areas where we might be able to optimize our spending without compromising the project's quality.\n\nI've attached a detailed analysis for your reference. Let's discuss this further in our next meeting.\n\nThanks, Emily",
    date: "2023-03-25T13:15:00",
    read: false,
    labels: ["work", "budget"],
    folder: "Inbox",
  },
  {
    id: "8f7b5db9",
    name: "Michael Wilson",
    email: "michaelwilson@example.com",
    subject: "Important Announcement",
    text: "I have an important announcement to make during our team meeting. It pertains to a strategic shift in our approach to the upcoming product launch. We've received valuable feedback from our beta testers, and I believe it's time to make some adjustments to better meet our customers' needs.\n\nThis change is crucial to our success, and I look forward to discussing it with the team.\n\nRegards, Michael",
    date: "2023-03-10T15:00:00",
    read: false,
    labels: ["meeting", "work", "important"],
    folder: "Inbox",
  },
  {
    id: "1f0f2c02",
    name: "Sarah Brown",
    email: "sarahbrown@example.com",
    subject: "Re: Feedback on Proposal",
    text: "Thank you for your feedback on the proposal. It looks great! I'm pleased to hear that you found it promising. The team worked diligently to address all the key points you raised, and I believe we now have a strong foundation for the project.\n\nBest regards, Sarah",
    date: "2023-02-15T16:30:00",
    read: true,
    labels: ["work"],
    folder: "Inbox",
  },
  {
    id: "17c0a96d",
    name: "David Lee",
    email: "davidlee@example.com",
    subject: "New Project Idea",
    text: "I have an exciting new project idea to discuss with you. It involves expanding our services to target a niche market that has shown considerable growth in recent months.\n\nLet's set up a meeting to dive into the details.\n\nBest regards, David",
    date: "2023-01-28T17:45:00",
    read: false,
    labels: ["meeting", "work", "important"],
    folder: "Inbox",
  },
]

const ACCOUNTS = [
  {
    label: "Alicia Koch",
    email: "alicia@example.com",
    icon: (
      <svg role="img" viewBox="0 0 24 24" className="size-4 shrink-0">
        <path d="M24 22.525H0l12-21.05 12 21.05z" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "Alicia Gmail",
    email: "alicia@gmail.com",
    icon: (
      <svg role="img" viewBox="0 0 24 24" className="size-4 shrink-0">
        <path
          d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "Alicia iCloud",
    email: "alicia@me.com",
    icon: (
      <svg role="img" viewBox="0 0 24 24" className="size-4 shrink-0">
        <path
          d="M13.762 4.29a6.51 6.51 0 0 0-5.669 3.332 3.571 3.571 0 0 0-1.558-.36 3.571 3.571 0 0 0-3.516 3A4.918 4.918 0 0 0 0 14.796a4.918 4.918 0 0 0 4.92 4.914 4.93 4.93 0 0 0 .617-.045h14.42c2.305-.272 4.041-2.258 4.043-4.589v-.009a4.594 4.594 0 0 0-3.727-4.508 6.51 6.51 0 0 0-6.511-6.27z"
          fill="currentColor"
        />
      </svg>
    ),
  },
]

const PRIMARY_LINKS: { title: string; label: string; icon: LucideIcon }[] = [
  { title: "Inbox", label: "128", icon: Inbox },
  { title: "Drafts", label: "9", icon: File },
  { title: "Sent", label: "", icon: Send },
  { title: "Junk", label: "23", icon: ArchiveX },
  { title: "Trash", label: "", icon: Trash2 },
  { title: "Archive", label: "", icon: Archive },
]

const CATEGORY_LINKS: { title: string; label: string; icon: LucideIcon }[] = [
  { title: "Social", label: "972", icon: Users2 },
  { title: "Updates", label: "342", icon: AlertCircle },
  { title: "Forums", label: "128", icon: MessagesSquare },
  { title: "Shopping", label: "8", icon: ShoppingCart },
  { title: "Promotions", label: "21", icon: Archive },
]

const PRESETS = [
  { key: "expanded", label: "默认三栏 (20 / 32 / 48)" },
  { key: "collapsed", label: "左栏折叠为图标轨 (50px)" },
] as const

function formatRelativeDate(iso: string) {
  const date = new Date(iso)
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function formatFullDate(iso: string) {
  const date = new Date(iso)
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

function getBadgeVariant(
  label: string
): React.ComponentProps<typeof Badge>["variant"] {
  if (label.toLowerCase() === "work") return "default"
  if (label.toLowerCase() === "personal") return "outline"
  return "secondary"
}

function NavList({
  links,
  isCollapsed,
  activeFolder,
  onSelect,
}: {
  links: { title: string; label: string; icon: LucideIcon }[]
  isCollapsed: boolean
  activeFolder: string
  onSelect: (title: string) => void
}) {
  return (
    <div
      data-collapsed={isCollapsed}
      className="group flex flex-col gap-4 py-2"
    >
      <nav
        className={cn(
          "grid gap-1 px-2",
          isCollapsed && "justify-center px-2"
        )}
      >
        {links.map((link) => {
          const active = activeFolder === link.title
          const variant = active ? "default" : "ghost"
          const Icon = link.icon

          if (isCollapsed) {
            return (
              <Tooltip key={link.title} delayDuration={0}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => onSelect(link.title)}
                    className={cn(
                      buttonVariants({ variant, size: "icon" }),
                      "size-9 cursor-pointer",
                      active &&
                        "dark:bg-muted dark:text-white dark:hover:bg-muted"
                    )}
                  >
                    <Icon className="size-4" />
                    <span className="sr-only">{link.title}</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  className="flex items-center gap-4"
                >
                  {link.title}
                  {link.label && (
                    <span className="ml-auto text-muted-foreground">
                      {link.label}
                    </span>
                  )}
                </TooltipContent>
              </Tooltip>
            )
          }

          return (
            <button
              key={link.title}
              type="button"
              onClick={() => onSelect(link.title)}
              className={cn(
                buttonVariants({ variant, size: "sm" }),
                "cursor-pointer justify-start",
                active &&
                  "dark:bg-muted dark:text-white dark:hover:bg-muted"
              )}
            >
              <Icon className="mr-2 size-4 shrink-0" />
              <span className="truncate">{link.title}</span>
              {link.label && (
                <span
                  className={cn(
                    "ml-auto text-xs tabular-nums",
                    active && "text-primary-foreground dark:text-white"
                  )}
                >
                  {link.label}
                </span>
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

export default function Demo() {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [mails, setMails] = React.useState<MailItem[]>(INITIAL_MAILS)
  const [selectedId, setSelectedId] = React.useState<string>(INITIAL_MAILS[0].id)
  const [activeFolder, setActiveFolder] = React.useState<string>("Inbox")
  const [selectedAccount, setSelectedAccount] = React.useState(ACCOUNTS[0].email)
  const [search, setSearch] = React.useState("")
  const [replyText, setReplyText] = React.useState("")
  const [muted, setMuted] = React.useState(false)
  const [sentNotice, setSentNotice] = React.useState<string | null>(null)

  // Resizable state: leftPct (when expanded) + midPct, right fills remaining
  const [isCollapsed, setIsCollapsed] = React.useState(false)
  const [leftPct, setLeftPct] = React.useState(20)
  const [midPct, setMidPct] = React.useState(32)
  const [draggingHandle, setDraggingHandle] = React.useState<1 | 2 | null>(null)

  const handlePreset = (key: string) => {
    if (key === "collapsed") {
      setIsCollapsed(true)
    } else {
      setIsCollapsed(false)
      setLeftPct(20)
      setMidPct(32)
    }
  }

  const startDrag = (handle: 1 | 2, e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setDraggingHandle(handle)

    const onMove = (ev: PointerEvent) => {
      const relX = ev.clientX - rect.left
      const pct = (relX / rect.width) * 100

      if (handle === 1) {
        // Snap-collapse when dragged below 10.5% or < 120px
        if (relX < 115 || pct < 10.5) {
          setIsCollapsed(true)
        } else {
          setIsCollapsed(false)
          const clampedLeft = Math.min(26, Math.max(14, pct))
          setLeftPct(clampedLeft)
        }
      } else {
        const effectiveLeftPx = isCollapsed ? 52 : (leftPct / 100) * rect.width
        const newMidPct = ((relX - effectiveLeftPx) / rect.width) * 100
        const maxMid = 100 - (isCollapsed ? (52 / rect.width) * 100 : leftPct) - 28
        setMidPct(Math.min(maxMid, Math.max(24, newMidPct)))
      }
    }

    const onUp = () => {
      setDraggingHandle(null)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
    }

    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
  }

  const filteredMails = mails.filter((item) => {
    if (activeFolder === "Inbox" && item.folder !== "Inbox") return false
    if (activeFolder === "Trash" && item.folder !== "Trash") return false
    if (activeFolder === "Archive" && item.folder !== "Archive") return false
    if (
      search.trim() &&
      !`${item.name} ${item.subject} ${item.text}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ) {
      return false
    }
    return true
  })

  const selectedMail =
    mails.find((item) => item.id === selectedId) ?? filteredMails[0] ?? null

  const moveMail = (id: string, folder: string) => {
    setMails((prev) =>
      prev.map((m) => (m.id === id ? { ...m, folder } : m))
    )
    const remaining = filteredMails.filter((m) => m.id !== id)
    setSelectedId(remaining[0]?.id ?? "")
  }

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault()
    if (!replyText.trim() || !selectedMail) return
    setSentNotice(`Reply sent to ${selectedMail.name}`)
    setReplyText("")
    window.setTimeout(() => setSentNotice(null), 2200)
  }

  const currentAccount =
    ACCOUNTS.find((a) => a.email === selectedAccount) ?? ACCOUNTS[0]

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={PRESETS}
          value={isCollapsed ? "collapsed" : "expanded"}
          onChange={handlePreset}
        />
        <span className="text-xs text-muted-foreground">
          拖左分隔条至左侧阈值自动磁吸折叠 · 双击分隔条切换折叠
        </span>
      </div>

      <div
        ref={containerRef}
        className={cn(
          "relative flex h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground",
          draggingHandle && "select-none"
        )}
      >
        {/* Left Navigation Pane */}
        <div
          style={{
            width: isCollapsed ? 52 : `${leftPct}%`,
          }}
          className={cn(
            "flex h-full shrink-0 flex-col overflow-y-auto",
            !draggingHandle && "transition-[width] duration-200 ease-in-out"
          )}
        >
          <div
            className={cn(
              "flex h-[52px] shrink-0 items-center justify-center",
              isCollapsed ? "px-0" : "px-2"
            )}
          >
            <Select value={selectedAccount} onValueChange={setSelectedAccount}>
              <SelectTrigger
                aria-label="Select account"
                className={cn(
                  "flex items-center gap-2 [&>span]:line-clamp-1 [&>span]:flex [&>span]:w-full [&>span]:items-center [&>span]:gap-1.5 [&>span]:truncate",
                  isCollapsed
                    ? "size-9 justify-center p-0 [&>span]:w-auto [&>svg:last-child]:hidden"
                    : "w-full"
                )}
              >
                <SelectValue>
                  {currentAccount.icon}
                  {!isCollapsed && (
                    <span className="ml-1 truncate">{currentAccount.label}</span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {ACCOUNTS.map((account) => (
                  <SelectItem key={account.email} value={account.email}>
                    <div className="flex items-center gap-2.5">
                      {account.icon}
                      <span>{account.email}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Separator />
          <NavList
            isCollapsed={isCollapsed}
            links={PRIMARY_LINKS}
            activeFolder={activeFolder}
            onSelect={setActiveFolder}
          />
          <Separator />
          <NavList
            isCollapsed={isCollapsed}
            links={CATEGORY_LINKS}
            activeFolder={activeFolder}
            onSelect={setActiveFolder}
          />
        </div>

        {/* Handle 1 */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize navigation pane"
          tabIndex={0}
          onPointerDown={(e) => startDrag(1, e)}
          onDoubleClick={() => setIsCollapsed((c) => !c)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              if (leftPct <= 15) setIsCollapsed(true)
              else setLeftPct((p) => Math.max(14, p - 2))
            } else if (e.key === "ArrowRight") {
              if (isCollapsed) {
                setIsCollapsed(false)
                setLeftPct(18)
              } else {
                setLeftPct((p) => Math.min(26, p + 2))
              }
            }
          }}
          className={cn(
            "relative flex w-px shrink-0 cursor-col-resize items-center justify-center bg-border transition-colors hover:bg-primary/40 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none",
            draggingHandle === 1 && "bg-primary/60"
          )}
        >
          <div className="z-10 flex h-4 w-3 items-center justify-center rounded-xs border bg-border">
            <GripVertical className="size-2.5" />
          </div>
        </div>

        {/* Middle Mail List Pane */}
        <div
          style={{ width: `${midPct}%` }}
          className="flex h-full min-w-[240px] shrink-0 flex-col overflow-hidden"
        >
          <Tabs
            defaultValue="all"
            className="flex h-full min-h-0 flex-col gap-0"
          >
            <div className="flex h-[52px] shrink-0 items-center px-4">
              <h1 className="text-lg font-bold">{activeFolder}</h1>
              <TabsList className="ml-auto">
                <TabsTrigger value="all">All mail</TabsTrigger>
                <TabsTrigger value="unread">Unread</TabsTrigger>
              </TabsList>
            </div>
            <Separator />
            <div className="shrink-0 p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <TabsContent
              value="all"
              className="m-0 min-h-0 flex-1 overflow-y-auto"
            >
              <div className="flex flex-col gap-2 px-3 pb-3">
                {filteredMails.length > 0 ? (
                  filteredMails.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id)
                        setMails((prev) =>
                          prev.map((m) =>
                            m.id === item.id ? { ...m, read: true } : m
                          )
                        )
                      }}
                      className={cn(
                        "flex cursor-pointer flex-col items-start gap-2 rounded-lg border p-3 text-left text-sm transition-all hover:bg-accent",
                        selectedMail?.id === item.id && "bg-muted"
                      )}
                    >
                      <div className="flex w-full flex-col gap-1">
                        <div className="flex items-center">
                          <div className="flex items-center gap-2">
                            <div className="font-semibold">{item.name}</div>
                            {!item.read && (
                              <span className="flex size-2 rounded-full bg-blue-600" />
                            )}
                          </div>
                          <div
                            className={cn(
                              "ml-auto text-xs",
                              selectedMail?.id === item.id
                                ? "text-foreground"
                                : "text-muted-foreground"
                            )}
                          >
                            {formatRelativeDate(item.date)}
                          </div>
                        </div>
                        <div className="text-xs font-medium">
                          {item.subject}
                        </div>
                      </div>
                      <div className="line-clamp-2 text-xs text-muted-foreground">
                        {item.text}
                      </div>
                      {item.labels.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.labels.map((label) => (
                            <Badge
                              key={label}
                              variant={getBadgeVariant(label)}
                              className="text-[11px]"
                            >
                              {label}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </button>
                  ))
                ) : (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    No messages in {activeFolder}.
                  </p>
                )}
              </div>
            </TabsContent>
            <TabsContent
              value="unread"
              className="m-0 min-h-0 flex-1 overflow-y-auto"
            >
              <div className="flex flex-col gap-2 px-3 pb-3">
                {filteredMails.filter((m) => !m.read).length > 0 ? (
                  filteredMails
                    .filter((m) => !m.read)
                    .map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(item.id)
                          setMails((prev) =>
                            prev.map((m) =>
                              m.id === item.id ? { ...m, read: true } : m
                            )
                          )
                        }}
                        className={cn(
                          "flex cursor-pointer flex-col items-start gap-2 rounded-lg border p-3 text-left text-sm transition-all hover:bg-accent",
                          selectedMail?.id === item.id && "bg-muted"
                        )}
                      >
                        <div className="flex w-full items-center">
                          <div className="flex items-center gap-2 font-semibold">
                            {item.name}
                            <span className="flex size-2 rounded-full bg-blue-600" />
                          </div>
                          <div className="ml-auto text-xs text-muted-foreground">
                            {formatRelativeDate(item.date)}
                          </div>
                        </div>
                        <div className="text-xs font-medium">{item.subject}</div>
                        <div className="line-clamp-2 text-xs text-muted-foreground">
                          {item.text}
                        </div>
                      </button>
                    ))
                ) : (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    All messages read.
                  </p>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Handle 2 */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize message list"
          tabIndex={0}
          onPointerDown={(e) => startDrag(2, e)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setMidPct((p) => Math.max(24, p - 2))
            if (e.key === "ArrowRight") setMidPct((p) => Math.min(52, p + 2))
          }}
          className={cn(
            "relative flex w-px shrink-0 cursor-col-resize items-center justify-center bg-border transition-colors hover:bg-primary/40 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none",
            draggingHandle === 2 && "bg-primary/60"
          )}
        >
          <div className="z-10 flex h-4 w-3 items-center justify-center rounded-xs border bg-border">
            <GripVertical className="size-2.5" />
          </div>
        </div>

        {/* Right Mail Display Pane */}
        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex h-[52px] shrink-0 items-center px-2">
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={!selectedMail}
                    onClick={() =>
                      selectedMail && moveMail(selectedMail.id, "Archive")
                    }
                  >
                    <Archive className="size-4" />
                    <span className="sr-only">Archive</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Archive</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={!selectedMail}
                    onClick={() =>
                      selectedMail && moveMail(selectedMail.id, "Junk")
                    }
                  >
                    <ArchiveX className="size-4" />
                    <span className="sr-only">Move to junk</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Move to junk</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={!selectedMail}
                    onClick={() =>
                      selectedMail && moveMail(selectedMail.id, "Trash")
                    }
                  >
                    <Trash2 className="size-4" />
                    <span className="sr-only">Move to trash</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Move to trash</TooltipContent>
              </Tooltip>
              <Separator
                orientation="vertical"
                className="mx-1 data-[orientation=vertical]:h-5"
              />
              <Popover modal={false}>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" disabled={!selectedMail}>
                    <Clock className="size-4" />
                    <span className="sr-only">Snooze</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-60 p-2">
                  <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                    Snooze until
                  </div>
                  {[
                    ["Later today", "5:00 PM"],
                    ["Tomorrow", "9:00 AM"],
                    ["This weekend", "Sat, 9:00 AM"],
                    ["Next week", "Mon, 9:00 AM"],
                  ].map(([label, time]) => (
                    <Button
                      key={label}
                      variant="ghost"
                      size="sm"
                      className="w-full justify-between font-normal"
                    >
                      <span>{label}</span>
                      <span className="text-xs text-muted-foreground">
                        {time}
                      </span>
                    </Button>
                  ))}
                </PopoverContent>
              </Popover>
            </div>

            <div className="ml-auto flex items-center gap-1">
              <Button variant="ghost" size="icon" disabled={!selectedMail}>
                <Reply className="size-4" />
                <span className="sr-only">Reply</span>
              </Button>
              <Button variant="ghost" size="icon" disabled={!selectedMail}>
                <ReplyAll className="size-4" />
                <span className="sr-only">Reply all</span>
              </Button>
              <Button variant="ghost" size="icon" disabled={!selectedMail}>
                <Forward className="size-4" />
                <span className="sr-only">Forward</span>
              </Button>
              <Separator
                orientation="vertical"
                className="mx-1 data-[orientation=vertical]:h-5"
              />
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" disabled={!selectedMail}>
                    <MoreVertical className="size-4" />
                    <span className="sr-only">More</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onSelect={() => {
                      if (!selectedMail) return
                      setMails((prev) =>
                        prev.map((m) =>
                          m.id === selectedMail.id ? { ...m, read: false } : m
                        )
                      )
                    }}
                  >
                    Mark as unread
                  </DropdownMenuItem>
                  <DropdownMenuItem>Star thread</DropdownMenuItem>
                  <DropdownMenuItem>Add label</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setMuted((v) => !v)}>
                    {muted ? "Unmute thread" : "Mute thread"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <Separator />

          {selectedMail ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-start gap-4 p-4">
                <Avatar>
                  <AvatarFallback className="text-xs font-medium">
                    {selectedMail.name
                      .split(" ")
                      .map((c) => c[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="grid min-w-0 flex-1 gap-0.5 text-sm">
                  <div className="font-semibold">{selectedMail.name}</div>
                  <div className="truncate text-xs">{selectedMail.subject}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                      Reply-To:
                    </span>{" "}
                    {selectedMail.email}
                  </div>
                </div>
                <div className="shrink-0 text-xs text-muted-foreground">
                  {formatFullDate(selectedMail.date)}
                </div>
              </div>
              <Separator />
              <div className="min-h-0 flex-1 overflow-y-auto p-4 text-sm leading-relaxed whitespace-pre-wrap">
                {selectedMail.text}
              </div>
              <Separator />
              <div className="shrink-0 p-3.5">
                <form onSubmit={handleSendReply} className="grid gap-3">
                  <Textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="min-h-[72px] resize-none p-3"
                    placeholder={`Reply ${selectedMail.name}...`}
                  />
                  <div className="flex items-center gap-3">
                    <Label
                      htmlFor="shadcn-mail-mute"
                      className="flex cursor-pointer items-center gap-2 text-xs font-normal"
                    >
                      <Switch
                        id="shadcn-mail-mute"
                        checked={muted}
                        onCheckedChange={setMuted}
                        aria-label="Mute thread"
                      />
                      Mute this thread
                    </Label>
                    {sentNotice && (
                      <span className="text-xs text-emerald-600 dark:text-emerald-400">
                        {sentNotice}
                      </span>
                    )}
                    <Button type="submit" size="sm" className="ml-auto">
                      Send
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-sm text-muted-foreground">
              No message selected
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
