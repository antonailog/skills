export type AvatarShape =
  | "shield"
  | "diamond"
  | "star"
  | "cloud"
  | "heart"
  | "blob"
  | "toast"
  | "egg";

export type AvatarMood =
  | "neutral"
  | "happy"
  | "angry"
  | "curious"
  | "wide"
  | "focused"
  | "wink"
  | "squint"
  | "worried"
  | "sad"
  | "sleepy"
  | "cheerful"
  | "bored"
  | "skeptical"
  | "shy"
  | "calm";

export interface AvatarPalette {
  id: string;
  label: string;
  face: string;
  fold: string;
  highlight: string;
  swatch: string;
  rainbow?: boolean;
}

export interface AgentConfig {
  id: string;
  name: string;
  shortName: string;
  shape: AvatarShape;
  paletteId: string;
  mood: AvatarMood;
  tilt: number;
  sampleReply: string;
  followUpReply: string;
}

export const AVATAR_PALETTES: AvatarPalette[] = [
  {
    id: "blue",
    label: "Cobalt",
    face: "#8eb4f8",
    fold: "#3d74db",
    highlight: "#bfd7ff",
    swatch: "radial-gradient(circle at 35% 30%, #86b6ff, #2f69e0)",
  },
  {
    id: "teal",
    label: "Teal",
    face: "#9ce0d7",
    fold: "#42a99c",
    highlight: "#cbf2ed",
    swatch: "radial-gradient(circle at 35% 30%, #86e0d4, #2f9b8e)",
  },
  {
    id: "purple",
    label: "Lavender",
    face: "#b99cf5",
    fold: "#7442cf",
    highlight: "#d8c7fb",
    swatch: "radial-gradient(circle at 35% 30%, #b999ff, #6b34d6)",
  },
  {
    id: "pink",
    label: "Rose",
    face: "#f3a3cb",
    fold: "#d44b8f",
    highlight: "#fbd0e6",
    swatch: "radial-gradient(circle at 35% 30%, #f89ccc, #d63a84)",
  },
  {
    id: "red",
    label: "Coral Red",
    face: "#f39b96",
    fold: "#d64a42",
    highlight: "#fccac7",
    swatch: "radial-gradient(circle at 35% 30%, #fa948d, #d83b32)",
  },
  {
    id: "orange",
    label: "Apricot",
    face: "#f2ac84",
    fold: "#d56e3a",
    highlight: "#fad2ba",
    swatch: "radial-gradient(circle at 35% 30%, #ffad7d, #db6527)",
  },
  {
    id: "sky",
    label: "Aqua",
    face: "#99dce2",
    fold: "#48a7b5",
    highlight: "#c9eff3",
    swatch: "radial-gradient(circle at 35% 30%, #8de1ec, #3099ad)",
  },
  {
    id: "lime",
    label: "Lime",
    face: "#c8eb89",
    fold: "#7db736",
    highlight: "#e3f7be",
    swatch: "radial-gradient(circle at 35% 30%, #c8ee7a, #71b322)",
  },
  {
    id: "mint",
    label: "Mint",
    face: "#99e3ae",
    fold: "#42ad66",
    highlight: "#c9f4d5",
    swatch: "radial-gradient(circle at 35% 30%, #8ce6a6, #2ca153)",
  },
  {
    id: "brown",
    label: "Toast",
    face: "#e4b38c",
    fold: "#a96e43",
    highlight: "#f3d5bc",
    swatch: "radial-gradient(circle at 35% 30%, #e7b892, #9e643a)",
  },
  {
    id: "yellow",
    label: "Butter",
    face: "#f4da84",
    fold: "#c79e2f",
    highlight: "#faecc0",
    swatch: "radial-gradient(circle at 35% 30%, #fae084, #cc9d22)",
  },
  {
    id: "rainbow",
    label: "Iridescent",
    face: "#cbb3ff",
    fold: "#6f86f5",
    highlight: "#f7d5f0",
    swatch:
      "conic-gradient(from 40deg, #ff99c8, #fcf6bd, #a9def9, #d0f4de, #c8a2ff, #ff99c8)",
    rainbow: true,
  },
];

export const STUDIO_SWATCH_IDS = [
  "blue",
  "teal",
  "purple",
  "pink",
  "red",
  "orange",
  "sky",
  "lime",
  "mint",
  "rainbow",
] as const;

export const STUDIO_SHAPES: { id: AvatarShape; label: string }[] = [
  { id: "heart", label: "Heart" },
  { id: "cloud", label: "Cloud" },
  { id: "diamond", label: "Diamond" },
  { id: "shield", label: "Shield" },
  { id: "blob", label: "Blob" },
  { id: "star", label: "Star" },
];

export const MOOD_RING: { id: AvatarMood; label: string }[] = [
  { id: "neutral", label: "Neutral" },
  { id: "happy", label: "Happy" },
  { id: "angry", label: "Focused Brow" },
  { id: "curious", label: "Curious" },
  { id: "wide", label: "Wide-eyed" },
  { id: "focused", label: "Focused" },
  { id: "wink", label: "Wink" },
  { id: "bored", label: "Calm Flat" },
  { id: "worried", label: "Concerned" },
  { id: "sad", label: "Pleading" },
  { id: "skeptical", label: "Skeptical" },
  { id: "squint", label: "Squint" },
  { id: "cheerful", label: "Delighted" },
  { id: "sleepy", label: "Sleepy" },
  { id: "calm", label: "Gentle" },
  { id: "shy", label: "Playful" },
];

