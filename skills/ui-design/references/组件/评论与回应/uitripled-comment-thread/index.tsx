// Source: https://ui.tripled.work/components/comment-thread | License: MIT (moumen-soliman/uitripled)
// Ported from comment-thread-shadcnui.tsx: framer-motion -> motion/react, @/components/ui/* -> @/ui/*,
// offline inline-SVG avatars to avoid external network errors, wired Newest/Top sorting and toolbar helpers.
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { Textarea } from "@/ui/textarea";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  CornerDownRight,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  MoreHorizontal,
  Paperclip,
  Send,
  Share2,
  Smile,
} from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

// ============================================================================
// TYPES
// ============================================================================

interface User {
  name: string;
  avatar: string;
  role?: string;
}

interface Comment {
  id: string;
  user: User;
  content: string;
  timestamp: string;
  createdAt: number;
  likes: number;
  replies?: Comment[];
  isLiked?: boolean;
}

function makeAvatarDataUri(initials: string, bg: string, fg = "#ffffff") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="${bg}"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="system-ui,-apple-system,sans-serif" font-size="28" font-weight="600">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const CURRENT_USER_AVATAR = makeAvatarDataUri("YO", "#18181b");

// ============================================================================
// DUMMY DATA
// ============================================================================

const INITIAL_COMMENTS: Comment[] = [
  {
    id: "1",
    user: {
      name: "Alex Morgan",
      avatar: makeAvatarDataUri("AM", "#3b82f6"),
      role: "Product Designer",
    },
    content:
      "The new glassmorphism trend is really interesting. I love how it adds depth without cluttering the interface. Has anyone tried implementing this with pure CSS vs using backdrop-filter?",
    timestamp: "2h ago",
    createdAt: 2,
    likes: 24,
    isLiked: true,
    replies: [
      {
        id: "1-1",
        user: {
          name: "Sarah Chen",
          avatar: makeAvatarDataUri("SC", "#10b981"),
          role: "Frontend Dev",
        },
        content:
          "I've been using backdrop-filter extensively. It's much more performant now across modern browsers. The only catch is Firefox sometimes needs a fallback.",
        timestamp: "1h ago",
        createdAt: 3,
        likes: 12,
        isLiked: false,
        replies: [],
      },
      {
        id: "1-2",
        user: {
          name: "Mike Ross",
          avatar: makeAvatarDataUri("MR", "#f59e0b"),
        },
        content:
          "Agreed! It gives such a premium feel. I usually pair it with subtle noise textures to avoid banding.",
        timestamp: "45m ago",
        createdAt: 4,
        likes: 8,
        isLiked: false,
        replies: [],
      },
    ],
  },
  {
    id: "2",
    user: {
      name: "Emily Watson",
      avatar: makeAvatarDataUri("EW", "#8b5cf6"),
      role: "UX Researcher",
    },
    content:
      "Great article! I'm curious about the accessibility implications of these high-contrast dark modes. Do we have any data on user preference?",
    timestamp: "3h ago",
    createdAt: 1,
    likes: 45,
    isLiked: false,
    replies: [],
  },
];

// ============================================================================
// COMPONENTS
// ============================================================================

