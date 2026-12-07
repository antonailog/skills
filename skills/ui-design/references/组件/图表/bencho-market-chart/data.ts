export type Timeframe = "1D" | "1W" | "1M" | "All";

export interface MarketOutcome {
  id: string;
  label: string;
  color: string;
}

export interface MarketPoint {
  label: string;
  values: number[]; // percentages summing to 100
}

export interface MarketDataset {
  startLabel: string;
  endLabel: string;
  volumeM: number;
  points: MarketPoint[];
}

export const OUTCOMES_2: MarketOutcome[] = [
  { id: "by-dec-31", label: "By Dec 31", color: "#38BDF8" },
  { id: "later", label: "Later", color: "#F44398" },
];

export const OUTCOMES_3: MarketOutcome[] = [
  { id: "by-sep-30", label: "By Sep 30", color: "#38BDF8" },
  { id: "by-dec-31", label: "By Dec 31", color: "#F44398" },
  { id: "2027-plus", label: "2027 or later", color: "#A855F7" },
];

// Deterministic realistic prediction-market walk for 1M (2 outcomes) matching reference shape & ending at 74% / 26%
const SERIES_1M_A = [
  56, 61, 63, 55, 48, 44, 41, 45, 46, 47,
  35, 36, 37, 36, 33, 32, 31, 30, 35, 32,
  32, 34, 35, 32, 26, 26, 28, 30, 33, 25,
  30, 32, 36, 30, 29, 29, 29, 36, 33, 37,
  38, 36, 47, 42, 41, 46, 50, 48, 44, 38,
  34, 37, 31, 34, 42, 33, 28, 35, 35, 42,
  38, 31, 35, 40, 38, 46, 44, 43, 45, 47,
  50, 62, 74,
];

const SERIES_1D_A = [
  66, 65, 67, 66, 64, 65, 68, 67, 69, 71,
  70, 68, 69, 72, 71, 70, 68, 69, 71, 73,
  72, 71, 74, 73, 72, 75, 74, 73, 72, 73,
  75, 74, 73, 74, 75, 74, 74,
];

const SERIES_1W_A = [
  44, 47, 46, 49, 52, 50, 48, 45, 46, 51,
  53, 55, 52, 50, 54, 57, 56, 59, 58, 55,
  57, 61, 63, 60, 62, 65, 64, 61, 63, 66,
  65, 68, 67, 69, 68, 70, 69, 71, 70, 72,
  71, 73, 72, 75, 74,
];

const SERIES_ALL_A = [
  28, 31, 35, 33, 29, 26, 30, 34, 38, 36,
  41, 45, 43, 39, 42, 47, 51, 48, 53, 56,
  52, 49, 44, 46, 50, 47, 43, 40, 36, 38,
  42, 39, 34, 31, 35, 33, 29, 32, 37, 41,
  45, 42, 47, 50, 46, 41, 38, 42, 45, 48,
  52, 56, 53, 58, 61, 59, 63, 66, 64, 68,
  70, 69, 72, 74,
];

function makeDateLabels(count: number, timeframe: Timeframe): string[] {
  const out: string[] = [];
  if (timeframe === "1D") {
    for (let i = 0; i < count; i++) {
      const hour = Math.floor((i / (count - 1)) * 23);
      const min = Math.round((((i / (count - 1)) * 23) % 1) * 60);
      const hh = String(hour).padStart(2, "0");
      const mm = String(Math.floor(min / 15) * 15).padStart(2, "0");
      out.push(i === count - 1 ? "Now" : `Today ${hh}:${mm}`);
    }
    return out;
  }
  if (timeframe === "1W") {
    const days = ["Oct 28", "Oct 29", "Oct 30", "Oct 31", "Nov 1", "Nov 2", "Nov 3", "Now"];
    for (let i = 0; i < count; i++) {
      const pos = (i / (count - 1)) * (days.length - 1);
      const d = days[Math.floor(pos)];
      out.push(i === count - 1 ? "Now" : d);
    }
    return out;
  }
  if (timeframe === "1M") {
    const start = new Date(2026, 9, 4); // Oct 4
    for (let i = 0; i < count; i++) {
      if (i === count - 1) {
        out.push("Now");
      } else {
        const dt = new Date(start.getTime() + (i / (count - 1)) * 30 * 86400_000);
        const m = dt.toLocaleString("en-US", { month: "short" });
        out.push(`${m} ${dt.getDate()}`);
      }
    }
    return out;
  }
  const start = new Date(2026, 0, 1); // Jan 1
  for (let i = 0; i < count; i++) {
    if (i === count - 1) {
      out.push("Now");
    } else {
      const dt = new Date(start.getTime() + (i / (count - 1)) * 307 * 86400_000);
      const m = dt.toLocaleString("en-US", { month: "short" });
      out.push(`${m} ${dt.getDate()}`);
    }
  }
  return out;
}

function buildTwoOutcome(seriesA: number[], timeframe: Timeframe, startLabel: string, volumeM: number): MarketDataset {
  const labels = makeDateLabels(seriesA.length, timeframe);
  return {
    startLabel,
    endLabel: "Now",
    volumeM,
    points: seriesA.map((a, i) => ({
      label: labels[i],
      values: [a, 100 - a],
    })),
  };
}

function buildThreeOutcome(seriesA: number[], timeframe: Timeframe, startLabel: string, volumeM: number): MarketDataset {
  const labels = makeDateLabels(seriesA.length, timeframe);
  return {
    startLabel,
    endLabel: "Now",
    volumeM,
    points: seriesA.map((raw, i) => {
      const wave = Math.round(Math.sin(i * 0.27) * 6 + Math.cos(i * 0.14) * 4);
      const a = Math.max(12, Math.min(62, Math.round(raw * 0.68) + Math.round(wave * 0.4)));
      const b = Math.max(14, Math.min(58, Math.round((100 - raw) * 0.56) + 12 - Math.round(wave * 0.5)));
      const c = Math.max(6, 100 - a - b);
      const sum = a + b + c;
      return {
        label: labels[i],
        values: [a, b, 100 - a - b + (100 - sum)],
      };
    }),
  };
}

export const DATASETS_2: Record<Timeframe, MarketDataset> = {
  "1D": buildTwoOutcome(SERIES_1D_A, "1D", "24h ago", 12.4),
  "1W": buildTwoOutcome(SERIES_1W_A, "1W", "Oct 28", 12.4),
  "1M": buildTwoOutcome(SERIES_1M_A, "1M", "Oct 4", 12.4),
  All: buildTwoOutcome(SERIES_ALL_A, "All", "Jan 1", 12.4),
};

export const DATASETS_3: Record<Timeframe, MarketDataset> = {
  "1D": buildThreeOutcome(SERIES_1D_A, "1D", "24h ago", 18.6),
  "1W": buildThreeOutcome(SERIES_1W_A, "1W", "Oct 28", 18.6),
  "1M": buildThreeOutcome(SERIES_1M_A, "1M", "Oct 4", 18.6),
  All: buildThreeOutcome(SERIES_ALL_A, "All", "Jan 1", 18.6),
};
