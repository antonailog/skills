// 自建仿制：参考 https://beamline.io/components/user-menu，不是原作代码
// 依据原站交互与实拍截图独立实现：首字母+状态点触发器、Pro 身份头、Status 二级单选菜单、滑动滑块三态主题分段、快捷键菜单行、Sign out 异步进度、Avatar-only 变体与移动端底部抽屉

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  ChevronRight,
  CreditCard,
  LoaderCircle,
  LogOut,
  Monitor,
  Moon,
  RotateCcw,
  Settings,
  Sun,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

type PresenceStatus = "online" | "away" | "busy" | "offline";
type ThemeChoice = "light" | "dark" | "system";
type DemoVariant = "account" | "avatar-only" | "mobile-sheet";

const VARIANTS = [
  { key: "account", label: "Account menu" },
  { key: "avatar-only", label: "Avatar only, presence" },
  { key: "mobile-sheet", label: "Phone bottom sheet" },
] as const;

const STATUS_OPTIONS: {
  key: PresenceStatus;
  label: string;
  shortLabel: string;
  dotColor: string;
}[] = [
  { key: "online", label: "Online", shortLabel: "online", dotColor: "#4ade80" },
  { key: "away", label: "Away", shortLabel: "away", dotColor: "#f59e0b" },
  {
    key: "busy",
    label: "Do not disturb",
    shortLabel: "busy",
    dotColor: "#f87171",
  },
  {
    key: "offline",
    label: "Offline",
    shortLabel: "offline",
    dotColor: "#71717a",
  },
];

