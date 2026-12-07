import * as React from "react";
import {
  Check,
  Copy,
  Globe,
  History,
  Link2,
  Lock,
  MessageSquare,
  RotateCcw,
  Search,
  Send,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CollaboratorAvatarMaya,
  CollaboratorAvatarNoah,
  OwnerAvatarAlex,
} from "./avatars";

export interface DocComment {
  id: string;
  author: string;
  avatar: "maya" | "noah" | "alex";
  time: string;
  quote: string;
  body: string;
  resolved: boolean;
}

export interface DocVersion {
  id: string;
  label: string;
  time: string;
  author: string;
  summary: string;
  current?: boolean;
}

export const INITIAL_COMMENTS: DocComment[] = [
  {
    id: "c1",
    author: "Maya Lin",
    avatar: "maya",
    time: "12m ago",
    quote: "Launch self-serve workspace billing",
    body: "Should we align the Q4 rollout date with the API v2 deprecation notice?",
    resolved: false,
  },
  {
    id: "c2",
    author: "Noah Patel",
    avatar: "noah",
    time: "1h ago",
    quote: "Target: < 120ms p95",
    body: "Confirmed with infra—edge caching brings p95 down to ~95ms in staging.",
    resolved: false,
  },
];

export const INITIAL_VERSIONS: DocVersion[] = [
  {
    id: "v4",
    label: "Current version",
    time: "Today, 2:14 PM",
    author: "Alex Rivera",
    summary: "Updated Q4 milestone table & target latency metrics",
    current: true,
  },
  {
    id: "v3",
    label: "Review pass",
    time: "Today, 11:40 AM",
    author: "Maya Lin",
    summary: "Added enterprise SSO launch criteria",
  },
  {
    id: "v2",
    label: "Draft v2",
    time: "Yesterday, 5:18 PM",
    author: "Noah Patel",
    summary: "Structured milestone owners and release windows",
  },
  {
    id: "v1",
    label: "Initial outline",
    time: "Nov 21, 10:05 AM",
    author: "Alex Rivera",
    summary: "Created document from roadmap template",
  },
];

function AvatarChip({ who }: { who: "maya" | "noah" | "alex" }) {
  return (
    <span className="inline-flex size-6 shrink-0 overflow-hidden rounded-full ring-1 ring-border">
      {who === "maya" ? (
        <CollaboratorAvatarMaya />
      ) : who === "noah" ? (
        <CollaboratorAvatarNoah />
      ) : (
        <OwnerAvatarAlex />
      )}
    </span>
  );
}

