import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Heart, MessageCircle, Repeat2, Share } from "lucide-react";

import { cn } from "@/lib/utils";

const tweetGridVariants = cva("w-full max-w-4xl px-1 md:max-w-6xl", {
  variants: {
    columns: {
      1: "columns-1",
      2: "columns-1 @md:columns-2",
      3: "columns-1 @md:columns-2 @xl:columns-3",
      4: "columns-1 @md:columns-2 @xl:columns-3 @2xl:columns-4",
      5: "columns-1 @md:columns-2 @xl:columns-3 @2xl:columns-4 @4xl:columns-5",
    },
  },
  defaultVariants: {
    columns: 3,
  },
});

const tweetItemVariants = cva("break-inside-avoid", {
  variants: {
    spacing: {
      sm: "mb-2",
      md: "mb-4",
      lg: "mb-6",
    },
  },
  defaultVariants: {
    spacing: "md",
  },
});

export interface TweetItemData {
  id: string;
  author: string;
  handle: string;
  initials: string;
  avatarBg: string;
  verified?: boolean;
  date: string;
  content: string;
  highlight?: string;
  replies: number;
  reposts: number;
  likes: number;
  mediaLabel?: string;
  state?: "normal" | "loading" | "not-found";
}

export interface TweetGridProps
  extends VariantProps<typeof tweetGridVariants>,
    VariantProps<typeof tweetItemVariants> {
  tweets: TweetItemData[];
  className?: string;
  likedIds?: Record<string, boolean>;
  onToggleLike?: (id: string) => void;
}

function XLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("size-4 fill-current", className)}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function VerifiedBadge() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-label="Verified account"
      className="size-3.5 shrink-0 fill-sky-500"
    >
      <path d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z" />
    </svg>
  );
}

function renderFormattedText(content: string) {
  const parts = content.split(/(@[a-zA-Z0-9_]+|#[a-zA-Z0-9_]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("@") || part.startsWith("#")) {
      return (
        <span key={idx} className="text-sky-600 dark:text-sky-400">
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function TweetSkeletonCard() {
  return (
    <div
      aria-label="Loading tweet"
      className="rounded-xl border border-border bg-card p-3.5 shadow-xs"
    >
      <div className="mb-3 flex items-center gap-2.5">
        <div className="size-9 animate-pulse rounded-full bg-muted" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-24 animate-pulse rounded bg-muted" />
          <div className="h-2.5 w-16 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 w-full animate-pulse rounded bg-muted" />
        <div className="h-3 w-5/6 animate-pulse rounded bg-muted" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
      </div>
      <div className="mt-3 flex items-center gap-4 pt-2 border-t border-border/60">
        <div className="h-2.5 w-8 animate-pulse rounded bg-muted" />
        <div className="h-2.5 w-8 animate-pulse rounded bg-muted" />
        <div className="h-2.5 w-8 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

function TweetNotFoundCard({ id }: { id: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/40 px-4 py-6 text-center">
      <XLogo className="mb-2 size-5 text-muted-foreground/60" />
      <p className="text-xs font-medium text-foreground">Tweet not found</p>
      <p className="mt-1 text-[11px] text-muted-foreground">
        The post (ID: {id}) may have been deleted or set to private.
      </p>
    </div>
  );
}

const TweetCard: React.FC<{
  tweet: TweetItemData;
  liked: boolean;
  onToggleLike?: (id: string) => void;
}> = ({ tweet, liked, onToggleLike }) => {
  if (tweet.state === "loading") {
    return <TweetSkeletonCard />;
  }
  if (tweet.state === "not-found") {
    return <TweetNotFoundCard id={tweet.id} />;
  }

  const likeCount = tweet.likes + (liked ? 1 : 0);

  return (
    <article className="rounded-xl border border-border bg-card p-3.5 text-card-foreground shadow-xs transition-colors hover:border-foreground/20">
      <div className="mb-2.5 flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white",
              tweet.avatarBg,
            )}
          >
            {tweet.initials}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="truncate text-xs font-semibold text-foreground">
                {tweet.author}
              </span>
              {tweet.verified && <VerifiedBadge />}
            </div>
            <div className="truncate text-[11px] text-muted-foreground">
              {tweet.handle}
            </div>
          </div>
        </div>
        <XLogo className="size-3.5 shrink-0 text-muted-foreground/70" />
      </div>

      <p className="text-[13px] leading-relaxed text-foreground/90">
        {renderFormattedText(tweet.content)}
      </p>

      {tweet.mediaLabel && (
        <div className="mt-2.5 flex aspect-16/9 w-full flex-col justify-between overflow-hidden rounded-lg border border-border/80 bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900 p-3 text-white">
          <div className="flex items-center justify-between text-[10px] text-neutral-400">
            <span className="font-mono">cult-ui / tweet-grid</span>
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/90">
              Preview
            </span>
          </div>
          <div className="text-xs font-medium tracking-tight text-white/95">
            {tweet.mediaLabel}
          </div>
        </div>
      )}

      <div className="mt-2.5 text-[11px] text-muted-foreground">
        {tweet.date}
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <MessageCircle className="size-3.5" />
          <span className="tabular-nums">{tweet.replies}</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Repeat2 className="size-3.5" />
          <span className="tabular-nums">{tweet.reposts}</span>
        </span>
        <button
          type="button"
          onClick={() => onToggleLike?.(tweet.id)}
          aria-pressed={liked}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 transition-colors hover:text-rose-500",
            liked && "text-rose-500 font-medium",
          )}
        >
          <Heart className={cn("size-3.5", liked && "fill-current")} />
          <span className="tabular-nums">{likeCount}</span>
        </button>
        <Share className="size-3.5 opacity-70" />
      </div>
    </article>
  );
};

export const TweetGrid: React.FC<TweetGridProps> = ({
  tweets,
  columns,
  spacing,
  className,
  likedIds = {},
  onToggleLike,
}) => {
  return (
    <div className={cn(tweetGridVariants({ columns }), className)}>
      {tweets.map((tweet, i) => (
        <div
          key={`${tweet.id}-${i}`}
          className={cn(tweetItemVariants({ spacing }))}
        >
          <TweetCard
            tweet={tweet}
            liked={Boolean(likedIds[tweet.id])}
            onToggleLike={onToggleLike}
          />
        </div>
      ))}
    </div>
  );
};