function CommentInput({
  placeholder = "What are your thoughts?",
  onSubmit,
  onCancel,
  autoFocus = false,
  className,
  inputId,
  labelId,
}: {
  placeholder?: string;
  onSubmit: (content: string) => void;
  onCancel?: () => void;
  autoFocus?: boolean;
  className?: string;
  inputId?: string;
  labelId?: string;
}) {
  const [content, setContent] = useState("");
  const [isFocused, setIsFocused] = useState(autoFocus);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const reactId = useId();

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [autoFocus]);

  const handleSubmit = () => {
    if (!content.trim()) return;
    onSubmit(content);
    setContent("");
    setIsFocused(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === "Escape" && onCancel) {
      e.preventDefault();
      onCancel();
    }
  };

  const appendSnippet = (snippet: string) => {
    setContent((prev) => (prev ? `${prev} ${snippet}` : snippet));
    textareaRef.current?.focus();
  };

  const uniqueId = inputId || `comment-input-${reactId}`;
  const uniqueLabelId = labelId || `comment-label-${reactId}`;

  return (
    <div
      className={cn(
        "relative rounded-xl border bg-background/50 backdrop-blur-sm transition-all duration-200",
        isFocused
          ? "border-primary/50 ring-4 ring-primary/5 shadow-lg"
          : "border-border/40",
        className,
      )}
      role="form"
      aria-label="Comment input"
    >
      <div className="p-4">
        <div className="flex gap-4">
          <Avatar
            className="h-8 w-8 border border-border/50"
            aria-hidden="true"
          >
            <AvatarImage src={CURRENT_USER_AVATAR} alt="" />
            <AvatarFallback>YO</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <label htmlFor={uniqueId} id={uniqueLabelId} className="sr-only">
              {placeholder}
            </label>
            <Textarea
              id={uniqueId}
              ref={textareaRef}
              placeholder={placeholder}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              aria-label={placeholder}
              aria-describedby={uniqueLabelId}
              className="min-h-[60px] border-none bg-transparent dark:bg-transparent p-0 shadow-none resize-none focus-visible:ring-0 placeholder:text-muted-foreground/70 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div
        className="flex items-center justify-between px-4 py-2 border-t border-border/30 bg-muted/20 rounded-b-xl"
        role="toolbar"
        aria-label="Comment formatting options"
      >
        <div
          className="flex items-center gap-1"
          role="group"
          aria-label="Attachments"
        >
          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={() => appendSnippet("[image.png]")}
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            aria-label="Add image"
            title="Add image"
          >
            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={() => appendSnippet("[spec.pdf]")}
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            aria-label="Attach file"
            title="Attach file"
          >
            <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            onClick={() => appendSnippet("✨")}
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            aria-label="Add emoji"
            title="Add emoji"
          >
            <Smile className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          {onCancel && (
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={onCancel}
              className="text-xs h-8"
              aria-label="Cancel reply"
            >
              Cancel
            </Button>
          )}
          <Button
            onClick={handleSubmit}
            disabled={!content.trim()}
            size="sm"
            type="button"
            className="gap-2 transition-all h-8 text-xs"
            aria-label={onCancel ? "Submit reply" : "Submit comment"}
          >
            {onCancel ? "Reply" : "Post"}
            <Send className="h-3 w-3" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function CommentItem({
  comment,
  isReply = false,
  activeReplyId,
  setActiveReplyId,
  onAddReply,
  onToggleLike,
}: {
  comment: Comment;
  isReply?: boolean;
  activeReplyId: string | null;
  setActiveReplyId: (id: string | null) => void;
  onAddReply: (parentId: string, content: string) => void;
  onToggleLike: (commentId: string) => void;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [shared, setShared] = useState(false);
  const replyInputRef = useRef<HTMLDivElement>(null);

  const isLiked = Boolean(comment.isLiked);
  const likesCount = comment.likes;
  const isReplying = activeReplyId === comment.id;

  useEffect(() => {
    if (isReplying && replyInputRef.current) {
      const textarea = replyInputRef.current.querySelector("textarea");
      if (textarea) {
        const t = setTimeout(() => textarea.focus(), 100);
        return () => clearTimeout(t);
      }
    }
  }, [isReplying]);

  const handleShare = () => {
    setShared(true);
    setTimeout(() => setShared(false), 1600);
  };

  const commentId = `uitripled-comment-${comment.id}`;
  const repliesId = `uitripled-replies-${comment.id}`;

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className={cn(
        "relative group",
        isReply ? "ml-6 sm:ml-8 pl-4 border-l-2 border-border/40" : "mb-6",
      )}
      id={commentId}
      aria-label={`Comment by ${comment.user.name}`}
    >
      <div className="flex gap-3.5">
        <Avatar
          className={cn(
            "border border-border/50 shrink-0",
            isReply ? "h-8 w-8" : "h-10 w-10",
          )}
        >
          <AvatarImage
            src={comment.user.avatar}
            alt={`${comment.user.name}'s avatar`}
          />
          <AvatarFallback aria-hidden="true">
            {comment.user.name[0]}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0 space-y-1.5">
          {/* Header */}
          <header className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-foreground">
                {comment.user.name}
              </span>
              {comment.user.role && (
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium"
                  aria-label={`Role: ${comment.user.role}`}
                >
                  {comment.user.role}
                </span>
              )}
              <time
                className="text-xs text-muted-foreground"
                dateTime={comment.timestamp}
                aria-label={`Posted ${comment.timestamp}`}
              >
                • {comment.timestamp}
              </time>
            </div>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100"
                  aria-label={`More options for ${comment.user.name}'s comment`}
                  aria-haspopup="true"
                >
                  <MoreHorizontal
                    className="h-4 w-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={handleShare}>
                  Copy Link
                </DropdownMenuItem>
                <DropdownMenuItem>Report</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>

          {/* Content */}
          <p className="text-sm text-foreground/90 leading-relaxed">
            {comment.content}
          </p>

          {/* Actions */}
          <nav
            className="flex items-center gap-4 pt-1"
            aria-label="Comment actions"
          >
            <button
              onClick={() => onToggleLike(comment.id)}
              type="button"
              className={cn(
                "flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded",
                isLiked
                  ? "text-red-500"
                  : "text-muted-foreground hover:text-foreground",
              )}
              aria-label={
                isLiked
                  ? `Unlike comment (${likesCount} likes)`
                  : `Like comment (${likesCount} likes)`
              }
              aria-pressed={isLiked}
            >
              <motion.span
                key={isLiked ? "liked" : "unliked"}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 20 }}
                className="inline-flex"
              >
                <Heart
                  className={cn("h-3.5 w-3.5", isLiked && "fill-current")}
                  aria-hidden="true"
                />
              </motion.span>
              <span aria-live="polite" aria-atomic="true" className="tabular-nums">
                {likesCount}
              </span>
            </button>
            <button
              onClick={() => setActiveReplyId(isReplying ? null : comment.id)}
              type="button"
              className={cn(
                "flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded",
                isReplying
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
              aria-label={
                isReplying ? "Cancel reply" : `Reply to ${comment.user.name}`
              }
              aria-expanded={isReplying}
              aria-controls={
                isReplying ? `uitripled-reply-input-${comment.id}` : undefined
              }
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Reply
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded"
              aria-label={`Share ${comment.user.name}'s comment`}
            >
              {shared ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              ) : (
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {shared ? "Copied" : "Share"}
            </button>
          </nav>

          {/* Inline Reply Input */}
          <AnimatePresence>
            {isReplying && (
              <motion.div
                ref={replyInputRef}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="pt-4 overflow-hidden"
                id={`uitripled-reply-input-${comment.id}`}
                role="region"
                aria-label={`Reply to ${comment.user.name}`}
              >
                <CommentInput
                  autoFocus
                  placeholder={`Reply to ${comment.user.name}...`}
                  onSubmit={(content) => onAddReply(comment.id, content)}
                  onCancel={() => setActiveReplyId(null)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Nested Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <section
          className="mt-4 space-y-4"
          id={repliesId}
          aria-label={`${comment.replies.length} ${comment.replies.length === 1 ? "reply" : "replies"}`}
        >
          {isExpanded ? (
            <AnimatePresence>
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  isReply={true}
                  activeReplyId={activeReplyId}
                  setActiveReplyId={setActiveReplyId}
                  onAddReply={onAddReply}
                  onToggleLike={onToggleLike}
                />
              ))}
            </AnimatePresence>
          ) : null}

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            type="button"
            className="ml-10 sm:ml-12 text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded"
            aria-label={
              isExpanded
                ? "Hide replies"
                : `Show ${comment.replies.length} replies`
            }
            aria-expanded={isExpanded}
            aria-controls={repliesId}
          >
            {isExpanded ? (
              <div
                className="h-[1px] w-4 bg-primary/50 mr-1"
                aria-hidden="true"
              />
            ) : (
              <CornerDownRight className="h-3 w-3" aria-hidden="true" />
            )}
            {isExpanded
              ? "Hide replies"
              : `Show ${comment.replies.length} ${comment.replies.length === 1 ? "reply" : "replies"}`}
          </button>
        </section>
      )}
    </motion.article>
  );
}

