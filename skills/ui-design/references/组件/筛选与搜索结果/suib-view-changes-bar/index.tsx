// 自建仿制：参考 https://www.shadcn-ui-blocks.com/blocks/application-pro/filters-and-search/view-changes-bar，不是原作代码
// 交互补全：原站预览页为静态展示，此处补充了逐条 Undo 实时重算 Resulting query、Discard 还原、Save as new view 行内命名保存、Update view 同步与一键重置演练交互

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpDown,
  Check,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";

type ChangeKind = "added" | "removed" | "sort";

interface ViewChange {
  id: string;
  kind: ChangeKind;
  token?: string;
  fromSort?: string;
  toSort?: string;
}

const INITIAL_VIEW_NAME = "Sprint 24 planning";
const SUBSCRIBER_COUNT = 12;

const INITIAL_CHANGES: ViewChange[] = [
  {
    id: "add-priority",
    kind: "added",
    token: "priority:high",
  },
  {
    id: "remove-label",
    kind: "removed",
    token: "label:design",
  },
  {
    id: "change-sort",
    kind: "sort",
    fromSort: "Created date",
    toSort: "Updated date, newest first",
  },
];

function buildQuery(changes: ViewChange[]): string {
  const hasAddedPriority = changes.some((c) => c.id === "add-priority");
  const hasRemovedLabel = changes.some((c) => c.id === "remove-label");
  const hasChangedSort = changes.some((c) => c.id === "change-sort");

  const tokens = ["status:open", "sprint:24"];
  if (!hasRemovedLabel) {
    tokens.push("label:design");
  }
  if (hasAddedPriority) {
    tokens.push("priority:high");
  }
  tokens.push(hasChangedSort ? "sort:updated-desc" : "sort:created-desc");
  return tokens.join(" ");
}

type CommitState =
  | { kind: "editing" }
  | { kind: "discarded" }
  | { kind: "updated"; savedQuery: string }
  | { kind: "saved-new"; newViewName: string; savedQuery: string };

