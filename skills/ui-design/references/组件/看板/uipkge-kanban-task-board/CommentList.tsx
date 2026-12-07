"use client";

import * as React from "react";
import { Send } from "lucide-react";
import { Button } from "@/ui/button";
import type { CommentItem } from "./useKanban";
import { RichTextInput, UserAvatar } from "./ui-helpers";

export function CommentList({
  comments,
  compact = false,
  onAdd,
}: {
  comments: CommentItem[];
  compact?: boolean;
  onAdd?: (text: string) => void;
}) {
  const [newComment, setNewComment] = React.useState("");

  function submit() {
    const trimmed = newComment.trim();
    if (!trimmed) return;
    onAdd?.(trimmed);
    setNewComment("");
  }

  return (
    <>
      {comments.length ? (
        <div className={compact ? "space-y-3" : "space-y-4"}>
          {comments.map((comment) => (
            <div
              key={comment.id}
              className={compact ? "flex gap-2.5" : "flex gap-3"}
            >
              <UserAvatar
                name={comment.author}
                color={comment.authorColor}
                size={compact ? "xs" : "sm"}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span
                    className={
                      compact
                        ? "text-xs font-semibold"
                        : "text-sm font-semibold"
                    }
                  >
                    {compact ? comment.author.split(" ")[0] : comment.author}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {comment.time}
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {comment.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">No comments yet.</p>
      )}

      <div
        className={
          compact ? "mt-3 flex gap-2" : "mt-4 flex gap-3 border-t pt-4"
        }
      >
        <div className={compact ? "mt-1" : "mt-1.5"}>
          <UserAvatar
            name="Admin User"
            color="bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
            size={compact ? "xs" : "sm"}
          />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <RichTextInput
            value={newComment}
            onValueChange={setNewComment}
            placeholder="Write a comment..."
            minHeight={compact ? "56px" : "72px"}
            className="text-xs"
          />
          <div className="flex justify-end">
            <Button
              size="sm"
              className={compact ? "h-7 gap-1 text-xs" : "h-8 gap-1.5 text-xs"}
              disabled={!newComment.trim()}
              onClick={submit}
            >
              <Send className="size-3" />
              Comment
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