function PresenceIndicator({
  status,
  size = "sm",
  ringClass,
}: {
  status: PresenceStatus;
  size?: "sm" | "md";
  ringClass?: string;
}) {
  const dim = size === "md" ? "size-3" : "size-2.5";

  if (status === "away") {
    return (
      <span
        aria-hidden
        className={cn(
          "inline-flex items-center justify-center rounded-full bg-[#141416]",
          dim,
          ringClass,
        )}
      >
        <svg viewBox="0 0 12 12" className="size-full text-amber-400">
          <path
            fill="currentColor"
            d="M8.9 7.8A4.2 4.2 0 0 1 4.2 3.1a4.2 4.2 0 0 1 .4-1.8A4.6 4.6 0 1 0 10.7 7.4a4.2 4.2 0 0 1-1.8.4Z"
          />
        </svg>
      </span>
    );
  }

  if (status === "busy") {
    return (
      <span
        aria-hidden
        className={cn(
          "inline-flex items-center justify-center rounded-full bg-red-400",
          dim,
          ringClass,
        )}
      >
        <span className="h-[1.5px] w-[55%] rounded-full bg-[#141416]" />
      </span>
    );
  }

  if (status === "offline") {
    return (
      <span
        aria-hidden
        className={cn(
          "inline-block rounded-full border-[2px] border-zinc-400 bg-[#141416]",
          dim,
          ringClass,
        )}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={cn("inline-block rounded-full bg-emerald-400", dim, ringClass)}
    />
  );
}

function StatusDot({ status }: { status: PresenceStatus }) {
  const opt = STATUS_OPTIONS.find((s) => s.key === status) ?? STATUS_OPTIONS[0];
  return (
    <span
      aria-hidden
      className="inline-block size-2.5 shrink-0 rounded-full"
      style={{ backgroundColor: opt.dotColor }}
    />
  );
}

export default function BeamlineUserMenuDemo() {
  const reducedMotion = useReducedMotion();
  const thumbGroupId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const [variant, setVariant] = useState<DemoVariant>("account");
  const [open, setOpen] = useState(true);
  const [statusSubOpen, setStatusSubOpen] = useState(false);
  const [status, setStatus] = useState<PresenceStatus>("online");
  const [avatarPresence, setAvatarPresence] = useState<PresenceStatus>("away");
  const [theme, setTheme] = useState<ThemeChoice>("system");
  const [signingOut, setSigningOut] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(true);

  const isLightSurface = theme === "light";

  // 点击外部关闭菜单（仅针对 Account 变体）
  useEffect(() => {
    if (!open || variant !== "account") return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setStatusSubOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, variant]);

  const handleAction = (label: string) => {
    setLastAction(`Opened ${label}`);
    if (variant === "account") {
      setOpen(false);
      setStatusSubOpen(false);
    } else if (variant === "mobile-sheet") {
      setMobileSheetOpen(false);
    }
  };

  const handleSignOut = () => {
    if (signingOut) return;
    setSigningOut(true);
    setStatusSubOpen(false);
    window.setTimeout(() => {
      setSigningOut(false);
      setSignedOut(true);
      setOpen(false);
      setMobileSheetOpen(false);
      setLastAction("Signed out of priya@northline.example");
    }, 1150);
  };

  const handleSignBackIn = () => {
    setSignedOut(false);
    setLastAction(null);
    if (variant === "account") setOpen(true);
    if (variant === "mobile-sheet") setMobileSheetOpen(true);
  };

  const renderThemeSegment = (compact?: boolean) => {
    const items: { key: ThemeChoice; label: string; Icon: typeof Sun }[] = [
      { key: "light", label: "Light", Icon: Sun },
      { key: "dark", label: "Dark", Icon: Moon },
      { key: "system", label: "System", Icon: Monitor },
    ];
    return (
      <div
        role="radiogroup"
        aria-label="Theme"
        className={cn(
          "grid grid-cols-3 rounded-[10px] border p-[3px]",
          isLightSurface
            ? "border-neutral-200 bg-neutral-100"
            : "border-white/[0.08] bg-[#0c0c0e]",
          compact ? "mx-1.5 my-1.5" : "mx-2 my-1.5",
        )}
      >
        {items.map(({ key, label, Icon }) => {
          const active = theme === key;
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(key)}
              className={cn(
                "relative flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] text-[12px] font-medium transition-colors select-none",
                active
                  ? isLightSurface
                    ? "text-neutral-950"
                    : "text-white"
                  : isLightSurface
                    ? "text-neutral-500 hover:text-neutral-800"
                    : "text-zinc-400 hover:text-zinc-200",
              )}
            >
              {active && (
                <motion.span
                  layoutId={`beamline-theme-thumb-${thumbGroupId}-${variant}`}
                  transition={
                    reducedMotion
                      ? { duration: 0.08 }
                      : { type: "spring", stiffness: 520, damping: 36 }
                  }
                  className={cn(
                    "absolute inset-0 rounded-[7px] border shadow-xs",
                    isLightSurface
                      ? "border-neutral-200/90 bg-white"
                      : "border-white/15 bg-[#1e1e22]",
                  )}
                />
              )}
              <Icon className="relative z-10 size-3.5" />
              <span className="relative z-10">{label}</span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col items-center gap-3">
      <VariantTabs
        items={VARIANTS}
        value={variant}
        onChange={(next) => {
          setVariant(next);
          setStatusSubOpen(false);
          if (next === "account" && !signedOut) setOpen(true);
          if (next === "mobile-sheet" && !signedOut) setMobileSheetOpen(true);
        }}
      />

      {/* 变体 1：Account menu（核心复刻） */}
      {variant === "account" && (
        <div
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setOpen(false);
              setStatusSubOpen(false);
            }
          }}
          className={cn(
            "relative flex min-h-[410px] w-full flex-col items-center rounded-2xl border px-4 pt-6 pb-8 transition-colors duration-200",
            isLightSurface
              ? "border-neutral-200 bg-[#f5f5f7] text-neutral-900"
              : "border-white/[0.08] bg-[#08080a] text-zinc-100",
          )}
        >
          {signedOut ? (
            <div className="my-auto flex flex-col items-center gap-3 text-center">
              <p
                className={cn(
                  "text-sm",
                  isLightSurface ? "text-neutral-600" : "text-zinc-400",
                )}
              >
                Signed out of <span className="font-medium">Priya Nair</span>
              </p>
              <button
                type="button"
                onClick={handleSignBackIn}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  isLightSurface
                    ? "border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50"
                    : "border-white/15 bg-[#18181b] text-white hover:bg-[#222227]",
                )}
              >
                <RotateCcw className="size-3.5" />
                Sign back in
              </button>
            </div>
          ) : (
            <div ref={containerRef} className="relative flex flex-col items-center">
              {/* 触发器：暖棕首字母头像 PN + 状态点 + Priya Nair */}
              <button
                type="button"
                aria-expanded={open}
                aria-haspopup="menu"
                onClick={() => {
                  setOpen((v) => !v);
                  setStatusSubOpen(false);
                }}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2.5 rounded-xl border py-1.5 pr-3.5 pl-1.5 text-left transition-all outline-none focus-visible:ring-2",
                  isLightSurface
                    ? "border-neutral-200 bg-white text-neutral-900 shadow-xs hover:bg-neutral-50 focus-visible:ring-neutral-900"
                    : "border-white/[0.1] bg-[#161619] text-zinc-100 hover:bg-[#1e1e22] focus-visible:ring-white/80",
                )}
              >
                <span className="relative flex size-7 shrink-0 items-center justify-center rounded-full bg-[#4c3828] text-[11px] font-semibold tracking-tight text-[#f0d8be]">
                  PN
                  <span className="absolute -right-0.5 -bottom-0.5">
                    <PresenceIndicator
                      status={status}
                      ringClass={
                        isLightSurface
                          ? "ring-[1.5px] ring-white"
                          : "ring-[1.5px] ring-[#161619]"
                      }
                    />
                  </span>
                </span>
                <span className="text-[13.5px] font-medium">Priya Nair</span>
              </button>

              {/* 下拉主菜单（框内 absolute 非模态） */}
              <AnimatePresence>
                {open && (
                  <motion.div
                    role="menu"
                    aria-label="User menu"
                    initial={{ opacity: 0, y: -4, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.97 }}
                    transition={
                      reducedMotion
                        ? { duration: 0.08 }
                        : { duration: 0.14, ease: [0.22, 1, 0.36, 1] }
                    }
                    className={cn(
                      "absolute top-full left-1/2 z-20 mt-2 w-[264px] -translate-x-1/2 rounded-2xl border shadow-2xl",
                      isLightSurface
                        ? "border-neutral-200/90 bg-white text-neutral-900 shadow-neutral-900/10"
                        : "border-white/[0.1] bg-[#141417] text-zinc-100 shadow-black/75",
                    )}
                  >
                    {/* 身份头 */}
                    <div className="flex items-center gap-3 px-3.5 py-3">
                      <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-[#4c3828] text-[13px] font-semibold text-[#f0d8be]">
                        PN
                        <span className="absolute -right-0.5 -bottom-0.5">
                          <PresenceIndicator
                            status={status}
                            size="md"
                            ringClass={
                              isLightSurface
                                ? "ring-2 ring-white"
                                : "ring-2 ring-[#141417]"
                            }
                          />
                        </span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[13.5px] font-medium">
                            Priya Nair
                          </span>
                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center rounded-full px-1.5 py-[1px] text-[10.5px] font-medium",
                              isLightSurface
                                ? "bg-neutral-100 text-neutral-700"
                                : "bg-white/[0.1] text-zinc-300",
                            )}
                          >
                            Pro
                          </span>
                        </div>
                        <div
                          className={cn(
                            "truncate text-[12px]",
                            isLightSurface
                              ? "text-neutral-500"
                              : "text-zinc-400",
                          )}
                        >
                          priya@northline.example
                        </div>
                      </div>
                    </div>

                    <div
                      className={cn(
                        "h-px",
                        isLightSurface ? "bg-neutral-200/80" : "bg-white/[0.08]",
                      )}
                    />

                    {/* Status 二级菜单触发行 */}
                    <div
                      className="relative p-1"
                      onMouseEnter={() => setStatusSubOpen(true)}
                      onMouseLeave={() => setStatusSubOpen(false)}
                    >
                      <button
                        type="button"
                        role="menuitem"
                        aria-haspopup="menu"
                        aria-expanded={statusSubOpen}
                        onClick={() => setStatusSubOpen((s) => !s)}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-[13px] transition-colors",
                          statusSubOpen
                            ? isLightSurface
                              ? "bg-neutral-100 text-neutral-900"
                              : "bg-white/[0.08] text-white"
                            : isLightSurface
                              ? "text-neutral-800 hover:bg-neutral-100"
                              : "text-zinc-200 hover:bg-white/[0.06]",
                        )}
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <StatusDot status={status} />
                          <span>Status</span>
                        </span>
                        <ChevronRight
                          className={cn(
                            "size-3.5",
                            isLightSurface
                              ? "text-neutral-400"
                              : "text-zinc-500",
                          )}
                        />
                      </button>

                      {/* Status 右侧二级单选菜单 */}
                      <AnimatePresence>
                        {statusSubOpen && (
                          <motion.div
                            role="menu"
                            aria-label="Status options"
                            initial={{ opacity: 0, x: -4, scale: 0.97 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: -4, scale: 0.97 }}
                            transition={{ duration: 0.12 }}
                            className={cn(
                              "absolute top-0 left-full z-30 ml-1.5 w-[172px] rounded-xl border p-1 shadow-2xl",
                              isLightSurface
                                ? "border-neutral-200 bg-white text-neutral-900 shadow-neutral-900/10"
                                : "border-white/[0.1] bg-[#161619] text-zinc-100 shadow-black/75",
                            )}
                          >
                            {STATUS_OPTIONS.map((opt) => {
                              const selected = status === opt.key;
                              return (
                                <button
                                  key={opt.key}
                                  type="button"
                                  role="menuitemradio"
                                  aria-checked={selected}
                                  onClick={() => {
                                    setStatus(opt.key);
                                    setStatusSubOpen(false);
                                    setLastAction(`Status set to ${opt.label}`);
                                  }}
                                  className={cn(
                                    "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-[12.5px] transition-colors",
                                    isLightSurface
                                      ? "hover:bg-neutral-100"
                                      : "hover:bg-white/[0.07]",
                                  )}
                                >
                                  <span className="inline-flex items-center gap-2.5">
                                    <span
                                      className="inline-block size-2.5 rounded-full"
                                      style={{ backgroundColor: opt.dotColor }}
                                    />
                                    <span>{opt.label}</span>
                                  </span>
                                  {selected && (
                                    <Check
                                      className={cn(
                                        "size-3.5",
                                        isLightSurface
                                          ? "text-neutral-700"
                                          : "text-zinc-300",
                                      )}
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* 三态主题分段（Light / Dark / System） */}
                    {renderThemeSegment()}

                    <div
                      className={cn(
                        "h-px",
                        isLightSurface ? "bg-neutral-200/80" : "bg-white/[0.08]",
                      )}
                    />

                    {/* 账号操作行 */}
                    <div className="space-y-0.5 p-1">
                      {[
                        { label: "Profile", Icon: User, shortcut: "⌘P" },
                        { label: "Billing", Icon: CreditCard, shortcut: null },
                        { label: "Settings", Icon: Settings, shortcut: "⌘," },
                      ].map(({ label, Icon, shortcut }) => (
                        <button
                          key={label}
                          type="button"
                          role="menuitem"
                          onClick={() => handleAction(label)}
                          className={cn(
                            "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-[13px] transition-colors",
                            isLightSurface
                              ? "text-neutral-800 hover:bg-neutral-100"
                              : "text-zinc-200 hover:bg-white/[0.06]",
                          )}
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <Icon
                              className={cn(
                                "size-4",
                                isLightSurface
                                  ? "text-neutral-500"
                                  : "text-zinc-400",
                              )}
                            />
                            <span>{label}</span>
                          </span>
                          {shortcut && (
                            <span
                              className={cn(
                                "font-mono text-[11.5px] tracking-tight",
                                isLightSurface
                                  ? "text-neutral-400"
                                  : "text-zinc-500",
                              )}
                            >
                              {shortcut}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>

                    <div
                      className={cn(
                        "h-px",
                        isLightSurface ? "bg-neutral-200/80" : "bg-white/[0.08]",
                      )}
                    />

                    {/* Sign out 异步进度行 */}
                    <div className="p-1">
                      <button
                        type="button"
                        role="menuitem"
                        disabled={signingOut}
                        onClick={handleSignOut}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-[13px] transition-colors disabled:cursor-wait",
                          isLightSurface
                            ? "text-neutral-800 hover:bg-neutral-100 disabled:text-neutral-400"
                            : "text-zinc-200 hover:bg-white/[0.06] disabled:text-zinc-400",
                        )}
                      >
                        <span className="inline-flex items-center gap-2.5">
                          {signingOut ? (
                            <LoaderCircle className="size-4 animate-spin text-zinc-400" />
                          ) : (
                            <LogOut
                              className={cn(
                                "size-4",
                                isLightSurface
                                  ? "text-neutral-500"
                                  : "text-zinc-400",
                              )}
                            />
                          )}
                          <span>
                            {signingOut ? "Signing out..." : "Sign out"}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "font-mono text-[11.5px] tracking-tight",
                            isLightSurface
                              ? "text-neutral-400"
                              : "text-zinc-500",
                          )}
                        >
                          ⇧⌘Q
                        </span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {lastAction && (
            <div
              className={cn(
                "absolute right-3.5 bottom-3 rounded-full border px-2.5 py-0.5 text-[11px]",
                isLightSurface
                  ? "border-neutral-200 bg-white text-neutral-600"
                  : "border-white/10 bg-white/[0.05] text-zinc-400",
              )}
            >
              {lastAction}
            </div>
          )}
        </div>
      )}

      {/* 变体 2：Avatar only, presence（复刻原站第二演示区） */}
      {variant === "avatar-only" && (
        <div
          className={cn(
            "flex min-h-[220px] w-full flex-col items-center justify-center gap-6 rounded-2xl border px-6 py-10 transition-colors",
            isLightSurface
              ? "border-neutral-200 bg-[#f5f5f7] text-neutral-900"
              : "border-white/[0.08] bg-[#08080a] text-zinc-100",
          )}
        >
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => {
                const idx = STATUS_OPTIONS.findIndex(
                  (s) => s.key === avatarPresence,
                );
                const next = STATUS_OPTIONS[(idx + 1) % STATUS_OPTIONS.length];
                setAvatarPresence(next.key);
              }}
              title="点击轮换在线状态"
              className={cn(
                "relative flex size-10 cursor-pointer items-center justify-center rounded-full border text-[13px] font-medium transition-transform active:scale-95",
                isLightSurface
                  ? "border-neutral-300 bg-neutral-200 text-neutral-800"
                  : "border-white/10 bg-[#232329] text-zinc-200",
              )}
            >
              MI
              <span className="absolute -right-0.5 -bottom-0.5">
                <PresenceIndicator
                  status={avatarPresence}
                  size="md"
                  ringClass={
                    isLightSurface
                      ? "ring-2 ring-[#f5f5f7]"
                      : "ring-2 ring-[#08080a]"
                  }
                />
              </span>
            </button>

            <div className="flex items-center gap-3.5">
              {STATUS_OPTIONS.map((opt) => {
                const active = avatarPresence === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setAvatarPresence(opt.key)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-xs transition-colors",
                      active
                        ? isLightSurface
                          ? "bg-neutral-200 font-medium text-neutral-950"
                          : "bg-white/[0.1] font-medium text-white"
                        : isLightSurface
                          ? "text-neutral-500 hover:text-neutral-800"
                          : "text-zinc-400 hover:text-zinc-200",
                    )}
                  >
                    <PresenceIndicator status={opt.key} size="sm" />
                    <span>{opt.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p
            className={cn(
              "text-[11px]",
              isLightSurface ? "text-neutral-500" : "text-zinc-500",
            )}
          >
            纯头像触发态：点击左侧状态标签或头像本身切换 online / away / busy /
            offline 徽标形态
          </p>
        </div>
      )}

      {/* 变体 3：Phone bottom sheet（窄屏自动底部抽屉模式） */}
      {variant === "mobile-sheet" && (
        <div className="flex w-full justify-center">
          <div
            className={cn(
              "relative h-[450px] w-[320px] overflow-hidden rounded-[28px] border shadow-xl transition-colors",
              isLightSurface
                ? "border-neutral-300 bg-[#f2f2f5] text-neutral-900"
                : "border-white/15 bg-[#09090b] text-zinc-100",
            )}
          >
            {/* 手机顶栏 */}
            <div
              className={cn(
                "flex items-center justify-between border-b px-4 py-3",
                isLightSurface ? "border-neutral-200" : "border-white/[0.08]",
              )}
            >
              <span className="text-xs font-semibold tracking-tight">
                Northline
              </span>
              <button
                type="button"
                onClick={() => {
                  if (signedOut) {
                    handleSignBackIn();
                  } else {
                    setMobileSheetOpen(true);
                  }
                }}
                className="relative flex size-8 cursor-pointer items-center justify-center rounded-full bg-[#4c3828] text-[11px] font-semibold text-[#f0d8be]"
              >
                PN
                <span className="absolute -right-0.5 -bottom-0.5">
                  <PresenceIndicator
                    status={status}
                    ringClass={
                      isLightSurface
                        ? "ring-[1.5px] ring-[#f2f2f5]"
                        : "ring-[1.5px] ring-[#09090b]"
                    }
                  />
                </span>
              </button>
            </div>

            {/* 背景占位内容 */}
            <div className="space-y-2.5 p-4 opacity-50">
              <div
                className={cn(
                  "h-3 w-24 rounded-full",
                  isLightSurface ? "bg-neutral-300" : "bg-white/10",
                )}
              />
              <div
                className={cn(
                  "h-20 rounded-xl border",
                  isLightSurface
                    ? "border-neutral-200 bg-white"
                    : "border-white/[0.07] bg-white/[0.03]",
                )}
              />
              <div
                className={cn(
                  "h-14 rounded-xl border",
                  isLightSurface
                    ? "border-neutral-200 bg-white"
                    : "border-white/[0.07] bg-white/[0.03]",
                )}
              />
            </div>

            {/* 框内遮罩与底部抽屉 */}
            <AnimatePresence>
              {mobileSheetOpen && !signedOut && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setMobileSheetOpen(false)}
                    className="absolute inset-0 z-10 bg-black/55"
                  />
                  <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={
                      reducedMotion
                        ? { duration: 0.1 }
                        : { type: "spring", stiffness: 380, damping: 34 }
                    }
                    className={cn(
                      "absolute inset-x-0 bottom-0 z-20 rounded-t-2xl border-t pb-3 shadow-2xl",
                      isLightSurface
                        ? "border-neutral-200 bg-white text-neutral-900"
                        : "border-white/12 bg-[#141417] text-zinc-100",
                    )}
                  >
                    <div className="flex justify-center py-2">
                      <span
                        className={cn(
                          "h-1 w-9 rounded-full",
                          isLightSurface ? "bg-neutral-300" : "bg-white/20",
                        )}
                      />
                    </div>
                    <div className="flex items-center gap-3 px-4 pb-2.5">
                      <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-[#4c3828] text-[12px] font-semibold text-[#f0d8be]">
                        PN
                        <span className="absolute -right-0.5 -bottom-0.5">
                          <PresenceIndicator
                            status={status}
                            ringClass={
                              isLightSurface
                                ? "ring-2 ring-white"
                                : "ring-2 ring-[#141417]"
                            }
                          />
                        </span>
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[13px] font-medium">
                          <span>Priya Nair</span>
                          <span
                            className={cn(
                              "rounded-full px-1.5 py-[1px] text-[10px]",
                              isLightSurface
                                ? "bg-neutral-100 text-neutral-700"
                                : "bg-white/10 text-zinc-300",
                            )}
                          >
                            Pro
                          </span>
                        </div>
                        <div
                          className={cn(
                            "text-[11.5px]",
                            isLightSurface
                              ? "text-neutral-500"
                              : "text-zinc-400",
                          )}
                        >
                          priya@northline.example
                        </div>
                      </div>
                    </div>

                    {/* 移动端横向状态选择条 */}
                    <div className="flex gap-1.5 overflow-x-auto px-3.5 pb-2">
                      {STATUS_OPTIONS.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setStatus(opt.key)}
                          className={cn(
                            "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-colors",
                            status === opt.key
                              ? isLightSurface
                                ? "border-neutral-900 bg-neutral-900 text-white"
                                : "border-white/25 bg-white/12 text-white"
                              : isLightSurface
                                ? "border-neutral-200 text-neutral-600"
                                : "border-white/10 text-zinc-400",
                          )}
                        >
                          <span
                            className="size-2 rounded-full"
                            style={{ backgroundColor: opt.dotColor }}
                          />
                          {opt.shortLabel}
                        </button>
                      ))}
                    </div>

                    {renderThemeSegment(true)}

                    <div className="space-y-0.5 px-2 pt-1">
                      {[
                        { label: "Profile", Icon: User },
                        { label: "Billing", Icon: CreditCard },
                        { label: "Settings", Icon: Settings },
                      ].map(({ label, Icon }) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => handleAction(label)}
                          className={cn(
                            "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px]",
                            isLightSurface
                              ? "hover:bg-neutral-100"
                              : "hover:bg-white/[0.06]",
                          )}
                        >
                          <Icon className="size-4 opacity-65" />
                          <span>{label}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={signingOut}
                        onClick={handleSignOut}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px]",
                          isLightSurface
                            ? "text-red-600 hover:bg-red-50"
                            : "text-red-400 hover:bg-red-500/10",
                        )}
                      >
                        {signingOut ? (
                          <LoaderCircle className="size-4 animate-spin" />
                        ) : (
                          <LogOut className="size-4" />
                        )}
                        <span>{signingOut ? "Signing out..." : "Sign out"}</span>
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