export function getPalette(id: string): AvatarPalette {
  return AVATAR_PALETTES.find((p) => p.id === id) ?? AVATAR_PALETTES[2];
}

export const DEFAULT_AGENTS: AgentConfig[] = [
  {
    id: "landing-page-designer",
    name: "landing page designer",
    shortName: "Design",
    shape: "shield",
    paletteId: "lime",
    mood: "focused",
    tilt: -5,
    sampleReply:
      "Give the hero one clear promise above the fold, pair it with an interactive product preview, and trim secondary CTAs so visitors immediately know where to click.",
    followUpReply:
      "Keep the visual hierarchy tight: one bold headline, a 10-second animated preview, and social proof right under the primary button.",
  },
  {
    id: "content-reviewer",
    name: "content reviewer",
    shortName: "Content",
    shape: "toast",
    paletteId: "brown",
    mood: "calm",
    tilt: 2,
    sampleReply:
      "The shorter opening feels sharper. Replace feature jargon with concrete outcomes users notice in the first five minutes.",
    followUpReply:
      "Tighten the changelog bullets to one sentence each and lead with what actually changed for the user.",
  },
  {
    id: "marketing-bot",
    name: "marketing bot",
    shortName: "Marketing",
    shape: "star",
    paletteId: "sky",
    mood: "happy",
    tilt: 6,
    sampleReply:
      "Lead with the problem your early adopters already complain about. Tease a 30-second clip two days before launch day, then open a waitlist drop with partner shout-outs.",
    followUpReply:
      "Bundle a shareable before/after card in the launch thread so early users naturally repost their own results.",
  },
  {
    id: "seo-bot",
    name: "seo bot",
    shortName: "SEO",
    shape: "cloud",
    paletteId: "purple",
    mood: "neutral",
    tilt: -3,
    sampleReply:
      "Start with a practical comparison page and clean docs URLs before launch so branded and category queries index in week one.",
    followUpReply:
      "Add structured FAQ schema on the landing page and link directly from the launch post to the core workflow guides.",
  },
  {
    id: "research-assistant",
    name: "research assistant",
    shortName: "Research",
    shape: "egg",
    paletteId: "yellow",
    mood: "curious",
    tilt: 4,
    sampleReply:
      "Interview five recent signups about the last time their current workflow broke — their exact phrasing usually makes the strongest launch headline.",
    followUpReply:
      "Track which onboarding step causes the steepest drop-off during the first 48 hours and fix that single friction point first.",
  },
  {
    id: "security-agent",
    name: "Security agent",
    shortName: "Security",
    shape: "shield",
    paletteId: "teal",
    mood: "focused",
    tilt: 0,
    sampleReply:
      "Verify rate limits on public endpoints, audit OAuth callback URLs, and double-check that demo data cannot leak across workspaces before traffic spikes.",
    followUpReply:
      "Enable alerting on auth failures and keep a one-click rollback plan ready for the launch window.",
  },
  {
    id: "product-planner",
    name: "Product planner",
    shortName: "Product",
    shape: "diamond",
    paletteId: "blue",
    mood: "focused",
    tilt: -2,
    sampleReply:
      "Lock the launch scope to the core aha-moment: fast onboarding, one polished default template, and reliable export. Push nice-to-have settings to week two.",
    followUpReply:
      "Define one North Star metric for launch week — activation rate within 10 minutes — and instrument every step leading up to it.",
  },
  {
    id: "cloud-engineer",
    name: "Cloud engineer",
    shortName: "Cloud",
    shape: "cloud",
    paletteId: "orange",
    mood: "happy",
    tilt: 3,
    sampleReply:
      "Warm up edge caches for static assets, raise serverless concurrency limits, and run a quick load test at 5x expected launch traffic.",
    followUpReply:
      "Keep database read replicas ready and watch p95 latency on the main API route during peak launch hours.",
  },
  {
    id: "support-guide",
    name: "Support guide",
    shortName: "Support",
    shape: "heart",
    paletteId: "mint",
    mood: "cheerful",
    tilt: -4,
    sampleReply:
      "Prepare three short troubleshooting cards and a pinned quickstart guide so new users can unblock themselves in seconds.",
    followUpReply:
      "Tag incoming feedback by theme in real time so engineering can patch top paper cuts the same afternoon.",
  },
  {
    id: "data-analyst",
    name: "Data analyst",
    shortName: "Data",
    shape: "blob",
    paletteId: "blue",
    mood: "squint",
    tilt: 2,
    sampleReply:
      "Build a single launch-day funnel view: landing visit → signup → first completed action → day-2 return, segmented by acquisition channel.",
    followUpReply:
      "Compare conversion across the hero CTA and live demo interaction to see which one actually drives qualified signups.",
  },
];

export const DEFAULT_SELECTED_IDS = [
  "landing-page-designer",
  "marketing-bot",
  "product-planner",
];
