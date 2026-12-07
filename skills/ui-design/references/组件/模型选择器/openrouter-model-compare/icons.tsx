import { cn } from "@/lib/utils";

export type ORProvider =
  | "openai"
  | "google"
  | "anthropic"
  | "xai"
  | "meta"
  | "mistral"
  | "deepseek"
  | "inkling"
  | "daisyrose"
  | "avatar";

export function ORProviderIcon({
  provider,
  size = "sm",
  className,
}: {
  provider: ORProvider;
  size?: "xs" | "sm";
  className?: string;
}) {
  const box = size === "xs" ? "size-4" : "size-5";

  if (provider === "google") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md border border-neutral-200/80 bg-white dark:border-neutral-700 dark:bg-neutral-900",
          box,
          className,
        )}
      >
        <svg viewBox="0 0 24 24" className="size-3 text-blue-500" fill="currentColor" aria-hidden="true">
          <path d="M12 2c.5 4.9 3.1 7.5 8 8-4.9.5-7.5 3.1-8 8-.5-4.9-3.1-7.5-8-8 4.9-.5 7.5-3.1 8-8Z" />
        </svg>
      </span>
    );
  }

  if (provider === "anthropic") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md bg-amber-100 text-neutral-900 dark:bg-amber-900/50 dark:text-amber-100",
          box,
          className,
        )}
      >
        <svg viewBox="0 0 24 24" className="size-3" fill="currentColor" aria-hidden="true">
          <path d="M7.65 5h2.54l4.88 14h-2.48l-.96-2.96H6.89L5.93 19H3.45L7.65 5Zm.04 8.76h3.14L9.26 8.88l-1.57 4.88ZM14.65 5h2.48L22 19h-2.48L14.65 5Z" />
        </svg>
      </span>
    );
  }

  if (provider === "openai") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md border border-neutral-200/80 bg-white text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100",
          box,
          className,
        )}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="7.5" strokeDasharray="5 2.5" />
          <polygon points="12,8.5 15,10.2 15,13.8 12,15.5 9,13.8 9,10.2" />
        </svg>
      </span>
    );
  }

  if (provider === "inkling") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800",
          box,
          className,
        )}
      >
        <span className="size-2.5 rounded-[2px] bg-neutral-800 dark:bg-neutral-200" />
      </span>
    );
  }

  if (provider === "daisyrose") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md border border-orange-200/80 bg-orange-50 text-orange-600 dark:border-orange-900 dark:bg-orange-950/60 dark:text-orange-300",
          box,
          className,
        )}
      >
        <svg viewBox="0 0 24 24" className="size-3" fill="currentColor" aria-hidden="true">
          <path d="M12 3c2.8 4 5.5 7 5.5 10.5a5.5 5.5 0 1 1-11 0C6.5 10 9.2 7 12 3Z" />
        </svg>
      </span>
    );
  }

  if (provider === "mistral") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md bg-amber-500/15 text-orange-600",
          box,
          className,
        )}
      >
        <svg viewBox="0 0 20 20" className="size-3" fill="currentColor" aria-hidden="true">
          <rect x="2" y="4" width="4" height="12" rx="0.5" fill="#f59e0b" />
          <rect x="8" y="8" width="4" height="8" rx="0.5" fill="#ea580c" />
          <rect x="14" y="4" width="4" height="12" rx="0.5" fill="#dc2626" />
        </svg>
      </span>
    );
  }

  if (provider === "avatar") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-cyan-400 via-violet-500 to-fuchsia-500 text-white",
          box,
          className,
        )}
      >
        <span className="size-2 rotate-45 rounded-[1px] bg-white/90" />
      </span>
    );
  }

  if (provider === "deepseek") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md bg-indigo-100 text-[9px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
          box,
          className,
        )}
      >
        DS
      </span>
    );
  }

  if (provider === "meta") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md bg-sky-100 text-[9px] font-bold text-sky-700 dark:bg-sky-950 dark:text-sky-300",
          box,
          className,
        )}
      >
        ∞
      </span>
    );
  }

  // xai
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-white text-[9.5px] font-extrabold text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100",
        box,
        className,
      )}
    >
      X
    </span>
  );
}
