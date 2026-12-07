import * as React from "react";

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function scrollIntoViewWithin(
  el: HTMLElement | null | undefined,
  { smooth = false, margin = 8 }: { smooth?: boolean; margin?: number } = {},
): void {
  if (
    !el ||
    typeof el.getBoundingClientRect !== "function" ||
    typeof window === "undefined"
  ) {
    return;
  }
  let c: HTMLElement | null = el.parentElement;
  while (c) {
    const oy = getComputedStyle(c).overflowY;
    if (
      (oy === "auto" || oy === "scroll") &&
      c.scrollHeight > c.clientHeight + 1
    ) {
      break;
    }
    c = c.parentElement;
  }
  if (!c) return;
  const er = el.getBoundingClientRect();
  const cr = c.getBoundingClientRect();
  let delta = 0;
  if (er.top < cr.top + margin) delta = er.top - cr.top - margin;
  else if (er.bottom > cr.bottom - margin)
    delta = er.bottom - cr.bottom + margin;
  if (delta === 0) return;
  if (smooth && typeof c.scrollTo === "function") {
    c.scrollTo({ top: c.scrollTop + delta, behavior: "smooth" });
  } else {
    c.scrollTop += delta;
  }
}

export const streamItemVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
} as const;

export function useCopy({
  resetMs = 1600,
  onCopy,
}: { resetMs?: number; onCopy?: (text: string) => void } = {}) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const copy = React.useCallback(
    async (text: string): Promise<boolean> => {
      let ok = false;
      try {
        if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch {
        ok = false;
      }
      onCopy?.(text);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), resetMs);
      return ok;
    },
    [resetMs, onCopy],
  );
  return { copied, copy };
}

export function useDisclosure({
  open,
  defaultOpen = false,
  onOpenChange,
  idPrefix = "mcr",
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  idPrefix?: string;
} = {}) {
  const isControlled = open !== undefined;
  const [internal, setInternal] = React.useState(defaultOpen);
  const actualOpen = isControlled ? open : internal;
  const reactId = React.useId();
  const triggerId = `${idPrefix}-tr-${reactId}`;
  const panelId = `${idPrefix}-pn-${reactId}`;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setInternal(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );
  const toggle = React.useCallback(
    () => setOpen(!actualOpen),
    [setOpen, actualOpen],
  );

  return {
    open: actualOpen,
    setOpen,
    toggle,
    triggerProps: {
      id: triggerId,
      "aria-expanded": actualOpen,
      "aria-controls": panelId,
      onClick: toggle,
    },
    panelProps: {
      id: panelId,
      role: "region" as const,
      "aria-labelledby": triggerId,
    },
  };
}
