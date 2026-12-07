// Source: https://uipkge.dev/components/mentions | License: MIT (uday-a/uipkge-registry)
// Ported from mentions.tsx, mention-tag.tsx, caret-position.ts: @/components/ui/* -> @/ui/*,
// non-modal Popover, offline SVG avatars, interactive multi-trigger + async + MentionTag hover demo.
import * as React from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Mentions, type MentionOption } from "./mentions";
import { MentionTag } from "./mention-tag";

function makeAvatar(initials: string, bg: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="${bg}"/><text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-size="22" font-weight="600">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const TEAM_USERS: MentionOption[] = [
  {
    value: "sarah",
    label: "Sarah Chen",
    handle: "sarah",
    description: "Staff Design Engineer",
    email: "sarah@uipkge.dev",
    avatar: makeAvatar("SC", "#2563eb"),
    bio: "Building accessible primitives & design systems for React and Vue.",
    joined: "March 2022",
    following: 184,
    followers: "4.2K",
    verified: true,
  },
  {
    value: "marcus",
    label: "Marcus Vance",
    handle: "marcus",
    description: "Frontend Architect",
    email: "marcus@uipkge.dev",
    avatar: makeAvatar("MV", "#10b981"),
    bio: "Component registry architecture, CVA patterns, and compiler tooling.",
    joined: "June 2021",
    following: 92,
    followers: "2.8K",
    verified: true,
  },
  {
    value: "elena",
    label: "Elena Rostova",
    handle: "elena",
    description: "Product Designer",
    email: "elena@uipkge.dev",
    avatar: makeAvatar("ER", "#8b5cf6"),
    bio: "Interaction design, micro-animations, and typography systems.",
    joined: "January 2023",
    following: 210,
    followers: "1.9K",
  },
  {
    value: "devon",
    label: "Devon Park",
    handle: "devon",
    description: "Out of office",
    email: "devon@uipkge.dev",
    avatar: makeAvatar("DP", "#64748b"),
    bio: "QA & accessibility engineering.",
    joined: "October 2023",
    following: 64,
    followers: 410,
    disabled: true,
  },
];

const CHANNELS: MentionOption[] = [
  {
    value: "design-system",
    label: "design-system",
    description: "Tokens, primitives & specs",
  },
  {
    value: "frontend-arch",
    label: "frontend-arch",
    description: "Build tooling & bundle perf",
  },
  {
    value: "accessibility",
    label: "accessibility",
    description: "ARIA & keyboard navigation",
  },
  {
    value: "release-notes",
    label: "release-notes",
    description: "Weekly changelog drafts",
  },
];

const USER_BY_VALUE = new Map(TEAM_USERS.map((u) => [u.value, u]));
const CHANNEL_BY_VALUE = new Map(CHANNELS.map((c) => [c.value, c]));

function renderRichPreview(text: string) {
  const parts = text.split(/([@#][a-zA-Z0-9_-]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("@")) {
      const key = part.slice(1);
      const user = USER_BY_VALUE.get(key);
      if (user) {
        return (
          <MentionTag
            key={`${key}-${idx}`}
            trigger="@"
            name={user.label}
            handle={user.handle}
            email={user.email}
            avatar={user.avatar}
            bio={user.bio}
            joined={user.joined}
            following={user.following}
            followers={user.followers}
            verified={user.verified}
            className="mx-0.5 align-baseline"
          />
        );
      }
    }
    if (part.startsWith("#")) {
      const key = part.slice(1);
      const ch = CHANNEL_BY_VALUE.get(key);
      if (ch) {
        return (
          <MentionTag
            key={`${key}-${idx}`}
            trigger="#"
            name={ch.label}
            handle={ch.value}
            bio={ch.description}
            className="mx-0.5 align-baseline"
          />
        );
      }
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const VARIANTS = [
  { key: "multi", label: "多触发词 (@ / #)" },
  { key: "async", label: "异步搜索" },
  { key: "tags", label: "悬停资料卡" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function UipkgeMentionsDemo() {
  const [variant, setVariant] = React.useState<Variant>("multi");
  const [multiValue, setMultiValue] = React.useState(
    "Hey @sarah , let's review the token updates in #design-system with @marcus before Friday.",
  );
  const [asyncValue, setAsyncValue] = React.useState(
    "Assigning follow-up review to ",
  );

  const loadOptions = React.useCallback(async (query: string) => {
    await new Promise((r) => setTimeout(r, 320));
    const q = query.toLowerCase();
    return TEAM_USERS.filter(
      (u) =>
        !q ||
        u.label.toLowerCase().includes(q) ||
        u.value.toLowerCase().includes(q) ||
        (u.email && u.email.toLowerCase().includes(q)),
    );
  }, []);

  return (
    <div className="w-full space-y-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="rounded-xl border bg-card p-4 shadow-xs text-card-foreground space-y-4">
        {variant === "multi" && (
          <>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium text-foreground">
                  Comment composer
                </span>
                <span>
                  输入 <code className="rounded bg-muted px-1">@</code> 选成员 ·{" "}
                  <code className="rounded bg-muted px-1">#</code> 选频道
                </span>
              </div>
              <Mentions
                value={multiValue}
                onValueChange={setMultiValue}
                triggers={["@", "#"]}
                options={{
                  "@": TEAM_USERS,
                  "#": CHANNELS,
                }}
                rows={3}
                placeholder="Type @ to mention a teammate or # to reference a channel..."
              />
            </div>

            <div className="rounded-lg border bg-muted/30 p-3 space-y-1.5">
              <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Live Preview（悬停芯片查看资料卡）
              </div>
              <p className="text-sm leading-relaxed text-foreground/90">
                {renderRichPreview(multiValue)}
              </p>
            </div>
          </>
        )}

        {variant === "async" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                Async remote lookup (320ms simulated latency)
              </span>
              <span>
                输入 <code className="rounded bg-muted px-1">@</code> 搜索成员
              </span>
            </div>
            <Mentions
              value={asyncValue}
              onValueChange={setAsyncValue}
              triggers={["@"]}
              loadOptions={loadOptions}
              rows={3}
              placeholder="Type @sarah or @marcus to trigger async search..."
            />
          </div>
        )}

        {variant === "tags" && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              将鼠标悬停在下方任意 MentionTag 上，查看 Twitter/X 风格资料浮卡并点击 Follow：
            </p>
            <div className="rounded-lg border bg-muted/20 p-4 text-sm leading-7 text-foreground/90">
              Thanks to{" "}
              <MentionTag
                name={TEAM_USERS[0]!.label}
                handle={TEAM_USERS[0]!.handle}
                email={TEAM_USERS[0]!.email}
                avatar={TEAM_USERS[0]!.avatar}
                bio={TEAM_USERS[0]!.bio}
                joined={TEAM_USERS[0]!.joined}
                following={TEAM_USERS[0]!.following}
                followers={TEAM_USERS[0]!.followers}
                verified={TEAM_USERS[0]!.verified}
              />{" "}
              and{" "}
              <MentionTag
                name={TEAM_USERS[1]!.label}
                handle={TEAM_USERS[1]!.handle}
                email={TEAM_USERS[1]!.email}
                avatar={TEAM_USERS[1]!.avatar}
                bio={TEAM_USERS[1]!.bio}
                joined={TEAM_USERS[1]!.joined}
                following={TEAM_USERS[1]!.following}
                followers={TEAM_USERS[1]!.followers}
                verified={TEAM_USERS[1]!.verified}
              />{" "}
              for pairing with{" "}
              <MentionTag
                name={TEAM_USERS[2]!.label}
                handle={TEAM_USERS[2]!.handle}
                email={TEAM_USERS[2]!.email}
                avatar={TEAM_USERS[2]!.avatar}
                bio={TEAM_USERS[2]!.bio}
                joined={TEAM_USERS[2]!.joined}
                following={TEAM_USERS[2]!.following}
                followers={TEAM_USERS[2]!.followers}
              />{" "}
              on the{" "}
              <MentionTag
                trigger="#"
                name="design-system"
                handle="design-system"
                bio="Tokens, primitives & accessible specs for the UI registry."
              />{" "}
              release.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
