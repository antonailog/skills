// 来源：https://ui.watermelon.sh/animated-components/share-sheet（WatermelonCorp/watermelon-platform），许可证 MIT
// 移植：保留原作四态弹簧共享布局动效与 SVG 环形发送进度；为 layoutId 增加组件实例前缀防跨卡冲突；使用离线内联 SVG 头像避免外链失联，并在发送成功态淡出头像以确保对勾清晰可见，支持点击空白处收回。
import { useEffect, useId, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { FiShare } from "react-icons/fi"

import { cn } from "@/lib/utils"

interface User {
  id: string
  name: string
  avatar: string
}

interface ShareSheetProps {
  users: User[]
  onShareComplete?: (user: User) => void
}

function makeAvatarSvg(initials: string, from: string, to: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${from}"/><stop offset="100%" stop-color="${to}"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><text x="48" y="50" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-family="ui-sans-serif,system-ui,-apple-system,sans-serif" font-size="34" font-weight="600">${initials}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const DEMO_USERS: User[] = [
  {
    id: "1",
    name: "Elena Vance",
    avatar: makeAvatarSvg("EV", "#6366f1", "#4338ca"),
  },
  {
    id: "2",
    name: "Marcus Chen",
    avatar: makeAvatarSvg("MC", "#0ea5e9", "#0369a1"),
  },
  {
    id: "3",
    name: "Sofia Patel",
    avatar: makeAvatarSvg("SP", "#f59e0b", "#d97706"),
  },
  {
    id: "4",
    name: "Liam Brooks",
    avatar: makeAvatarSvg("LB", "#10b981", "#047857"),
  },
]

const springTransition = {
  type: "spring",
  stiffness: 240,
  damping: 20,
  mass: 1,
} as const

export const ShareSheet = ({ users, onShareComplete }: ShareSheetProps) => {
  const uid = useId()
  const [status, setStatus] = useState<"idle" | "open" | "sending" | "success">(
    "idle"
  )
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const timersRef = useRef<number[]>([])

  const radius = 22
  const circumference = 2 * Math.PI * radius

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  useEffect(() => {
    if (status !== "open") return
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setStatus("idle")
        setHoveredId(null)
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [status])

  const handleSelectUser = (user: User) => {
    setSelectedUser(user)
    setHoveredId(null)
    setStatus("sending")

    const t1 = window.setTimeout(() => {
      setStatus("success")

      const t2 = window.setTimeout(() => {
        setStatus("idle")
        setSelectedUser(null)
        onShareComplete?.(user)
      }, 800)
      timersRef.current.push(t2)
    }, 1800)
    timersRef.current.push(t1)
  }

  return (
    <div ref={rootRef} className="relative flex items-center justify-center">
      <motion.button
        type="button"
        aria-label="Share with teammate"
        onClick={() => status === "idle" && setStatus("open")}
        className="relative flex h-14 w-14 cursor-pointer items-center justify-center overflow-hidden rounded-[17px] bg-neutral-900 text-neutral-50 shadow-sm dark:bg-neutral-100 dark:text-neutral-900"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={springTransition}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {status === "idle" && (
            <motion.div
              key="share-icon"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
            >
              <FiShare size={26} strokeWidth={2} />
            </motion.div>
          )}

          {(status === "sending" || status === "success") && (
            <motion.div
              key="sending-container"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 25,
              }}
              className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-[17px] bg-neutral-900 text-neutral-50 shadow-sm dark:bg-neutral-100 dark:text-neutral-900"
            >
              <div className="relative flex h-full w-full items-center justify-center overflow-hidden p-2">
                <svg className="pointer-events-none absolute inset-0 h-full w-full -rotate-90">
                  <circle
                    cx="28"
                    cy="28"
                    r="22"
                    stroke="currentColor"
                    strokeOpacity="0.15"
                    strokeWidth="3"
                    fill="transparent"
                  />

                  <motion.circle
                    cx="28"
                    cy="28"
                    r="22"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="transparent"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{ duration: 1.8, ease: "easeInOut" }}
                  />
                </svg>

                <AnimatePresence mode="wait">
                  {status === "sending" && selectedUser && (
                    <motion.img
                      key="sending-avatar"
                      layoutId={`${uid}-avatar-morph`}
                      src={selectedUser.avatar}
                      alt={selectedUser.name}
                      className="absolute inset-0 m-auto size-10 rounded-full object-cover"
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ duration: 0.25 }}
                    />
                  )}

                  {status === "success" && (
                    <motion.div
                      key="success-check"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 20,
                      }}
                      className="flex h-9 w-9 items-center justify-center"
                    >
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence mode="popLayout" initial={false}>
        {status === "open" && (
          <motion.div
            className="absolute z-20 w-[340px] max-w-[calc(100vw-4rem)] rounded-[38px] bg-neutral-100 p-3 py-5 shadow-md transition-colors duration-300 dark:bg-neutral-900"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            transition={springTransition}
          >
            <div className="relative flex flex-col">
              {users.map((user) => (
                <motion.div
                  layout
                  key={user.id}
                  role="button"
                  tabIndex={0}
                  onHoverStart={() => setHoveredId(user.id)}
                  onHoverEnd={() => setHoveredId(null)}
                  onClick={() => handleSelectUser(user)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      handleSelectUser(user)
                    }
                  }}
                  className={cn(
                    "group relative z-10 flex cursor-pointer items-center gap-3 p-2 outline-none",
                    hoveredId === user.id && "px-0"
                  )}
                  animate={{
                    x: hoveredId === user.id ? -10 : 0,
                  }}
                >
                  {hoveredId === user.id && (
                    <motion.div
                      layoutId={`${uid}-hover-bg`}
                      className="absolute inset-y-0 -right-6 -left-6 -z-10 rounded-[14px] border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-800"
                      transition={springTransition}
                    />
                  )}

                  <motion.div
                    layout
                    className="relative h-11 w-11 shrink-0 overflow-hidden"
                    animate={{
                      borderRadius: hoveredId === user.id ? "12px" : "28px",
                    }}
                    transition={springTransition}
                  >
                    <motion.img
                      layout
                      layoutId={
                        selectedUser?.id === user.id
                          ? `${uid}-avatar-morph`
                          : `${uid}-img-${user.id}`
                      }
                      src={user.avatar}
                      alt={user.name}
                      className="h-full w-full object-cover"
                    />
                  </motion.div>

                  <motion.span
                    layout
                    className="text-[17px] font-medium tracking-tight text-neutral-800 dark:text-neutral-200"
                  >
                    {user.name}
                  </motion.span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function WatermelonShareSheetDemo() {
  const [lastShared, setLastShared] = useState<string | null>(null)

  return (
    <div className="flex min-h-[340px] w-full flex-col items-center justify-center gap-4 py-6">
      <ShareSheet
        users={DEMO_USERS}
        onShareComplete={(user) => setLastShared(user.name)}
      />
      <p className="min-h-5 text-xs text-muted-foreground">
        {lastShared
          ? `Shared with ${lastShared}`
          : "Click the button to pick a collaborator"}
      </p>
    </div>
  )
}
