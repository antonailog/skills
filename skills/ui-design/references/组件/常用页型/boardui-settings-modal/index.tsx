// 来源：https://www.boardui.com/zh-hans/components/settings-modal（BoardUI Free Components），许可证 MIT
// 移植：将 createPortal/fixed 遮罩改为 560px 迷你应用框内 absolute inset-0 展示（默认打开，关闭后可点击工作台按钮重新打开以体验缩放+模糊开关动效）；
// 去掉全局 document Escape 监听与挂载自动聚焦；补齐作用域 CSS 变量与 BoardUI 基础原语；保留 WebGL PlanArtFlame 火焰着色器、4 个完整子页与底部 Saved 浮标。
import "./boardui-settings-modal.css"

import { useEffect, useRef, useState } from "react"
import {
  RiBankCardLine,
  RiBookOpenLine,
  RiCheckboxCircleFill,
  RiCloseLine,
  RiCodeBlock,
  RiDatabase2Line,
  RiGitMergeLine,
  RiOrganizationChart,
  RiPaletteLine,
  RiPlugLine,
  RiSchoolLine,
  RiSettings6Line,
  RiSettingsLine,
  RiToolsFill,
} from "@remixicon/react"

import { cn } from "@/lib/utils"
import type { IconComponent } from "./boardui-primitives"
import { SettingsGeneral } from "./settings-general"
import { SettingsProfile } from "./settings-profile"
import { SettingsStorage } from "./settings-storage"
import { SettingsTools } from "./settings-tools"

type SettingsPage = "general" | "profile" | "storage" | "tools"

interface NavEntry {
  label: string
  icon: IconComponent
  page?: SettingsPage
}

const NAV_GROUPS: { label: string; items: NavEntry[] }[] = [
  {
    label: "Settings",
    items: [
      { label: "General", icon: RiSettings6Line, page: "general" },
      { label: "Profile", icon: RiSchoolLine, page: "profile" },
      { label: "Appearance", icon: RiPaletteLine },
      { label: "Billing", icon: RiBankCardLine },
      { label: "Rules and Workflows", icon: RiOrganizationChart },
      { label: "Tools", icon: RiToolsFill, page: "tools" },
      { label: "Storage", icon: RiDatabase2Line, page: "storage" },
    ],
  },
  {
    label: "Desktop app",
    items: [
      { label: "General", icon: RiSettingsLine },
      { label: "Plugins", icon: RiPlugLine },
      { label: "Developer", icon: RiCodeBlock },
    ],
  },
  {
    label: "Customize",
    items: [
      { label: "Skills", icon: RiBookOpenLine },
      { label: "Git", icon: RiGitMergeLine },
    ],
  },
]

const PAGE_TITLES: Record<SettingsPage, string> = {
  general: "General",
  profile: "Profile",
  storage: "Storage",
  tools: "Tools",
}

