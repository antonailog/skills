export interface WorkspaceFileNode {
  name: string
  path: string
  children?: WorkspaceFileNode[]
}

export const MOCK_WORKSPACE_TREE: WorkspaceFileNode[] = [
  {
    name: "workspace",
    path: "/workspace",
    children: [
      {
        name: "src",
        path: "/workspace/src",
        children: [
          { name: "index.ts", path: "/workspace/src/index.ts" },
          {
            name: "lib",
            path: "/workspace/src/lib",
            children: [
              { name: "money.ts", path: "/workspace/src/lib/money.ts" },
              {
                name: "money.test.ts",
                path: "/workspace/src/lib/money.test.ts",
              },
              { name: "utils.ts", path: "/workspace/src/lib/utils.ts" },
            ],
          },
          {
            name: "routes",
            path: "/workspace/src/routes",
            children: [
              {
                name: "assistant.tsx",
                path: "/workspace/src/routes/assistant.tsx",
              },
            ],
          },
        ],
      },
      {
        name: "docs",
        path: "/workspace/docs",
        children: [
          { name: "readme.md", path: "/workspace/docs/readme.md" },
          { name: "onboarding.pdf", path: "/workspace/docs/onboarding.pdf" },
        ],
      },
      {
        name: "data",
        path: "/workspace/data",
        children: [
          {
            name: "open-invoices.csv",
            path: "/workspace/data/open-invoices.csv",
          },
          { name: "customers.docx", path: "/workspace/data/customers.docx" },
        ],
      },
    ],
  },
]

export const MOCK_WORKSPACE_FILE_CONTENT: Record<string, string> = {
  "/workspace/src/index.ts":
    "export { formatMinor, parseMinor } from './lib/money';\nexport { startAssistant } from './routes/assistant';\n",
  "/workspace/src/lib/money.ts": `export function formatMinor(amountMinor: number) {
  const sign = amountMinor < 0 ? "-" : "";
  const abs = Math.abs(Math.trunc(amountMinor));
  const dollars = Math.floor(abs / 100);
  const cents = abs % 100;
  return \`\${sign}\${dollars}.\${cents.toString().padStart(2, "0")}\`;
}

export function parseMinor(value: string): number {
  const trimmed = value.trim();
  const match = /^(-?)(\\d+)(?:\\.(\\d{1,2}))?$/.exec(trimmed);
  if (!match) {
    throw new Error(\`Invalid money: \${value}\`);
  }
  const sign = match[1] === "-" ? -1 : 1;
  const dollars = Number(match[2]);
  const cents = Number((match[3] ?? "0").padEnd(2, "0"));
  return sign * (dollars * 100 + cents);
}
`,
  "/workspace/src/lib/money.test.ts": `import { formatMinor, parseMinor } from "./money";

test("formatMinor keeps cents on 9_140_000", () => {
  expect(formatMinor(9_140_000)).toBe("91400.00");
});

test("parseMinor round-trip 91400.00", () => {
  expect(parseMinor("91400.00")).toBe(9_140_000);
});
`,
  "/workspace/src/lib/utils.ts":
    "export function cn(...parts: string[]) {\n  return parts.filter(Boolean).join(' ');\n}\n",
  "/workspace/src/routes/assistant.tsx":
    "export function AssistantRoute() {\n  return <FullScreenChat />;\n}\n",
  "/workspace/docs/readme.md":
    "# Assistant workspace\n\nMock files for the gallery file explorer.\n",
  "/workspace/data/open-invoices.csv":
    "invoice_id,customer,balance_minor,due\nINV-1042,Northside Distributors,7500000,2026-06-24\nINV-1038,Bayview Supply,1240000,2026-06-26\n",
}

export interface MockMember {
  id: string
  name: string
}

export const MOCK_MEMBERS: MockMember[] = [
  { id: "m-alice", name: "Alice Chen" },
  { id: "m-bruno", name: "Bruno Silva" },
  { id: "m-cara", name: "Cara Nguyen" },
  { id: "m-diego", name: "Diego Okonkwo" },
  { id: "m-elena", name: "Elena Rossi" },
]

