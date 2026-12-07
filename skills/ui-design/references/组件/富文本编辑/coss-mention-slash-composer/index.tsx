// Source: https://coss.com/ui/docs/components/composer | License: MIT (cosscom/ui)
// Ported composer.tsx, composer-editor.ts, use-composer-editor.ts, and p-composer-1.tsx using @base-ui/react.
// Reconstructed internal DOM helpers (composer-document.ts, composer-clipboard.ts, composer-query.ts) omitted from the registry snapshot,
// portaled Base UI Popover into the 1500x560 mini app frame, and added chip vs inline variants + trigger shortcut buttons.

import {
  ArrowUpIcon,
  AtSignIcon,
  HashIcon,
  SlashIcon,
  SparklesIcon,
  UserRoundIcon,
  UsersRoundIcon,
} from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerItem,
  type ComposerItemValue,
  ComposerList,
  ComposerPopup,
  ComposerStatus,
  ComposerSubmit,
  ComposerToken,
  type ComposerTokenPart,
  type ComposerTokenVariant,
  type ComposerTrigger,
  type ComposerValue,
  getComposerText,
  useComposerContext,
} from "./composer";

const people: ComposerItemValue[] = [
  { id: "alex", label: "Alex Morgan", kind: "person" },
  { id: "sam", label: "Sam Rivera", kind: "person" },
  { id: "lin", label: "Lin Chen", kind: "person" },
  { id: "maya", label: "Maya Patel", kind: "person" },
];

const teams: ComposerItemValue[] = [
  { id: "design", label: "Design team", kind: "team" },
  { id: "engineering", label: "Engineering team", kind: "team" },
  { id: "product", label: "Product ops", kind: "team" },
];

const actions: ComposerItemValue[] = [
  { id: "summarize", label: "Summarize", type: "action" },
  { id: "rewrite", label: "Rewrite", type: "action" },
  { id: "extract", label: "Extract tasks", type: "action" },
  { id: "translate", label: "Translate to Chinese", type: "action" },
];

const triggers: ComposerTrigger[] = [
  { character: "@", items: people },
  { character: "#", items: teams },
  { character: "/", items: actions },
];

type Mode = "chip" | "inline";

const VARIANTS: { key: Mode; label: string }[] = [
  { key: "chip", label: "Stacked + Chip Tokens" },
  { key: "inline", label: "Adaptive + Inline Tokens" },
];

type SentEntry = {
  id: string;
  parts: ComposerValue;
  time: string;
  actionNote?: string;
};

const INITIAL_DRAFT: ComposerValue = [
  { type: "text", text: "Looping in " },
  {
    type: "mention",
    id: "alex",
    label: "Alex Morgan",
    trigger: "@",
    kind: "person",
  },
  { type: "text", text: " and " },
  {
    type: "mention",
    id: "design",
    label: "Design team",
    trigger: "#",
    kind: "team",
  },
  { type: "text", text: " — type @, # or / to try suggestions." },
];

const INITIAL_FEED: SentEntry[] = [
  {
    id: "f1",
    time: "10:12 AM",
    parts: [
      { type: "text", text: "Shared the Q4 API draft with " },
      {
        type: "mention",
        id: "sam",
        label: "Sam Rivera",
        trigger: "@",
        kind: "person",
      },
      { type: "text", text: " and " },
      {
        type: "mention",
        id: "engineering",
        label: "Engineering team",
        trigger: "#",
        kind: "team",
      },
      { type: "text", text: "." },
    ],
  },
];

function TokenIcon({ token }: { token: Pick<ComposerTokenPart, "type" | "kind"> }) {
  if (token.type === "action") {
    return <SparklesIcon aria-hidden="true" className="size-3.5 opacity-80" />;
  }
  if (token.kind === "team") {
    return <UsersRoundIcon aria-hidden="true" className="size-3.5 opacity-80" />;
  }
  return <UserRoundIcon aria-hidden="true" className="size-3.5 opacity-80" />;
}

function TriggerToolbarButtons() {
  const { insertTrigger } = useComposerContext();
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 gap-1 px-2 text-xs text-muted-foreground"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => insertTrigger("@")}
      >
        <AtSignIcon className="size-3.5" />
        Person
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 gap-1 px-2 text-xs text-muted-foreground"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => insertTrigger("#")}
      >
        <HashIcon className="size-3.5" />
        Team
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 gap-1 px-2 text-xs text-muted-foreground"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => insertTrigger("/")}
      >
        <SlashIcon className="size-3.5" />
        Command
      </Button>
    </div>
  );
}

