import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Button } from "@/ui/button";
import { Card, CardContent } from "./card";
import { SourceFavicons } from "./source-favicons";
import { displayUrlName, faviconUrl, type SearchResultItem } from "./utils";

export interface SearchResultsProps {
  results: SearchResultItem[];
  displayMode?: "grid" | "list";
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
}

/**
 * Ported from miurla/morphic components/search-results.tsx.
 * Replaced next/link with <a>, added overlapping SourceFavicons on the 4th "View N more" cell,
 * and lifted expanded state so the Demo can reset/collapse cleanly.
 */
export function SearchResults({
  results,
  displayMode = "grid",
  expanded,
  onExpandedChange,
}: SearchResultsProps) {
  const displayedGridResults = expanded ? results : results.slice(0, 3);
  const additionalResults = results.length > 3 ? results.slice(3) : [];
  const additionalResultsCount = additionalResults.length;

  if (displayMode === "list") {
    return (
      <div className="flex flex-col gap-2">
        {results.map((result, index) => (
          <a
            href={result.url}
            key={index}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <Card className="w-full transition-colors hover:bg-muted/50">
              <CardContent className="flex items-start space-x-2 p-2.5">
                <Avatar className="mt-0.5 h-4 w-4 shrink-0">
                  <AvatarImage
                    src={faviconUrl(result.url)}
                    alt={new URL(result.url).hostname}
                  />
                  <AvatarFallback className="text-[10px]">
                    {new URL(result.url).hostname[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="grow space-y-0.5 overflow-hidden">
                  <p className="line-clamp-1 text-sm font-medium">
                    {result.title || new URL(result.url).pathname}
                  </p>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {result.content}
                  </p>
                  <div className="mt-1 truncate text-xs text-muted-foreground/80">
                    <span className="underline">
                      {new URL(result.url).hostname}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1 sm:-m-1 sm:flex-row sm:flex-wrap sm:gap-0">
      {displayedGridResults.map((result, index) => (
        <div className="min-w-0 sm:w-1/4 sm:p-1" key={index}>
          <a
            href={result.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block h-full"
          >
            <Card className="h-full flex-1 rounded-md transition-colors hover:bg-muted/50">
              <CardContent className="flex h-full min-w-0 items-center justify-between gap-2 p-2 sm:flex-col sm:items-stretch">
                <p className="min-w-0 flex-1 line-clamp-1 text-xs leading-4 sm:min-h-8 sm:line-clamp-2">
                  {result.title || result.content}
                </p>
                <div className="flex max-w-[42%] min-w-0 shrink-0 items-center space-x-1 sm:mt-2 sm:max-w-full sm:shrink">
                  <Avatar className="h-4 w-4 shrink-0">
                    <AvatarImage
                      src={faviconUrl(result.url)}
                      alt={new URL(result.url).hostname}
                    />
                    <AvatarFallback className="text-[10px]">
                      {new URL(result.url).hostname[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 truncate text-xs opacity-60">
                    {displayUrlName(result.url)}
                  </div>
                </div>
              </CardContent>
            </Card>
          </a>
        </div>
      ))}
      {!expanded && additionalResultsCount > 0 && (
        <>
          <div className="flex justify-center py-1 sm:hidden">
            <Button
              variant="link"
              className="h-auto px-2 py-1 text-muted-foreground"
              onClick={() => onExpandedChange(true)}
            >
              View {additionalResultsCount} more
            </Button>
          </div>
          <div className="hidden sm:block sm:w-1/4 sm:p-1">
            <Card className="flex h-full flex-1 items-center justify-center rounded-md transition-colors hover:bg-muted/50">
              <CardContent className="flex h-full w-full flex-col items-start justify-between gap-2 p-2">
                <SourceFavicons results={additionalResults} maxDisplay={3} />
                <Button
                  variant="link"
                  className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
                  onClick={() => onExpandedChange(true)}
                >
                  View {additionalResultsCount} more
                </Button>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
