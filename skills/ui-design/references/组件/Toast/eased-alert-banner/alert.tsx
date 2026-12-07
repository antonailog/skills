import { AnimatePresence, motion } from "motion/react";
import { useRef, type ReactNode } from "react";
import { AutoHeight } from "./auto-height";
import {
  exitFast,
  reducedFade,
  swap,
  swapIn,
  swapOut,
  swapShown,
  useSafeReducedMotion,
} from "./motion";

export type AlertTone = "neutral" | "info" | "success" | "warning" | "danger";

export type AlertProps = {
  tone?: AlertTone;
  title: ReactNode;
  children?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  onDismiss?: () => void;
  open?: boolean;
  role?: "status" | "alert" | "none";
  className?: string;
  innerClassName?: string;
};

const TONE: Record<AlertTone, { box: string; icon: string }> = {
  neutral: {
    box: "border-(--eab-line-subtle) bg-(--eab-surface-sunken)",
    icon: "text-(--eab-text-secondary)",
  },
  info: {
    box: "border-(--eab-info-border) bg-(--eab-info-subtle)",
    icon: "text-(--eab-info-text)",
  },
  success: {
    box: "border-(--eab-success-border) bg-(--eab-success-subtle)",
    icon: "text-(--eab-success-text)",
  },
  warning: {
    box: "border-(--eab-warning-border) bg-(--eab-warning-subtle)",
    icon: "text-(--eab-warning-text)",
  },
  danger: {
    box: "border-(--eab-danger-border) bg-(--eab-danger-subtle)",
    icon: "text-(--eab-danger-text)",
  },
};

const path = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const ICONS: Record<AlertTone, ReactNode> = {
  neutral: (
    <svg viewBox="0 0 16 16" className="size-4">
      <circle cx="8" cy="8" r="6.25" {...path} />
      <path d="M8 7.25v3.5M8 5.25v.01" {...path} />
    </svg>
  ),
  info: (
    <svg viewBox="0 0 16 16" className="size-4">
      <circle cx="8" cy="8" r="6.25" {...path} />
      <path d="M8 7.25v3.5M8 5.25v.01" {...path} />
    </svg>
  ),
  success: (
    <svg viewBox="0 0 16 16" className="size-4">
      <circle cx="8" cy="8" r="6.25" {...path} />
      <path d="M5.5 8.25 7.25 10l3.25-3.75" {...path} />
    </svg>
  ),
  warning: (
    <svg viewBox="0 0 16 16" className="size-4">
      <path
        d="M7.13 2.5a1 1 0 0 1 1.74 0l5.2 9.25a1 1 0 0 1-.87 1.5H2.8a1 1 0 0 1-.87-1.5Z"
        {...path}
      />
      <path d="M8 6.5v2.75M8 11.25v.01" {...path} />
    </svg>
  ),
  danger: (
    <svg viewBox="0 0 16 16" className="size-4">
      <circle cx="8" cy="8" r="6.25" {...path} />
      <path d="M8 4.75V8.5M8 10.75v.01" {...path} />
    </svg>
  ),
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function focusTarget(root: HTMLElement) {
  let own: HTMLElement = root;
  while (own.parentElement && own.parentElement.childElementCount === 1) {
    own = own.parentElement;
  }
  const candidates = [
    ...(own.parentElement?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []),
  ].filter((el) => !root.contains(el) && el.getClientRects().length > 0);
  const after = candidates.find(
    (el) =>
      root.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING
  );
  return after ?? candidates.at(-1) ?? null;
}

export function Alert({
  tone = "info",
  title,
  children,
  icon,
  actions,
  onDismiss,
  open = true,
  role = "status",
  className = "",
  innerClassName = "",
}: AlertProps) {
  const reduced = useSafeReducedMotion();
  const glyph = icon === undefined ? ICONS[tone] : icon;
  const box = useRef<HTMLDivElement>(null);

  const dismiss = () => {
    const root = box.current;
    if (root?.contains(document.activeElement)) {
      (focusTarget(root) ?? root).focus({ preventScroll: true });
    }
    onDismiss?.();
  };

  return (
    <AutoHeight
      open={open}
      className={className}
      innerClassName={innerClassName}
    >
      <div
        ref={box}
        tabIndex={-1}
        role={role === "none" ? undefined : role}
        style={{
          transitionTimingFunction: "var(--eab-ease-standard)",
        }}
        className={`grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-2.5 rounded-(--eab-radius-control) border px-3 py-2.5 outline-none transition-colors duration-150 ${TONE[tone].box}`}
      >
        <span
          aria-hidden
          style={{
            transitionTimingFunction: "var(--eab-ease-standard)",
          }}
          className={`relative flex h-5 w-4 items-center transition-colors duration-150 ${glyph ? "" : "hidden"} ${TONE[tone].icon}`}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={tone}
              className="flex"
              initial={reduced ? { opacity: 0 } : swapIn}
              animate={reduced ? { opacity: 1 } : swapShown}
              exit={
                reduced
                  ? { opacity: 0, transition: reducedFade }
                  : { ...swapOut, transition: exitFast }
              }
              transition={reduced ? reducedFade : swap}
            >
              {glyph}
            </motion.span>
          </AnimatePresence>
        </span>
        <div
          className={`flex min-w-0 flex-col gap-0.5 ${glyph ? "" : "col-span-2"}`}
        >
          <p className="eab-text-ui font-medium text-(--eab-text) text-pretty">
            {title}
          </p>
          {children != null && (
            <div className="eab-text-ui-sm text-(--eab-text-secondary) text-pretty">
              {children}
            </div>
          )}
          {actions != null && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {actions}
            </div>
          )}
        </div>
        {onDismiss ? (
          <button
            type="button"
            aria-label="Dismiss"
            onClick={dismiss}
            className="eab-dismiss-btn eab-press-icon -me-1 -mt-0.5 flex size-6 cursor-pointer items-center justify-center rounded-(--eab-radius-control-xs)"
          >
            <svg viewBox="0 0 16 16" aria-hidden className="size-3.5">
              <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" {...path} />
            </svg>
          </button>
        ) : (
          <span />
        )}
      </div>
    </AutoHeight>
  );
}