export default function SuibViewChangesBarDemo() {
  const [viewName, setViewName] = useState(INITIAL_VIEW_NAME);
  const [changes, setChanges] = useState<ViewChange[]>(INITIAL_CHANGES);
  const [commitState, setCommitState] = useState<CommitState>({
    kind: "editing",
  });
  const [isNamingNewView, setIsNamingNewView] = useState(false);
  const [draftNewName, setDraftNewName] = useState(
    `${INITIAL_VIEW_NAME} (copy)`,
  );

  const resultingQuery = useMemo(() => buildQuery(changes), [changes]);

  const handleUndo = (id: string) => {
    setChanges((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (next.length === 0) {
        setCommitState({ kind: "discarded" });
      }
      return next;
    });
  };

  const handleDiscard = () => {
    setIsNamingNewView(false);
    setChanges([]);
    setCommitState({ kind: "discarded" });
  };

  const handleUpdateView = () => {
    setIsNamingNewView(false);
    const committedQuery = resultingQuery;
    setChanges([]);
    setCommitState({ kind: "updated", savedQuery: committedQuery });
  };

  const handleOpenSaveAsNew = () => {
    setDraftNewName(`${viewName} (copy)`);
    setIsNamingNewView(true);
  };

  const handleConfirmSaveAsNew = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftNewName.trim() || `${viewName} (copy)`;
    const committedQuery = resultingQuery;
    setViewName(cleaned);
    setIsNamingNewView(false);
    setChanges([]);
    setCommitState({
      kind: "saved-new",
      newViewName: cleaned,
      savedQuery: committedQuery,
    });
  };

  const handleResetDemo = () => {
    setViewName(INITIAL_VIEW_NAME);
    setChanges(INITIAL_CHANGES);
    setIsNamingNewView(false);
    setCommitState({ kind: "editing" });
  };

  const changeCount = changes.length;
  const isDirty = commitState.kind === "editing" && changeCount > 0;

  return (
    <div className="mx-auto w-full max-w-[740px]">
      {/* Header */}
      <div className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-foreground">
              {viewName}
            </h3>
            <span className="inline-flex items-center rounded-full border border-border bg-background px-2.5 py-0.5 text-[11.5px] font-medium text-foreground/90">
              {commitState.kind === "saved-new" ? "New saved view" : "Saved view"}
            </span>
          </div>

          {changes.length < INITIAL_CHANGES.length && isDirty && (
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <RotateCcw className="size-3" />
              Restore all 3 changes
            </button>
          )}
        </div>
        <p className="mt-1 text-[13.5px] text-muted-foreground">
          {isDirty
            ? "You changed this view's filters and sort since it was last saved."
            : commitState.kind === "updated"
              ? `Changes synced for all ${SUBSCRIBER_COUNT} subscribers of ${INITIAL_VIEW_NAME}.`
              : commitState.kind === "saved-new"
                ? `Created as a separate view. ${INITIAL_VIEW_NAME} remains unchanged.`
                : "All filters and sort order match the last saved version."}
        </p>
      </div>

      {/* Main card */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
        <AnimatePresence mode="wait" initial={false}>
          {isDirty ? (
            <motion.div
              key="dirty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="divide-y divide-border"
            >
              {/* Top action bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2">
                  <span
                    className="size-1.5 shrink-0 rounded-full bg-foreground"
                    aria-hidden="true"
                  />
                  <span className="text-[13.5px] font-medium text-foreground">
                    {changeCount} unsaved{" "}
                    {changeCount === 1 ? "change" : "changes"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleDiscard}
                    className="h-8 cursor-pointer px-2.5 text-[13px] font-medium text-muted-foreground hover:text-foreground"
                  >
                    Discard
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleOpenSaveAsNew}
                    className="h-8 cursor-pointer rounded-lg px-3 text-[13px] font-medium shadow-2xs"
                  >
                    Save as new view
                  </Button>
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    onClick={handleUpdateView}
                    className="h-8 cursor-pointer rounded-lg px-3.5 text-[13px] font-medium"
                  >
                    Update view
                  </Button>
                </div>
              </div>

              {/* Inline save-as-new form */}
              <AnimatePresence initial={false}>
                {isNamingNewView && (
                  <motion.form
                    onSubmit={handleConfirmSaveAsNew}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="overflow-hidden bg-muted/30"
                  >
                    <div className="flex flex-wrap items-center gap-2 px-4 py-3 sm:px-5">
                      <label
                        htmlFor="suib-vcb-new-name"
                        className="sr-only"
                      >
                        New view name
                      </label>
                      <Input
                        id="suib-vcb-new-name"
                        value={draftNewName}
                        onChange={(e) => setDraftNewName(e.target.value)}
                        placeholder="Enter new view name..."
                        className="h-8 min-w-[200px] flex-1 bg-background text-[13px]"
                      />
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setIsNamingNewView(false)}
                          className="h-8 cursor-pointer px-2.5 text-xs"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          size="sm"
                          className="h-8 cursor-pointer px-3 text-xs"
                        >
                          Create view
                        </Button>
                      </div>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Change diff rows */}
              <AnimatePresence initial={false}>
                {changes.map((change) => (
                  <motion.div
                    key={change.id}
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
                          aria-hidden="true"
                        >
                          {change.kind === "added" && (
                            <Plus className="size-3.5" />
                          )}
                          {change.kind === "removed" && (
                            <Minus className="size-3.5" />
                          )}
                          {change.kind === "sort" && (
                            <ArrowUpDown className="size-3.5" />
                          )}
                        </span>

                        {change.kind === "added" && (
                          <div className="flex flex-wrap items-center gap-2 text-[13.5px]">
                            <span className="font-medium text-foreground">
                              Added filter
                            </span>
                            <code className="rounded-md bg-muted px-2 py-0.5 font-mono text-[12px] text-foreground/90">
                              {change.token}
                            </code>
                          </div>
                        )}

                        {change.kind === "removed" && (
                          <div className="flex flex-wrap items-center gap-2 text-[13.5px]">
                            <span className="font-medium text-foreground">
                              Removed filter
                            </span>
                            <code className="rounded-md bg-muted px-2 py-0.5 font-mono text-[12px] text-muted-foreground line-through">
                              {change.token}
                            </code>
                          </div>
                        )}

                        {change.kind === "sort" && (
                          <p className="text-[13.5px] leading-snug">
                            <span className="font-medium text-foreground">
                              Sort changed
                            </span>{" "}
                            <span className="text-muted-foreground">
                              from {change.fromSort} to {change.toSort}
                            </span>
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleUndo(change.id)}
                        className="shrink-0 cursor-pointer rounded-md px-2 py-1 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                      >
                        Undo
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Resulting query */}
              <div className="px-4 py-3.5 sm:px-5">
                <p className="mb-1 text-[12px] text-muted-foreground">
                  Resulting query
                </p>
                <code className="block break-all font-mono text-[12.5px] leading-relaxed text-foreground">
                  {resultingQuery}
                </code>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="clean"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="divide-y divide-border"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Check className="size-3.5" />
                  </span>
                  <span className="text-[13.5px] font-medium text-foreground">
                    {commitState.kind === "updated"
                      ? `Updated "${INITIAL_VIEW_NAME}" for ${SUBSCRIBER_COUNT} subscribers`
                      : commitState.kind === "saved-new"
                        ? `Saved as "${commitState.newViewName}"`
                        : "No unsaved changes"}
                  </span>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetDemo}
                  className="h-8 cursor-pointer gap-1.5 rounded-lg px-3 text-[13px] font-medium shadow-2xs"
                >
                  <RotateCcw className="size-3.5" />
                  Replay unsaved changes
                </Button>
              </div>

              <div className="px-4 py-3.5 sm:px-5">
                <p className="mb-1 text-[12px] text-muted-foreground">
                  Active saved query
                </p>
                <code className="block break-all font-mono text-[12.5px] leading-relaxed text-foreground">
                  {commitState.kind === "updated" ||
                  commitState.kind === "saved-new"
                    ? commitState.savedQuery
                    : resultingQuery}
                </code>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer helper text */}
      <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
        Updating this view applies the changes for all {SUBSCRIBER_COUNT} people
        subscribed to it. Saving as a new view keeps {INITIAL_VIEW_NAME}{" "}
        unchanged.
      </p>
    </div>
  );
}
