// 自建仿制：参考 https://bencho.dev/blocks/share-pill，不是原作代码
// 交互：重叠渐变头像悬停弹起与成员名牌 Tooltip、在场绿点、点击复制链接图标形变反馈、点击 Invite 展开轻邀请框并动态新增成员，底部提供原站 Fill / Stroke / Spread 样式调节。
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Link2, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";

interface Collaborator {
  id: string;
  name: string;
  role: string;
  online: boolean;
  gradient: string;
}

const INITIAL_COLLABORATORS: Collaborator[] = [
  {
    id: "m1",
    name: "Alex Rivera",
    role: "Online · Editing",
    online: true,
    gradient:
      "radial-gradient(circle at 28% 28%, #ff7a59 0%, #fb4b5f 48%, #e11d48 100%)",
  },
  {
    id: "m2",
    name: "Maya Lin",
    role: "Viewing",
    online: false,
    gradient:
      "radial-gradient(circle at 30% 25%, #fda4af 0%, #f452a0 45%, #a855f7 100%)",
  },
  {
    id: "m3",
    name: "Liam Chen",
    role: "Editor",
    online: false,
    gradient:
      "radial-gradient(circle at 25% 25%, #38bdf8 0%, #3b82f6 48%, #5b46f6 100%)",
  },
  {
    id: "m4",
    name: "Sofia Park",
    role: "Commenter",
    online: false,
    gradient:
      "radial-gradient(circle at 32% 24%, #bef264 0%, #22d36b 52%, #14b8a6 100%)",
  },
];

const EXTRA_GRADIENTS = [
  "radial-gradient(circle at 28% 28%, #fde047 0%, #fb923c 55%, #f97316 100%)",
  "radial-gradient(circle at 28% 28%, #67e8f9 0%, #06b6d4 52%, #2563eb 100%)",
  "radial-gradient(circle at 28% 28%, #c4b5fd 0%, #8b5cf6 52%, #ec4899 100%)",
];

const FILL_VARIANTS = [
  { key: "light", label: "Light" },
  { key: "dark", label: "Dark" },
  { key: "outline", label: "Stroke" },
] as const;

type FillMode = (typeof FILL_VARIANTS)[number]["key"];

async function copyShareUrl(url: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return;
    }
  } catch {
    // Fallback
  }
  try {
    const el = document.createElement("textarea");
    el.value = url;
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    document.execCommand("copy");
    document.body.removeChild(el);
  } catch {
    // ignore
  }
}

