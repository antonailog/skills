// 来源：https://reui.io/docs/timeline （keenthemes/reui） · 许可证：MIT
// 移植：完整保留 ReUI Timeline 原语（@base-ui/react merge-props + use-render）及三套官方配方（c-timeline-4 Git 活动流、c-timeline-11 用户头像动态流、c-timeline-12 水平版本里程碑）；IconPlaceholder 替换为 lucide-react 同名图标，头像使用离线 SVG data URI 防外链失效，并允许点击步骤实时切换 activeStep 体验三态连接线。
import { useState } from "react"
import {
  CheckIcon,
  CircleIcon,
  GitCompareArrowsIcon,
  GitForkIcon,
  GitMergeIcon,
  GitPullRequestArrowIcon,
  PlayIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar"

import {
  Timeline,
  TimelineContent,
  TimelineDate,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from "./timeline"

const VARIANTS = [
  { key: "git", label: "Git 活动流" },
  { key: "avatar", label: "头像动态流" },
  { key: "milestones", label: "水平里程碑" },
] as const

type VariantKey = (typeof VARIANTS)[number]["key"]

function avatarSvg(bg1: string, bg2: string, skin: string, hair: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><circle cx="40" cy="31" r="14" fill="${skin}"/><path d="M26 29c0-9 6-15 14-15s14 6 14 15c-3-4-7-6-14-6s-11 2-14 6z" fill="${hair}"/><path d="M16 74c3-14 13-22 24-22s21 8 24 22z" fill="${skin}" opacity="0.92"/></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const GIT_ACTIVITY = [
  {
    id: 1,
    date: "15 minutes ago",
    title: "Forked Repository",
    description:
      "Forked the repository to create a new branch for development.",
    icon: <GitForkIcon className="size-3.5" />,
  },
  {
    id: 2,
    date: "10 minutes ago",
    title: "Pull Request Submitted",
    description:
      "Submitted PR #342 with new feature implementation. Waiting for code review.",
    icon: <GitPullRequestArrowIcon className="size-3.5" />,
  },
  {
    id: 3,
    date: "5 minutes ago",
    title: "Comparing Branches",
    description:
      "Received comments on PR. Minor adjustments needed in error handling.",
    icon: <GitCompareArrowsIcon className="size-3.5" />,
  },
  {
    id: 4,
    date: "Just now",
    title: "Merged Branch",
    description:
      "Merged the feature branch into the main branch. Ready for deployment.",
    icon: <GitMergeIcon className="size-3.5" />,
  },
]

const ACTIVITIES = [
  {
    id: 1,
    user: "Alex Johnson",
    avatar: avatarSvg("#38bdf8", "#6366f1", "#f0f9ff", "#1e293b"),
    action: "pushed 3 commits to",
    target: "main",
    date: "5 minutes ago",
  },
  {
    id: 2,
    user: "Sarah Chen",
    avatar: avatarSvg("#f472b6", "#fb923c", "#fff5eb", "#3b1d2a"),
    action: "opened pull request",
    target: "#284 — Add dark mode",
    date: "20 minutes ago",
  },
  {
    id: 3,
    user: "David Kim",
    avatar: avatarSvg("#34d399", "#0d9488", "#ecfdf5", "#134e4a"),
    action: "commented on",
    target: "Issue #142",
    date: "1 hour ago",
  },
  {
    id: 4,
    user: "Emma Wilson",
    avatar: avatarSvg("#fbbf24", "#f97316", "#fffbeb", "#451a03"),
    action: "deployed to",
    target: "production",
    date: "2 hours ago",
  },
  {
    id: 5,
    user: "Michael Rodriguez",
    avatar: avatarSvg("#a78bfa", "#ec4899", "#fdf4ff", "#3b0764"),
    action: "merged branch",
    target: "feat/notifications",
    date: "3 hours ago",
  },
]

const RELEASES = [
  {
    id: 1,
    version: "v1.0",
    date: "Jan 2025",
    title: "Initial Release",
  },
  {
    id: 2,
    version: "v1.1",
    date: "Mar 2025",
    title: "Bug Fixes",
  },
  {
    id: 3,
    version: "v2.0",
    date: "Jun 2025",
    title: "Major Update",
  },
  {
    id: 4,
    version: "v2.1",
    date: "Sep 2025",
    title: "Improvements",
  },
]

function GitActivityTimeline() {
  const [step, setStep] = useState(3)

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Timeline value={step} onValueChange={setStep} className="w-full">
        {GIT_ACTIVITY.map((item) => (
          <TimelineItem
            key={item.id}
            step={item.id}
            onClick={() => setStep(item.id)}
            className="cursor-pointer group-data-[orientation=vertical]/timeline:ms-10"
          >
            <TimelineHeader>
              <TimelineSeparator className="group-data-[orientation=vertical]/timeline:-left-7 group-data-[orientation=vertical]/timeline:h-[calc(100%-1.5rem-0.25rem)] group-data-[orientation=vertical]/timeline:translate-y-6.5" />
              <TimelineTitle className="mt-0.5 text-foreground">
                {item.title}
              </TimelineTitle>
              <TimelineIndicator className="bg-primary/10 text-muted-foreground group-data-completed/timeline-item:bg-primary group-data-completed/timeline-item:text-primary-foreground flex size-6 items-center justify-center border-none transition-colors group-data-[orientation=vertical]/timeline:-left-7">
                {item.icon}
              </TimelineIndicator>
            </TimelineHeader>
            <TimelineContent>
              {item.description}
              <TimelineDate className="mt-2 mb-0">{item.date}</TimelineDate>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
      <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
        <span>点击节点可切换进度（当前第 {step}/4 步）</span>
        <div className="flex gap-1.5">
          <button
            type="button"
            disabled={step <= 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="cursor-pointer rounded-md border border-border px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            上一步
          </button>
          <button
            type="button"
            disabled={step >= 4}
            onClick={() => setStep((s) => Math.min(4, s + 1))}
            className="cursor-pointer rounded-md border border-border px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            下一步
          </button>
        </div>
      </div>
    </div>
  )
}

function AvatarActivityTimeline() {
  return (
    <div className="w-full max-w-md">
      <Timeline defaultValue={5}>
        {ACTIVITIES.map((activity) => (
          <TimelineItem
            key={activity.id}
            step={activity.id}
            className="group-data-[orientation=vertical]/timeline:ms-10"
          >
            <TimelineHeader>
              <TimelineSeparator className="bg-input! group-data-[orientation=vertical]/timeline:top-2 group-data-[orientation=vertical]/timeline:-left-8 group-data-[orientation=vertical]/timeline:h-[calc(100%-2.5rem)] group-data-[orientation=vertical]/timeline:translate-y-7" />
              <TimelineIndicator className="size-8 overflow-hidden rounded-full border-none group-data-[orientation=vertical]/timeline:-left-8">
                <Avatar className="size-8">
                  <AvatarImage src={activity.avatar} alt={activity.user} />
                  <AvatarFallback className="text-[10px]">
                    {activity.user
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
              </TimelineIndicator>
            </TimelineHeader>
            <TimelineContent>
              <p className="text-sm text-foreground">
                <span className="font-medium">{activity.user}</span>{" "}
                <span className="text-muted-foreground">{activity.action}</span>{" "}
                <span className="font-medium">{activity.target}</span>
              </p>
              <TimelineDate className="mt-0.5 mb-0">
                {activity.date}
              </TimelineDate>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>
    </div>
  )
}

function CompactMilestonesTimeline() {
  const [current, setCurrent] = useState(3)

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <Timeline
        value={current}
        onValueChange={setCurrent}
        orientation="horizontal"
        className="w-full"
      >
        {RELEASES.map((release) => {
          const status =
            release.id < current
              ? "released"
              : release.id === current
                ? "current"
                : "upcoming"

          return (
            <TimelineItem
              key={release.id}
              step={release.id}
              onClick={() => setCurrent(release.id)}
              className="cursor-pointer"
            >
              <TimelineHeader>
                <TimelineSeparator
                  className={cn(
                    "group-data-[orientation=horizontal]/timeline:-top-6 group-data-[orientation=horizontal]/timeline:left-2.5 group-data-[orientation=horizontal]/timeline:w-[calc(100%-2.25rem)] transition-colors",
                    release.id >= current && "bg-input!"
                  )}
                />
                <TimelineDate>{release.date}</TimelineDate>
                <TimelineTitle className="flex items-center gap-1.5 text-foreground">
                  {release.version}
                  {status === "current" && (
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium leading-none text-primary">
                      Current
                    </span>
                  )}
                </TimelineTitle>
                <TimelineIndicator
                  className={cn(
                    "flex size-6 items-center justify-center border-none transition-colors",
                    status === "released" && "bg-emerald-500 text-white",
                    status === "current" &&
                      "bg-primary text-primary-foreground",
                    status === "upcoming" && "bg-muted text-muted-foreground"
                  )}
                >
                  {status === "released" ? (
                    <CheckIcon className="size-3.5" />
                  ) : status === "current" ? (
                    <PlayIcon className="size-3" />
                  ) : (
                    <CircleIcon className="size-3" />
                  )}
                </TimelineIndicator>
              </TimelineHeader>
              <TimelineContent className="text-xs">
                {release.title}
              </TimelineContent>
            </TimelineItem>
          )
        })}
      </Timeline>
      <p className="border-t border-border pt-3 text-center text-xs text-muted-foreground">
        点击任意版本里程碑切换当前阶段（已完成 · 当前 · 待发布）
      </p>
    </div>
  )
}

export default function ReuiTimelineDemo() {
  const [variant, setVariant] = useState<VariantKey>("git")

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="flex w-full justify-center rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-xs">
        {variant === "git" && <GitActivityTimeline />}
        {variant === "avatar" && <AvatarActivityTimeline />}
        {variant === "milestones" && <CompactMilestonesTimeline />}
      </div>
    </div>
  )
}
