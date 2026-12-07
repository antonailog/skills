import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckIcon, MessageSquareIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Anchor = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export type MorphPanelProps = {
  /** Trigger text; also the panel's accessible name when it is a string. */
  label?: React.ReactNode;
  /** Icon before the label. */
  icon?: React.ReactNode;
  /** Panel width in px. */
  width?: number;
  /** Which corner of the trigger the panel grows from. */
  anchor?: Anchor;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Fires when the panel opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Custom panel as a render function. Receives close(), which also returns focus to the trigger. */
  children?: (api: { close: () => void }) => React.ReactNode;
  /** Called with the text by the default feedback form. Return a promise to show "Sending…"; reject to let the user retry. */
  onSubmit?: (text: string) => void | Promise<void>;
  className?: string;
};

const SPRING = { type: "spring", bounce: 0.16, duration: 0.5 } as const;
const POS: Record<Anchor, string> = {
  "top-left": "top-0 left-0 origin-top-left",
  "top-right": "top-0 right-0 origin-top-right",
  "bottom-left": "bottom-0 left-0 origin-bottom-left",
  "bottom-right": "bottom-0 right-0 origin-bottom-right",
};

function MorphPanel({
  label = "Feedback",
  icon = <MessageSquareIcon />,
  width = 340,
  anchor = "top-left",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
  onSubmit,
  className,
}: MorphPanelProps) {
  const reduce = useReducedMotion();
  const [inner, setInner] = React.useState(defaultOpen);
  const open = openProp ?? inner;
  const setOpen = (v: boolean) => {
    if (openProp === undefined) setInner(v);
    onOpenChange?.(v);
  };
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [refocus, setRefocus] = React.useState(false);
  const userOpenedRef = React.useRef(false);
  const t = reduce ? { duration: 0 } : SPRING;

  const close = (returnFocus = true) => {
    setRefocus(returnFocus);
    setOpen(false);
  };
  const closeRef = React.useRef(close);
  React.useEffect(() => {
    closeRef.current = close;
  });

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node))
        closeRef.current(false);
    };
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && closeRef.current();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      data-slot="morph-panel"
      data-state={open ? "open" : "closed"}
      className={cn("relative inline-block h-9", className)}
    >
      {/* Keeps the trigger's footprint in the layout while the panel floats. */}
      <span
        aria-hidden
        className="invisible inline-flex h-9 items-center gap-2 px-3.5 text-[0.8125rem] font-medium [&_svg]:size-4"
      >
        {icon}
        {label}
      </span>
      <motion.div
        layout
        transition={t}
        style={{
          borderRadius: open ? 16 : 10,
          boxShadow: open
            ? "var(--minidev-mp-shadow-overlay)"
            : "var(--minidev-mp-shadow-key)",
        }}
        className={cn(
          "absolute z-30 overflow-hidden border border-(--minidev-mp-border) bg-(--minidev-mp-raised) text-(--minidev-mp-fg)",
          POS[anchor],
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {open ? (
            <motion.div
              key="panel"
              layout="position"
              initial={
                reduce ? false : { opacity: 0, filter: "blur(6px)", scale: 0.98 }
              }
              animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
              exit={
                reduce
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      filter: "blur(6px)",
                      transition: { duration: 0.12 },
                    }
              }
              transition={
                reduce
                  ? { duration: 0 }
                  : { ...SPRING, opacity: { duration: 0.2, delay: 0.06 } }
              }
              style={{ width }}
              role="dialog"
              aria-label={typeof label === "string" ? label : "Panel"}
            >
              {children ? (
                children({ close: () => close() })
              ) : (
                <FeedbackForm
                  onSubmit={onSubmit}
                  close={() => close()}
                  shouldFocus={userOpenedRef.current}
                />
              )}
            </motion.div>
          ) : (
            <motion.button
              key="trigger"
              autoFocus={refocus}
              layout="position"
              type="button"
              onClick={() => {
                userOpenedRef.current = true;
                setOpen(true);
              }}
              aria-expanded={false}
              initial={reduce ? false : { opacity: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={
                reduce
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      filter: "blur(4px)",
                      transition: { duration: 0.1 },
                    }
              }
              transition={{ duration: 0.18 }}
              className="inline-flex h-9 cursor-pointer items-center gap-2 px-3.5 text-[0.8125rem] font-medium whitespace-nowrap transition-colors duration-[70ms] outline-none hover:bg-(--minidev-mp-fg)/[0.035] focus-visible:bg-(--minidev-mp-fg)/[0.05] [&_svg]:size-4 [&_svg]:text-(--minidev-mp-fg-muted)"
            >
              {icon}
              {label}
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function FeedbackForm({
  onSubmit,
  close,
  shouldFocus,
}: {
  onSubmit?: (text: string) => void | Promise<void>;
  close: () => void;
  shouldFocus: boolean;
}) {
  const [text, setText] = React.useState("");
  const [phase, setPhase] = React.useState<"idle" | "sending" | "sent">("idle");
  const ref = React.useRef<HTMLTextAreaElement>(null);
  React.useEffect(() => {
    if (shouldFocus) {
      ref.current?.focus();
    }
  }, [shouldFocus]);

  const closeRef = React.useRef(close);
  React.useEffect(() => {
    closeRef.current = close;
  });
  React.useEffect(() => {
    if (phase !== "sent") return;
    const id = setTimeout(() => closeRef.current(), 1500);
    return () => clearTimeout(id);
  }, [phase]);

  const send = async () => {
    if (!text.trim() || phase !== "idle") return;
    setPhase("sending");
    try {
      await (onSubmit?.(text) ?? new Promise((r) => setTimeout(r, 700)));
      setPhase("sent");
    } catch {
      setPhase("idle");
    }
  };

  if (phase === "sent") {
    return (
      <div
        className="grid h-[188px] place-items-center p-6 text-center"
        aria-live="polite"
      >
        <div>
          <span
            style={{ boxShadow: "var(--minidev-mp-shadow-ink)" }}
            className="minidev-mp-pop-in mx-auto grid size-9 place-items-center rounded-full bg-(--minidev-mp-success) text-(--minidev-mp-on-accent)"
          >
            <CheckIcon className="size-4" strokeWidth={2.5} />
          </span>
          <p className="mt-3 text-sm font-medium text-(--minidev-mp-fg)">
            Sent. Thank you.
          </p>
          <p className="mt-1 text-xs text-(--minidev-mp-fg-muted)">
            We read every note, usually the same day.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <div className="flex items-center justify-between px-4 pt-3.5">
        <p className="text-[0.8125rem] font-medium">Send feedback</p>
        <span className="font-mono text-[10px] text-(--minidev-mp-fg-subtle) tabular-nums">
          {text.length}/500
        </span>
      </div>
      <textarea
        ref={ref}
        value={text}
        maxLength={500}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            send();
          }
        }}
        placeholder="What would make Lumen better for you?"
        aria-label="Feedback"
        className="mt-2 block h-24 w-full resize-none bg-transparent px-4 text-sm leading-[1.55] text-(--minidev-mp-fg) outline-none placeholder:text-(--minidev-mp-fg-subtle)"
      />
      <div className="flex items-center justify-between gap-2 border-t border-(--minidev-mp-border) bg-(--minidev-mp-sunken)/60 px-2 py-2">
        <button
          type="button"
          onClick={close}
          className="h-7 cursor-pointer rounded-md px-2.5 text-xs font-medium text-(--minidev-mp-fg-muted) outline-none hover:bg-(--minidev-mp-fg)/5 hover:text-(--minidev-mp-fg) focus-visible:ring-2 focus-visible:ring-(--minidev-mp-accent)"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!text.trim() || phase === "sending"}
          style={{ boxShadow: "var(--minidev-mp-shadow-ink)" }}
          className="inline-flex h-7 cursor-pointer items-center gap-2 rounded-md bg-(--minidev-mp-ink) pr-1.5 pl-2.5 text-xs font-medium text-(--minidev-mp-on-ink) transition-[background-color,opacity] duration-[70ms] outline-none hover:bg-(--minidev-mp-ink-hover) focus-visible:ring-2 focus-visible:ring-(--minidev-mp-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-(--minidev-mp-sunken) disabled:cursor-not-allowed disabled:opacity-50"
        >
          {phase === "sending" ? "Sending…" : "Send"}
          <kbd className="rounded-[4px] bg-(--minidev-mp-on-ink)/15 px-1 font-mono text-[10px] leading-4">
            ⌘↵
          </kbd>
        </button>
      </div>
    </form>
  );
}

export { MorphPanel };
