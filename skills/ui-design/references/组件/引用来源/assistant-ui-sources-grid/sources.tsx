import { ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CollapsibleRoot as Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./collapsible-root";
import { collapsePanel, fieldInteractive, mono, paper } from "./surfaces";
import { hostOf, safeHref } from "./href";

export interface Source {
  domain?: string | undefined;
  title: string;
  url?: string | undefined;
  snippet?: string | undefined;
  author?: string | undefined;
  publishedAt?: string | undefined;
}

export interface SourcesProps {
  sources: readonly Source[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  layout?: "grid" | "list" | undefined;
  hideTrigger?: boolean | undefined;
  locale?: string | undefined;
  className?: string | undefined;
}

export function SourceGlyph({ domain }: { domain: string }) {
  return (
    <span
      aria-hidden
      className="flex size-4 shrink-0 items-center justify-center rounded bg-foreground/[0.06] text-[9px] font-medium text-muted-foreground"
    >
      {domain.charAt(0).toUpperCase()}
    </span>
  );
}

const displayDomain = (source: Source) => source.domain || hostOf(source.url);

const formatPublishedAt = (publishedAt: string | undefined, locale: string) => {
  if (!publishedAt) return undefined;
  const date = new Date(publishedAt);
  if (Number.isNaN(date.valueOf())) return undefined;
  const options: Intl.DateTimeFormatOptions = {
    month: "short",
    year: "numeric",
  };
  try {
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-US", options).format(date);
  }
};

export function Sources({
  sources,
  open,
  onOpenChange,
  layout = "grid",
  hideTrigger = false,
  locale = "en-US",
  className,
}: SourcesProps) {
  const badgeDomains = sources
    .map(displayDomain)
    .filter((domain): domain is string => domain !== undefined)
    .slice(0, 3);

  return (
    <Collapsible
      data-slot="sources"
      data-layout={layout}
      open={open}
      onOpenChange={onOpenChange}
      className={cn("w-full max-w-sm", className)}
    >
      {hideTrigger ? null : (
        <CollapsibleTrigger
          className={cn(
            fieldInteractive,
            "group/trigger inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs text-foreground/60 outline-none hover:text-foreground/90",
          )}
        >
          {badgeDomains.length > 0 ? (
            <span aria-hidden className="flex -space-x-1">
              {badgeDomains.map((domain, index) => (
                <span
                  key={`${domain}-${index}`}
                  data-slot="sources-badge"
                  className="flex size-4 items-center justify-center rounded-full bg-foreground/[0.08] text-[8px] font-medium text-muted-foreground ring-1 ring-background dark:ring-popover"
                >
                  {domain.charAt(0).toUpperCase()}
                </span>
              ))}
            </span>
          ) : null}
          <span>Sources</span>
          <span className={cn(mono, "text-muted-foreground tabular-nums")}>
            {sources.length}
          </span>
          <ChevronDownIcon className="size-3 opacity-60 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] group-data-[open]/trigger:rotate-180 group-data-[panel-open]/trigger:rotate-180 motion-reduce:transition-none" />
        </CollapsibleTrigger>
      )}
      <CollapsibleContent className={cn(collapsePanel, "outline-none")}>
        <div
          className={
            layout === "list"
              ? "flex flex-col pt-2.5"
              : "grid grid-cols-2 gap-2 pt-2.5"
          }
        >
          {sources.map((source, index) => {
            const domain = displayDomain(source);
            const href = safeHref(source.url);
            const meta = [
              source.author,
              formatPublishedAt(source.publishedAt, locale),
            ]
              .filter((value): value is string => Boolean(value))
              .join(" · ");
            const cardClassName =
              layout === "list"
                ? "flex flex-col gap-1 rounded-xl px-2.5 py-1.5 transition-colors duration-300 outline-none hover:bg-foreground/[0.03] focus-visible:ring-1 focus-visible:ring-foreground/20 focus-visible:ring-inset motion-reduce:transition-none"
                : cn(
                    paper,
                    "flex flex-col gap-1.5 rounded-2xl p-3 transition-transform duration-150 outline-none hover:-translate-y-px focus-visible:ring-1 focus-visible:ring-foreground/20 focus-visible:ring-inset motion-reduce:transition-none",
                  );
            const glyph = domain ? <SourceGlyph domain={domain} /> : null;
            const details = (
              <>
                {source.snippet ? (
                  <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {source.snippet}
                  </span>
                ) : null}
                {meta ? (
                  <span className="truncate text-xs text-muted-foreground">
                    {meta}
                  </span>
                ) : null}
              </>
            );
            const content =
              layout === "list" ? (
                <>
                  <div className="flex min-w-0 items-center gap-2.5">
                    {glyph}
                    <span className="min-w-0 flex-1 truncate text-[13.5px] text-foreground/90">
                      {source.title}
                    </span>
                    {domain ? (
                      <span
                        className={cn(
                          mono,
                          "max-w-[40%] min-w-0 truncate text-muted-foreground",
                        )}
                      >
                        {domain}
                      </span>
                    ) : null}
                  </div>
                  {source.snippet || meta ? (
                    <div
                      className={cn(
                        "flex min-w-0 flex-col gap-1",
                        domain && "pl-6.5",
                      )}
                    >
                      {details}
                    </div>
                  ) : null}
                </>
              ) : (
                <>
                  {domain ? (
                    <div className="flex items-center gap-1.5">
                      {glyph}
                      <span
                        className={cn(mono, "truncate text-muted-foreground")}
                      >
                        {domain}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="line-clamp-2 text-[13px] leading-snug font-medium text-foreground/90">
                      {source.title}
                    </span>
                    {details}
                  </div>
                </>
              );

            if (href) {
              return (
                <a
                  key={`${source.url ?? source.domain ?? source.title}-${index}`}
                  data-slot="source-card"
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cardClassName}
                >
                  {content}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              );
            }

            return (
              <div
                key={`${source.url ?? source.domain ?? source.title}-${index}`}
                data-slot="source-card"
                className={cardClassName}
              >
                {content}
              </div>
            );
          })}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
