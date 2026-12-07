// 自建仿制：参考 https://uibrik.com/components/share-menu，不是原作代码
// 交互：收起态为素雅浅灰圆角 Share 胶囊，点击原地 3D 翻转并平滑自适应宽高度展开为 Copy Link / Download / Print 选项列；悬停单行变深聚焦，点击选项执行反馈并收回，支持点击空白处收回。
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Download, Link2, Printer } from "lucide-react";
import { cn } from "@/lib/utils";

type ActionKey = "copy" | "download" | "print";

interface ShareAction {
  key: ActionKey;
  label: string;
  feedback: string;
  icon: typeof Link2;
}

const SHARE_ACTIONS: ShareAction[] = [
  {
    key: "copy",
    label: "Copy Link",
    feedback: "Link copied to clipboard",
    icon: Link2,
  },
  {
    key: "download",
    label: "Download",
    feedback: "Downloaded share-asset.png",
    icon: Download,
  },
  {
    key: "print",
    label: "Print",
    feedback: "Print preview prepared",
    icon: Printer,
  },
];

async function copyToClipboard(value: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return;
    }
  } catch {
    // Fallback
  }
  try {
    const area = document.createElement("textarea");
    area.value = value;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
  } catch {
    // ignore
  }
}

const MORPH_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 30,
  mass: 0.9,
} as const;

export default function UibrikShareMenuDemo() {
  const [open, setOpen] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<ActionKey | null>(null);
  const [doneKey, setDoneKey] = useState<ActionKey | null>(null);
  const [lastAction, setLastAction] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setHoveredKey(null);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [open]);

  const handleSelectAction = async (action: ShareAction) => {
    if (action.key === "copy") {
      await copyToClipboard("https://uibrik.com/components/share-menu");
    }
    setDoneKey(action.key);
    setLastAction(action.feedback);

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setOpen(false);
      setHoveredKey(null);
      setDoneKey(null);
    }, 520);
  };

  return (
    <div className="flex min-h-[290px] w-full flex-col items-center justify-center gap-5 rounded-2xl border border-neutral-200/70 bg-white px-4 py-6 dark:border-neutral-800/80 dark:bg-neutral-950">
      <div
        ref={containerRef}
        className="flex min-h-[168px] items-center justify-center"
        style={{ perspective: 900 }}
      >
        <motion.div
          layout
          transition={MORPH_SPRING}
          animate={{
            borderRadius: open ? 28 : 18,
          }}
          className={cn(
            "relative overflow-hidden bg-[#f2f2f3] text-[19px] font-medium tracking-[-0.02em] select-none dark:bg-neutral-800/90",
            open ? "px-6 py-4.5" : "px-0 py-0",
          )}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {!open ? (
              <motion.button
                key="uibrik-trigger"
                type="button"
                aria-expanded={false}
                onClick={() => setOpen(true)}
                initial={{ opacity: 0, rotateX: -75, scale: 0.92 }}
                animate={{ opacity: 1, rotateX: 0, scale: 1 }}
                exit={{ opacity: 0, rotateX: 75, scale: 0.92 }}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 30,
                }}
                whileTap={{ scale: 0.96 }}
                className="flex cursor-pointer items-center justify-center px-6 py-3 text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-neutral-50"
              >
                Share
              </motion.button>
            ) : (
              <motion.div
                key="uibrik-menu"
                role="menu"
                aria-label="Share options"
                initial={{ opacity: 0, rotateX: 75, scale: 0.92 }}
                animate={{ opacity: 1, rotateX: 0, scale: 1 }}
                exit={{ opacity: 0, rotateX: -75, scale: 0.92 }}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 30,
                }}
                className="flex flex-col gap-3"
              >
                {SHARE_ACTIONS.map((action, index) => {
                  const Icon = doneKey === action.key ? Check : action.icon;
                  const isActive =
                    hoveredKey === action.key || doneKey === action.key;

                  return (
                    <motion.button
                      key={action.key}
                      type="button"
                      role="menuitem"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: index * 0.035,
                        duration: 0.18,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onMouseEnter={() => setHoveredKey(action.key)}
                      onMouseLeave={() =>
                        setHoveredKey((cur) =>
                          cur === action.key ? null : cur,
                        )
                      }
                      onFocus={() => setHoveredKey(action.key)}
                      onBlur={() =>
                        setHoveredKey((cur) =>
                          cur === action.key ? null : cur,
                        )
                      }
                      onClick={() => handleSelectAction(action)}
                      className={cn(
                        "flex origin-left cursor-pointer items-center gap-2.5 whitespace-nowrap text-left transition-[color,transform] duration-150 ease-out outline-none active:scale-[0.97]",
                        isActive
                          ? "text-neutral-950 dark:text-neutral-50"
                          : "text-neutral-500 dark:text-neutral-400",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-[19px] shrink-0 transition-colors duration-150",
                          doneKey === action.key &&
                            "text-emerald-600 dark:text-emerald-400",
                        )}
                        strokeWidth={1.9}
                      />
                      <span>
                        {doneKey === action.key && action.key === "copy"
                          ? "Copied"
                          : action.label}
                      </span>
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <p className="min-h-4 text-xs text-muted-foreground">
        {lastAction ?? "Click Share to flip open the menu"}
      </p>
    </div>
  );
}