export default function BenchoSharePillDemo() {
  const [members, setMembers] = useState<Collaborator[]>(INITIAL_COLLABORATORS);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [justInvited, setJustInvited] = useState<string | null>(null);
  const [fillMode, setFillMode] = useState<FillMode>("light");
  const [compactSpread, setCompactSpread] = useState(true);

  const rootRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const inviteTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (inviteTimerRef.current !== null) window.clearTimeout(inviteTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!inviteOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setInviteOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [inviteOpen]);

  const handleCopy = async () => {
    await copyShareUrl("https://bencho.dev/files/design-system-v4");
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const handleInviteSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = email.trim();
    if (!cleaned) return;
    const rawName = cleaned.split("@")[0] || cleaned;
    const displayName = rawName
      .split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(" ");

    const nextMember: Collaborator = {
      id: `m-${Date.now()}`,
      name: displayName || cleaned,
      role: "Invited · Pending",
      online: false,
      gradient:
        EXTRA_GRADIENTS[(members.length - INITIAL_COLLABORATORS.length + EXTRA_GRADIENTS.length) % EXTRA_GRADIENTS.length],
    };
    setMembers((prev) => [...prev.slice(0, 5), nextMember]);
    setEmail("");
    setInviteOpen(false);
    setJustInvited(nextMember.name);
    if (inviteTimerRef.current !== null) window.clearTimeout(inviteTimerRef.current);
    inviteTimerRef.current = window.setTimeout(() => setJustInvited(null), 2400);
  };

  const isDarkPill = fillMode === "dark";
  const hasStroke = fillMode === "outline";

  return (
    <div
      ref={rootRef}
      className="flex min-h-[300px] w-full flex-col items-center justify-between gap-6 py-4"
    >
      {/* Top variant bar */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <VariantTabs
          items={FILL_VARIANTS}
          value={fillMode}
          onChange={setFillMode}
          ariaLabel="胶囊外观"
        />
        <button
          type="button"
          onClick={() => setCompactSpread((v) => !v)}
          className="cursor-pointer rounded-lg border border-neutral-300/90 bg-neutral-100/90 px-2.5 py-1.5 text-[12px] font-medium text-neutral-700 transition-colors hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-800/90 dark:text-neutral-300 dark:hover:text-white"
        >
          Spread: {compactSpread ? "6px" : "12px"}
        </button>
      </div>

      {/* Center Pill Stage */}
      <div className="relative flex flex-col items-center justify-center py-8">
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          className={cn(
            "relative flex items-center gap-2.5 rounded-full p-2 pl-2.5 transition-colors duration-200",
            isDarkPill
              ? "bg-neutral-900 shadow-[0_6px_24px_rgba(0,0,0,0.28)]"
              : "bg-white shadow-[0_2px_16px_rgba(0,0,0,0.06)]",
            hasStroke &&
              "border border-neutral-200/90 shadow-[0_1px_4px_rgba(0,0,0,0.04)]",
          )}
        >
          {/* Overlapping Avatar Group */}
          <div className="flex items-center pr-0.5">
            {members.map((member, index) => {
              const isHovered = hoveredId === member.id;
              const overlapClass =
                index === 0 ? "" : compactSpread ? "-ml-2.5" : "-ml-1";
              return (
                <motion.div
                  key={member.id}
                  layout
                  onHoverStart={() => setHoveredId(member.id)}
                  onHoverEnd={() =>
                    setHoveredId((cur) => (cur === member.id ? null : cur))
                  }
                  animate={{
                    y: isHovered ? -3 : 0,
                    scale: isHovered ? 1.08 : 1,
                  }}
                  transition={{ type: "spring", stiffness: 480, damping: 28 }}
                  style={{
                    zIndex: isHovered ? 40 : members.length - index,
                  }}
                  className={cn("relative", overlapClass)}
                >
                  {/* Member Tooltip */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.94 }}
                        transition={{
                          type: "spring",
                          stiffness: 520,
                          damping: 32,
                        }}
                        className={cn(
                          "pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-50 -translate-x-1/2 rounded-full px-3 py-1 text-xs whitespace-nowrap shadow-md",
                          isDarkPill
                            ? "bg-white text-neutral-900"
                            : "bg-neutral-900 text-white",
                        )}
                      >
                        <span className="font-medium">{member.name}</span>
                        <span
                          className={cn(
                            "ml-1.5 text-[11px]",
                            isDarkPill
                              ? "text-neutral-500"
                              : "text-neutral-400",
                          )}
                        >
                          {member.role}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Avatar Circle */}
                  <button
                    type="button"
                    aria-label={`${member.name} (${member.role})`}
                    onFocus={() => setHoveredId(member.id)}
                    onBlur={() =>
                      setHoveredId((cur) => (cur === member.id ? null : cur))
                    }
                    className={cn(
                      "relative block size-10 cursor-pointer rounded-full outline-none ring-[2.5px] focus-visible:ring-blue-500",
                      isDarkPill ? "ring-neutral-900" : "ring-white",
                    )}
                    style={{ backgroundImage: member.gradient }}
                  >
                    {member.online && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute -right-0.5 -bottom-0.5 block size-3 rounded-full bg-[#16a34a] ring-[2.5px]",
                          isDarkPill ? "ring-neutral-900" : "ring-white",
                        )}
                      />
                    )}
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Copy Link Icon Button */}
          <div className="relative">
            <AnimatePresence>
              {copied && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 520, damping: 32 }}
                  className={cn(
                    "pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-50 -translate-x-1/2 rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shadow-md",
                    isDarkPill
                      ? "bg-white text-neutral-900"
                      : "bg-neutral-900 text-white",
                  )}
                >
                  Link copied
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="button"
              aria-label={copied ? "Link copied" : "Copy file link"}
              whileTap={{ scale: 0.93 }}
              onClick={handleCopy}
              className={cn(
                "flex h-10 w-11 cursor-pointer items-center justify-center rounded-[14px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-neutral-400",
                isDarkPill
                  ? "bg-neutral-800 text-neutral-100 hover:bg-neutral-700"
                  : "bg-[#f3f3f4] text-neutral-900 hover:bg-[#e8e8ea]",
              )}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {copied ? (
                  <motion.span
                    key="check"
                    initial={{ scale: 0.4, opacity: 0, rotate: -25 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.4, opacity: 0, rotate: 25 }}
                    transition={{ type: "spring", stiffness: 520, damping: 28 }}
                    className="inline-flex text-emerald-600 dark:text-emerald-400"
                  >
                    <Check className="size-[18px]" strokeWidth={2.4} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="link"
                    initial={{ scale: 0.4, opacity: 0, rotate: 25 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.4, opacity: 0, rotate: -25 }}
                    transition={{ type: "spring", stiffness: 520, damping: 28 }}
                    className="inline-flex"
                  >
                    <Link2 className="size-[18px]" strokeWidth={2.1} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          {/* Invite Primary Pill Button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setInviteOpen((prev) => !prev)}
            aria-expanded={inviteOpen}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center justify-center rounded-[14px] px-5 text-[15px] font-medium tracking-[-0.01em] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-neutral-400",
              isDarkPill
                ? inviteOpen
                  ? "bg-white text-neutral-950"
                  : "bg-neutral-800 text-neutral-100 hover:bg-neutral-700"
                : inviteOpen
                  ? "bg-neutral-900 text-white"
                  : "bg-[#f3f3f4] text-neutral-950 hover:bg-[#e8e8ea]",
            )}
          >
            Invite
          </motion.button>
        </motion.div>

        {/* Inline Invite Popover Tray */}
        <AnimatePresence>
          {inviteOpen && (
            <motion.form
              onSubmit={handleInviteSubmit}
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 460, damping: 32 }}
              className={cn(
                "mt-3 flex w-[310px] items-center gap-1.5 rounded-2xl border p-1.5 shadow-lg",
                isDarkPill
                  ? "border-neutral-800 bg-neutral-900 text-neutral-100"
                  : "border-neutral-200/90 bg-white text-neutral-900",
              )}
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teammate@company.com"
                className={cn(
                  "h-9 min-w-0 flex-1 rounded-xl px-3 text-[13px] outline-none",
                  isDarkPill
                    ? "bg-neutral-800 text-neutral-100 placeholder:text-neutral-500"
                    : "bg-neutral-100/90 text-neutral-900 placeholder:text-neutral-400",
                )}
              />
              <button
                type="submit"
                aria-label="Send invitation"
                className={cn(
                  "inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl px-3 text-xs font-medium transition-colors",
                  isDarkPill
                    ? "bg-white text-neutral-950 hover:bg-neutral-200"
                    : "bg-neutral-900 text-white hover:bg-neutral-800",
                )}
              >
                <Send className="size-3.5" />
                <span>Send</span>
              </button>
              <button
                type="button"
                aria-label="Close invite input"
                onClick={() => setInviteOpen(false)}
                className={cn(
                  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors",
                  isDarkPill
                    ? "text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100"
                    : "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800",
                )}
              >
                <X className="size-3.5" />
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Subtle status line */}
      <p className="min-h-4 text-xs text-muted-foreground">
        {justInvited
          ? `Invitation sent to ${justInvited}`
          : "Hover avatars for details · click link icon or Invite"}
      </p>
    </div>
  );
}
