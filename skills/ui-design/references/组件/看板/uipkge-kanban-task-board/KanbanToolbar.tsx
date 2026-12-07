"use client";

import { ChevronDown, Filter, LayoutGrid, List, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { Input } from "@/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";
import { assignees, getInitials, priorityConfig } from "./useKanban";

export function KanbanToolbar({
  searchQuery,
  selectedPriority,
  selectedAssignee,
  viewMode,
  onSearchQueryChange,
  onSelectedPriorityChange,
  onSelectedAssigneeChange,
  onViewModeChange,
}: {
  searchQuery: string;
  selectedPriority: string | null;
  selectedAssignee: string | null;
  viewMode: "board" | "list";
  onSearchQueryChange: (value: string) => void;
  onSelectedPriorityChange: (value: string | null) => void;
  onSelectedAssigneeChange: (value: string | null) => void;
  onViewModeChange: (value: "board" | "list") => void;
}) {
  return (
    <div className="mb-3 flex shrink-0 flex-wrap items-center gap-2">
      <div className="relative w-56">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchQuery}
          placeholder="Search tasks..."
          className="h-8 pl-8 text-sm"
          onChange={(e) => onSearchQueryChange(e.target.value)}
        />
      </div>

      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
            <Filter className="size-3" />
            Priority
            {selectedPriority && (
              <Badge
                variant="default"
                className="ml-0.5 h-4 min-w-4 justify-center rounded px-1 text-xs"
              >
                1
              </Badge>
            )}
            <ChevronDown className="size-3 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-40">
          {Object.entries(priorityConfig).map(([key, config]) => {
            const Icon = config.icon;
            return (
              <DropdownMenuItem
                key={key}
                className="gap-2"
                onSelect={() =>
                  onSelectedPriorityChange(
                    selectedPriority === key ? null : key,
                  )
                }
              >
                <Icon className={cn("size-3.5", config.class)} />
                {config.label}
                {selectedPriority === key && (
                  <span className="ml-auto size-1.5 rounded-full bg-primary" />
                )}
              </DropdownMenuItem>
            );
          })}
          {selectedPriority && <DropdownMenuSeparator />}
          {selectedPriority && (
            <DropdownMenuItem onSelect={() => onSelectedPriorityChange(null)}>
              Clear filter
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {selectedAssignee && (
        <Badge
          variant="secondary"
          className="h-7 cursor-pointer gap-1 pr-1.5 text-xs"
          onClick={() => onSelectedAssigneeChange(null)}
        >
          {selectedAssignee}
          <X className="size-3 opacity-50" />
        </Badge>
      )}

      <div
        role="group"
        aria-label="View mode"
        className="ml-auto flex items-center gap-0.5 rounded-md bg-muted p-0.5"
      >
        <button
          type="button"
          aria-pressed={viewMode === "board"}
          title="Board view"
          onClick={() => onViewModeChange("board")}
          className={cn(
            "flex size-7 cursor-pointer items-center justify-center rounded-sm transition-colors",
            viewMode === "board"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <LayoutGrid className="size-3.5" />
        </button>
        <button
          type="button"
          aria-pressed={viewMode === "list"}
          title="List view"
          onClick={() => onViewModeChange("list")}
          className={cn(
            "flex size-7 cursor-pointer items-center justify-center rounded-sm transition-colors",
            viewMode === "list"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <List className="size-3.5" />
        </button>
      </div>

      <div className="flex items-center">
        {Object.entries(assignees).map(([key, a]) => (
          <Tooltip key={key}>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={`Filter by ${a.name}`}
                className={cn(
                  "relative -ml-1.5 cursor-pointer rounded-full ring-background transition-all outline-none first:ml-0 focus-visible:ring-1 focus-visible:ring-ring/50",
                  selectedAssignee === a.name
                    ? "z-20 ring-2 ring-primary"
                    : selectedAssignee && selectedAssignee !== a.name
                      ? "opacity-40 hover:opacity-70"
                      : "hover:z-10 hover:scale-110",
                )}
                onClick={() =>
                  onSelectedAssigneeChange(
                    selectedAssignee === a.name ? null : a.name,
                  )
                }
              >
                <Avatar className="size-7 border-2 border-background">
                  <AvatarFallback
                    className={cn("text-[10px] font-semibold", a.color)}
                  >
                    {getInitials(a.name)}
                  </AvatarFallback>
                </Avatar>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              {a.name}
              {selectedAssignee === a.name && (
                <span className="ml-1 text-muted-foreground">(filtered)</span>
              )}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}