/** 框内非全局模态 Share 弹窗面板 */
export function ShareOverlay({
  docTitle,
  access,
  onAccessChange,
  onClose,
  onNotify,
}: {
  docTitle: string;
  access: "restricted" | "anyone";
  onAccessChange: (v: "restricted" | "anyone") => void;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const [people, setPeople] = React.useState([
    { name: "Alex Rivera (you)", email: "alex@acme.dev", role: "Owner", who: "alex" as const },
    { name: "Maya Lin", email: "maya@acme.dev", role: "Editor", who: "maya" as const },
    { name: "Noah Patel", email: "noah@acme.dev", role: "Commenter", who: "noah" as const },
  ]);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inviteEmail.trim();
    if (!trimmed) return;
    setPeople((prev) => [
      ...prev,
      { name: trimmed.split("@")[0], email: trimmed, role: "Editor", who: "alex" },
    ]);
    setInviteEmail("");
    onNotify(`Invited ${trimmed}`);
  };

  const handleCopy = () => {
    setCopied(true);
    onNotify("Document link copied");
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="region"
        aria-label="Share document"
        className="w-full max-w-[440px] rounded-xl border border-border bg-popover p-5 text-popover-foreground shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-semibold">
              Share &ldquo;{docTitle}&rdquo;
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Manage collaborators and link permissions
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share panel"
            className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleInvite} className="mt-3.5 flex gap-2">
          <input
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="Add people or groups by email..."
            className="h-8 flex-1 rounded-md border border-input bg-background px-2.5 text-xs outline-none focus:border-ring focus:ring-2 focus:ring-ring/25"
          />
          <button
            type="submit"
            className="h-8 rounded-md bg-foreground px-3 text-xs font-medium text-background hover:bg-foreground/90"
          >
            Invite
          </button>
        </form>

        <div className="mt-4 space-y-2">
          <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            People with access
          </div>
          <div className="max-h-36 space-y-2 overflow-y-auto pr-1">
            {people.map((person) => (
              <div
                key={person.email}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <AvatarChip who={person.who} />
                  <div className="min-w-0">
                    <div className="truncate font-medium text-foreground">
                      {person.name}
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {person.email}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 rounded bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                  {person.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 border-t border-border pt-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-8 items-center justify-center rounded-full bg-muted text-foreground">
                {access === "restricted" ? (
                  <Lock className="size-3.5" />
                ) : (
                  <Globe className="size-3.5" />
                )}
              </span>
              <div>
                <button
                  type="button"
                  onClick={() =>
                    onAccessChange(access === "restricted" ? "anyone" : "restricted")
                  }
                  className="text-left text-xs font-medium text-foreground underline-offset-2 hover:underline"
                >
                  {access === "restricted" ? "Restricted" : "Anyone with the link"}
                </button>
                <p className="text-[11px] text-muted-foreground">
                  {access === "restricted"
                    ? "Only people with access can open"
                    : "Anyone on the internet can view"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium hover:bg-muted"
            >
              {copied ? (
                <>
                  <Check className="size-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  Copy link
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** 右侧评论抽屉 */
export function CommentsDrawer({
  comments,
  onAdd,
  onToggleResolve,
  onClose,
}: {
  comments: DocComment[];
  onAdd: (body: string) => void;
  onToggleResolve: (id: string) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = React.useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onAdd(draft.trim());
    setDraft("");
  };

  return (
    <aside
      aria-label="Comments panel"
      className="absolute top-0 right-0 bottom-0 z-20 flex w-72 flex-col border-l border-border bg-background shadow-lg"
    >
      <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <MessageSquare className="size-3.5 text-muted-foreground" />
          Comments ({comments.filter((c) => !c.resolved).length})
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close comments"
          className="inline-flex size-6 items-center justify-center rounded hover:bg-muted"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
        {comments.map((c) => (
          <div
            key={c.id}
            className={cn(
              "rounded-lg border border-border p-2.5 text-xs transition-opacity",
              c.resolved ? "bg-muted/30 opacity-60" : "bg-card",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AvatarChip who={c.avatar} />
                <div>
                  <div className="font-medium leading-tight">{c.author}</div>
                  <div className="text-[10px] text-muted-foreground">{c.time}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleResolve(c.id)}
                className="rounded px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {c.resolved ? "Reopen" : "Resolve"}
              </button>
            </div>
            {c.quote && (
              <div className="mt-2 border-l-2 border-amber-400/80 pl-2 text-[11px] italic text-muted-foreground">
                &ldquo;{c.quote}&rdquo;
              </div>
            )}
            <p className="mt-1.5 leading-relaxed text-foreground/90">{c.body}</p>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1.5 border-t border-border p-2.5"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a comment..."
          className="h-8 flex-1 rounded-md border border-input bg-background px-2.5 text-xs outline-none focus:border-ring"
        />
        <button
          type="submit"
          aria-label="Post comment"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-foreground text-background hover:bg-foreground/90"
        >
          <Send className="size-3.5" />
        </button>
      </form>
    </aside>
  );
}

/** 右侧版本历史抽屉 */
export function VersionHistoryDrawer({
  versions,
  selectedId,
  onSelect,
  onRestore,
  onClose,
}: {
  versions: DocVersion[];
  selectedId: string;
  onSelect: (id: string) => void;
  onRestore: (v: DocVersion) => void;
  onClose: () => void;
}) {
  return (
    <aside
      aria-label="Version history panel"
      className="absolute top-0 right-0 bottom-0 z-20 flex w-72 flex-col border-l border-border bg-background shadow-lg"
    >
      <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <History className="size-3.5 text-muted-foreground" />
          Version history
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close version history"
          className="inline-flex size-6 items-center justify-center rounded hover:bg-muted"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
        {versions.map((v) => {
          const active = v.id === selectedId;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => onSelect(v.id)}
              className={cn(
                "w-full rounded-lg border p-2.5 text-left text-xs transition-colors",
                active
                  ? "border-foreground/30 bg-muted/70"
                  : "border-transparent hover:bg-muted/40",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-foreground">{v.time}</span>
                {v.current && (
                  <span className="rounded-full bg-foreground/10 px-1.5 py-0.5 text-[10px] font-medium">
                    Current
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">
                {v.author} · {v.label}
              </div>
              <p className="mt-1 text-[11px] leading-snug text-foreground/80">
                {v.summary}
              </p>
              {active && !v.current && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRestore(v);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.stopPropagation();
                      onRestore(v);
                    }
                  }}
                  className="mt-2 inline-flex items-center gap-1 rounded-md bg-foreground px-2 py-1 text-[11px] font-medium text-background hover:bg-foreground/90"
                >
                  <RotateCcw className="size-3" />
                  Restore this version
                </span>
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
}

/** 查找浮条 */
export function FindReplaceBar({
  onClose,
  onNotify,
}: {
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [query, setQuery] = React.useState("");
  return (
    <div className="absolute top-2 right-3 z-20 flex items-center gap-1.5 rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs shadow-md">
      <Search className="size-3.5 text-muted-foreground" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Find in document..."
        className="h-6 w-40 bg-transparent text-xs outline-none"
      />
      <button
        type="button"
        onClick={() => onNotify(query ? `Highlighted matches for "${query}"` : "Enter text to find")}
        className="rounded bg-muted px-2 py-0.5 text-[11px] font-medium hover:bg-accent"
      >
        Find
      </button>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close find bar"
        className="inline-flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <X className="size-3" />
      </button>
    </div>
  );
}

/** 链接插入浮卡 */
export function LinkInsertPopover({
  onApply,
  onClose,
}: {
  onApply: (url: string) => void;
  onClose: () => void;
}) {
  const [url, setUrl] = React.useState("https://");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (url.trim()) onApply(url.trim());
      }}
      className="absolute top-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs shadow-md"
    >
      <Link2 className="size-3.5 text-muted-foreground" />
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://example.com"
        className="h-6 w-52 bg-transparent text-xs outline-none"
      />
      <button
        type="submit"
        className="rounded bg-foreground px-2 py-0.5 text-[11px] font-medium text-background hover:bg-foreground/90"
      >
        Apply
      </button>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close link input"
        className="inline-flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-muted"
      >
        <X className="size-3" />
      </button>
    </form>
  );
}

/** 字数统计小卡片 */
export function WordCountCard({
  words,
  chars,
  paragraphs,
  onClose,
}: {
  words: number;
  chars: number;
  paragraphs: number;
  onClose: () => void;
}) {
  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center bg-black/20 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-72 rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-xl">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold">Word count</h4>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close word count"
            className="inline-flex size-6 items-center justify-center rounded hover:bg-muted"
          >
            <X className="size-3.5" />
          </button>
        </div>
        <dl className="mt-3 divide-y divide-border text-xs">
          <div className="flex justify-between py-2">
            <dt className="text-muted-foreground">Pages</dt>
            <dd className="font-medium tabular-nums">1</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-muted-foreground">Words</dt>
            <dd className="font-medium tabular-nums">{words}</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-muted-foreground">Characters</dt>
            <dd className="font-medium tabular-nums">{chars}</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-muted-foreground">Paragraphs</dt>
            <dd className="font-medium tabular-nums">{paragraphs}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
