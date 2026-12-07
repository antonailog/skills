import { useEffect, useRef, useState } from "react";
import {
  IconBulb as Bulb,
  IconPencil as Pencil,
  IconScale as Scale,
  IconSearch as Search,
  IconSettings as Settings,
  IconTool as Tool,
  type TablerIcon,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";

const FOCUS_OUT_DELAY_MS = 100;

interface ActionCategory {
  icon: TablerIcon;
  label: string;
  key: string;
}

const actionCategories: ActionCategory[] = [
  { icon: Scale, label: "Decide", key: "decide" },
  { icon: Tool, label: "Troubleshoot", key: "troubleshoot" },
  { icon: Settings, label: "How-to", key: "howto" },
  { icon: Bulb, label: "Understand", key: "understand" },
  { icon: Pencil, label: "Create", key: "create" },
];

const promptSamples: Record<string, string[]> = {
  troubleshoot: [
    "My car starts then immediately stalls, but the electronics still work",
    "Wi-Fi keeps dropping on one laptop but not my phone — how do I fix it?",
    "My sourdough starter isn't rising after a week — what's wrong?",
    'Next.js build fails with "Module not found" only in production',
  ],
  howto: [
    "Move my photos off Google Photos without losing albums",
    "Set up a Proxmox home server for self-hosting",
    "Convert a folder of .txt files to clean HTML",
    "Set up a Plex media server to stream my movies",
  ],
  decide: [
    "Tesla vs Rivian — which should I buy?",
    "Standing vs sitting desk for lower-back pain — which and why?",
    "A budget mirrorless camera for travel under $1,000",
    "Notion vs Obsidian for a personal knowledge base",
  ],
  understand: [
    "What causes the northern lights?",
    "Why did the dinosaurs really go extinct?",
    "How does a nuclear reactor actually generate electricity?",
    "How do noise-cancelling headphones actually work?",
  ],
  create: [
    "Write a polite email asking my landlord to fix the broken heater this week",
    "Write an Instagram post announcing a bakery’s new autumn menu",
    "Write a short cover letter for a part-time barista job at a local café",
    "Write a text-to-video prompt for a 10-second clip of a cat surfing at sunset",
  ],
};

export interface ActionButtonsProps {
  onSelectPrompt: (prompt: string) => void;
  onCategoryClick: (category: string) => void;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
  className?: string;
}

export function ActionButtons({
  onSelectPrompt,
  onCategoryClick,
  inputRef,
  className,
}: ActionButtonsProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleCategoryClick = (category: ActionCategory) => {
    setActiveCategory(category.key);
    onCategoryClick(category.label);
  };

  const handlePromptClick = (prompt: string) => {
    setActiveCategory(null);
    onSelectPrompt(prompt);
  };

  const resetToButtons = () => {
    setActiveCategory(null);
  };

  useEffect(() => {
    if (!activeCategory) return;

    let focusTimeout: ReturnType<typeof setTimeout> | undefined;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        resetToButtons();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node) &&
        !inputRef?.current?.contains(e.target as Node)
      ) {
        resetToButtons();
      }
    };

    const handleFocusOut = () => {
      focusTimeout = setTimeout(() => {
        const activeElement = document.activeElement;
        if (
          !containerRef.current?.contains(activeElement) &&
          activeElement !== inputRef?.current
        ) {
          resetToButtons();
        }
      }, FOCUS_OUT_DELAY_MS);
    };

    document.addEventListener("keydown", handleEscape);
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("focusout", handleFocusOut);

    return () => {
      if (focusTimeout) clearTimeout(focusTimeout);
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("focusout", handleFocusOut);
    };
  }, [activeCategory, inputRef]);

  return (
    <div ref={containerRef} className={cn("relative h-[232px]", className)}>
      <div className="relative h-full">
        {/* Action buttons */}
        <div
          className={cn(
            "absolute inset-0 flex items-start justify-center pt-2 transition-opacity duration-[180ms] ease-[cubic-bezier(0.2,0,0,1)]",
            activeCategory ? "pointer-events-none opacity-0" : "opacity-100",
          )}
        >
          <div className="flex flex-wrap justify-center gap-2 px-2">
            {actionCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Button
                  key={category.key}
                  type="button"
                  variant="outline"
                  size="sm"
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-full whitespace-nowrap",
                    "px-3 text-xs sm:px-4 sm:text-sm",
                  )}
                  onClick={() => handleCategoryClick(category)}
                >
                  <Icon className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span>{category.label}</span>
                </Button>
              );
            })}
          </div>
        </div>

        {/* Prompt samples */}
        <div
          className={cn(
            "absolute inset-0 space-y-1 overflow-y-auto py-1 transition-opacity duration-[180ms] ease-[cubic-bezier(0.2,0,0,1)]",
            !activeCategory ? "pointer-events-none opacity-0" : "opacity-100",
          )}
        >
          {activeCategory &&
            promptSamples[activeCategory]?.map((prompt, index) => (
              <button
                key={index}
                type="button"
                className={cn(
                  "group flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm",
                  "transition-colors duration-[140ms] ease-[cubic-bezier(0.2,0,0,1)] hover:bg-muted",
                )}
                onClick={() => handlePromptClick(prompt)}
              >
                <Search className="h-3 w-3 shrink-0 text-muted-foreground group-hover:text-foreground" />
                <span className="line-clamp-2">{prompt}</span>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