export type ToolState =
  | "input-streaming"
  | "output-available"
  | "approval-requested"
  | "output-denied"

export interface PlanEntry {
  content: string
  status: "completed" | "pending"
}

export type MessagePart =
  | { type: "text"; text: string }
  | { type: "reasoning"; text: string }
  | {
      type: "tool"
      toolName: string
      state: ToolState
      input: Record<string, unknown>
      output?: unknown
      approvalId?: string
      deniedReason?: string
    }
  | {
      type: "plan"
      entries: PlanEntry[]
    }

export interface ChatMessageRecord {
  id: string
  role: "user" | "assistant"
  durationSec?: number
  parts: MessagePart[]
}

const FORMAT_MINOR_SRC = `export function formatMinor(amount: number) {
  return (amount / 100).toFixed(2);
}`

const FORMAT_MINOR_INT = `export function formatMinor(amountMinor: number) {
  const sign = amountMinor < 0 ? "-" : "";
  const abs = Math.abs(Math.trunc(amountMinor));
  const dollars = Math.floor(abs / 100);
  const cents = abs % 100;
  return \`\${sign}\${dollars}.\${cents.toString().padStart(2, "0")}\`;
}`

const FORMAT_MINOR_FIXED = `${FORMAT_MINOR_INT}

export function parseMinor(value: string): number {
  const trimmed = value.trim();
  const match = /^(-?)(\\d+)(?:\\.(\\d{1,2}))?$/.exec(trimmed);
  if (!match) {
    throw new Error(\`Invalid money: \${value}\`);
  }
  const sign = match[1] === "-" ? -1 : 1;
  const dollars = Number(match[2]);
  const cents = Number((match[3] ?? "0").padEnd(2, "0"));
  return sign * (dollars * 100 + cents);
}`

