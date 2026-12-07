import type { ReactNode } from "react";

export type DemoFrameProps = {
  /** Header title. Leave it out for demos that draw their own app chrome. */
  title?: ReactNode;
  /** Muted text on the right of the header, e.g. "5 items". */
  meta?: ReactNode;
  /** Controls on the right of the header. */
  actions?: ReactNode;
  /** Extra classes for the root, e.g. `select-none`. */
  className?: string;
  /** The frame's height in px. Default 420. */
  height?: number;
  children: ReactNode;
};

/**
 * The standard Eased demo shell: 420px tall, 28rem wide unless a parent sets `--demo-width`,
 * shrinks to its container, 16px panel radius, and a 48px header with one title style.
 */
export function DemoFrame({ title, meta, actions, className = "", height, children }: DemoFrameProps) {
  return (
    <div
      style={height === undefined ? undefined : { height: `min(${height}px, var(--demo-max-height, ${height}px))` }}
      className={`@container relative flex h-[420px] w-full max-w-(--demo-width,28rem) min-w-0 flex-col overflow-hidden rounded-(--eased-radius-panel) border border-(--eased-line-subtle) bg-(--eased-surface) text-[0.875rem]/[1.45] tracking-[-0.006em] text-(--eased-text) [--pad:16px] [--radius-outer:var(--eased-radius-panel)] ${className}`}
    >
      {title !== undefined && (
        <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-(--eased-line-subtle) px-(--pad)">
          <div className="flex min-w-0 items-center gap-2 text-[0.875rem]/[1.45] tracking-[-0.006em] font-medium text-(--eased-text)">
            {typeof title === "string" ? <p className="truncate">{title}</p> : title}
          </div>
          {(meta !== undefined || actions) && (
            <div className="flex shrink-0 items-center gap-2">
              {meta !== undefined && <div className="text-[0.8125rem]/[1.4] tracking-[-0.003em] text-(--eased-text-muted) tabular-nums">{meta}</div>}
              {actions}
            </div>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
