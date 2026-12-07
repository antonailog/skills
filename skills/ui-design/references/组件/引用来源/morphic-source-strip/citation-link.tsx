import { memo, useEffect, useRef, useState } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { faviconUrl, isCitationLabel, type SearchResultItem } from "./utils";

interface CitationLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  citationData?: SearchResultItem;
  portalContainer?: HTMLElement | null;
}

const getHostname = (url: string): string => {
  try {
    return new URL(url).hostname;
  } catch {
    return "unknown";
  }
};

/**
 * Ported from miurla/morphic components/citation-link.tsx.
 * Non-modal Popover portaled into the demo container, with a brief 120ms close grace
 * so users can glide the pointer from the [n] pill onto the popover card.
 */
export const CitationLink = memo(function CitationLink({
  href,
  children,
  className,
  citationData,
  portalContainer,
}: CitationLinkProps) {
  const [open, setOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const childrenText = children?.toString() || "";
  const isCitation = isCitationLabel(childrenText);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const handleOpen = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpen(true);
  };

  const handleDelayedClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setOpen(false), 120);
  };

  const linkClasses = cn(
    isCitation
      ? "text-[10px] bg-muted text-muted-foreground rounded-full h-4 px-1.5 mx-0.5 inline-flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors duration-200 no-underline -translate-y-0.5 whitespace-nowrap"
      : "hover:underline inline-flex items-center gap-1.5",
    className,
  );

  if (!citationData || !isCitation) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClasses}
      >
        {children}
      </a>
    );
  }

  return (
    <PopoverPrimitive.Root modal={false} open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClasses}
          onMouseEnter={handleOpen}
          onMouseLeave={handleDelayedClose}
          onFocus={handleOpen}
          onBlur={handleDelayedClose}
        >
          {children}
        </a>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={portalContainer ?? undefined}>
        <PopoverPrimitive.Content
          className="z-50 w-72 rounded-md border bg-popover p-0 text-popover-foreground shadow-md outline-hidden data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          side="bottom"
          align="start"
          sideOffset={4}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onMouseEnter={handleOpen}
          onMouseLeave={handleDelayedClose}
        >
          <a
            href={citationData.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-md p-3 transition-colors hover:bg-accent/50"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Avatar className="h-4 w-4 shrink-0">
                  <AvatarImage
                    src={faviconUrl(citationData.url)}
                    alt={getHostname(citationData.url)}
                  />
                  <AvatarFallback className="text-[10px]">
                    {getHostname(citationData.url)[0]?.toUpperCase() || "?"}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate text-xs text-muted-foreground">
                  {getHostname(citationData.url)}
                </span>
              </div>
              <p className="line-clamp-1 text-sm font-medium">
                {citationData.title}
              </p>
              <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {citationData.content}
              </p>
            </div>
          </a>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
});