export default function BoarduiSettingsModalDemo() {
  const [isOpen, setIsOpen] = useState(true)
  const [page, setPage] = useState<SettingsPage>("general")
  const [mounted, setMounted] = useState(true)
  const [visible, setVisible] = useState(true)
  const unmountTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [savedPhase, setSavedPhase] = useState<"hidden" | "shown" | "leaving">(
    "hidden"
  )
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const showSavedToast = () => {
    if (savedTimer.current) clearTimeout(savedTimer.current)
    setSavedPhase("shown")
    savedTimer.current = setTimeout(() => {
      setSavedPhase("leaving")
      savedTimer.current = setTimeout(() => setSavedPhase("hidden"), 220)
    }, 2000)
  }

  const [contentScrolled, setContentScrolled] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      if (unmountTimer.current) clearTimeout(unmountTimer.current)
      setMounted(true)
      requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)))
    } else {
      setVisible(false)
      setSavedPhase("hidden")
      unmountTimer.current = setTimeout(() => setMounted(false), 320)
    }
    return () => {
      if (unmountTimer.current) clearTimeout(unmountTimer.current)
      if (savedTimer.current) clearTimeout(savedTimer.current)
    }
  }, [isOpen])

  const switchPage = (nextPage: SettingsPage) => {
    setPage(nextPage)
    setContentScrolled(false)
    scrollContainerRef.current?.scrollTo({ top: 0 })
  }

  return (
    <div className="boardui-settings-modal-root relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      {/* Underlying workspace shell visible behind backdrop or when modal is closed */}
      <div className="flex h-full w-full items-center justify-center bg-muted/40 p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-sm font-medium text-(--bui-text-primary)">
            BoardUI Workspace
          </p>
          <p className="max-w-xs text-xs text-(--bui-text-secondary)">
            Settings modal closed. Click below to reopen with the scale + blur
            transition.
          </p>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-(--bui-border-button) bg-(--bui-bg-primary) px-4 text-sm font-medium text-(--bui-text-primary) shadow-xs transition-colors hover:bg-(--bui-bg-primary-hover)"
          >
            <RiSettings6Line className="size-4" />
            Open Settings
          </button>
        </div>
      </div>

      {/* Modal layer scoped to the mini-app box */}
      {mounted && (
        <div
          className="absolute inset-0 z-20 flex items-center justify-center p-4"
          role="presentation"
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close settings"
            tabIndex={-1}
            onClick={() => setIsOpen(false)}
            className={cn(
              "absolute inset-0 cursor-default bg-black/55 transition-opacity duration-300 ease-out dark:bg-black/70",
              visible ? "opacity-100" : "opacity-0"
            )}
          />

          {/* Animated wrapper carrying panel + bottom-straddling Saved toast */}
          <div
            className={cn(
              "relative max-w-full",
              "transform-gpu transition-[opacity,transform,filter] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-[opacity,transform,filter]",
              visible
                ? "scale-100 opacity-100 [filter:blur(0)]"
                : "scale-[0.85] opacity-0 blur-[4px]"
            )}
          >
            {/* Panel */}
            <div
              role="dialog"
              aria-modal="false"
              aria-label="Settings"
              className="relative flex h-[520px] w-[871px] max-w-full overflow-clip rounded-3xl border border-(--bui-border-button) bg-(--bui-bg-full) shadow-xl outline-none"
            >
              {/* Nav rail */}
              <nav
                aria-label="Settings sections"
                className="flex w-14 shrink-0 flex-col gap-4 overflow-y-auto border-e border-(--bui-separator) bg-(--bui-bg-secondary) p-2.5 sm:w-48 lg:w-60"
              >
                {NAV_GROUPS.map((group) => (
                  <div
                    key={group.label}
                    className="flex w-full flex-col gap-1 pt-1"
                  >
                    <span className="hidden ps-2 text-[12px] font-medium text-(--bui-text-secondary) sm:block">
                      {group.label}
                    </span>
                    <div className="flex w-full flex-col gap-0.5">
                      {group.items.map((item) => {
                        const selected =
                          item.page !== undefined && item.page === page
                        const navigable = item.page !== undefined
                        return (
                          <button
                            key={`${group.label}:${item.label}`}
                            type="button"
                            aria-label={item.label}
                            title={item.label}
                            aria-current={selected ? "page" : undefined}
                            onClick={
                              item.page
                                ? () => switchPage(item.page!)
                                : undefined
                            }
                            className={cn(
                              "flex w-full items-center gap-2 rounded-[10px] p-2 text-start transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-(--bui-focus-ring)",
                              navigable ? "cursor-pointer" : "cursor-default opacity-70",
                              selected
                                ? "bg-(--bui-bg-secondary-hover)"
                                : navigable
                                  ? "hover:bg-(--bui-bg-secondary-hover)/60"
                                  : ""
                            )}
                          >
                            <item.icon
                              className="size-5 shrink-0 text-(--bui-icon-secondary)"
                              aria-hidden
                            />
                            <span
                              className={cn(
                                "hidden truncate text-[14px] font-medium sm:block",
                                selected
                                  ? "text-(--bui-text-primary)"
                                  : "text-(--bui-text-secondary)"
                              )}
                            >
                              {item.label}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </nav>

              {/* Content pane */}
              <div className="flex min-w-0 flex-1 flex-col">
                <div
                  className={cn(
                    "flex shrink-0 items-center justify-between px-8 pt-7",
                    page === "storage" ? "pb-1.5" : "pb-3"
                  )}
                >
                  <h2 className="text-[20px] leading-7 font-medium text-(--bui-text-primary)">
                    {PAGE_TITLES[page]}
                  </h2>
                  <button
                    type="button"
                    aria-label="Close settings"
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full",
                      "bg-(--bui-bg-tertiary) text-(--bui-icon-secondary)",
                      "transition-colors duration-150 hover:bg-(--bui-bg-tertiary-hover)",
                      "outline-none focus-visible:ring-2 focus-visible:ring-(--bui-focus-ring)"
                    )}
                  >
                    <RiCloseLine className="size-4" aria-hidden />
                  </button>
                </div>

                <div className="relative min-h-0 flex-1">
                  <div
                    ref={scrollContainerRef}
                    className="h-full overflow-y-auto px-8 pb-8"
                    onScroll={(e) =>
                      setContentScrolled(e.currentTarget.scrollTop > 0)
                    }
                  >
                    {page === "profile" ? (
                      <SettingsProfile onSaved={showSavedToast} />
                    ) : page === "storage" ? (
                      <SettingsStorage />
                    ) : page === "tools" ? (
                      <SettingsTools onSaved={showSavedToast} />
                    ) : (
                      <SettingsGeneral onSaved={showSavedToast} />
                    )}
                  </div>
                  {/* Progressive top fade on scroll */}
                  <div
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute inset-x-0 top-0 h-10 bg-linear-to-b from-(--bui-bg-primary) to-transparent",
                      "transition-opacity duration-200 ease-out",
                      contentScrolled ? "opacity-100" : "opacity-0"
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Saved toast straddling bottom edge */}
            <div
              aria-live="polite"
              className={cn(
                "pointer-events-none absolute bottom-0 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1",
                "rounded-full border border-(--bui-border-button) bg-(--bui-bg-primary) py-1 pe-2.5 ps-1.5 [box-shadow:var(--bui-shadow-dropdown)]",
                "transition-[opacity,transform,filter] duration-200 ease-out",
                savedPhase === "shown" &&
                  "translate-y-1/2 scale-100 opacity-100 [filter:blur(0)]",
                savedPhase === "hidden" &&
                  "translate-y-[calc(50%+12px)] scale-90 opacity-0 blur-[2px]",
                savedPhase === "leaving" &&
                  "translate-y-[calc(50%-10px)] scale-90 opacity-0 blur-[2px]"
              )}
            >
              <RiCheckboxCircleFill
                className="size-4 shrink-0 text-lime-600"
                aria-hidden
              />
              <span className="text-[12px] font-medium whitespace-nowrap text-(--bui-text-primary)">
                Saved
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