export const INITIAL_MESSAGES: ChatMessageRecord[] = [
  {
    id: "m-u1",
    role: "user",
    parts: [
      {
        type: "text",
        text: "formatMinor is dropping cents on large invoice totals. Find and fix it.",
      },
    ],
  },
  {
    id: "m-a1",
    role: "assistant",
    durationSec: 27,
    parts: [
      {
        type: "reasoning",
        text: "The report is lost cents on large invoice totals, which usually means we are formatting minor units with floating point. I will search for formatMinor, read the helper and every call site, then run the money tests before touching anything.",
      },
      {
        type: "tool",
        toolName: "grep",
        state: "output-available",
        input: { pattern: "formatMinor", path: "/workspace/src" },
        output: {
          matches: [
            { path: "/workspace/src/lib/money.ts", line: 1 },
            { path: "/workspace/src/index.ts", line: 1 },
          ],
        },
      },
      {
        type: "tool",
        toolName: "read",
        state: "output-available",
        input: { path: "/workspace/src/lib/money.ts" },
        output: FORMAT_MINOR_SRC,
      },
      {
        type: "tool",
        toolName: "bash",
        state: "output-available",
        input: { command: "pnpm test -- src/lib/money.test.ts" },
        output:
          'FAIL src/lib/money.test.ts\n  × formatMinor › keeps cents on 9_140_000\n    Expected: "91400.00"\n    Received: "91399.99"',
      },
      {
        type: "tool",
        toolName: "edit",
        state: "output-available",
        input: {
          path: "/workspace/src/lib/money.ts",
          old_string: FORMAT_MINOR_SRC,
          new_string: FORMAT_MINOR_INT,
        },
        output: { path: "/workspace/src/lib/money.ts", ok: true },
      },
      {
        type: "tool",
        toolName: "bash",
        state: "output-available",
        input: { command: "pnpm test -- src/lib/money.test.ts" },
        output:
          "PASS src/lib/money.test.ts\n  ✓ formatMinor › keeps cents on 9_140_000\n  ✓ formatMinor › negative balances\n2 passed",
      },
      {
        type: "text",
        text: `The helper was dividing minor units as a float and then calling \`toFixed(2)\`.

**What I changed**

\`src/lib/money.ts\` now splits dollars and cents with integer math:

\`\`\`ts
export function formatMinor(amountMinor: number) {
  const sign = amountMinor < 0 ? "-" : "";
  const abs = Math.abs(Math.trunc(amountMinor));
  const dollars = Math.floor(abs / 100);
  const cents = abs % 100;
  return \`\${sign}\${dollars}.\${cents.toString().padStart(2, "0")}\`;
}
\`\`\`

**Checks**
- \`pnpm test -- src/lib/money.test.ts\` is green (2/2), including negative balances.`,
      },
    ],
  },
  {
    id: "m-u2",
    role: "user",
    parts: [
      {
        type: "text",
        text: "Add parseMinor and export it from the package entry. Cover round-trips in tests.",
      },
    ],
  },
  {
    id: "m-a2",
    role: "assistant",
    durationSec: 9,
    parts: [
      {
        type: "plan",
        entries: [
          {
            content: "Read money.ts and the existing test file",
            status: "completed",
          },
          { content: "Add parseMinor next to formatMinor", status: "pending" },
          { content: "Re-export from src/index.ts", status: "pending" },
          { content: "Add round-trip tests and run them", status: "pending" },
        ],
      },
      {
        type: "reasoning",
        text: 'parseMinor should be the inverse of the integer formatter we just landed. Fractions with one digit pad ("12.5" → 1250) and more than two decimal places throw.',
      },
      {
        type: "tool",
        toolName: "read",
        state: "output-available",
        input: { path: "/workspace/src/lib/money.ts" },
        output: FORMAT_MINOR_INT,
      },
      {
        type: "tool",
        toolName: "glob",
        state: "output-available",
        input: { pattern: "**/*money*", path: "/workspace" },
        output: [
          "/workspace/src/lib/money.ts",
          "/workspace/src/lib/money.test.ts",
        ],
      },
      {
        type: "text",
        text: "I'll add `parseMinor` next to the integer formatter, re-export it from `src/index.ts`, and cover a round-trip on `91400.00`. That writes three files — approve the patch to apply it.",
      },
      {
        type: "tool",
        toolName: "edit",
        state: "approval-requested",
        approvalId: "approval-parse-minor",
        input: {
          path: "/workspace/src/lib/money.ts",
          old_string: FORMAT_MINOR_INT,
          new_string: FORMAT_MINOR_FIXED,
        },
      },
    ],
  },
]

export const APPROVED_FOLLOWUP_PARTS: MessagePart[] = [
  {
    type: "reasoning",
    text: "Patch is approved. I will re-export parseMinor from src/index.ts, extend the test import, and run the test suite.",
  },
  {
    type: "tool",
    toolName: "edit",
    state: "output-available",
    input: {
      path: "/workspace/src/index.ts",
      old_string: "export { formatMinor } from './lib/money';",
      new_string: "export { formatMinor, parseMinor } from './lib/money';",
    },
    output: { path: "/workspace/src/index.ts", ok: true },
  },
  {
    type: "tool",
    toolName: "bash",
    state: "output-available",
    input: { command: "pnpm test -- src/lib/money.test.ts" },
    output:
      "PASS src/lib/money.test.ts\n  ✓ formatMinor › keeps cents on 9_140_000\n  ✓ formatMinor › negative balances\n  ✓ parseMinor › round-trip 91400.00\n  ✓ parseMinor › rejects junk\n4 passed",
  },
  {
    type: "text",
    text: "`parseMinor` now lives next to `formatMinor` and `src/index.ts` re-exports both.\n\n`pnpm test -- src/lib/money.test.ts` passed **4/4** (`\"12.5\"` → `1250`, round-trip `91400.00` verified).",
  },
]