export function CommentThread() {
  const [comments, setComments] = useState(INITIAL_COMMENTS);
  const [sortBy, setSortBy] = useState<"newest" | "top">("newest");
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const seqRef = useRef(10);

  const addReplyToTree = (
    list: Comment[],
    parentId: string,
    newReply: Comment,
  ): Comment[] => {
    return list.map((comment) => {
      if (comment.id === parentId) {
        return {
          ...comment,
          replies: [...(comment.replies || []), newReply],
        };
      } else if (comment.replies && comment.replies.length > 0) {
        return {
          ...comment,
          replies: addReplyToTree(comment.replies, parentId, newReply),
        };
      }
      return comment;
    });
  };

  const toggleLikeInTree = (list: Comment[], targetId: string): Comment[] => {
    return list.map((comment) => {
      if (comment.id === targetId) {
        const nextLiked = !comment.isLiked;
        return {
          ...comment,
          isLiked: nextLiked,
          likes: nextLiked ? comment.likes + 1 : comment.likes - 1,
        };
      }
      if (comment.replies && comment.replies.length > 0) {
        return {
          ...comment,
          replies: toggleLikeInTree(comment.replies, targetId),
        };
      }
      return comment;
    });
  };

  const handleAddComment = (content: string) => {
    seqRef.current += 1;
    const newComment: Comment = {
      id: Date.now().toString(),
      user: {
        name: "You",
        avatar: CURRENT_USER_AVATAR,
        role: "Guest",
      },
      content,
      timestamp: "Just now",
      createdAt: seqRef.current,
      likes: 0,
      replies: [],
    };

    setComments((prev) => [newComment, ...prev]);
    setAnnouncement("Comment posted successfully");
    setTimeout(() => setAnnouncement(""), 1000);
  };

  const handleAddReply = (parentId: string, content: string) => {
    seqRef.current += 1;
    const newReply: Comment = {
      id: Date.now().toString(),
      user: {
        name: "You",
        avatar: CURRENT_USER_AVATAR,
        role: "Guest",
      },
      content,
      timestamp: "Just now",
      createdAt: seqRef.current,
      likes: 0,
      replies: [],
    };

    setComments((prevComments) =>
      addReplyToTree(prevComments, parentId, newReply),
    );
    setActiveReplyId(null);
    setAnnouncement("Reply posted successfully");
    setTimeout(() => setAnnouncement(""), 1000);
  };

  const handleToggleLike = (commentId: string) => {
    setComments((prev) => toggleLikeInTree(prev, commentId));
  };

  const sortedComments = useMemo(() => {
    const copy = [...comments];
    if (sortBy === "top") {
      return copy.sort((a, b) => b.likes - a.likes);
    }
    return copy.sort((a, b) => b.createdAt - a.createdAt);
  }, [comments, sortBy]);

  return (
    <div
      className="w-full mx-auto space-y-6"
      role="region"
      aria-label="Comments section"
    >
      {/* Screen reader announcements */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </div>

      {/* Header */}
      <header className="flex items-center justify-between">
        <h2
          className="text-xl font-semibold tracking-tight"
          id="uitripled-comments-heading"
        >
          Comments
          <span className="sr-only">
            , {comments.length} {comments.length === 1 ? "comment" : "comments"}
          </span>
        </h2>
        <div
          className="flex items-center gap-1"
          role="group"
          aria-label="Sort comments"
        >
          <Button
            variant={sortBy === "newest" ? "secondary" : "ghost"}
            size="sm"
            type="button"
            onClick={() => setSortBy("newest")}
            className={cn(
              "text-xs h-7 px-2.5",
              sortBy === "newest" ? "text-foreground" : "text-muted-foreground",
            )}
            aria-label="Sort by newest"
            aria-pressed={sortBy === "newest"}
          >
            Newest
          </Button>
          <Button
            variant={sortBy === "top" ? "secondary" : "ghost"}
            size="sm"
            type="button"
            onClick={() => setSortBy("top")}
            className={cn(
              "text-xs h-7 px-2.5",
              sortBy === "top" ? "text-foreground" : "text-muted-foreground",
            )}
            aria-label="Sort by top"
            aria-pressed={sortBy === "top"}
          >
            Top
          </Button>
        </div>
      </header>

      {/* Main Input Area */}
      <section aria-labelledby="uitripled-new-comment-heading">
        <h3 id="uitripled-new-comment-heading" className="sr-only">
          Write a new comment
        </h3>
        <CommentInput onSubmit={handleAddComment} />
      </section>

      {/* Comments List */}
      <section aria-labelledby="uitripled-comments-heading">
        <div className="space-y-2" role="list" aria-label="Comment thread">
          <AnimatePresence mode="popLayout">
            {sortedComments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                activeReplyId={activeReplyId}
                setActiveReplyId={setActiveReplyId}
                onAddReply={handleAddReply}
                onToggleLike={handleToggleLike}
              />
            ))}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}

export default function UitripledCommentThreadDemo() {
  return (
    <div className="w-full rounded-xl border bg-card p-5 shadow-xs text-card-foreground">
      <CommentThread />
    </div>
  );
}
