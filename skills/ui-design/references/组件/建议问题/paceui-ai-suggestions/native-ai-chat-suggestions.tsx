import { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";

export interface ChatSuggestionsProps {
  suggestions?: string[];
  onSelect: (suggestion: string) => void;
  onClose?: () => void;
  isLoading?: boolean;
  className?: string;
}

export const ChatSuggestions = ({
  suggestions,
  onSelect,
  onClose,
  isLoading,
  className,
}: ChatSuggestionsProps) => {
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    setIsDismissed(false);
  }, [suggestions, isLoading]);

  if (isDismissed) return null;

  const handleDismiss = () => {
    setIsDismissed(true);
    onClose?.();
  };

  if (isLoading) {
    return (
      <div className={cn("flex items-center gap-2 py-1", className)}>
        <div className="paceui-ai-suggestions-scrollbar flex flex-1 items-center gap-2 overflow-x-auto">
          <div className="text-muted-foreground flex shrink-0 animate-pulse items-center gap-1.5 px-1 text-xs font-medium">
            <Sparkles className="text-primary size-3.5" />
            <span className="hidden sm:inline">Generating follow-ups...</span>
          </div>
          <div className="bg-muted/60 h-7 w-28 shrink-0 animate-pulse rounded-md" />
          <div className="bg-muted/60 h-7 w-36 shrink-0 animate-pulse rounded-md" />
          <div className="bg-muted/60 h-7 w-24 shrink-0 animate-pulse rounded-md" />
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleDismiss}
          className="text-muted-foreground hover:text-foreground size-7 shrink-0"
          title="Hide suggestions"
          aria-label="Hide suggestions"
        >
          <X className="size-3.5" />
        </Button>
      </div>
    );
  }

  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="paceui-ai-suggestions-scrollbar flex grow gap-2 overflow-x-auto py-0.5">
        {suggestions.map((e, index) => (
          <Button
            key={index}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onSelect(e)}
            className="shrink-0 cursor-pointer font-normal whitespace-nowrap"
          >
            {e}
          </Button>
        ))}
      </div>
      <div className="flex h-8 shrink-0 items-center justify-center">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={handleDismiss}
          title="Hide suggestions"
          aria-label="Hide suggestions"
        >
          <X className="size-3.5" />
        </Button>
      </div>
    </div>
  );
};
