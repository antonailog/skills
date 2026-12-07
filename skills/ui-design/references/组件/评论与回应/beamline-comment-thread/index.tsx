// 自建仿制：参考 https://beamline.io/components/comment-thread，不是原作代码
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  CornerDownRight,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  SmilePlus,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Reaction {
  emoji: string;
  count: number;
  reacted: boolean;
}

interface CommentNode {
  id: string;
  author: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  time: string;
  text: string;
  isOwn?: boolean;
  reactions: Reaction[];
  replies: CommentNode[];
}

interface Member {
  name: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
}

const MEMBERS: Member[] = [
  { name: "Priya Nair", initials: "PN", avatarBg: "#564334", avatarText: "#f0d9c6" },
  { name: "Marco Ilić", initials: "MI", avatarBg: "#31343a", avatarText: "#d5d8de" },
  { name: "You", initials: "Y", avatarBg: "#3a3a40", avatarText: "#e0e0e4" },
  { name: "Elena Rostova", initials: "ER", avatarBg: "#2e3d49", avatarText: "#c5dff4" },
];

const QUICK_EMOJIS = ["👍", "🎉", "👀", "✅"] as const;

const INITIAL_COMMENTS: CommentNode[] = [
  {
    id: "c-1",
    author: "Priya Nair",
    initials: "PN",
    avatarBg: "#564334",
    avatarText: "#f0d9c6",
    time: "5h ago",
    text: "The June spike is the pricing change, not seasonality. @Marco Ilić can we annotate it?",
    reactions: [{ emoji: "👍", count: 1, reacted: false }],
    replies: [
      {
        id: "c-2",
        author: "Marco Ilić",
        initials: "MI",
        avatarBg: "#31343a",
        avatarText: "#d5d8de",
        time: "3h ago",
        text: "Agreed. I'll add a marker on 12 June with a link to the pricing note.",
        reactions: [],
        replies: [],
      },
    ],
  },
  {
    id: "c-3",
    author: "You",
    initials: "Y",
    avatarBg: "#3a3a40",
    avatarText: "#e0e0e4",
    time: "1h ago",
    text: "Can we also split June by plan? Annual and monthly reacted differently.",
    isOwn: true,
    reactions: [],
    replies: [],
  },
];

function countComments(nodes: CommentNode[]): number {
  return nodes.reduce((sum, n) => sum + 1 + countComments(n.replies), 0);
}

