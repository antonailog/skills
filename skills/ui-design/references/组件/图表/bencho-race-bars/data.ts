export type RaceDatasetId = "cap" | "population";

export interface RaceEntity {
  id: string;
  name: string;
  color: string;
  greyColor: string;
}

export interface RaceFrame {
  year: number;
  values: Record<string, number>;
}

export interface RaceDataset {
  id: RaceDatasetId;
  title: string;
  subtitlePrefix: string;
  startYear: number;
  endYear: number;
  entities: RaceEntity[];
  frames: RaceFrame[];
  formatValue: (v: number) => string;
  formatCombined: (v: number) => string;
}

export const MARKET_CAP_DATASET: RaceDataset = {
  id: "cap",
  title: "Market cap",
  subtitlePrefix: "Combined",
  startYear: 2016,
  endYear: 2026,
  entities: [
    { id: "apple", name: "Apple", color: "#2563EB", greyColor: "#18181B" },
    { id: "nvidia", name: "NVIDIA", color: "#14C554", greyColor: "#27272A" },
    { id: "microsoft", name: "Microsoft", color: "#00B4D8", greyColor: "#3F3F46" },
    { id: "google", name: "Alphabet", color: "#FFB703", greyColor: "#52525B" },
    { id: "xai", name: "xAI", color: "#FF2E93", greyColor: "#71717A" },
    { id: "meta", name: "Meta", color: "#8B5CF6", greyColor: "#8A8A94" },
    { id: "tesla", name: "Tesla", color: "#FF3B30", greyColor: "#A1A1AA" },
    { id: "broadcom", name: "Broadcom", color: "#FF851B", greyColor: "#B4B4BC" },
  ],
  frames: [
    {
      year: 2016,
      values: { apple: 0.62, google: 0.54, microsoft: 0.48, meta: 0.33, broadcom: 0.08, nvidia: 0.06, tesla: 0.04, xai: 0.02 },
    },
    {
      year: 2017,
      values: { apple: 0.87, google: 0.73, microsoft: 0.66, meta: 0.51, nvidia: 0.12, broadcom: 0.11, tesla: 0.06, xai: 0.03 },
    },
    {
      year: 2018,
      values: { microsoft: 0.78, apple: 0.75, google: 0.72, meta: 0.38, broadcom: 0.10, nvidia: 0.09, tesla: 0.06, xai: 0.04 },
    },
    {
      year: 2019,
      values: { apple: 1.29, microsoft: 1.20, google: 0.92, meta: 0.59, nvidia: 0.15, broadcom: 0.13, tesla: 0.08, xai: 0.05 },
    },
    {
      year: 2020,
      values: { apple: 2.26, microsoft: 1.68, google: 1.19, meta: 0.78, tesla: 0.67, nvidia: 0.32, broadcom: 0.18, xai: 0.07 },
    },
    {
      year: 2021,
      values: { apple: 2.91, microsoft: 2.52, google: 1.92, tesla: 1.06, meta: 0.94, nvidia: 0.74, broadcom: 0.27, xai: 0.10 },
    },
    {
      year: 2022,
      values: { apple: 2.07, microsoft: 1.79, google: 1.15, tesla: 0.39, nvidia: 0.36, meta: 0.32, broadcom: 0.23, xai: 0.12 },
    },
    {
      year: 2023,
      values: { apple: 2.99, microsoft: 2.79, google: 1.76, nvidia: 1.22, meta: 0.91, tesla: 0.79, broadcom: 0.52, xai: 0.16 },
    },
    {
      year: 2024,
      values: { apple: 3.78, nvidia: 3.36, microsoft: 3.14, google: 2.34, meta: 1.50, tesla: 1.31, broadcom: 1.09, xai: 0.45 },
    },
    {
      year: 2025,
      values: { nvidia: 4.18, apple: 4.12, microsoft: 3.58, google: 2.95, meta: 1.58, broadcom: 1.32, tesla: 1.38, xai: 1.15 },
    },
    {
      year: 2026,
      values: { apple: 4.98, nvidia: 4.50, microsoft: 3.94, google: 3.47, xai: 1.82, meta: 1.56, tesla: 1.42, broadcom: 1.40 },
    },
  ],
  formatValue: (v: number) => (v >= 1 ? `$${v.toFixed(2)}T` : `$${Math.round(v * 1000)}B`),
  formatCombined: (v: number) => `$${v.toFixed(1)}T`,
};

export const POPULATION_DATASET: RaceDataset = {
  id: "population",
  title: "Population",
  subtitlePrefix: "Top 8",
  startYear: 1960,
  endYear: 2026,
  entities: [
    { id: "in", name: "India", color: "#FF851B", greyColor: "#18181B" },
    { id: "cn", name: "China", color: "#FF3B30", greyColor: "#27272A" },
    { id: "us", name: "United States", color: "#2563EB", greyColor: "#3F3F46" },
    { id: "id", name: "Indonesia", color: "#FF2E93", greyColor: "#52525B" },
    { id: "pk", name: "Pakistan", color: "#14C554", greyColor: "#71717A" },
    { id: "ng", name: "Nigeria", color: "#00B4D8", greyColor: "#8A8A94" },
    { id: "br", name: "Brazil", color: "#FFB703", greyColor: "#A1A1AA" },
    { id: "bd", name: "Bangladesh", color: "#8B5CF6", greyColor: "#B4B4BC" },
  ],
  frames: [
    { year: 1960, values: { cn: 667, in: 446, us: 181, id: 88, br: 72, bd: 50, pk: 46, ng: 45 } },
    { year: 1970, values: { cn: 818, in: 555, us: 205, id: 115, br: 95, bd: 67, pk: 59, ng: 56 } },
    { year: 1980, values: { cn: 982, in: 697, us: 227, id: 148, br: 121, bd: 84, pk: 81, ng: 73 } },
    { year: 1990, values: { cn: 1154, in: 870, us: 250, id: 182, br: 150, pk: 115, bd: 107, ng: 95 } },
    { year: 2000, values: { cn: 1264, in: 1059, us: 282, id: 214, br: 176, pk: 154, bd: 129, ng: 123 } },
    { year: 2010, values: { cn: 1348, in: 1241, us: 310, id: 244, br: 196, pk: 194, ng: 161, bd: 148 } },
    { year: 2020, values: { cn: 1425, in: 1396, us: 336, id: 272, pk: 227, br: 213, ng: 208, bd: 167 } },
    { year: 2023, values: { in: 1438, cn: 1422, us: 343, id: 281, pk: 247, ng: 228, br: 211, bd: 171 } },
    { year: 2026, values: { in: 1476, cn: 1412, us: 349, id: 287, pk: 260, ng: 242, br: 213, bd: 176 } },
  ],
  formatValue: (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(2)}B` : `${Math.round(v)}M`),
  formatCombined: (v: number) => `${(v / 1000).toFixed(2)}B`,
};
