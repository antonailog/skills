export interface CompareModelDef {
  id: string;
  name: string;
  provider: string;
  ttftSec: number;
  tokPerSec: number;
  costPer1kOut: number;
  sparkline: number[];
  responses: Record<string, { title: string; lead: string; sections: { heading: string; bullets: string[] }[]; table?: { headers: string[]; rows: string[][] }; closing: string }>;
}

export const SLOT_LETTERS = ["A", "B", "C", "D"] as const;
export type SlotLetter = (typeof SLOT_LETTERS)[number];

export const SLOT_BADGE_CLASS: Record<SlotLetter, string> = {
  A: "bg-blue-100 text-blue-900 dark:bg-blue-950/80 dark:text-blue-200",
  B: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-200",
  C: "bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-200",
  D: "bg-purple-100 text-purple-900 dark:bg-purple-950/80 dark:text-purple-200",
};

export const DEFAULT_PROMPT = "Explain why a database query might be slow and how to diagnose it.";

export const STARTER_PROMPTS = [
  "Debounce or throttle?",
  "Why is this query slow?",
  "Chunking for RAG",
  "Write a release note",
] as const;

export const COMPARE_MODELS: CompareModelDef[] = [
  {
    id: "nova-3",
    name: "Nova 3",
    provider: "Nova",
    ttftSec: 0.7,
    tokPerSec: 57.5,
    costPer1kOut: 0.009,
    sparkline: [42, 54, 61, 59, 55, 62, 58, 56, 60, 57],
    responses: {
      default: {
        title: "Start with the constraint",
        lead: "Most slow queries trace back to one bottleneck: missing indexes, wide table scans, or lock contention.",
        sections: [
          {
            heading: "What I would do",
            bullets: [
              "Run EXPLAIN ANALYZE to see actual rows vs planner estimates.",
              "Check for sequential scans on high-cardinality filter columns.",
              "Add a covering composite index only after confirming selectivity.",
            ],
          },
        ],
        table: {
          headers: ["Option", "Fits when", "Cost"],
          rows: [
            ["Smallest change", "Need a fix today", "Low"],
            ["Composite index", "Repeated query pattern", "Medium"],
            ["Schema rewrite", "Access path changed", "High"],
          ],
        },
        closing: "Tell me more about your table size and I can make this concrete.",
      },
      alt: {
        title: "Pick the simplest rule",
        lead: "Start from user expectation: debounce waits for silence, throttle guarantees a steady cadence.",
        sections: [
          {
            heading: "Practical default",
            bullets: [
              "Search inputs and autosave: debounce (200–350ms).",
              "Scroll progress and resize layout: throttle (16–100ms).",
            ],
          },
        ],
        closing: "Measure dropped events before tuning intervals further.",
      },
    },
  },
  {
    id: "atlas-2",
    name: "Atlas 2",
    provider: "Atlas",
    ttftSec: 1.5,
    tokPerSec: 46.8,
    costPer1kOut: 0.013,
    sparkline: [30, 38, 45, 49, 46, 50, 48, 44, 47, 46],
    responses: {
      default: {
        title: "Four diagnostic axes",
        lead: "Before indexing blindly, separate query plan cost from runtime wait events and I/O saturation.",
        sections: [
          {
            heading: "A recommendation",
            bullets: [
              "Reversibility: prefer an online index before altering schemas.",
              "Inspect pg_stat_statements for total time vs mean latency.",
              "Look for N+1 round trips hiding behind fast single queries.",
              "Verify stale statistics with ANALYZE if row estimates drift.",
            ],
          },
        ],
        closing: "A three-line query benchmark log saves a surprising amount of rework.",
      },
      alt: {
        title: "Trade-off checklist",
        lead: "Both rate-limit noisy event streams, but they optimize opposite failure modes.",
        sections: [
          {
            heading: "Key distinction",
            bullets: [
              "Debounce collapses bursts into one trailing call.",
              "Throttle bounds max invocation frequency during continuous activity.",
              "Combine leading + trailing flags when instant visual feedback matters.",
            ],
          },
        ],
        closing: "Write down the worst-case burst rate and choose the bound that protects it.",
      },
    },
  },
  {
    id: "sol-5-mini",
    name: "Sol 5 Mini",
    provider: "Sol",
    ttftSec: 0.35,
    tokPerSec: 136,
    costPer1kOut: 0.0006,
    sparkline: [120, 134, 142, 138, 140, 135, 131, 139, 137, 136],
    responses: {
      default: {
        title: "Understanding the problem",
        lead: "Great question! Slow queries usually stem from full table scans, unindexed joins, or returning too many columns.",
        sections: [
          {
            heading: "Common approaches",
            bullets: [
              "1. Inspect the plan with EXPLAIN (ANALYZE, BUFFERS).",
              "2. Trim SELECT * down to needed fields and paginate with keysets.",
              "3. Add targeted indexes matching WHERE + ORDER BY order.",
            ],
          },
        ],
        table: {
          headers: ["Approach", "Setup", "Scales?"],
          rows: [
            ["Index tune", "Minutes", "Yes"],
            ["Read cache", "Hours", "Mostly"],
            ["Partitioning", "Days", "High"],
          ],
        },
        closing: "Measure first, apply the smallest index, then re-verify p95 latency!",
      },
      alt: {
        title: "Quick rule of thumb",
        lead: "Use debounce when you only care about the final state; use throttle when you need periodic updates.",
        sections: [
          {
            heading: "Next steps",
            bullets: [
              "Debounce for typeahead, form validation, and window-resize end.",
              "Throttle for scroll listeners, pointer tracking, and live charts.",
            ],
          },
        ],
        closing: "Feel free to share your framework and I can write a clean hook!",
      },
    },
  },
  {
    id: "kestrel-4",
    name: "Kestrel 4",
    provider: "Kestrel",
    ttftSec: 0.9,
    tokPerSec: 84.2,
    costPer1kOut: 0.004,
    sparkline: [72, 81, 86, 85, 88, 83, 84, 82, 87, 84],
    responses: {
      default: {
        title: "Profile then prune",
        lead: "Capture buffer reads alongside execution time—disk spills and sort temp files explain most surprise spikes.",
        sections: [
          {
            heading: "Fast triage",
            bullets: [
              "Compare shared hit vs shared read blocks in EXPLAIN BUFFERS.",
              "Check active locks and long-running idle transactions.",
              "Avoid functions on indexed columns in WHERE predicates.",
            ],
          },
        ],
        closing: "Share the EXPLAIN plan output and I will pinpoint the exact node.",
      },
      alt: {
        title: "Control event density",
        lead: "Debounce resets its timer on every event; throttle fires once per fixed window.",
        sections: [
          {
            heading: "When each wins",
            bullets: [
              "Debounce saves API calls while a user is still typing.",
              "Throttle keeps UI responsive during continuous drag or scroll.",
            ],
          },
        ],
        closing: "Default to 250ms debounce for network calls and rAF throttle for animations.",
      },
    },
  },
];

export function formatResponsePlain(model: CompareModelDef, prompt: string): string {
  const key = prompt.toLowerCase().includes("debounce") ? "alt" : "default";
  const r = model.responses[key] ?? model.responses.default;
  const parts = [
    r.lead,
    `\n\n${r.title}\n`,
    ...r.sections.map((s) => `${s.heading}\n${s.bullets.map((b) => `• ${b}`).join("\n")}`),
    `\n\n${r.closing}`,
  ];
  return parts.join("");
}

/** Simple word-level diff highlighter against a baseline text */
export function computeWordHighlights(text: string, baseline: string): { word: string; unique: boolean }[] {
  const baseWords = new Set(
    baseline
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 3),
  );
  return text.split(/(\s+)/).map((token) => {
    const clean = token.toLowerCase().replace(/[^a-z0-9]/g, "");
    return {
      word: token,
      unique: clean.length > 3 && !baseWords.has(clean),
    };
  });
}
