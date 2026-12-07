// 自建仿制：参考 https://www.shadcnblocks.com/block/blogpost16，不是原作代码
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ChevronUp, MessageSquare, X } from "lucide-react";
import { cn } from "@/lib/utils";

type VoteDir = -1 | 0 | 1;
type SortMode = "top" | "newest";

interface CommentItem {
  id: string;
  author: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  isAuthor?: boolean;
  timeLabel: string;
  createdAt: number; // higher = newer
  text: string;
  baseScore: number;
  replies: CommentItem[];
}

const CURRENT_USER = {
  name: "Mariana Reyes",
  initials: "MR",
  avatarBg: "#f3d5a5",
  avatarText: "#5b3b10",
};

const INITIAL_COMMENTS: CommentItem[] = [
  {
    id: "jc-1",
    author: "Jessica Cannon",
    initials: "JC",
    avatarBg: "#e8d3c8",
    avatarText: "#57372a",
    timeLabel: "2 days ago",
    createdAt: 20,
    text: "The bit about owning the file finally clicked for me. I spent most of last year wrapping a component library just to change one border radius.",
    baseScore: 24,
    replies: [
      {
        id: "jw-1",
        author: "Jack Walsh",
        initials: "JW",
        avatarBg: "#cbe0eb",
        avatarText: "#1d4558",
        isAuthor: true,
        timeLabel: "2 days ago",
        createdAt: 21,
        text: "A whole year for one radius is commitment. Glad it clicked, and I hope the wrapper is in the bin now.",
        baseScore: 9,
        replies: [],
      },
      {
        id: "ag-1",
        author: "Allison Goldstein",
        initials: "AG",
        avatarBg: "#d8dce6",
        avatarText: "#2e364a",
        timeLabel: "1 day ago",
        createdAt: 25,
        text: "Same story with our dropdowns. Copying the source in was the fix we kept putting off.",
        baseScore: 4,
        replies: [],
      },
    ],
  },
  {
    id: "cb-1",
    author: "Charmaine Bellows",
    initials: "CB",
    avatarBg: "#e6c7b4",
    avatarText: "#5a311e",
    timeLabel: "20 hours ago",
    createdAt: 30,
    text: "Installing every component on day one is painfully relatable. My components folder has a calendar I imported for a mockup and never opened again.",
    baseScore: 18,
    replies: [
      {
        id: "jw-2",
        author: "Jack Walsh",
        initials: "JW",
        avatarBg: "#cbe0eb",
        avatarText: "#1d4558",
        isAuthor: true,
        timeLabel: "16 hours ago",
        createdAt: 32,
        text: "Haha, the ghost calendar strikes again. Adding components only when a screen needs them keeps the folder tiny.",
        baseScore: 5,
        replies: [],
      },
    ],
  },
  {
    id: "ra-1",
    author: "Rafael Almeida",
    initials: "RA",
    avatarBg: "#c9d9d2",
    avatarText: "#1f4536",
    timeLabel: "6 hours ago",
    createdAt: 40,
    text: "Would love a follow-up on how you set up the dark mode tokens. The before-and-after table made it sound almost too easy.",
    baseScore: 6,
    replies: [],
  },
  {
    id: "db-1",
    author: "Devon Brooks",
    initials: "DB",
    avatarBg: "#dcd4ec",
    avatarText: "#3a2961",
    timeLabel: "3 days ago",
    createdAt: 10,
    text: "Using CSS variables for surface layers saved us from maintaining two separate component variants.",
    baseScore: 11,
    replies: [],
  },
];

function AvatarCircle({
  initials,
  bg,
  color,
  size = "sm",
}: {
  initials: string;
  bg: string;
  color: string;
  size?: "sm" | "md";
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-tight select-none ring-1 ring-black/8 dark:ring-white/10",
        size === "sm" ? "size-6 text-[10px]" : "size-7 text-[11px]",
      )}
      style={{ backgroundColor: bg, color }}
    >
      {initials}
    </span>
  );
}

