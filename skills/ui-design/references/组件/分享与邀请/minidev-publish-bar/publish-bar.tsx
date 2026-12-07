import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { StatusBadge } from "./status-badge";

type PublishStatus = "draft" | "published" | "scheduled";

const labels: Record<PublishStatus, string> = {
  draft: "Draft",
  published: "Published",
  scheduled: "Scheduled",
};

function PublishBar({
  status = "draft",
  note = "Changes save automatically",
  onPublish,
  onPreview,
  publishing = false,
  className,
}: {
  /** Current state, shown as a badge. */
  status?: PublishStatus;
  /** Muted line next to the badge. */
  note?: React.ReactNode;
  /** Fires when Publish is pressed. */
  onPublish?: () => void;
  /** Fires when Preview is pressed. */
  onPreview?: () => void;
  /** True while publishing: the button is disabled and reads "Publishing…". */
  publishing?: boolean;
  className?: string;
}) {
  return (
    <div
      data-slot="publish-bar"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-(--minidev-publish-bar-surface) px-4 py-3 shadow-(--minidev-publish-bar-shadow-highlight)",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <StatusBadge
          tone={
            status === "published"
              ? "success"
              : status === "scheduled"
                ? "accent"
                : "neutral"
          }
        >
          {labels[status]}
        </StatusBadge>
        {note ? (
          <p className="text-sm text-(--minidev-publish-bar-fg-muted)">{note}</p>
        ) : null}
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onPreview}>
          Preview
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={onPublish}
          disabled={publishing}
          aria-busy={publishing || undefined}
        >
          {publishing ? "Publishing…" : "Publish"}
        </Button>
      </div>
    </div>
  );
}

export { PublishBar };
export type { PublishStatus };
