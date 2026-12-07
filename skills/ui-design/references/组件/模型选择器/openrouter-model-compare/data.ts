import type { ORProvider } from "./icons";

export interface ORModel {
  id: string;
  name: string;
  provider: ORProvider;
  providerName: string;
  group: "November 2026" | "Flagship & Reasoning";
  context: string;
  price: string;
  free?: boolean;
  trending?: boolean;
  popular?: boolean;
  speedMs: number;
  answers: Record<string, string>;
}

export const TOTAL_CATALOG_COUNT = 473;

export const OR_MODELS: ORModel[] = [
  {
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "openai",
    providerName: "OpenAI",
    group: "November 2026",
    context: "400K",
    price: "$2.50/M",
    trending: true,
    popular: true,
    speedMs: 1100,
    answers: {
      "9.9 vs 9.11":
        "**9.9 is larger than 9.11.**\n\nWhen comparing decimals, align the tenths place first:\n• `9.9` = `9.90` (9 tenths)\n• `9.11` = `9.11` (1 tenth)\n\nSince 9 > 1 in the tenths place, `9.9 > 9.11` (note: in software versioning, v9.11 is newer than v9.9).",
      "Car Wash Test":
        "**You should drive.** Even though the car wash is only 50 meters away, your car needs to be physically at the car wash to get washed!",
      "Strawberry Test":
        "There are **3** letter `r`s in **strawberry**: st**r**awbe**rr**y (positions 3, 8, and 9).",
      "Poem Riddle":
        "I speak without a mouth and hear without ears,\nI have no body, yet come alive with wind and cheers.\n*(Answer: An echo)*",
    },
  },
  {
    id: "gemini-4-neon",
    name: "Gemini 4 Neon",
    provider: "google",
    providerName: "Google",
    group: "November 2026",
    context: "2M",
    price: "$1.25/M",
    trending: true,
    popular: true,
    speedMs: 850,
    answers: {
      "9.9 vs 9.11":
        "**9.9** is larger mathematically.\n\nRewrite both to two decimal places: `9.90` vs `9.11`. The difference is `0.79` in favor of `9.9`.",
      "Car Wash Test":
        "**Drive your car.** Walking leaves the car at home, defeating the purpose of going to the car wash.",
      "Strawberry Test":
        "**3 r's** in `strawberry`: `st[r]awbe[r][r]y`.",
      "Poem Riddle":
        "The more you take, the more you leave behind,\nSoft marks in snow or sand along the path you find.\n*(Answer: Footsteps)*",
    },
  },
  {
    id: "inkling-2-mini",
    name: "Inkling 2 Mini",
    provider: "inkling",
    providerName: "Inkling",
    group: "November 2026",
    context: "128K",
    price: "Free",
    free: true,
    trending: true,
    speedMs: 620,
    answers: {
      "9.9 vs 9.11":
        "`9.9` is greater (`9.90 > 9.11`). Only in calendar dates (Sept 11) or SemVer (`9.11.0`) does `9.11` come after `9.9`.",
      "Car Wash Test":
        "Drive! Otherwise you'll arrive at the car wash without the car.",
      "Strawberry Test":
        "Count: s-t-**r**-a-w-b-e-**r**-**r**-y → **3**.",
      "Poem Riddle":
        "I follow you all day yet vanish in the night,\nBorn whenever morning spills its golden light.\n*(Answer: A shadow)*",
    },
  },
  {
    id: "daisyrose-27b",
    name: "DaisyRose 27B",
    provider: "daisyrose",
    providerName: "DaisyRose",
    group: "November 2026",
    context: "128K",
    price: "Free",
    free: true,
    speedMs: 920,
    answers: {
      "9.9 vs 9.11":
        "**9.9** is larger: `9.9 - 9.11 = 0.79`.",
      "Car Wash Test":
        "Drive the car there—you can't wash a car that stayed in your driveway.",
      "Strawberry Test":
        "There are **3** r's in strawberry.",
      "Poem Riddle":
        "Always running, never walking; has a mouth, never talking.\n*(Answer: A river)*",
    },
  },
  {
    id: "pixtral-large-2502",
    name: "Pixtral Large 2502",
    provider: "mistral",
    providerName: "Mistral",
    group: "November 2026",
    context: "128K",
    price: "$2.00/M",
    popular: true,
    speedMs: 1050,
    answers: {
      "9.9 vs 9.11":
        "As real numbers, **9.9 > 9.11** because 9 tenths exceeds 1 tenth.",
      "Car Wash Test":
        "Drive the car—50 meters is short, but the car must enter the wash bay.",
      "Strawberry Test":
        "Three `r` characters: st**r**awbe**rr**y.",
      "Poem Riddle":
        "Cities without houses, rivers without water, forests without trees.\n*(Answer: A map)*",
    },
  },
  {
    id: "avatar-6-turbo",
    name: "Avatar 6 Turbo",
    provider: "avatar",
    providerName: "Avatar",
    group: "November 2026",
    context: "256K",
    price: "$0.90/M",
    speedMs: 740,
    answers: {
      "9.9 vs 9.11":
        "**9.9** is strictly larger (`9.90 > 9.11`).",
      "Car Wash Test":
        "Drive! The car needs to come along to be washed.",
      "Strawberry Test":
        "3 r's in `strawberry`.",
      "Poem Riddle":
        "I shrink each hour I give you light, and weep white wax into the night.\n*(Answer: A candle)*",
    },
  },
  {
    id: "gpt-6.2-astra-pro",
    name: "GPT-6.2 Astra Pro",
    provider: "openai",
    providerName: "OpenAI",
    group: "November 2026",
    context: "1M",
    price: "$15.00/M",
    trending: true,
    popular: true,
    speedMs: 1450,
    answers: {
      "9.9 vs 9.11":
        "Mathematically, **9.9 > 9.11** because `9.9 = 9 + 9/10` while `9.11 = 9 + 1/10 + 1/100`.",
      "Car Wash Test":
        "Drive the car. The distance is trivial, but the task requires bringing the vehicle itself.",
      "Strawberry Test":
        "**3**: indices 2, 7, and 8 (0-based) of `strawberry` are `r`.",
      "Poem Riddle":
        "You keep me only once you give me away.\n*(Answer: Your word / a promise)*",
    },
  },
  {
    id: "claude-fable-latest",
    name: "Claude Fable Latest",
    provider: "anthropic",
    providerName: "Anthropic",
    group: "Flagship & Reasoning",
    context: "500K",
    price: "$3.00/M",
    trending: true,
    popular: true,
    speedMs: 1180,
    answers: {
      "9.9 vs 9.11":
        "**9.9 is larger.** Compare digit by digit after the decimal point: `9` tenths vs `1` tenth makes `9.90` larger by `0.79`.",
      "Car Wash Test":
        "**Drive.** Walking makes sense for 50 meters—unless the entire point of the trip is washing the car!",
      "Strawberry Test":
        "There are **3** `r`s in strawberry: `st(r)awbe(r)(r)y`.",
      "Poem Riddle":
        "Lighter than a feather, yet no one can hold me long.\n*(Answer: Your breath)*",
    },
  },
  {
    id: "grok-latest",
    name: "Grok Latest",
    provider: "xai",
    providerName: "xAI",
    group: "Flagship & Reasoning",
    context: "256K",
    price: "$3.00/M",
    popular: true,
    speedMs: 980,
    answers: {
      "9.9 vs 9.11":
        "**9.9** wins easily (`9.90 > 9.11`). Don't let version numbers fool you.",
      "Car Wash Test":
        "Drive the car—unless you enjoy standing in a car wash getting soaked by yourself.",
      "Strawberry Test":
        "**3** r's. Checked twice!",
      "Poem Riddle":
        "I have keys that open no locks and space without any room.\n*(Answer: A keyboard)*",
    },
  },
  {
    id: "muse-wonder",
    name: "Muse Wonder",
    provider: "meta",
    providerName: "Meta",
    group: "Flagship & Reasoning",
    context: "128K",
    price: "Free",
    free: true,
    speedMs: 780,
    answers: {
      "9.9 vs 9.11":
        "**9.9** is larger than 9.11 by `0.79`.",
      "Car Wash Test":
        "Drive your car to the car wash so it can actually be washed.",
      "Strawberry Test":
        "There are **3** r's in strawberry.",
      "Poem Riddle":
        "The more of it there is, the less you see.\n*(Answer: Darkness)*",
    },
  },
  {
    id: "deepseek-r2",
    name: "DeepSeek R2",
    provider: "deepseek",
    providerName: "DeepSeek",
    group: "Flagship & Reasoning",
    context: "128K",
    price: "$0.55/M",
    popular: true,
    speedMs: 1260,
    answers: {
      "9.9 vs 9.11":
        "**9.9** is larger (`9.90 - 9.11 = 0.79 > 0`).",
      "Car Wash Test":
        "**Drive.** The car wash requires the car to be present.",
      "Strawberry Test":
        "Counting carefully: `s t r a w b e r r y` → **3**.",
      "Poem Riddle":
        "What has hands yet cannot clap?\n*(Answer: A clock)*",
    },
  },
];

