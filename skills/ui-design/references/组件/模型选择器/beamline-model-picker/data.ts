export type CapabilityId =
  | "vision"
  | "tools"
  | "reasoning"
  | "web"
  | "audio"
  | "files"
  | "code";

export interface CapabilityMeta {
  id: CapabilityId;
  chipLabel: string;
  detailLabel: string;
  primary?: boolean;
}

export const CAPABILITIES: CapabilityMeta[] = [
  { id: "vision", chipLabel: "Vision", detailLabel: "Sees images", primary: true },
  { id: "tools", chipLabel: "Tools", detailLabel: "Uses tools", primary: true },
  { id: "reasoning", chipLabel: "Reasoning", detailLabel: "Reasons step by step", primary: true },
  { id: "web", chipLabel: "Web", detailLabel: "Searches the web", primary: true },
  { id: "audio", chipLabel: "Audio", detailLabel: "Hears audio" },
  { id: "files", chipLabel: "Files", detailLabel: "Reads files" },
  { id: "code", chipLabel: "Code", detailLabel: "Runs code" },
];

export type ProviderId = "halcyon" | "orbital" | "vela" | "finetune";

export interface BeamlineModel {
  id: string;
  name: string;
  providerId: ProviderId;
  providerLabel: string;
  group: string;
  recommended?: boolean;
  badge?: "New" | "Preview" | "Fine-tune";
  unavailableReason?: string;
  description: string;
  capabilities: CapabilityId[];
  contextLabel: string;
  contextTokens: number; // max 2_000_000 for bar scale
  speedBars: 1 | 2 | 3 | null;
  tokensPerSec: number | null;
  priceTier: 1 | 2 | 3;
  inputPrice: string;
  outputPrice: string;
  knowsUpTo: string | null;
}

export const MAX_CONTEXT_TOKENS = 2_000_000;

export const BEAMLINE_MODELS: BeamlineModel[] = [
  {
    id: "halcyon-5",
    name: "Halcyon 5",
    providerId: "halcyon",
    providerLabel: "Halcyon",
    group: "Halcyon",
    recommended: true,
    description:
      "The everyday writer and coder: careful with long documents, quick enough for chat.",
    capabilities: ["vision", "tools", "files", "code"],
    contextLabel: "400K",
    contextTokens: 400_000,
    speedBars: 2,
    tokensPerSec: 92,
    priceTier: 2,
    inputPrice: "$3.00",
    outputPrice: "$15.00",
    knowsUpTo: "Jan 2026",
  },
  {
    id: "halcyon-5-deep",
    name: "Halcyon 5 Deep",
    providerId: "halcyon",
    providerLabel: "Halcyon",
    group: "Halcyon",
    description:
      "Thinks before it answers. For analysis, planning and code that spans a whole repository.",
    capabilities: ["vision", "tools", "reasoning", "files", "code"],
    contextLabel: "1M",
    contextTokens: 1_000_000,
    speedBars: 1,
    tokensPerSec: 41,
    priceTier: 3,
    inputPrice: "$15.00",
    outputPrice: "$75.00",
    knowsUpTo: "Jan 2026",
  },
  {
    id: "halcyon-5-swift",
    name: "Halcyon 5 Swift",
    providerId: "halcyon",
    providerLabel: "Halcyon",
    group: "Halcyon",
    description:
      "Built for low-latency replies, autocomplete and high-volume routing.",
    capabilities: ["vision", "tools"],
    contextLabel: "200K",
    contextTokens: 200_000,
    speedBars: 3,
    tokensPerSec: 185,
    priceTier: 1,
    inputPrice: "$0.80",
    outputPrice: "$4.00",
    knowsUpTo: "Jan 2026",
  },
  {
    id: "orbital-o6",
    name: "Orbital o6",
    providerId: "orbital",
    providerLabel: "Orbital",
    group: "Orbital",
    badge: "New",
    description:
      "Deep multi-step reasoning paired with live web verification for hard research tasks.",
    capabilities: ["tools", "reasoning", "web"],
    contextLabel: "256K",
    contextTokens: 256_000,
    speedBars: 1,
    tokensPerSec: 52,
    priceTier: 3,
    inputPrice: "$10.00",
    outputPrice: "$40.00",
    knowsUpTo: "Feb 2026",
  },
  {
    id: "orbital-6-mini",
    name: "Orbital 6 mini",
    providerId: "orbital",
    providerLabel: "Orbital",
    group: "Orbital",
    description:
      "Compact workhorse for classification, extraction and quick structured responses.",
    capabilities: ["vision", "tools"],
    contextLabel: "128K",
    contextTokens: 128_000,
    speedBars: 3,
    tokensPerSec: 164,
    priceTier: 1,
    inputPrice: "$0.40",
    outputPrice: "$1.60",
    knowsUpTo: "Feb 2026",
  },
  {
    id: "vela-3-flash",
    name: "Vela 3 Flash",
    providerId: "vela",
    providerLabel: "Vela",
    group: "Vela",
    description:
      "Fast multimodal model with a million-token window for audio, documents and web.",
    capabilities: ["vision", "audio", "files", "web"],
    contextLabel: "1M",
    contextTokens: 1_000_000,
    speedBars: 3,
    tokensPerSec: 198,
    priceTier: 1,
    inputPrice: "$0.35",
    outputPrice: "$1.40",
    knowsUpTo: "Mar 2026",
  },
  {
    id: "vela-3-ultra",
    name: "Vela 3 Ultra",
    providerId: "vela",
    providerLabel: "Vela",
    group: "Vela",
    badge: "Preview",
    unavailableReason: "Not on your plan",
    description: "Two million tokens of context with audio and reasoning.",
    capabilities: ["vision", "audio", "reasoning", "files"],
    contextLabel: "2M",
    contextTokens: 2_000_000,
    speedBars: 1,
    tokensPerSec: 58,
    priceTier: 3,
    inputPrice: "$5.00",
    outputPrice: "$20.00",
    knowsUpTo: "Mar 2026",
  },
  {
    id: "support-tone-v4",
    name: "support-tone-v4",
    providerId: "finetune",
    providerLabel: "Your fine-tunes",
    group: "Your fine-tunes",
    badge: "Fine-tune",
    description:
      "Halcyon 5 Swift tuned on 18,000 resolved tickets; answers in Northline's voice.",
    capabilities: ["tools"],
    contextLabel: "200K",
    contextTokens: 200_000,
    speedBars: null,
    tokensPerSec: null,
    priceTier: 2,
    inputPrice: "$1.20",
    outputPrice: "$4.80",
    knowsUpTo: null,
  },
];

export const GROUP_ORDER = ["Halcyon", "Orbital", "Vela", "Your fine-tunes"] as const;

export const SIMPLE_MODES = [
  { id: "auto", name: "Auto", hint: "Picks the right model per prompt" },
  { id: "fast", name: "Fast", hint: "Instant replies for quick edits" },
  { id: "deep", name: "Deep", hint: "Thinks longer on complex tasks" },
  { id: "research", name: "Research", hint: "Searches sources and verifies facts" },
] as const;
