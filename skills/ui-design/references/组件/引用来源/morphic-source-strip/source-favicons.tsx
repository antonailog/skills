import { cn } from "@/lib/utils";
import { faviconUrl, type SearchResultItem } from "./utils";

interface SourceFaviconsProps {
  results: SearchResultItem[];
  maxDisplay?: number;
  className?: string;
}

/**
 * Displays overlapping favicons from search results.
 * Ported from miurla/morphic components/source-favicons.tsx (next/image replaced with <img>).
 */
export function SourceFavicons({
  results,
  maxDisplay = 3,
  className,
}: SourceFaviconsProps) {
  const favicons = Array.from(
    new Set(
      results.map((result) => {
        try {
          return new URL(result.url).hostname;
        } catch {
          return null;
        }
      }),
    ),
  )
    .filter((domain): domain is string => domain !== null)
    .map((domain) => ({ domain, src: faviconUrl(domain) }))
    .filter((entry) => entry.src !== "")
    .slice(0, maxDisplay);

  if (favicons.length === 0) {
    return null;
  }

  return (
    <div className={cn("flex items-center", className)}>
      {favicons.map(({ domain, src }, index) => (
        <div
          key={domain}
          className="relative overflow-hidden rounded-full border border-background"
          style={{
            marginLeft: index > 0 ? "-6px" : "0",
            zIndex: favicons.length - index,
          }}
        >
          <img
            src={src}
            alt={domain}
            width={16}
            height={16}
            className="size-4 bg-background"
          />
        </div>
      ))}
    </div>
  );
}