export interface PresetPack {
  id: string;
  title: string;
  modelIds: string[];
  providers: ORProvider[];
}

export const PRESET_PACKS: PresetPack[] = [
  {
    id: "flagship",
    title: "Flagship models",
    modelIds: ["gemini-4-neon", "claude-fable-latest", "grok-latest", "gpt-6.2-sol", "muse-wonder"],
    providers: ["google", "anthropic", "xai", "openai", "meta"],
  },
  {
    id: "roleplay",
    title: "Best roleplay models",
    modelIds: ["deepseek-r2", "gemini-4-neon", "pixtral-large-2502"],
    providers: ["deepseek", "google", "mistral"],
  },
  {
    id: "coding",
    title: "Best coding models",
    modelIds: ["claude-fable-latest", "gemini-4-neon", "gpt-6.2-astra-pro"],
    providers: ["anthropic", "google", "openai"],
  },
  {
    id: "reasoning",
    title: "Reasoning models",
    modelIds: ["gemini-4-neon", "deepseek-r2", "grok-latest"],
    providers: ["google", "deepseek", "xai"],
  },
];

export const PROMPT_CARDS = [
  { title: "Car Wash Test", subtitle: "Should you walk or drive..." },
  { title: "9.9 vs 9.11", subtitle: "Which one is larger?" },
  { title: "Strawberry Test", subtitle: "How many r's are in th..." },
  { title: "Poem Riddle", subtitle: "Compose a 12-line po..." },
] as const;
