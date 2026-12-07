"use client";

import * as React from "react";
import {
  ArrowUpRight,
  Bell,
  BellOff,
  Bold,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code,
  Copy,
  Eye,
  Flag,
  Italic,
  Link2,
  List,
  MessageSquare,
  Plus,
  Quote,
  Share2,
  Tag,
  ThumbsUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Separator } from "@/ui/separator";
import { Textarea } from "@/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card";

export interface PeerDiscussionForumProps {
  className?: string;
  showSidebar?: boolean;
}

interface CommunityAnswer {
  id: string;
  authorName: string;
  authorRole: string;
  avatarText: string;
  postedTime: string;
  score: number;
  content: string;
  userVote?: "up" | "down" | null;
}

export function PeerDiscussionForum({
  className,
  showSidebar = false,
}: PeerDiscussionForumProps) {
  // Question State
  const [questionScore, setQuestionScore] = React.useState(42);
  const [questionVote, setQuestionVote] = React.useState<"up" | "down" | null>(
    null,
  );
  const [isQuestionBookmarked, setIsQuestionBookmarked] = React.useState(false);
  const [isSubscribed, setIsSubscribed] = React.useState(true);
  const [copiedQuestionSnippet, setCopiedQuestionSnippet] =
    React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);

  function voteQuestion(type: "up" | "down") {
    if (questionVote === type) {
      setQuestionVote(null);
      setQuestionScore((prev) => prev + (type === "up" ? -1 : 1));
    } else {
      let delta = type === "up" ? 1 : -1;
      if (questionVote === "up") delta -= 1;
      if (questionVote === "down") delta += 1;
      setQuestionVote(type);
      setQuestionScore((prev) => prev + delta);
    }
  }

  // Answer 1 State (Accepted Instructor Answer)
  const [answer1Score, setAnswer1Score] = React.useState(89);
  const [answer1Vote, setAnswer1Vote] = React.useState<"up" | "down" | null>(
    null,
  );
  const [isAnswer1Bookmarked, setIsAnswer1Bookmarked] = React.useState(false);
  const [copiedAnswer1Snippet, setCopiedAnswer1Snippet] = React.useState(false);

  function voteAnswer1(type: "up" | "down") {
    if (answer1Vote === type) {
      setAnswer1Vote(null);
      setAnswer1Score((prev) => prev + (type === "up" ? -1 : 1));
    } else {
      let delta = type === "up" ? 1 : -1;
      if (answer1Vote === "up") delta -= 1;
      if (answer1Vote === "down") delta += 1;
      setAnswer1Vote(type);
      setAnswer1Score((prev) => prev + delta);
    }
  }

  // Answer 2 State (Peer Response)
  const [answer2Score, setAnswer2Score] = React.useState(14);
  const [answer2Vote, setAnswer2Vote] = React.useState<"up" | "down" | null>(
    null,
  );
  const [isAnswer2Bookmarked, setIsAnswer2Bookmarked] = React.useState(false);

  function voteAnswer2(type: "up" | "down") {
    if (answer2Vote === type) {
      setAnswer2Vote(null);
      setAnswer2Score((prev) => prev + (type === "up" ? -1 : 1));
    } else {
      let delta = type === "up" ? 1 : -1;
      if (answer2Vote === "up") delta -= 1;
      if (answer2Vote === "down") delta += 1;
      setAnswer2Vote(type);
      setAnswer2Score((prev) => prev + delta);
    }
  }

  // Composer & Dynamic Answers State
  const [replyDraft, setReplyDraft] = React.useState("");
  const [customAnswers, setCustomAnswers] = React.useState<CommunityAnswer[]>(
    [],
  );

  function applyFormat(
    type: "bold" | "italic" | "code" | "link" | "list" | "quote",
  ) {
    if (type === "bold") {
      setReplyDraft((prev) =>
        prev ? `${prev} **bold text**` : "**bold text**",
      );
    } else if (type === "italic") {
      setReplyDraft((prev) =>
        prev ? `${prev} *italic text*` : "*italic text*",
      );
    } else if (type === "code") {
      setReplyDraft((prev) =>
        prev
          ? `${prev}\n\`\`\`ts\n// your code snippet here\n\`\`\`\n`
          : "```ts\n// your code snippet here\n```\n",
      );
    } else if (type === "link") {
      setReplyDraft((prev) =>
        prev
          ? `${prev} [link title](https://example.com)`
          : "[link title](https://example.com)",
      );
    } else if (type === "list") {
      setReplyDraft((prev) =>
        prev
          ? `${prev}\n- Key insight 1\n- Key insight 2`
          : "- Key insight 1\n- Key insight 2",
      );
    } else if (type === "quote") {
      setReplyDraft((prev) =>
        prev
          ? `${prev}\n> Quote from documentation`
          : "> Quote from documentation",
      );
    }
  }

  function handlePostAnswer() {
    const text = replyDraft.trim();
    if (!text) return;
    const newAnswer: CommunityAnswer = {
      id: `ans-${Date.now()}`,
      authorName: "Alex Rivera",
      authorRole: "Peer Student",
      avatarText: "AR",
      postedTime: "Just now",
      score: 1,
      content: text,
      userVote: "up",
    };
    setCustomAnswers((prev) => [...prev, newAnswer]);
    setReplyDraft("");
  }

  function voteCustomAnswer(id: string, type: "up" | "down") {
    setCustomAnswers((prev) =>
      prev.map((ans) => {
        if (ans.id !== id) return ans;
        if (ans.userVote === type) {
          return {
            ...ans,
            userVote: null,
            score: ans.score + (type === "up" ? -1 : 1),
          };
        }
        let delta = type === "up" ? 1 : -1;
        if (ans.userVote === "up") delta -= 1;
        if (ans.userVote === "down") delta += 1;
        return {
          ...ans,
          userVote: type,
          score: ans.score + delta,
        };
      }),
    );
  }

  function copyQuestionCode() {
    setCopiedQuestionSnippet(true);
    setTimeout(() => {
      setCopiedQuestionSnippet(false);
    }, 2000);
  }

  function copyAnswer1Code() {
    setCopiedAnswer1Snippet(true);
    setTimeout(() => {
      setCopiedAnswer1Snippet(false);
    }, 2000);
  }

  function shareThread() {
    setCopiedLink(true);
    setTimeout(() => {
      setCopiedLink(false);
    }, 2000);
  }

  const totalAnswersCount = 2 + customAnswers.length;
  const totalUpvotes =
    questionScore +
    answer1Score +
    answer2Score +
    customAnswers.reduce((acc, a) => acc + a.score, 0);

  return (
    <div
      data-slot="peer-discussion-forum"
      className={cn(
        "@container bg-background text-foreground w-full space-y-5",
        className,
      )}
    >
      {/* Top Navigation & Breadcrumb Header */}
      <header className="bg-card rounded-xl border p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3.5">
          {/* Breadcrumb & Top Action */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="text-muted-foreground flex flex-wrap items-center gap-1.5 text-xs">
              <span>CS-314 Advanced Frontend Architecture</span>
              <span className="text-border">/</span>
              <span>Discussions</span>
              <span className="text-border">/</span>
              <span className="text-foreground font-mono font-medium">
                #DISC-2048
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs font-medium h-8"
                onClick={shareThread}
              >
                <Share2 className="size-3.5" />
                <span>{copiedLink ? "Link Copied!" : "Share Thread"}</span>
              </Button>
              <Button
                size="sm"
                className="gap-1.5 text-xs font-medium h-8"
                type="button"
              >
                <Plus className="size-3.5" />
                Ask Question
              </Button>
            </div>
          </div>

          {/* Thread Title & Status Row */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 gap-1 text-xs font-semibold"
              >
                <CheckCircle2 className="text-emerald-600 dark:text-emerald-400 size-3.5" />
                Solved · 1 Accepted Answer
              </Badge>
              <Badge variant="secondary" className="text-xs font-medium">
                Vue 3.5 &amp; Vite
              </Badge>
            </div>

            <h1 className="text-foreground text-lg font-bold tracking-tight sm:text-xl">
              How to properly avoid circular dependencies in Vue 3.5 SFC
              variants with CVA?
            </h1>

            {/* Tags List */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {["#architecture", "#reka-ui", "#typescript", "#cva"].map(
                (tag) => (
                  <span
                    key={tag}
                    className="bg-muted/70 text-muted-foreground hover:text-foreground inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium transition-colors"
                  >
                    <Tag className="text-muted-foreground size-3" />
                    {tag}
                  </span>
                ),
              )}
            </div>
          </div>

          <Separator />

          {/* Metadata Strip */}
          <div className="text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
            <div>
              <span>Asked </span>
              <strong className="text-foreground font-medium">
                2 days ago
              </strong>
            </div>
            <div>
              <span>Modified </span>
              <strong className="text-foreground font-medium">
                18 hours ago
              </strong>
            </div>
            <div>
              <span>Viewed </span>
              <strong className="text-foreground font-medium tabular-nums">
                1,420 times
              </strong>
            </div>
            <div>
              <span>Module </span>
              <strong className="text-foreground font-medium">
                Component Registry Architecture
              </strong>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace (uses container query instead of viewport lg: so 640px cards never cramp) */}
      <div
        className={cn(
          "grid grid-cols-1 gap-5",
          showSidebar && "@[880px]:grid-cols-12",
        )}
      >
        {/* Left Column: Discussion Thread & Answers */}
        <main
          className={cn("space-y-5", showSidebar && "@[880px]:col-span-8")}
        >
          {/* Question Post Card */}
          <article className="bg-card rounded-xl border p-4 shadow-xs sm:p-5">
            <div className="flex items-start gap-3.5 sm:gap-5">
              {/* Upvote / Downvote Counter Widget */}
              <div className="flex flex-col items-center shrink-0">
                <Button
                  variant="outline"
                  size="icon"
                  className={cn(
                    "size-8 rounded-lg border",
                    questionVote === "up"
                      ? "border-primary bg-primary/10 text-primary hover:bg-primary/20"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  aria-label="Upvote question"
                  onClick={() => voteQuestion("up")}
                >
                  <ChevronUp className="size-4" />
                </Button>
                <span className="text-foreground my-1 font-mono text-sm font-bold tabular-nums">
                  {questionScore}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className={cn(
                    "size-8 rounded-lg border",
                    questionVote === "down"
                      ? "border-destructive bg-destructive/10 text-destructive hover:bg-destructive/20"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  aria-label="Downvote question"
                  onClick={() => voteQuestion("down")}
                >
                  <ChevronDown className="size-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "mt-2.5 size-7 rounded-md",
                    isQuestionBookmarked
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  aria-label="Bookmark question"
                  onClick={() => setIsQuestionBookmarked(!isQuestionBookmarked)}
                >
                  <Bookmark
                    className={cn(
                      "size-4",
                      isQuestionBookmarked && "fill-current",
                    )}
                  />
                </Button>
              </div>

              {/* Question Body & Author Meta */}
              <div className="min-w-0 flex-1 space-y-3.5">
                {/* Author Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="size-9 border">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                        DC
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-foreground text-sm font-semibold">
                          David Chen
                        </span>
                        <Badge
                          variant="secondary"
                          className="text-[11px] font-normal"
                        >
                          Student
                        </Badge>
                      </div>
                      <p className="text-muted-foreground text-xs">
                        Posted 2 days ago · Oct 22, 2026 at 14:32
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "h-7 gap-1.5 text-xs",
                      isSubscribed ? "text-primary" : "text-muted-foreground",
                    )}
                    onClick={() => setIsSubscribed(!isSubscribed)}
                  >
                    {isSubscribed ? (
                      <Bell className="size-3.5" />
                    ) : (
                      <BellOff className="size-3.5" />
                    )}
                    <span>{isSubscribed ? "Subscribed" : "Subscribe"}</span>
                  </Button>
                </div>

                {/* Problem Narrative Prose */}
                <div className="text-foreground/90 space-y-3 text-sm leading-relaxed">
                  <p>
                    While implementing unbundled UI primitives for our course
                    project using Vue 3.5, TypeScript, and{" "}
                    <code className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-xs">
                      class-variance-authority
                    </code>
                    , we ran into a perplexing runtime error during dev SSR and
                    fast refresh:
                  </p>

                  <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border px-3 py-2 font-mono text-xs break-words">
                    TypeError: $setup.buttonVariants is not a function at
                    Button.vue:24
                  </div>

                  <p>
                    Our initial project structure placed both the component
                    export and the CVA variant definition in the same barrel
                    file:
                  </p>

                  {/* Problem Code Snippet Block */}
                  <div className="overflow-hidden rounded-lg border bg-zinc-950 text-zinc-100">
                    <div className="flex items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-900/90 px-3 py-2 text-xs text-zinc-400">
                      <div className="flex items-center gap-2 min-w-0">
                        <Code className="text-amber-400 size-3.5 shrink-0" />
                        <span className="font-mono text-xs truncate">
                          components/ui/button/index.ts (Problematic Barrel)
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 gap-1 px-2 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 shrink-0"
                        onClick={copyQuestionCode}
                      >
                        {copiedQuestionSnippet ? (
                          <Check className="text-emerald-400 size-3" />
                        ) : (
                          <Copy className="size-3" />
                        )}
                        {copiedQuestionSnippet ? "Copied" : "Copy code"}
                      </Button>
                    </div>
                    <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-zinc-300">
                      <code>
                        <span className="text-zinc-500">
                          // Circular dependency: index.ts re-exports Button.vue,
                          while Button.vue imports buttonVariants from index.ts
                        </span>
                        {"\n"}
                        <span className="text-pink-400">import</span> {"{"} cva{" "}
                        {"}"} <span className="text-pink-400">from</span>{" "}
                        <span className="text-emerald-400">
                          &apos;class-variance-authority&apos;
                        </span>
                        {"\n\n"}
                        <span className="text-pink-400">export</span> {"{"}{" "}
                        <span className="text-pink-400">default</span>{" "}
                        <span className="text-pink-400">as</span> Button {"}"}{" "}
                        <span className="text-pink-400">from</span>{" "}
                        <span className="text-emerald-400">
                          &apos;./Button.vue&apos;
                        </span>
                        {"\n\n"}
                        <span className="text-pink-400">export</span>{" "}
                        <span className="text-sky-400">const</span>{" "}
                        buttonVariants ={" "}
                        <span className="text-amber-300">cva</span>({"\n"}{" "}
                        <span className="text-emerald-400">
                          &apos;inline-flex items-center justify-center
                          font-medium&apos;
                        </span>
                        ,{"\n"} {"{"} variants: {"{"} variant: {"{"} default:{" "}
                        <span className="text-emerald-400">
                          &apos;bg-primary text-primary-foreground&apos;
                        </span>
                        {"}"} {"}"} {"}"}
                        {"\n"})
                      </code>
                    </pre>
                  </div>

                  <p>
                    What is the canonical architecture pattern to cleanly break
                    this circular import while maintaining convenient barrel
                    exports for consumers?
                  </p>
                </div>

                {/* Question Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground h-7 gap-1.5 text-xs"
                      onClick={shareThread}
                    >
                      <Share2 className="size-3.5" />
                      <span>Share</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground h-7 gap-1.5 text-xs"
                      type="button"
                    >
                      <Flag className="size-3.5" />
                      <span>Report</span>
                    </Button>
                  </div>

                  <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                    <Eye className="size-3.5" />
                    <span className="tabular-nums">1.4k views</span>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Answers Section Header */}
          <div className="flex items-center justify-between pt-1">
            <h2 className="text-foreground text-base font-bold tracking-tight sm:text-lg">
              {totalAnswersCount} Answers
            </h2>
            <span className="text-muted-foreground text-xs">
              Sorted by:{" "}
              <strong className="text-foreground font-medium">
                Highest score
              </strong>
            </span>
          </div>

          {/* Answer 1: Accepted Instructor Answer */}
          <article className="bg-card border-emerald-500/40 ring-emerald-500/20 relative overflow-hidden rounded-xl border shadow-xs ring-1">
            {/* Accepted Solution Top Ribbon */}
            <div className="border-emerald-500/20 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2">
              <div className="text-emerald-700 dark:text-emerald-400 flex items-center gap-2 text-xs font-semibold">
                <CheckCircle2 className="text-emerald-600 dark:text-emerald-400 size-4" />
                <span>Accepted by Author · Verified Solution</span>
              </div>
              <Badge className="bg-emerald-600 hover:bg-emerald-600 text-xs font-medium text-white">
                Instructor Solution
              </Badge>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex items-start gap-3.5 sm:gap-5">
                {/* Upvote Widget with Checkmark Badge */}
                <div className="flex flex-col items-center shrink-0">
                  <Button
                    variant="outline"
                    size="icon"
                    className={cn(
                      "size-8 rounded-lg border",
                      answer1Vote === "up"
                        ? "border-emerald-600 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                    aria-label="Upvote answer"
                    onClick={() => voteAnswer1("up")}
                  >
                    <ChevronUp className="size-4" />
                  </Button>
                  <span className="text-foreground my-1 font-mono text-sm font-bold tabular-nums">
                    {answer1Score}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className={cn(
                      "size-8 rounded-lg border",
                      answer1Vote === "down"
                        ? "border-destructive bg-destructive/10 text-destructive hover:bg-destructive/20"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                    aria-label="Downvote answer"
                    onClick={() => voteAnswer1("down")}
                  >
                    <ChevronDown className="size-4" />
                  </Button>

                  {/* Accepted Checkmark Pill */}
                  <div
                    className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 mt-2.5 flex size-7 items-center justify-center rounded-full"
                    title="Accepted solution"
                  >
                    <Check className="size-4 stroke-[2.5]" />
                  </div>
                </div>

                {/* Answer Body */}
                <div className="min-w-0 flex-1 space-y-3.5">
                  {/* Author Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="border-emerald-500/30 size-9 border">
                        <AvatarFallback className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
                          MV
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-foreground text-sm font-semibold">
                            Marcus Vance
                          </span>
                          <Badge
                            variant="outline"
                            className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[11px] font-medium"
                          >
                            Course Instructor
                          </Badge>
                          <Badge variant="secondary" className="text-[11px]">
                            Staff
                          </Badge>
                        </div>
                        <p className="text-muted-foreground text-xs">
                          Answered 1 day ago · Edited 18h ago
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground h-7 gap-1 text-xs"
                      onClick={() =>
                        setIsAnswer1Bookmarked(!isAnswer1Bookmarked)
                      }
                    >
                      <Bookmark
                        className={cn(
                          "size-3.5",
                          isAnswer1Bookmarked && "fill-primary text-primary",
                        )}
                      />
                      <span>{isAnswer1Bookmarked ? "Saved" : "Save"}</span>
                    </Button>
                  </div>

                  {/* Solution Content Prose */}
                  <div className="text-foreground/90 space-y-3 text-sm leading-relaxed">
                    <p>
                      Great question, David. When{" "}
                      <code className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-xs">
                        Button.vue
                      </code>{" "}
                      and{" "}
                      <code className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-xs">
                        ./index.ts
                      </code>{" "}
                      import each other, JavaScript hits a Temporal Dead Zone
                      (TDZ) for{" "}
                      <code className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-xs">
                        buttonVariants
                      </code>
                      .
                    </p>

                    <h3 className="text-foreground text-sm font-semibold tracking-tight">
                      The Solution: Three-File Sidecar Architecture
                    </h3>

                    {/* Solution Code Snippet 1 */}
                    <div className="overflow-hidden rounded-lg border bg-zinc-950 text-zinc-100">
                      <div className="flex items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-900/90 px-3 py-2 text-xs text-zinc-400">
                        <div className="flex items-center gap-2 min-w-0">
                          <Code className="text-emerald-400 size-3.5 shrink-0" />
                          <span className="font-mono text-xs truncate">
                            components/ui/button/button.variants.ts
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 gap-1 px-2 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 shrink-0"
                          onClick={copyAnswer1Code}
                        >
                          {copiedAnswer1Snippet ? (
                            <Check className="text-emerald-400 size-3" />
                          ) : (
                            <Copy className="size-3" />
                          )}
                          {copiedAnswer1Snippet ? "Copied" : "Copy code"}
                        </Button>
                      </div>
                      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-zinc-300">
                        <code>
                          <span className="text-pink-400">import</span> {"{"}{" "}
                          cva, <span className="text-pink-400">type</span>{" "}
                          VariantProps {"}"}{" "}
                          <span className="text-pink-400">from</span>{" "}
                          <span className="text-emerald-400">
                            &apos;class-variance-authority&apos;
                          </span>
                          {"\n\n"}
                          <span className="text-pink-400">export</span>{" "}
                          <span className="text-sky-400">const</span>{" "}
                          buttonVariants ={" "}
                          <span className="text-amber-300">cva</span>(
                          <span className="text-emerald-400">
                            &apos;inline-flex items-center rounded-md&apos;
                          </span>
                          , {"{"}
                          {"\n"} variants: {"{"} variant: {"{"} default:{" "}
                          <span className="text-emerald-400">
                            &apos;bg-primary text-primary-foreground&apos;
                          </span>
                          {"}"} {"}"}
                          {"\n"}
                          {"}"}){"\n\n"}
                          <span className="text-pink-400">export</span>{" "}
                          <span className="text-pink-400">type</span>{" "}
                          ButtonVariants ={" "}
                          <span className="text-amber-300">VariantProps</span>
                          &lt;
                          <span className="text-pink-400">typeof</span>{" "}
                          buttonVariants&gt;
                        </code>
                      </pre>
                    </div>

                    <ul className="list-inside list-disc space-y-1 pl-1 text-xs sm:text-sm">
                      <li>
                        <strong>Acyclic Dependency Graph:</strong>{" "}
                        <code className="bg-muted text-foreground rounded px-1 font-mono text-xs">
                          Button.vue
                        </code>{" "}
                        imports strictly from{" "}
                        <code className="bg-muted text-foreground rounded px-1 font-mono text-xs">
                          ./button.variants
                        </code>
                        .
                      </li>
                      <li>
                        <strong>Tree-Shakable:</strong> Consumers can import
                        just the variant generator without mounting the SFC.
                      </li>
                    </ul>
                  </div>

                  {/* Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 gap-1.5 text-xs"
                        onClick={() => voteAnswer1("up")}
                      >
                        <ThumbsUp className="size-3" />
                        <span>Helpful ({answer1Score})</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground h-7 gap-1.5 text-xs"
                        onClick={shareThread}
                      >
                        <Share2 className="size-3" />
                        <span>Share</span>
                      </Button>
                    </div>
                    <span className="text-muted-foreground text-xs">
                      {answer1Score} students found this helpful
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Answer 2: Peer Response */}
          <article className="bg-card rounded-xl border p-4 shadow-xs sm:p-5">
            <div className="flex items-start gap-3.5 sm:gap-5">
              {/* Upvote Widget */}
              <div className="flex flex-col items-center shrink-0">
                <Button
                  variant="outline"
                  size="icon"
                  className={cn(
                    "size-8 rounded-lg border",
                    answer2Vote === "up"
                      ? "border-primary bg-primary/10 text-primary hover:bg-primary/20"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  aria-label="Upvote answer"
                  onClick={() => voteAnswer2("up")}
                >
                  <ChevronUp className="size-4" />
                </Button>
                <span className="text-foreground my-1 font-mono text-sm font-bold tabular-nums">
                  {answer2Score}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className={cn(
                    "size-8 rounded-lg border",
                    answer2Vote === "down"
                      ? "border-destructive bg-destructive/10 text-destructive hover:bg-destructive/20"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  aria-label="Downvote answer"
                  onClick={() => voteAnswer2("down")}
                >
                  <ChevronDown className="size-4" />
                </Button>
              </div>

              {/* Answer Body */}
              <div className="min-w-0 flex-1 space-y-3.5">
                {/* Author Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="size-9 border">
                      <AvatarFallback className="bg-sky-500/15 text-sky-600 dark:text-sky-400 text-xs font-semibold">
                        SL
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-foreground text-sm font-semibold">
                          Sophia Lin
                        </span>
                        <Badge
                          variant="secondary"
                          className="text-[11px] font-normal"
                        >
                          Teaching Assistant
                        </Badge>
                      </div>
                      <p className="text-muted-foreground text-xs">
                        Answered 2 days ago · Oct 22, 2026 at 18:40
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground h-7 gap-1 text-xs"
                    onClick={() => setIsAnswer2Bookmarked(!isAnswer2Bookmarked)}
                  >
                    <Bookmark
                      className={cn(
                        "size-3.5",
                        isAnswer2Bookmarked && "fill-primary text-primary",
                      )}
                    />
                    <span>{isAnswer2Bookmarked ? "Saved" : "Save"}</span>
                  </Button>
                </div>

                {/* Content Prose */}
                <div className="text-foreground/90 space-y-2.5 text-sm leading-relaxed">
                  <p>
                    Adding to Marcus&apos;s answer: isolating{" "}
                    <code className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-xs">
                      &lt;name&gt;.variants.ts
                    </code>{" "}
                    also pays off in dual-framework monorepos—variant
                    definitions stay pure TypeScript and can be shared verbatim
                    between Vue and React registries.
                  </p>
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 gap-1.5 text-xs"
                      onClick={() => voteAnswer2("up")}
                    >
                      <ThumbsUp className="size-3" />
                      <span>Helpful ({answer2Score})</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground h-7 gap-1.5 text-xs"
                      onClick={shareThread}
                    >
                      <Share2 className="size-3" />
                      <span>Share</span>
                    </Button>
                  </div>
                  <span className="text-muted-foreground text-xs">
                    {answer2Score} students found this helpful
                  </span>
                </div>
              </div>
            </div>
          </article>

          {/* Dynamic User Submitted Answers */}
          {customAnswers.map((ans) => (
            <article
              key={ans.id}
              className="bg-card rounded-xl border p-4 shadow-xs sm:p-5"
            >
              <div className="flex items-start gap-3.5 sm:gap-5">
                <div className="flex flex-col items-center shrink-0">
                  <Button
                    variant="outline"
                    size="icon"
                    className={cn(
                      "size-8 rounded-lg border",
                      ans.userVote === "up"
                        ? "border-primary bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                    aria-label="Upvote answer"
                    onClick={() => voteCustomAnswer(ans.id, "up")}
                  >
                    <ChevronUp className="size-4" />
                  </Button>
                  <span className="text-foreground my-1 font-mono text-sm font-bold tabular-nums">
                    {ans.score}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className={cn(
                      "size-8 rounded-lg border",
                      ans.userVote === "down"
                        ? "border-destructive bg-destructive/10 text-destructive"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                    aria-label="Downvote answer"
                    onClick={() => voteCustomAnswer(ans.id, "down")}
                  >
                    <ChevronDown className="size-4" />
                  </Button>
                </div>

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex items-center justify-between border-b pb-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-9 border">
                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                          {ans.avatarText}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-foreground text-sm font-semibold">
                            {ans.authorName}
                          </span>
                          <Badge variant="secondary" className="text-[11px]">
                            {ans.authorRole}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground text-xs">
                          {ans.postedTime}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-foreground/90 text-sm leading-relaxed whitespace-pre-wrap">
                    {ans.content}
                  </div>
                </div>
              </div>
            </article>
          ))}

          {/* Reply / Answer Composer */}
          <section className="bg-card overflow-hidden rounded-xl border shadow-xs">
            <div className="bg-muted/40 border-b px-4 py-3">
              <h3 className="text-foreground text-sm font-bold tracking-tight">
                Post Your Answer
              </h3>
              <p className="text-muted-foreground text-xs">
                Provide thorough explanations, actionable code examples, and
                reference architectural best practices.
              </p>
            </div>

            <div className="space-y-3 p-4">
              {/* Formatting Toolbar */}
              <div className="text-muted-foreground flex flex-wrap items-center gap-1 border-b pb-2">
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  className="size-7"
                  aria-label="Format bold"
                  onClick={() => applyFormat("bold")}
                >
                  <Bold className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  className="size-7"
                  aria-label="Format italic"
                  onClick={() => applyFormat("italic")}
                >
                  <Italic className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  className="size-7"
                  aria-label="Insert code block"
                  onClick={() => applyFormat("code")}
                >
                  <Code className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  className="size-7"
                  aria-label="Insert link"
                  onClick={() => applyFormat("link")}
                >
                  <Link2 className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  className="size-7"
                  aria-label="Insert list"
                  onClick={() => applyFormat("list")}
                >
                  <List className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  className="size-7"
                  aria-label="Insert blockquote"
                  onClick={() => applyFormat("quote")}
                >
                  <Quote className="size-3.5" />
                </Button>
                <span className="text-muted-foreground ml-auto text-xs">
                  Markdown syntax supported
                </span>
              </div>

              {/* Rich Textarea */}
              <Textarea
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                placeholder="Write your detailed answer with code blocks (e.g. ```ts ... ```)..."
                rows={4}
                className="resize-y font-sans text-sm"
              />

              {/* Post Button & Guidelines */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <span className="text-muted-foreground text-xs">
                  Draft saved automatically · Cite official docs
                </span>
                <Button
                  size="sm"
                  className="gap-1.5 text-xs font-semibold"
                  disabled={!replyDraft.trim()}
                  onClick={handlePostAnswer}
                >
                  <MessageSquare className="size-3.5" />
                  Post Your Answer
                </Button>
              </div>
            </div>
          </section>
        </main>

        {/* Right Column: Sidebar Metadata & Related Discussions */}
        {showSidebar && (
          <aside className="space-y-5 @[880px]:col-span-4">
            {/* Thread Info Card */}
            <Card className="gap-4 py-4">
              <CardHeader className="px-5 pb-0">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold">
                    Discussion Info
                  </CardTitle>
                  <Badge
                    variant="outline"
                    className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs"
                  >
                    Resolved
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 px-5">
                <Separator />
                <dl className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Course</dt>
                    <dd className="text-foreground font-medium">
                      CS-314 Frontend Arch
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Category</dt>
                    <dd className="text-foreground font-medium">
                      Vue 3.5 &amp; Vite
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Total Upvotes</dt>
                    <dd className="text-foreground font-medium tabular-nums">
                      +{totalUpvotes} upvotes
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Total Views</dt>
                    <dd className="text-foreground font-medium tabular-nums">
                      1,420
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Participants</dt>
                    <dd className="text-foreground font-medium">
                      {3 + customAnswers.length} contributors
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-muted-foreground">Accepted By</dt>
                    <dd className="text-foreground font-medium">
                      David Chen (Author)
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            {/* Related Questions Card */}
            <Card className="gap-4 py-4">
              <CardHeader className="px-5 pb-0">
                <CardTitle className="text-sm font-semibold">
                  Related Discussions
                </CardTitle>
                <CardDescription className="text-xs">
                  Similar questions from this course cohort
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 px-5">
                <Separator />
                <ul className="space-y-3 text-xs">
                  {[
                    {
                      title:
                        "How to type polymorphic asChild props with Reka UI in Vue 3.5?",
                      status: "Solved",
                      upvotes: 38,
                      answers: 4,
                    },
                    {
                      title:
                        "Configuring OKLCH Tailwind v4 themes with Nuxt 4",
                      status: "Solved",
                      upvotes: 24,
                      answers: 2,
                    },
                    {
                      title:
                        "Best practices for CVA compoundVariants in TypeScript",
                      status: "Open",
                      upvotes: 19,
                      answers: 1,
                    },
                    {
                      title:
                        "Hydration mismatches with client-side theme switchers in Astro SSG",
                      status: "Solved",
                      upvotes: 52,
                      answers: 6,
                    },
                  ].map((item, idx) => (
                    <React.Fragment key={item.title}>
                      {idx > 0 && <Separator />}
                      <li className="space-y-1">
                        <a
                          href="#related"
                          onClick={(e) => e.preventDefault()}
                          className="text-foreground hover:text-primary flex items-start justify-between gap-2 font-medium transition-colors"
                        >
                          <span>{item.title}</span>
                          <ArrowUpRight className="text-muted-foreground size-3.5 shrink-0" />
                        </a>
                        <div className="text-muted-foreground flex items-center gap-2">
                          <span
                            className={cn(
                              "rounded px-1.5 py-0.5 text-xs font-medium",
                              item.status === "Solved"
                                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                : "bg-muted text-foreground",
                            )}
                          >
                            {item.status}
                          </span>
                          <span className="tabular-nums">
                            {item.upvotes} upvotes
                          </span>
                          <span>
                            · {item.answers}{" "}
                            {item.answers === 1 ? "answer" : "answers"}
                          </span>
                        </div>
                      </li>
                    </React.Fragment>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Forum Etiquette Card */}
            <Card className="gap-4 py-4">
              <CardHeader className="px-5 pb-0">
                <div className="flex items-center gap-2">
                  <BookOpen className="text-primary size-4" />
                  <CardTitle className="text-sm font-semibold">
                    Forum Etiquette
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5 px-5 text-xs">
                <Separator />
                <div className="text-muted-foreground space-y-2">
                  <div className="flex items-start gap-2">
                    <Check className="text-primary mt-0.5 size-3.5 shrink-0" />
                    <span>
                      Isolate reproducible snippets using [name].variants.ts
                      patterns.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check className="text-primary mt-0.5 size-3.5 shrink-0" />
                    <span>
                      Search existing questions before posting duplicate topics.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check className="text-primary mt-0.5 size-3.5 shrink-0" />
                    <span>
                      Mark the accepted solution once your issue is verified.
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>
        )}
      </div>
    </div>
  );
}

export default PeerDiscussionForum;
