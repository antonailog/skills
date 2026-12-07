import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { AvatarCluster } from "./avatar-cluster";
import { PaperAvatar } from "./paper-avatar";
import type { AgentConfig } from "./types";

export interface AgentPickerProps {
  agents: AgentConfig[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onStart: () => void;
  onClose?: () => void;
  className?: string;
}

export function AgentPicker({
  agents,
  selectedIds,
  onToggle,
  onStart,
  onClose,
  className,
}: AgentPickerProps) {
  const [lastActiveId, setLastActiveId] = React.useState<string | null>(
    selectedIds[selectedIds.length - 1] ?? null,
  );

  const selectedAgents = React.useMemo(
    () =>
      selectedIds
        .map((id) => agents.find((a) => a.id === id))
        .filter((a): a is AgentConfig => Boolean(a)),
    [agents, selectedIds],
  );

  const count = selectedAgents.length;

  return (
    <div
      className={cn(
        "relative flex w-full flex-col rounded-[26px] border border-neutral-200/90 bg-white px-5 pt-5 pb-5 shadow-xl dark:border-neutral-800 dark:bg-neutral-900",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-[17px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          Chat with your agents
        </h3>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-800 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-neutral-100"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Live animated paper avatar cluster */}
      <div className="mt-3 mb-1 flex min-h-[120px] items-center justify-center">
        {selectedAgents.length > 0 ? (
          <AvatarCluster agents={selectedAgents} avatarSize={58} />
        ) : (
          <div className="flex size-16 items-center justify-center rounded-2xl border border-dashed border-neutral-300 text-xs text-neutral-400 dark:border-neutral-700">
            0 selected
          </div>
        )}
      </div>

      <p className="mb-4 text-center text-[13.5px] text-neutral-500 dark:text-neutral-400">
        Choose who&apos;s joining the conversation.
      </p>

      {/* Compact pill selector matching BoardUI screenshot 1 */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {agents.map((agent, idx) => {
          const selected = selectedIds.includes(agent.id);
          const isHighlighted = selected && lastActiveId === agent.id;
          return (
            <button
              key={agent.id}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                onToggle(agent.id);
                if (!selected) setLastActiveId(agent.id);
              }}
              className={cn(
                "inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-medium transition-all",
                selected
                  ? "border border-neutral-600/80 bg-neutral-100/90 text-neutral-950 dark:border-neutral-300/80 dark:bg-neutral-800 dark:text-white"
                  : "border border-transparent bg-neutral-100/75 text-neutral-600 hover:bg-neutral-200/70 hover:text-neutral-900 dark:bg-neutral-800/60 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200",
                isHighlighted && "ring-2 ring-[#1769ff] ring-offset-2 ring-offset-white dark:ring-offset-neutral-900",
              )}
            >
              <PaperAvatar
                shape={agent.shape}
                paletteId={agent.paletteId}
                mood={agent.mood}
                size={22}
                animate={false}
                seed={idx + 11}
              />
              <span>{agent.name}</span>
            </button>
          );
        })}
      </div>

      {/* Primary blue CTA */}
      <button
        type="button"
        disabled={count === 0}
        onClick={onStart}
        className={cn(
          "mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-[#1769ff] px-5 text-[14.5px] font-medium text-white shadow-sm transition-all hover:bg-[#125ce6] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45",
        )}
      >
        Start chat · {count} {count === 1 ? "agent" : "agents"}
      </button>
    </div>
  );
}
