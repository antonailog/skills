export type CanvasNodeRole = "prompt" | "answer";

export interface AnswerBlock {
  type: "paragraph" | "numbered" | "code" | "bullets";
  text?: string;
  items?: { bold?: string; text: string }[];
  code?: string;
}

export interface CanvasNode {
  id: string;
  parentId: string | null;
  role: CanvasNodeRole;
  x: number;
  y: number;
  width: number;
  promptText?: string;
  blocks?: AnswerBlock[];
  snippet: string;
  collapsible?: boolean;
}

export const NODE_WIDTH = 304;

export const INITIAL_NODES: CanvasNode[] = [
  {
    id: "p-root",
    parentId: null,
    role: "prompt",
    x: 420,
    y: 36,
    width: NODE_WIDTH,
    promptText: "Our pricing endpoint sits at 900 ms p95. Where should we start to get it under 200 ms?",
    snippet: "Our pricing endpoint sits at 900 ms p95...",
  },
  {
    id: "a-root",
    parentId: "p-root",
    role: "answer",
    x: 420,
    y: 150,
    width: NODE_WIDTH,
    collapsible: true,
    snippet: "Three places, in the order I would try them...",
    blocks: [
      { type: "paragraph", text: "Three places, in the order I would try them:" },
      {
        type: "numbered",
        items: [
          {
            bold: "Cache the price lookups.",
            text: "Most requests ask for the same 400 SKUs, so a 60 s cache in front of the rules engine removes most of the work.",
          },
          {
            bold: "Batch the tax call.",
            text: "Each line item calls the tax service on its own; a 20 line cart makes 20 round trips.",
          },
          {
            bold: "Precompute list prices.",
            text: "Only discounts change per customer, and base prices change once a day.",
          },
        ],
      },
      {
        type: "paragraph",
        text: "Start with the cache: it is the smallest change with the biggest effect.",
      },
    ],
  },
  {
    id: "p-cache",
    parentId: "a-root",
    role: "prompt",
    x: 224,
    y: 446,
    width: NODE_WIDTH,
    promptText: "Go deeper on the cache. What should the key be?",
    snippet: "Go deeper on the cache. What should the key be?",
  },
  {
    id: "a-cache",
    parentId: "p-cache",
    role: "answer",
    x: 224,
    y: 554,
    width: NODE_WIDTH,
    collapsible: true,
    snippet: "Key on what changes the price and nothing else...",
    blocks: [
      { type: "paragraph", text: "Key on what changes the price and nothing else:" },
      { type: "code", code: "price:{sku}:{region}:{currency}:{tier}" },
      {
        type: "bullets",
        items: [
          {
            text: "Leave the customer id out, or every customer gets a private copy and the hit rate collapses.",
          },
          {
            text: "Keep the rules version in the value and drop entries when it changes.",
          },
          {
            text: "Use a 60 s TTL plus soft stale-while-revalidate so traffic spikes never stampede the origin.",
          },
        ],
      },
    ],
  },
  {
    id: "p-precompute",
    parentId: "a-root",
    role: "prompt",
    x: 616,
    y: 446,
    width: NODE_WIDTH,
    promptText: "What if we precompute every price nightly instead?",
    snippet: "What if we precompute every price nightly instead?",
  },
  {
    id: "a-precompute",
    parentId: "p-precompute",
    role: "answer",
    x: 616,
    y: 554,
    width: NODE_WIDTH,
    collapsible: true,
    snippet: "It works for list prices, not for the final price...",
    blocks: [
      {
        type: "paragraph",
        text: "It works for list prices, not for the final price. The 2.4 million SKU and region pairs fit in a nightly job, but discounts depend on the cart, so those still run live.",
      },
      {
        type: "paragraph",
        text: "A precomputed table plus the cache covers both: the table answers the base price, the cache absorbs repeated carts.",
      },
      {
        type: "paragraph",
        text: "Publish the table atomically into a read replica and swap the pointer so midnight rebuilds never spike p95.",
      },
    ],
  },
];

export function generateBranchAnswer(prompt: string): { blocks: AnswerBlock[]; snippet: string } {
  const lower = prompt.toLowerCase();
  if (lower.includes("tax") || lower.includes("batch")) {
    return {
      snippet: "Group line items by tax nexus before calling the provider...",
      blocks: [
        {
          type: "paragraph",
          text: "Group line items by shipping nexus and send a single batch payload per cart instead of one RPC per SKU:",
        },
        { type: "code", code: "POST /tax/v2/quote { nexus, items[] }" },
        {
          type: "bullets",
          items: [
            { text: "Cuts p95 network overhead from ~340 ms to ~28 ms on 20-item carts." },
            { text: "Cache identical postal-code + tax-class rates for 15 minutes at the edge." },
          ],
        },
      ],
    };
  }
  if (lower.includes("invalidate") || lower.includes("ttl") || lower.includes("stale")) {
    return {
      snippet: "Attach a monotonic rules_epoch to the key prefix...",
      blocks: [
        {
          type: "paragraph",
          text: "Attach a monotonic rules epoch to the cache key so publishing a new pricing rule invalidates immediately without scanning keys:",
        },
        { type: "code", code: "price:v{epoch}:{sku}:{region}:{tier}" },
        {
          type: "paragraph",
          text: "Old epoch entries expire naturally via LRU while fresh lookups warm the new namespace within seconds.",
        },
      ],
    };
  }
  return {
    snippet: `Taking "${prompt.slice(0, 36)}" into account, isolate the hot path...`,
    blocks: [
      {
        type: "paragraph",
        text: `For "${prompt}", isolate the deterministic base lookup from live cart-specific rules so 90% of requests stay on the fast path.`,
      },
      {
        type: "bullets",
        items: [
          { bold: "Measure p95 by stage.", text: "Emit server-timing headers for cache, rules, and tax separately." },
          { bold: "Shadow test first.", text: "Compare cached responses against live evaluation on 1% of traffic before cutting over." },
        ],
      },
    ],
  };
}
