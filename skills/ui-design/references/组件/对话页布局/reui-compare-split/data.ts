export interface ModelOption {
  id: string;
  name: string;
  provider: string;
  speedTokPerSec: number;
  costPer1kTokens: number;
}

export interface TableRowData {
  driver: string;
  col2: number;
  col3: number;
  col4?: number;
}

export interface RichSegment {
  type: "paragraph" | "table" | "code";
  text?: string;
  headers?: string[];
  rows?: TableRowData[];
  totalRow?: { label: string; values: (number | string)[] };
  filename?: string;
  code?: string;
}

export interface SideResponse {
  modelId: string;
  statusText: string;
  segments: RichSegment[];
  plainText: string;
  latencySec: number;
  tokens: number;
  tokPerSec: number;
  cost: number;
  reaction?: string;
}

export interface CompareExchange {
  id: string;
  timestamp: string;
  prompt: string;
  left: SideResponse;
  right: SideResponse;
  preferred?: "left" | "right" | null;
}

export interface SampleAttachment {
  name: string;
  meta: string;
}

export const MODEL_OPTIONS: ModelOption[] = [
  { id: "claude-sonnet-5", name: "Claude Sonnet 5", provider: "Anthropic", speedTokPerSec: 249, costPer1kTokens: 0.015 },
  { id: "gpt-5.1", name: "GPT-5.1", provider: "OpenAI", speedTokPerSec: 230, costPer1kTokens: 0.01 },
  { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", provider: "Google", speedTokPerSec: 268, costPer1kTokens: 0.009 },
  { id: "deepseek-r1", name: "DeepSeek R1", provider: "DeepSeek", speedTokPerSec: 184, costPer1kTokens: 0.005 },
  { id: "llama-4-maverick", name: "Llama 4 Maverick", provider: "Meta", speedTokPerSec: 312, costPer1kTokens: 0.004 },
];

export const SAMPLE_ATTACHMENTS: SampleAttachment[] = [
  { name: "churn-aug.csv", meta: "18,402 rows" },
  { name: "q3-renewals.csv", meta: "6,219 rows" },
  { name: "exit-tickets.json", meta: "1,148 records" },
];

export const STARTER_PROMPTS = [
  "Compare August vs July churn drivers and flag data anomalies",
  "Write a SQL query to segment promo renewals by cohort",
  "Draft a 3-bullet executive takeaway for Thursday's board deck",
];

const SQL_CODE = `select
  case
    when promo_code = 'SPRING40'   then 'promo_renewal'
    when seats_at_cancel < 5       then 'seat_floor'
    when exit_reason ilike '%sso%' then 'sso_gap'
    else 'no_signal'
  end as driver,
  count(*) as accounts,
  round(avg(days_since_seat_change), 1) as days
from churn_aug
where plan_tier = 'team'
  and cancelled_at >= date '2026-08-01'
group by 1
order by accounts desc;`;

export const INITIAL_EXCHANGES: CompareExchange[] = [
  {
    id: "ex-1",
    timestamp: "10:52",
    prompt: "attached churn-aug.csv, 18402 rows. team plan churn reads 4.1% for august vs 2.6 in july. confirm the number before we dig",
    preferred: "left",
    left: {
      modelId: "claude-sonnet-5",
      statusText: "Checking account-level churn",
      latencySec: 2.1,
      tokens: 148,
      tokPerSec: 94,
      cost: 0.009,
      reaction: "🔥",
      plainText:
        "Confirmed at the account level: 21 cancellations against 517 team accounts active on Aug 1, so 4.06 percent.\n\nOne thing to fix before Thursday. Three of the 21 rows are workspaces under one parent account, `acct_4f19c2`, which cancelled once. Counted by customer it is 19 of 517, or 3.7 percent. July has no duplicates, so 2.63 percent stands.",
      segments: [
        {
          type: "paragraph",
          text: "Confirmed at the account level: 21 cancellations against 517 team accounts active on Aug 1, so 4.06 percent.",
        },
        {
          type: "paragraph",
          text: "One thing to fix before Thursday. Three of the 21 rows are workspaces under one parent account, `acct_4f19c2`, which cancelled once. Counted by customer it is 19 of 517, or 3.7 percent. July has no duplicates, so 2.63 percent stands.",
        },
      ],
    },
    right: {
      modelId: "gpt-5.1",
      statusText: "Verifying denominator definitions",
      latencySec: 2.9,
      tokens: 172,
      tokPerSec: 81,
      cost: 0.004,
      plainText:
        "4.1 percent is right for the definition the file uses and wrong for the one the dashboard uses.\n\nThe file counts accounts active on Aug 1, which is 517, giving 21 of 517 or 4.06 percent. The dashboard divides by the average account count across the month, which is 526, giving 3.99 percent. Both are defensible. They are not the same metric, so the slide should name which one it carries.\n\nSeparately, 17 rows have a null `plan_tier` and sit outside both. If four of those are team accounts the headline moves to 4.75 percent.",
      segments: [
        {
          type: "paragraph",
          text: "4.1 percent is right for the definition the file uses and wrong for the one the dashboard uses.",
        },
        {
          type: "paragraph",
          text: "The file counts accounts active on Aug 1, which is 517, giving 21 of 517 or 4.06 percent. The dashboard divides by the average account count across the month, which is 526, giving 3.99 percent. Both are defensible. They are not the same metric, so the slide should name which one it carries.",
        },
        {
          type: "paragraph",
          text: "Separately, 17 rows have a null `plan_tier` and sit outside both. If four of those are team accounts the headline moves to 4.75 percent.",
        },
      ],
    },
  },
  {
    id: "ex-2",
    timestamp: "10:56",
    prompt: "ok, what's driving it? ranked drivers, not a summary. i present this thursday",
    preferred: null,
    left: {
      modelId: "claude-sonnet-5",
      statusText: "Grouping 21 cancellations",
      latencySec: 3.1,
      tokens: 612,
      tokPerSec: 249,
      cost: 0.009,
      plainText:
        "Ranked by share of the 21 cancellations.\nPromo renewal: 9 (6d) | Seat floor: 5 (11d) | Missing SSO: 4 (19d) | No signal: 3 (14d).\nAll nine promo accounts signed in March on the six month discount and cancelled within days of the first full price invoice.",
      segments: [
        { type: "paragraph", text: "Ranked by share of the 21 cancellations." },
        {
          type: "table",
          headers: ["Driver", "Accounts", "Median days"],
          rows: [
            { driver: "Promo renewal", col2: 9, col3: 6 },
            { driver: "Seat floor", col2: 5, col3: 11 },
            { driver: "Missing SSO", col2: 4, col3: 19 },
            { driver: "No signal", col2: 3, col3: 14 },
          ],
          totalRow: { label: "Total", values: [21, ""] },
        },
        {
          type: "paragraph",
          text: "All nine promo accounts signed in March on the six month discount and cancelled within days of the first full price invoice. The seat floor group dropped under five seats first, so the plan cancelled them rather than downgrading. Three of the four SSO accounts had opened a ticket in Q2.",
        },
        {
          type: "code",
          filename: "churn-cohorts.sql",
          code: SQL_CODE,
        },
        {
          type: "paragraph",
          text: "Run it against the same file and you should get 9, 5, 4 and 3. The promo cohort is the only one you can act on before Q4.",
        },
      ],
    },
    right: {
      modelId: "gpt-5.1",
      statusText: "Comparing against July",
      latencySec: 4.6,
      tokens: 848,
      tokPerSec: 230,
      cost: 0.005,
      plainText:
        "Ranking raw counts puts the promo cohort on top, and I think that is the wrong lead. July already carried six SPRING40 cancellations, the February signups hitting the same six month renewal. August has nine, the March signups. The cohort is arriving in two waves, not failing at a new rate.",
      segments: [
        {
          type: "paragraph",
          text: "Ranking raw counts puts the promo cohort on top, and I think that is the wrong lead. July already carried six SPRING40 cancellations, the February signups hitting the same six month renewal. August has nine, the March signups. The cohort is arriving in two waves, not failing at a new rate.",
        },
        {
          type: "paragraph",
          text: "Measured as excess over July baseline, seat floor accounts jumped 5x while promo renewals only rose by 3.",
        },
        {
          type: "table",
          headers: ["Driver", "Jul", "Aug", "Delta"],
          rows: [
            { driver: "Seat reductions", col2: 1, col3: 5, col4: 4 },
            { driver: "Promo renewals", col2: 6, col3: 9, col4: 3 },
            { driver: "Missing SSO", col2: 3, col3: 4, col4: 1 },
            { driver: "No signal", col2: 3, col3: 3, col4: 0 },
          ],
          totalRow: { label: "Total", values: [13, 21, 8] },
        },
        {
          type: "paragraph",
          text: "Seat reductions are the actual change, and every one of the five fell below five seats first. The promo delta shrinks as the cohort empties in October, and plus one on SSO is noise at this sample size whatever the exit survey says.",
        },
        {
          type: "paragraph",
          text: "One caveat: the 17 null `plan_tier` rows are in none of these buckets. Worth resolving before the deck, because four team accounts in there move the headline past 4.7 percent.",
        },
        {
          type: "paragraph",
          text: "If the seat floor is the driver, the fix is a packaging change rather than a save play, and that is a longer conversation than Thursday.",
        },
      ],
    },
  },
];

export function buildGeneratedResponse(
  prompt: string,
  model: ModelOption,
  side: "left" | "right",
  attachmentName?: string,
): SideResponse {
  const fileRef = attachmentName ? `\`${attachmentName}\`` : "the uploaded dataset";
  const baseTokens = side === "left" ? 218 : 264;
  const speed = model.speedTokPerSec + (side === "left" ? 8 : -6);
  const latency = Number((baseTokens / speed + (side === "left" ? 0.9 : 1.5)).toFixed(1));
  const cost = Number(((baseTokens / 1000) * model.costPer1kTokens).toFixed(3));

  if (side === "left") {
    const p1 = `Scanning ${fileRef} for "${prompt.slice(0, 48)}${prompt.length > 48 ? "…" : ""}":`;
    const p2 = `Direct action list for Thursday: (1) trigger a 14-day pre-renewal step-down offer for the remaining \`SPRING40\` wave, (2) relax the 5-seat hard cancellation cliff to auto-downgrade into Starter, and (3) backfill the 17 null \`plan_tier\` records before freezing the slide.`;
    return {
      modelId: model.id,
      statusText: `Analyzing with ${model.name}`,
      latencySec: latency,
      tokens: baseTokens,
      tokPerSec: speed,
      cost: Math.max(0.002, cost),
      plainText: `${p1}\n\n${p2}`,
      segments: [
        { type: "paragraph", text: p1 },
        { type: "paragraph", text: p2 },
      ],
    };
  }

  const p1 = `Looking at ${fileRef} through a cohort-adjusted lens for "${prompt.slice(0, 48)}${prompt.length > 48 ? "…" : ""}":`;
  const p2 = `Separating seasonal promo roll-offs from structural churn keeps the deck defensible. Headline team churn drops from 4.06% to 3.70% after deduplicating \`acct_4f19c2\`, while seat-floor involuntary cancellations account for half of the month-over-month delta (+4 of +8 accounts).`;
  return {
    modelId: model.id,
    statusText: `Cross-checking with ${model.name}`,
    latencySec: latency,
    tokens: baseTokens,
    tokPerSec: speed,
    cost: Math.max(0.002, cost),
    plainText: `${p1}\n\n${p2}`,
    segments: [
      { type: "paragraph", text: p1 },
      { type: "paragraph", text: p2 },
    ],
  };
}