function renderWithMentions(text: string) {
  const names = MEMBERS.map((m) => m.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const regex = new RegExp(`(@(?:${names.join("|")}|[A-Za-z0-9_]+))`, "g");
  const parts = text.split(regex);
  return parts.map((part, idx) =>
    part.startsWith("@") ? (
      <span
        key={idx}
        className="mx-0.5 inline-flex items-center rounded-[5px] bg-white/[0.13] px-1.5 py-0.5 text-[12.5px] font-medium text-white/95"
      >
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    ),
  );
}

function PrismComposer({
  placeholder,
  value,
  onChange,
  onSubmit,
  onCancel,
  showCancel = false,
  compact = false,
}: {
  placeholder: string;
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  onCancel?: () => void;
  showCancel?: boolean;
  compact?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const [mentionIdx, setMentionIdx] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const mentionMatch = useMemo(() => {
    const m = value.match(/(?:^|\s)@([^\s@]*)$/);
    return m ? m[1] : null;
  }, [value]);

  const filteredMembers = useMemo(() => {
    if (mentionMatch === null) return [];
    const q = mentionMatch.toLowerCase();
    return MEMBERS.filter((m) => m.name.toLowerCase().includes(q));
  }, [mentionMatch]);

  const showMentions = focused && mentionMatch !== null && filteredMembers.length > 0;
  const isActive = focused || value.trim().length > 0 || showCancel;

  const insertMention = (member: Member) => {
    const replaced = value.replace(/@([^\s@]*)$/, `@${member.name} `);
    onChange(replaced);
    setMentionIdx(0);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentions) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setMentionIdx((i) => (i + 1) % filteredMembers.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setMentionIdx((i) => (i - 1 + filteredMembers.length) % filteredMembers.length);
        return;
      }
      if (e.key === "Enter" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        insertMention(filteredMembers[mentionIdx] ?? filteredMembers[0]);
        return;
      }
    }
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (value.trim()) onSubmit();
    } else if (e.key === "Escape" && onCancel) {
      e.preventDefault();
      onCancel();
    }
  };

  return (
    <div className="relative">
      <div
        className={cn(
          "relative overflow-hidden rounded-lg border bg-[#0c0c0f] transition-colors",
          focused ? "border-white/[0.22]" : "border-white/[0.11] hover:border-white/[0.16]",
        )}
      >
        <textarea
          ref={textareaRef}
          rows={compact ? 1 : isActive ? 2 : 1}
          value={value}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            window.setTimeout(() => setFocused(false), 140);
          }}
          onChange={(e) => {
            onChange(e.target.value);
            setMentionIdx(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="block w-full resize-none bg-transparent px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#ededef] placeholder:text-neutral-500 focus:outline-none"
        />
        {/* Beamline Prism focused bottom gradient hairline */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none h-[1.5px] w-full transition-opacity duration-300",
            focused ? "opacity-100" : "opacity-0",
          )}
          style={{
            background:
              "linear-gradient(90deg, rgba(96,165,250,0) 0%, rgba(96,165,250,0.85) 28%, rgba(251,191,36,0.9) 55%, rgba(244,63,94,0.85) 78%, rgba(244,63,94,0) 100%)",
          }}
        />
      </div>

      {/* @mention dropdown */}
      <AnimatePresence>
        {showMentions && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute left-3 z-30 mt-1.5 w-56 overflow-hidden rounded-lg border border-white/[0.12] bg-[#141418] p-1 shadow-xl"
          >
            {filteredMembers.map((m, idx) => (
              <button
                key={m.name}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  insertMention(m);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors",
                  idx === mentionIdx
                    ? "bg-white/[0.1] text-white"
                    : "text-neutral-300 hover:bg-white/[0.06]",
                )}
              >
                <span
                  className="inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-medium"
                  style={{ backgroundColor: m.avatarBg, color: m.avatarText }}
                >
                  {m.initials}
                </span>
                <span className="truncate">{m.name}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action buttons when focused/active */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="mt-2.5 flex items-center justify-between gap-2"
          >
            <span className="text-[11.5px] text-neutral-500">⌘Enter sends</span>
            <div className="flex items-center gap-2">
              {showCancel && onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="cursor-pointer rounded-md px-2.5 py-1.5 text-[12.5px] font-medium text-neutral-400 transition-colors hover:text-neutral-200"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                disabled={!value.trim()}
                onClick={onSubmit}
                className={cn(
                  "cursor-pointer rounded-md px-3.5 py-1.5 text-[12.5px] font-medium transition-colors",
                  value.trim()
                    ? "bg-white text-neutral-950 hover:bg-neutral-200"
                    : "cursor-not-allowed bg-white/[0.14] text-neutral-400",
                )}
              >
                Comment
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function BeamlineCommentThreadDemo() {
  const [comments, setComments] = useState<CommentNode[]>(INITIAL_COMMENTS);
  const [resolved, setResolved] = useState(false);
  const [composerText, setComposerText] = useState("");
  const [replyingTo, setReplyingTo] = useState<{ parentId: string; author: string } | null>(null);
  const [replyText, setReplyText] = useState("");
  const [openPickerId, setOpenPickerId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");

  const totalCount = useMemo(() => countComments(comments), [comments]);

  const toggleReaction = (commentId: string, emoji: string) => {
    const updateList = (list: CommentNode[]): CommentNode[] =>
      list.map((node) => {
        if (node.id === commentId) {
          const existing = node.reactions.find((r) => r.emoji === emoji);
          let nextReactions: Reaction[];
          if (existing) {
            if (existing.reacted) {
              nextReactions =
                existing.count <= 1
                  ? node.reactions.filter((r) => r.emoji !== emoji)
                  : node.reactions.map((r) =>
                      r.emoji === emoji ? { ...r, count: r.count - 1, reacted: false } : r,
                    );
            } else {
              nextReactions = node.reactions.map((r) =>
                r.emoji === emoji ? { ...r, count: r.count + 1, reacted: true } : r,
              );
            }
          } else {
            nextReactions = [...node.reactions, { emoji, count: 1, reacted: true }];
          }
          return { ...node, reactions: nextReactions };
        }
        return { ...node, replies: updateList(node.replies) };
      });
    setComments((prev) => updateList(prev));
    setOpenPickerId(null);
  };

  const deleteComment = (commentId: string) => {
    const filterList = (list: CommentNode[]): CommentNode[] =>
      list
        .filter((n) => n.id !== commentId)
        .map((n) => ({ ...n, replies: filterList(n.replies) }));
    setComments((prev) => filterList(prev));
    setOpenMenuId(null);
  };

  const startEdit = (node: CommentNode) => {
    if (!node.isOwn) return;
    setEditingId(node.id);
    setEditDraft(node.text);
    setOpenMenuId(null);
  };

  const saveEdit = (commentId: string) => {
    const trimmed = editDraft.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    const updateList = (list: CommentNode[]): CommentNode[] =>
      list.map((n) =>
        n.id === commentId
          ? { ...n, text: trimmed }
          : { ...n, replies: updateList(n.replies) },
      );
    setComments((prev) => updateList(prev));
    setEditingId(null);
  };

  const handleAddTopComment = () => {
    const trimmed = composerText.trim();
    if (!trimmed) return;
    const newComment: CommentNode = {
      id: `c-${Date.now()}`,
      author: "You",
      initials: "Y",
      avatarBg: "#3a3a40",
      avatarText: "#e0e0e4",
      time: "just now",
      text: trimmed,
      isOwn: true,
      reactions: [],
      replies: [],
    };
    setComments((prev) => [...prev, newComment]);
    setComposerText("");
  };

  const handleAddReply = () => {
    if (!replyingTo) return;
    const trimmed = replyText.trim();
    if (!trimmed) return;
    const newReply: CommentNode = {
      id: `c-${Date.now()}`,
      author: "You",
      initials: "Y",
      avatarBg: "#3a3a40",
      avatarText: "#e0e0e4",
      time: "just now",
      text: trimmed,
      isOwn: true,
      reactions: [],
      replies: [],
    };
    setComments((prev) =>
      prev.map((n) =>
        n.id === replyingTo.parentId ? { ...n, replies: [...n.replies, newReply] } : n,
      ),
    );
    setReplyText("");
    setReplyingTo(null);
  };

  const resetDemo = () => {
    setComments(INITIAL_COMMENTS);
    setResolved(false);
    setComposerText("");
    setReplyingTo(null);
    setReplyText("");
    setEditingId(null);
    setOpenPickerId(null);
    setOpenMenuId(null);
  };

  const renderComment = (node: CommentNode, parentId: string, isReply = false) => {
    const isEditing = editingId === node.id;
    return (
      <div key={node.id} className="group/item relative">
        <div className="flex items-start gap-3">
          <span
            className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-medium select-none"
            style={{ backgroundColor: node.avatarBg, color: node.avatarText }}
          >
            {node.initials}
          </span>

          <div className="min-w-0 flex-1">
            {/* Header row + hover action bar */}
            <div className="relative flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-[13.5px] font-medium text-[#f2f2f4]">{node.author}</span>
                <span className="text-[12px] text-neutral-500">{node.time}</span>
              </div>

              {/* Hover actions */}
              <div
                className={cn(
                  "flex items-center gap-0.5 transition-opacity duration-150",
                  openPickerId === node.id || openMenuId === node.id
                    ? "opacity-100"
                    : "opacity-0 group-hover/item:opacity-100 focus-within:opacity-100",
                )}
              >
                <div className="relative">
                  <button
                    type="button"
                    aria-label="Add reaction"
                    onClick={() => {
                      setOpenMenuId(null);
                      setOpenPickerId((cur) => (cur === node.id ? null : node.id));
                    }}
                    className="inline-flex size-6 cursor-pointer items-center justify-center rounded text-neutral-400 transition-colors hover:bg-white/[0.08] hover:text-neutral-100"
                  >
                    <SmilePlus className="size-3.5" />
                  </button>

                  <AnimatePresence>
                    {openPickerId === node.id && (
                      <motion.div
                        initial={{ opacity: 0, y: 4, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.94 }}
                        transition={{ duration: 0.14 }}
                        className="absolute right-0 bottom-full z-30 mb-1.5 flex items-center gap-1 rounded-xl border border-white/[0.12] bg-[#18181c] px-2 py-1.5 shadow-xl"
                      >
                        {QUICK_EMOJIS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => toggleReaction(node.id, emoji)}
                            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-[15px] transition-transform hover:scale-115 hover:bg-white/[0.1]"
                          >
                            {emoji}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  type="button"
                  aria-label={`Reply to ${node.author}`}
                  onClick={() => {
                    setOpenPickerId(null);
                    setOpenMenuId(null);
                    setReplyingTo({ parentId, author: node.author });
                    setReplyText("");
                  }}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded text-neutral-400 transition-colors hover:bg-white/[0.08] hover:text-neutral-100"
                >
                  <CornerDownRight className="size-3.5" />
                </button>

                {node.isOwn && (
                  <div className="relative">
                    <button
                      type="button"
                      aria-label="More options"
                      onClick={() => {
                        setOpenPickerId(null);
                        setOpenMenuId((cur) => (cur === node.id ? null : node.id));
                      }}
                      className="inline-flex size-6 cursor-pointer items-center justify-center rounded text-neutral-400 transition-colors hover:bg-white/[0.08] hover:text-neutral-100"
                    >
                      <MoreHorizontal className="size-3.5" />
                    </button>

                    <AnimatePresence>
                      {openMenuId === node.id && (
                        <motion.div
                          initial={{ opacity: 0, y: -4, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -4, scale: 0.96 }}
                          transition={{ duration: 0.12 }}
                          className="absolute right-0 top-full z-30 mt-1 w-32 overflow-hidden rounded-lg border border-white/[0.12] bg-[#16161a] p-1 shadow-xl"
                        >
                          <button
                            type="button"
                            onClick={() => startEdit(node)}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[12.5px] text-neutral-200 hover:bg-white/[0.08]"
                          >
                            <Pencil className="size-3.5 text-neutral-400" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteComment(node.id)}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[12.5px] text-red-400 hover:bg-red-500/15"
                          >
                            <Trash2 className="size-3.5" />
                            Delete
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </div>

            {/* Body text or in-place editor */}
            {isEditing ? (
              <div className="mt-1.5">
                <textarea
                  rows={2}
                  value={editDraft}
                  onChange={(e) => setEditDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                      e.preventDefault();
                      saveEdit(node.id);
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      setEditingId(null);
                    }
                  }}
                  className="block w-full resize-none rounded-md border border-white/[0.22] bg-[#111115] px-2.5 py-1.5 text-[13.5px] leading-relaxed text-[#f2f2f4] focus:outline-none"
                />
                <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-neutral-500">
                  <span>⌘Enter saves · Esc cancels</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="cursor-pointer text-neutral-400 hover:text-neutral-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => saveEdit(node.id)}
                      className="cursor-pointer rounded bg-white px-2 py-0.5 font-medium text-neutral-950 hover:bg-neutral-200"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>
            ) : node.isOwn ? (
              <button
                type="button"
                onClick={() => startEdit(node)}
                title="Click to edit in place"
                className="group/edit -mx-2 mt-1 block w-[calc(100%+1rem)] cursor-text rounded-md px-2 py-1 text-left text-[13.5px] leading-relaxed text-neutral-300 transition-colors hover:bg-white/[0.06]"
              >
                {renderWithMentions(node.text)}
                <Pencil className="ml-1.5 inline-block size-3 text-neutral-500 opacity-0 transition-opacity group-hover/edit:opacity-100" />
              </button>
            ) : (
              <p className="mt-1 text-[13.5px] leading-relaxed text-neutral-300">
                {renderWithMentions(node.text)}
              </p>
            )}

            {/* Reactions row */}
            {node.reactions.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {node.reactions.map((r) => (
                  <button
                    key={r.emoji}
                    type="button"
                    onClick={() => toggleReaction(node.id, r.emoji)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-0.5 text-[12px] tabular-nums transition-colors",
                      r.reacted
                        ? "border-white/[0.26] bg-white/[0.14] text-white"
                        : "border-white/[0.09] bg-white/[0.05] text-neutral-300 hover:border-white/[0.18] hover:bg-white/[0.09]",
                    )}
                  >
                    <span className="text-[13px] leading-none">{r.emoji}</span>
                    <span>{r.count}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Replies thread with subtle left vertical rail */}
        {!isReply && (node.replies.length > 0 || replyingTo?.parentId === node.id) && (
          <div className="mt-3 ml-3.5 border-l border-white/[0.1] pl-5 space-y-3.5">
            {node.replies.map((reply) => renderComment(reply, node.id, true))}

            {replyingTo?.parentId === node.id && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="pt-0.5"
              >
                <PrismComposer
                  compact
                  showCancel
                  placeholder={`Reply to ${replyingTo.author} · @ to mention`}
                  value={replyText}
                  onChange={setReplyText}
                  onSubmit={handleAddReply}
                  onCancel={() => {
                    setReplyingTo(null);
                    setReplyText("");
                  }}
                />
              </motion.div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[580px] rounded-xl border border-neutral-800/90 bg-[#08080a] p-5 text-[#ededef] shadow-sm sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <h3 className="text-[14.5px] font-semibold tracking-tight text-white">Q3 churn chart</h3>
          <span className="text-[12.5px] tabular-nums text-neutral-500">{totalCount}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setOpenPickerId(null);
              setOpenMenuId(null);
              setResolved((r) => !r);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[13px] font-medium text-neutral-300 transition-colors hover:bg-white/[0.07] hover:text-white"
          >
            {resolved ? (
              <>
                <RotateCcw className="size-3.5 text-neutral-400" />
                Reopen
              </>
            ) : (
              <>
                <Check className="size-3.5 text-neutral-400" />
                Resolve
              </>
            )}
          </button>

          <button
            type="button"
            onClick={resetDemo}
            title="Reset thread"
            aria-label="Reset thread"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-white/[0.07] hover:text-neutral-200"
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Body: Resolved single-line fold vs Active thread */}
      <AnimatePresence mode="wait" initial={false}>
        {resolved ? (
          <motion.button
            key="resolved-bar"
            type="button"
            onClick={() => setResolved(false)}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="mt-4 flex w-full cursor-pointer items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3.5 py-2.5 text-left text-[13px] text-neutral-400 transition-colors hover:border-white/[0.15] hover:bg-white/[0.06]"
          >
            <Check className="size-3.5 text-emerald-400" />
            <span>
              Resolved · {totalCount} {totalCount === 1 ? "comment" : "comments"}
            </span>
          </motion.button>
        ) : (
          <motion.div
            key="open-thread"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="mt-5"
          >
            <div className="space-y-4">
              {comments.map((comment) => renderComment(comment, comment.id))}
            </div>

            <div className="mt-5">
              <PrismComposer
                placeholder="Add a comment · @ to mention"
                value={composerText}
                onChange={setComposerText}
                onSubmit={handleAddTopComment}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