export default function CossMentionSlashComposerDemo() {
  const [mode, setMode] = React.useState<Mode>("chip");
  const [value, setValue] = React.useState<ComposerValue>(INITIAL_DRAFT);
  const [feed, setFeed] = React.useState<SentEntry[]>(INITIAL_FEED);
  const [notice, setNotice] = React.useState(
    "Backspace removes mention chips atomically · Arrow keys navigate popups",
  );
  const frameRef = React.useRef<HTMLDivElement>(null);

  const tokenVariant: ComposerTokenVariant =
    mode === "chip" ? "chip" : "default";

  return (
    <div
      ref={frameRef}
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background"
    >
      {/* Top workspace bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-foreground">
            Coss UI · Composer
          </span>
          <VariantTabs items={VARIANTS} value={mode} onChange={setMode} />
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="outline" className="font-mono text-[11px]">
            @ People
          </Badge>
          <Badge variant="outline" className="font-mono text-[11px]">
            # Teams
          </Badge>
          <Badge variant="outline" className="font-mono text-[11px]">
            / Commands
          </Badge>
        </div>
      </div>

      {/* Message feed */}
      <div className="flex-1 overflow-y-auto px-6 py-5">
        <div className="mx-auto flex max-w-2xl flex-col gap-3">
          {feed.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl border bg-card px-4 py-3 text-sm text-card-foreground shadow-xs"
            >
              <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium text-foreground">You</span>
                <span>{entry.time}</span>
              </div>
              <p className="leading-6">
                {entry.parts.map((part, idx) =>
                  part.type === "text" ? (
                    <React.Fragment key={idx}>{part.text}</React.Fragment>
                  ) : (
                    <ComposerToken
                      key={`${part.id}-${idx}`}
                      token={part}
                      variant={tokenVariant}
                      icon={<TokenIcon token={part} />}
                      className={cn(
                        part.type === "action" &&
                          "data-[variant=chip]:bg-primary/10 data-[variant=chip]:text-primary",
                        part.kind === "team" &&
                          "data-[variant=chip]:bg-emerald-500/12 data-[variant=chip]:text-emerald-700 dark:data-[variant=chip]:text-emerald-300",
                        part.kind === "person" &&
                          "data-[variant=chip]:bg-blue-500/12 data-[variant=chip]:text-blue-700 dark:data-[variant=chip]:text-blue-300",
                      )}
                    />
                  ),
                )}
              </p>
              {entry.actionNote && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <SparklesIcon className="size-3.5 text-primary" />
                  {entry.actionNote}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Composer area */}
      <div className="shrink-0 border-t bg-muted/15 px-6 py-4">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-2">
          <Composer
            layout={mode === "inline" ? "adaptive" : "stacked"}
            value={value}
            onValueChange={setValue}
            triggers={triggers}
            onAction={(item) => {
              setNotice(`Executed slash command: /${item.label}`);
              setFeed((prev) => [
                ...prev,
                {
                  id: `cmd-${Date.now()}`,
                  time: "Just now",
                  parts: [
                    {
                      type: "action",
                      id: item.id,
                      label: item.label,
                      trigger: "/",
                    },
                    { type: "text", text: " triggered on current thread." },
                  ],
                  actionNote: `Slash action "${item.label}" dispatched without leaving the composer.`,
                },
              ]);
            }}
            onSubmit={(draft) => {
              const plain = getComposerText(draft);
              setFeed((prev) => [
                ...prev,
                {
                  id: `msg-${Date.now()}`,
                  time: "Just now",
                  parts: draft,
                },
              ]);
              setNotice(`Sent: ${plain}`);
              setValue([]);
            }}
          >
            <ComposerInput
              aria-label="Message"
              placeholder="Write a message… type @, # or /"
              renderToken={(token) => (
                <ComposerToken
                  token={token}
                  variant={tokenVariant}
                  icon={<TokenIcon token={token} />}
                  className={cn(
                    token.type === "action" &&
                      "data-[variant=chip]:bg-primary/10 data-[variant=chip]:text-primary",
                    token.kind === "team" &&
                      "data-[variant=chip]:bg-emerald-500/12 data-[variant=chip]:text-emerald-700 dark:data-[variant=chip]:text-emerald-300",
                    token.kind === "person" &&
                      "data-[variant=chip]:bg-blue-500/12 data-[variant=chip]:text-blue-700 dark:data-[variant=chip]:text-blue-300",
                  )}
                />
              )}
            />
            <ComposerPopup portalProps={{ container: frameRef }}>
              <ComposerList>
                {(item: ComposerItemValue) => (
                  <ComposerItem key={item.id} value={item}>
                    {item.type === "action" ? (
                      <SparklesIcon
                        aria-hidden="true"
                        className="size-4 text-primary opacity-80"
                      />
                    ) : item.kind === "team" ? (
                      <UsersRoundIcon
                        aria-hidden="true"
                        className="size-4 text-emerald-600 opacity-80 dark:text-emerald-400"
                      />
                    ) : (
                      <UserRoundIcon
                        aria-hidden="true"
                        className="size-4 text-blue-600 opacity-80 dark:text-blue-400"
                      />
                    )}
                    <span className="truncate font-medium">{item.label}</span>
                    <span className="ms-auto text-xs text-muted-foreground">
                      {item.type === "action"
                        ? "Command"
                        : item.kind === "team"
                          ? "Team"
                          : "Person"}
                    </span>
                  </ComposerItem>
                )}
              </ComposerList>
            </ComposerPopup>
            <ComposerActions>
              <ComposerActionGroup align="start">
                <TriggerToolbarButtons />
              </ComposerActionGroup>
              <ComposerActionGroup align="end">
                <ComposerSubmit
                  render={
                    <Button
                      aria-label="Send message"
                      size="icon"
                      className="size-8 rounded-lg"
                    >
                      <ArrowUpIcon aria-hidden="true" className="size-4" />
                    </Button>
                  }
                />
              </ComposerActionGroup>
            </ComposerActions>
          </Composer>
          <ComposerStatus className="px-1 py-0 text-xs">
            {notice}
          </ComposerStatus>
        </div>
      </div>
    </div>
  );
}
