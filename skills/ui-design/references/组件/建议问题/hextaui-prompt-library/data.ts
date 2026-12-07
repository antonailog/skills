export type VariableFieldType = "text" | "textarea" | "select";

export interface PromptVariable {
  name: string;
  label: string;
  type: VariableFieldType;
  options?: string[];
  defaultValue?: string;
  placeholder?: string;
  helper?: string;
}

export interface PromptItem {
  id: string;
  slug: string;
  title: string;
  body: string;
  variables: PromptVariable[];
  folder?: string;
  tags: string[];
  favorite: boolean;
  shared?: {
    initial: string;
    owner: string;
    locked?: boolean;
  };
  usedLabel: string;
  model?: string;
  overrideSystem?: boolean;
}

export interface FolderDef {
  name: string;
  shared?: boolean;
}

export const INITIAL_FOLDERS: FolderDef[] = [
  { name: "Releases" },
  { name: "Support", shared: true },
  { name: "Product specs" },
  { name: "Localization", shared: true },
];

export const INITIAL_PROMPTS: PromptItem[] = [
  {
    id: "support-reply",
    slug: "draft-a-support-reply",
    title: "Draft a support reply",
    body: "In a {{tone}} tone, write a reply to {{customer_name}} about this issue:\n\n{{issue}}\n\nThank them for the detail, say plainly what happened and what we're doing about it, and give one thing they can do right now. Sign off as the Orbit support team.",
    variables: [
      {
        name: "tone",
        label: "Tone",
        type: "select",
        options: ["friendly", "empathetic", "direct", "formal"],
        defaultValue: "friendly",
      },
      {
        name: "customer_name",
        label: "Customer name",
        type: "text",
        helper: "First name is enough.",
      },
      {
        name: "issue",
        label: "Issue",
        type: "textarea",
        helper: "Paste their message or sum it up.",
      },
    ],
    folder: "Support",
    tags: ["support", "writing"],
    favorite: true,
    shared: {
      initial: "S",
      owner: "Support team",
      locked: true,
    },
    usedLabel: "Used 39m ago",
  },
  {
    id: "release-notes",
    slug: "write-release-notes",
    title: "Write release notes",
    body: "Write release notes for Orbit {{version}} for {{audience}}. Changes: {{changes}} Lead with what people can do now that they couldn't before. One line per change, plain words, no marketing.",
    variables: [
      {
        name: "version",
        label: "Version",
        type: "text",
        defaultValue: "v2.4",
        helper: "Release tag or milestone name.",
      },
      {
        name: "audience",
        label: "Audience",
        type: "select",
        options: ["all customers", "enterprise admins", "developers"],
        defaultValue: "all customers",
      },
      {
        name: "changes",
        label: "Changes",
        type: "textarea",
        helper: "Paste bullet notes or merged PR titles.",
      },
    ],
    folder: "Releases",
    tags: ["release", "writing"],
    favorite: false,
    usedLabel: "Used 2h ago",
  },
  {
    id: "summarize-pr",
    slug: "summarize-a-pr",
    title: "Summarize a PR",
    body: "Summarize this pull request for a reviewer who has five minutes. Say what changed, why, and what's risky. Focus on {{focus}}. {{diff}}",
    variables: [
      {
        name: "focus",
        label: "Focus",
        type: "select",
        options: [
          "correctness and edge cases",
          "performance",
          "API surface",
          "security",
        ],
        defaultValue: "correctness and edge cases",
      },
      {
        name: "diff",
        label: "Diff",
        type: "textarea",
        helper: "Paste git diff or PR description.",
      },
    ],
    tags: ["engineering"],
    favorite: true,
    usedLabel: "Used yesterday",
  },
  {
    id: "notes-to-spec",
    slug: "turn-notes-into-a-spec",
    title: "Turn notes into a spec",
    body: "Turn these meeting notes into a one-page spec for {{feature}}: problem, who it's for, what we'll build, what we won't, open questions. {{notes}}",
    variables: [
      {
        name: "feature",
        label: "Feature",
        type: "text",
        helper: "Short name for the feature.",
      },
      {
        name: "notes",
        label: "Notes",
        type: "textarea",
        helper: "Raw meeting transcript or bullets.",
      },
    ],
    folder: "Product specs",
    tags: ["product"],
    favorite: false,
    usedLabel: "Used 2d ago",
  },
  {
    id: "weekly-update",
    slug: "weekly-update-outline",
    title: "Weekly update outline",
    body: "Give me an outline for this week's product update: shipped, in progress, blocked, and one thing we learned from customers.",
    variables: [],
    tags: ["product"],
    favorite: false,
    usedLabel: "Used 6d ago",
  },
  {
    id: "translate-ui",
    slug: "translate-ui-copy",
    title: "Translate UI copy",
    body: "Translate these interface strings into {{language}}. Keep them as short as the English, keep placeholders like {count} as they are, and use our glossary: {{glossary}} {{strings}}",
    variables: [
      {
        name: "language",
        label: "Language",
        type: "select",
        options: ["Spanish", "Japanese", "German", "French", "Chinese"],
        defaultValue: "Spanish",
      },
      {
        name: "glossary",
        label: "Glossary",
        type: "text",
        helper: "Key product terms to keep consistent.",
      },
      {
        name: "strings",
        label: "Strings",
        type: "textarea",
        helper: "Paste key-value strings or UI labels.",
      },
    ],
    folder: "Localization",
    tags: ["localization"],
    favorite: false,
    shared: {
      initial: "I",
      owner: "Ines Duarte",
    },
    usedLabel: "Used Nov 16",
  },
  {
    id: "triage-bug",
    slug: "triage-a-bug-report",
    title: "Triage a bug report",
    body: "Read this bug report and give me: a one-line title, severity (blocker, major, minor), the steps to reproduce, and which team should own it. {{report}}",
    variables: [
      {
        name: "report",
        label: "Bug report",
        type: "textarea",
        helper: "Paste the customer ticket or Sentry issue.",
      },
    ],
    tags: ["engineering", "support"],
    favorite: false,
    usedLabel: "Never used",
  },
];

export const VAR_PALETTE = [
  {
    pill: "bg-blue-50 text-blue-900 dark:bg-blue-950/70 dark:text-blue-200",
    dot: "bg-blue-600",
    underline: "decoration-blue-600 bg-blue-50/60 dark:bg-blue-950/40",
  },
  {
    pill: "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200",
    dot: "bg-emerald-600",
    underline: "decoration-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/40",
  },
  {
    pill: "bg-amber-50 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200",
    dot: "bg-amber-500",
    underline: "decoration-amber-500 bg-amber-50/60 dark:bg-amber-950/40",
  },
  {
    pill: "bg-violet-50 text-violet-900 dark:bg-violet-950/70 dark:text-violet-200",
    dot: "bg-violet-600",
    underline: "decoration-violet-600 bg-violet-50/60 dark:bg-violet-950/40",
  },
] as const;

export function parseTemplateSegments(body: string) {
  const parts: ({ type: "text"; value: string } | { type: "var"; name: string })[] = [];
  const regex = /\{\{(\w+)\}\}/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(body)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", value: body.slice(lastIndex, match.index) });
    }
    parts.push({ type: "var", name: match[1] });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < body.length) {
    parts.push({ type: "text", value: body.slice(lastIndex) });
  }
  return parts;
}

export function extractVariableNames(body: string): string[] {
  const names: string[] = [];
  const regex = /\{\{(\w+)\}\}/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(body)) !== null) {
    if (!names.includes(match[1])) {
      names.push(match[1]);
    }
  }
  return names;
}

export function slugifyTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "custom-prompt"
  );
}