function renderCommentText(text: string) {
  const parts = text.split(/(@[A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/g);
  return parts.map((part, idx) =>
    part.startsWith("@") ? (
      <span key={idx} className="font-medium text-foreground">
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    ),
  );
}

export default function ShadcnblocksCommentVotingDemo() {
  const [comments, setComments] = useState<CommentItem[]>(INITIAL_COMMENTS);
  const [votes, setVotes] = useState<Record<string, VoteDir>>({});
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [sort, setSort] = useState<SortMode>("top");
  const [draft, setDraft] = useState("");
  const [replyTarget, setReplyTarget] = useState<{ parentId: string; author: string } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const getScore = (item: CommentItem) => item.baseScore + (votes[item.id] ?? 0);

  const totalCount = useMemo(
    () => comments.reduce((acc, c) => acc + 1 + c.replies.length, 0),
    [comments],
  );

  const sortedComments = useMemo(() => {
    const list = [...comments];
    if (sort === "top") {
      list.sort((a, b) => getScore(b) - getScore(a) || b.createdAt - a.createdAt);
    } else {
      list.sort((a, b) => b.createdAt - a.createdAt);
    }
    return list;
  }, [comments, sort, votes]);

  const handleVote = (id: string, dir: 1 | -1) => {
    setVotes((prev) => ({
      ...prev,
      [id]: prev[id] === dir ? 0 : dir,
    }));
  };

  const handleStartReply = (parentId: string, author: string) => {
    setReplyTarget({ parentId, author });
    setDraft(`@${author} `);
    window.setTimeout(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    }, 0);
  };

  const handlePost = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const newItem: CommentItem = {
      id: `user-${Date.now()}`,
      author: CURRENT_USER.name,
      initials: CURRENT_USER.initials,
      avatarBg: CURRENT_USER.avatarBg,
      avatarText: CURRENT_USER.avatarText,
      timeLabel: "just now",
      createdAt: Date.now(),
      text: trimmed,
      baseScore: 1,
      replies: [],
    };
    if (replyTarget) {
      setComments((prev) =>
        prev.map((c) =>
          c.id === replyTarget.parentId
            ? { ...c, replies: [...c.replies, newItem] }
            : c,
        ),
      );
      setCollapsed((prev) => ({ ...prev, [replyTarget.parentId]: false }));
      setReplyTarget(null);
    } else {
      setComments((prev) => [newItem, ...prev]);
    }
    setVotes((prev) => ({ ...prev, [newItem.id]: 0 }));
    setDraft("");
  };

  const renderVoteCol = (item: CommentItem) => {
    const dir = votes[item.id] ?? 0;
    const score = getScore(item);
    return (
      <div className="flex w-7 shrink-0 flex-col items-center gap-0.5 pt-0.5 select-none">
        <button
          type="button"
          aria-label={`Upvote ${item.author}'s comment`}
          aria-pressed={dir === 1}
          onClick={() => handleVote(item.id, 1)}
          className={cn(
            "inline-flex size-6 cursor-pointer items-center justify-center rounded-md transition-colors",
            dir === 1
              ? "bg-foreground/10 text-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <ChevronUp className="size-3.5" />
        </button>
        <span
          className={cn(
            "text-[12.5px] leading-5 font-semibold tabular-nums transition-colors",
            dir === 1
              ? "text-foreground"
              : dir === -1
                ? "text-muted-foreground"
                : "text-foreground",
          )}
        >
          {score}
        </span>
        <button
          type="button"
          aria-label={`Downvote ${item.author}'s comment`}
          aria-pressed={dir === -1}
          onClick={() => handleVote(item.id, -1)}
          className={cn(
            "inline-flex size-6 cursor-pointer items-center justify-center rounded-md transition-colors",
            dir === -1
              ? "bg-foreground/10 text-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <ChevronDown className="size-3.5" />
        </button>
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[620px] rounded-xl border border-border/70 bg-background p-5 text-foreground shadow-xs sm:p-7">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <h3 className="text-[20px] font-bold tracking-tight text-foreground">Comments</h3>
          <span className="text-[18px] font-semibold tabular-nums text-muted-foreground">
            {totalCount}
          </span>
        </div>

        {/* Top / Newest segmented control */}
        <div
          role="tablist"
          aria-label="Sort comments"
          className="inline-flex items-center rounded-lg bg-muted p-0.5"
        >
          {(
            [
              { key: "top", label: "Top" },
              { key: "newest", label: "Newest" },
            ] as const
          ).map((tab) => {
            const active = sort === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSort(tab.key)}
                className={cn(
                  "relative cursor-pointer rounded-md px-2.5 py-1 text-[12.5px] font-medium transition-colors select-none",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="shadcnblocks-comment-sort-pill"
                    transition={{ type: "spring", stiffness: 520, damping: 38 }}
                    className="absolute inset-0 rounded-md bg-background shadow-xs"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bordered Composer */}
      <div className="mt-5 rounded-xl border border-border bg-background p-3.5 transition-colors focus-within:border-ring/70">
        {replyTarget && (
          <div className="mb-2 flex items-center justify-between rounded-md bg-muted/70 px-2.5 py-1 text-[12px] text-muted-foreground">
            <span>
              Replying to <strong className="font-medium text-foreground">{replyTarget.author}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setReplyTarget(null);
                setDraft("");
              }}
              aria-label="Cancel reply"
              className="cursor-pointer rounded p-0.5 hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )}
        <textarea
          ref={textareaRef}
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && draft.trim()) {
              e.preventDefault();
              handlePost();
            }
          }}
          placeholder="Add to the discussion"
          className="block w-full resize-none bg-transparent text-[13.5px] leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <div className="mt-2 flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <AvatarCircle
              initials={CURRENT_USER.initials}
              bg={CURRENT_USER.avatarBg}
              color={CURRENT_USER.avatarText}
              size="sm"
            />
            <span className="text-[13px] text-muted-foreground">{CURRENT_USER.name}</span>
          </div>

          <button
            type="button"
            disabled={!draft.trim()}
            onClick={handlePost}
            className={cn(
              "cursor-pointer rounded-md px-3.5 py-1.5 text-[12.5px] font-medium transition-colors",
              draft.trim()
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "cursor-not-allowed bg-muted-foreground/35 text-background dark:bg-muted dark:text-muted-foreground",
            )}
          >
            Post comment
          </button>
        </div>
      </div>

      {/* Comments list */}
      <div className="mt-6 space-y-6">
        {sortedComments.map((comment) => {
          const isCollapsed = !!collapsed[comment.id];
          return (
            <motion.div key={comment.id} layout="position" className="flex items-start gap-2.5">
              {renderVoteCol(comment)}

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <AvatarCircle
                    initials={comment.initials}
                    bg={comment.avatarBg}
                    color={comment.avatarText}
                  />
                  <span className="text-[13.5px] font-semibold text-foreground">
                    {comment.author}
                  </span>
                  {comment.isAuthor && (
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                      Author
                    </span>
                  )}
                  <span className="text-[12.5px] text-muted-foreground">{comment.timeLabel}</span>
                </div>

                <p className="mt-1.5 text-[13.5px] leading-relaxed text-foreground/90">
                  {renderCommentText(comment.text)}
                </p>

                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStartReply(comment.id, comment.author)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <MessageSquare className="size-3.5" />
                    Reply
                  </button>

                  {comment.replies.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsed((prev) => ({
                          ...prev,
                          [comment.id]: !prev[comment.id],
                        }))
                      }
                      className="cursor-pointer rounded-md bg-muted/85 px-2.5 py-1 text-[12px] font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      {isCollapsed
                        ? `Show ${comment.replies.length} ${comment.replies.length === 1 ? "reply" : "replies"}`
                        : "Hide replies"}
                    </button>
                  )}
                </div>

                {/* Collapsible nested replies */}
                <AnimatePresence initial={false}>
                  {comment.replies.length > 0 && !isCollapsed && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 space-y-4.5">
                        {comment.replies.map((reply) => (
                          <div key={reply.id} className="flex items-start gap-2.5">
                            {renderVoteCol(reply)}
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <AvatarCircle
                                  initials={reply.initials}
                                  bg={reply.avatarBg}
                                  color={reply.avatarText}
                                />
                                <span className="text-[13.5px] font-semibold text-foreground">
                                  {reply.author}
                                </span>
                                {reply.isAuthor && (
                                  <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                                    Author
                                  </span>
                                )}
                                <span className="text-[12.5px] text-muted-foreground">
                                  {reply.timeLabel}
                                </span>
                              </div>
                              <p className="mt-1.5 text-[13.5px] leading-relaxed text-foreground/90">
                                {renderCommentText(reply.text)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
