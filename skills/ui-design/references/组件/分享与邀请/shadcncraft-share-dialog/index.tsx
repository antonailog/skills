// 自建仿制：参考 https://shadcncraft.com/blocks/pro-ai/chat/share-dialog-1，不是原作代码
// 交互：私密 / 团队 / 公开三档单选即发布；切到团队或公开时原地展开可复制分享链接栏；支持关闭与重新打开弹窗。
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Share2, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ShareScope = "private" | "team" | "public";

interface ScopeOption {
  value: ShareScope;
  title: string;
  description: string;
  link?: string;
}

const SCOPE_OPTIONS: ScopeOption[] = [
  {
    value: "private",
    title: "Keep private",
    description: "Only you have access",
  },
  {
    value: "team",
    title: "Share with your team",
    description: "Only teammates with the link can view",
    link: "https://chat.example.com/share/team-9k4m2p",
  },
  {
    value: "public",
    title: "Create public link",
    description: "Anyone with the link can view",
    link: "https://chat.example.com/share/wa7x3n8q",
  },
];

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function ShadcncraftShareDialogDemo() {
  const [open, setOpen] = useState(true);
  const [scope, setScope] = useState<ShareScope>("private");
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  const activeOption = SCOPE_OPTIONS.find((item) => item.value === scope);
  const shareUrl = activeOption?.link ?? null;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleSelectScope = (nextScope: ShareScope) => {
    setScope(nextScope);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    await copyText(shareUrl);
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex min-h-[390px] w-full items-center justify-center p-2">
      <AnimatePresence mode="wait" initial={false}>
        {open ? (
          <motion.div
            key="share-dialog"
            role="dialog"
            aria-modal="false"
            aria-labelledby="shadcncraft-share-title"
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[436px] rounded-[20px] border border-neutral-200/90 bg-white p-6 shadow-[0_2px_16px_rgba(0,0,0,0.05)] dark:border-neutral-800 dark:bg-neutral-950"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="shadcncraft-share-title"
                  className="text-[18px] leading-snug font-semibold tracking-[-0.015em] text-neutral-950 dark:text-neutral-50"
                >
                  Share chat
                </h2>
                <p className="mt-2 text-[14px] leading-[1.5] text-neutral-500 dark:text-neutral-400">
                  Only messages up to this point are shared. Anything sent later
                  is not.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close share dialog"
                onClick={() => setOpen(false)}
                className="-mt-1 -mr-1 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-100"
              >
                <X className="size-4" strokeWidth={2} />
              </button>
            </div>

            {/* Scope Radio Cards */}
            <div
              role="radiogroup"
              aria-label="Conversation visibility"
              className="mt-5 flex flex-col gap-2.5"
            >
              {SCOPE_OPTIONS.map((option) => {
                const selected = option.value === scope;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleSelectScope(option.value)}
                    className={cn(
                      "group flex w-full cursor-pointer items-center justify-between gap-4 rounded-[12px] border px-4 py-3.5 text-left transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/70",
                      selected
                        ? "border-neutral-400/90 bg-neutral-100/80 dark:border-neutral-600 dark:bg-neutral-900"
                        : "border-neutral-200/90 bg-white hover:border-neutral-300 hover:bg-neutral-50/70 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-neutral-700 dark:hover:bg-neutral-900/50",
                    )}
                  >
                    <div className="min-w-0">
                      <div className="text-[15px] leading-snug font-medium text-neutral-950 dark:text-neutral-50">
                        {option.title}
                      </div>
                      <div className="mt-0.5 text-[14px] leading-snug text-neutral-500 dark:text-neutral-400">
                        {option.description}
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full transition-all duration-150",
                        selected
                          ? "bg-neutral-950 dark:bg-neutral-50"
                          : "border border-neutral-300 bg-white group-hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-950",
                      )}
                    >
                      {selected && (
                        <motion.span
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 30,
                          }}
                          className="size-2 rounded-full bg-white dark:bg-neutral-950"
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Instant Published Link Bar */}
            <AnimatePresence initial={false}>
              {shareUrl && (
                <motion.div
                  key="share-link-row"
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: "auto", marginTop: 12 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-2 rounded-[12px] border border-neutral-200/90 bg-neutral-50/80 px-3.5 py-2.5 dark:border-neutral-800 dark:bg-neutral-900/70">
                    <span className="truncate font-mono text-[13px] text-neutral-800 select-all dark:text-neutral-200">
                      {shareUrl}
                    </span>
                    <button
                      type="button"
                      aria-label={copied ? "Link copied" : "Copy share link"}
                      onClick={handleCopy}
                      className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-neutral-600 transition-colors hover:bg-neutral-200/80 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-50"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {copied ? (
                          <motion.span
                            key="copied"
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.7, opacity: 0 }}
                            transition={{ duration: 0.14 }}
                            className="inline-flex text-emerald-600 dark:text-emerald-400"
                          >
                            <Check className="size-3.5" strokeWidth={2.4} />
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copy"
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.7, opacity: 0 }}
                            transition={{ duration: 0.14 }}
                            className="inline-flex"
                          >
                            <Copy className="size-3.5" strokeWidth={2} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            key="reopen-trigger"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="flex flex-col items-center gap-3"
          >
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-900 shadow-xs transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-900"
            >
              <Share2 className="size-4" />
              <span>Share chat</span>
            </button>
            <span className="text-xs text-muted-foreground">
              Current access:{" "}
              {scope === "private"
                ? "Private"
                : scope === "team"
                  ? "Team link"
                  : "Public link"}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
