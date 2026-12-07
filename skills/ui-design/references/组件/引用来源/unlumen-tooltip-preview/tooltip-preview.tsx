import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type HTMLAttributes,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

interface TooltipPreviewProps extends HTMLAttributes<HTMLAnchorElement> {
  href: string;
  title: string;
  description?: string;
  image?: string;
  favicon?: string;
  children: ReactNode;
}

function TooltipPreview({
  href,
  title,
  description,
  image,
  favicon,
  children,
  className,
  ...props
}: TooltipPreviewProps) {
  const [open, setOpen] = useState(false);
  const [faviconFailed, setFaviconFailed] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setFaviconFailed(false);
  }, [favicon]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const show = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setOpen(true), 200);
  };

  const hide = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setOpen(false), 100);
  };

  const domain = (() => {
    try {
      return new URL(href).hostname.replace(/^www\./, "");
    } catch {
      return href;
    }
  })();

  return (
    <span className="relative inline-block">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "underline decoration-dotted underline-offset-2 decoration-muted-foreground/50 transition-colors hover:decoration-foreground/60",
          className,
        )}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        {...props}
      >
        {children}
      </a>

      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            className={cn(
              "absolute bottom-full left-1/2 z-50 mb-3 block w-64 -translate-x-1/2",
              "rounded-xl border border-border bg-card shadow-xl shadow-black/10",
              "pointer-events-none overflow-hidden text-left",
            )}
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: 4,
              scale: 0.97,
              transition: { duration: 0.1 },
            }}
            transition={{ type: "spring", duration: 0.25, bounce: 0.1 }}
            onMouseEnter={show}
            onMouseLeave={hide}
          >
            {image && (
              <span className="block h-32 w-full overflow-hidden border-b border-border">
                <img
                  src={image}
                  alt={title}
                  className="h-full w-full object-cover"
                />
              </span>
            )}
            <span className="block space-y-1 p-3">
              <span className="flex items-center gap-2">
                {favicon && !faviconFailed ? (
                  <img
                    src={favicon}
                    alt=""
                    className="h-4 w-4 shrink-0 rounded-sm object-contain"
                    aria-hidden
                    onError={() => setFaviconFailed(true)}
                  />
                ) : (
                  <span
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded-sm bg-muted text-[9px] font-bold uppercase text-muted-foreground"
                    aria-hidden
                  >
                    {domain.charAt(0)}
                  </span>
                )}
                <span className="line-clamp-1 text-[12px] font-semibold leading-tight text-foreground">
                  {title}
                </span>
              </span>
              {description && (
                <span className="line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                  {description}
                </span>
              )}
              <span className="block truncate text-[11px] text-muted-foreground/60">
                {domain}
              </span>
            </span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export { TooltipPreview };
export type { TooltipPreviewProps };
