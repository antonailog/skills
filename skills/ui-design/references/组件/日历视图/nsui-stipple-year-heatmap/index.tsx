// Source: https://design.helpmarq.com/components/heatmap-year-stipple | License: MIT (nikolas-sapa/ns-ui)
// Ported into 560px layout mini-app frame with VariantTabs (Engineering / Editorial / Sparse datasets),
// year window selector, monochrome stipple density legend, and loupe ink-settle replay controls.

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  CELL,
  DOT_R,
  MARGIN,
  StippleYear,
  isoDate,
  stippleUnits,
} from "./heatmap-year-stipple";

type DatasetKey = "engineering" | "editorial" | "sparse";

const VARIANTS = [
  { key: "engineering", label: "Engineering" },
  { key: "editorial", label: "Editorial Bursts" },
  { key: "sparse", label: "Sparse Log" },
] as const;

const YEARS = [2026, 2025, 2024] as const;
const LEGEND_DOT_COUNTS = [0, 2, 4, 6, 8] as const;

function seeded(n: number): number {
  let t = (n * 2654435761) >>> 0;
  t ^= t >>> 15;
  t = Math.imul(t, 2246822519) >>> 0;
  t ^= t >>> 13;
  t = Math.imul(t, 3266489917) >>> 0;
  t ^= t >>> 16;
  return (t >>> 0) / 4294967296;
}

function getEndDate(year: number): Date {
  if (year === 2026) return new Date(2026, 10, 24);
  return new Date(year, 11, 31);
}

interface YearSummary {
  values: Record<string, number>;
  total: number;
  activeDays: number;
  longestStreak: number;
  peakIso: string;
  peakValue: number;
  sampleIsos: string[];
  rangeLabel: string;
}

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function buildDataset(dataset: DatasetKey, year: number): YearSummary {
  const end = getEndDate(year);
  const start = new Date(end);
  start.setDate(start.getDate() - 364);

  const seedOffset =
    dataset === "engineering" ? 101 : dataset === "editorial" ? 409 : 733;

  const values: Record<string, number> = {};
  let total = 0;
  let activeDays = 0;
  let streak = 0;
  let longestStreak = 0;
  let peakIso = isoDate(end);
  let peakValue = 0;

  const highDays: string[] = [];
  const midDays: string[] = [];
  const lightDays: string[] = [];

  for (let i = 0; i < 365; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const iso = isoDate(d);
    const dayOfWeek = d.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const r = seeded(year * 131 + i * 17 + seedOffset);
    const r2 = seeded(year * 53 + i * 29 + seedOffset * 3);
    const wave = Math.sin(i / 18 + seedOffset) * 0.25 + 0.5;

    let v = 0;
    if (dataset === "engineering") {
      const score = r * 0.68 + wave * 0.32 - (isWeekend ? 0.24 : 0);
      if (score > 0.77) v = 13 + Math.floor(r2 * 8);
      else if (score > 0.61) v = 7 + Math.floor(r2 * 6);
      else if (score > 0.43) v = 3 + Math.floor(r2 * 4);
      else if (score > 0.27) v = 1 + Math.floor(r2 * 2);
    } else if (dataset === "editorial") {
      const sprint = Math.sin(i / 11 + 1.2) > 0.32;
      if (sprint && r > 0.26) {
        v = 4 + Math.floor(r2 * 14);
      } else if (!sprint && r > 0.72) {
        v = 1 + Math.floor(r2 * 3);
      }
    } else {
      const score = r * 0.8 + wave * 0.2;
      if (score > 0.88) v = 5 + Math.floor(r2 * 4);
      else if (score > 0.74) v = 2 + Math.floor(r2 * 3);
      else if (score > 0.62) v = 1;
    }

    if (v > 0) {
      values[iso] = v;
      total += v;
      activeDays += 1;
      streak += 1;
      if (streak > longestStreak) longestStreak = streak;
      if (v > peakValue) {
        peakValue = v;
        peakIso = iso;
      }
      if (v >= 12) highDays.push(iso);
      else if (v >= 4) midDays.push(iso);
      else lightDays.push(iso);
    } else {
      streak = 0;
    }
  }

  const pickMiddle = (arr: string[]) =>
    arr.length > 0 ? arr[Math.floor(arr.length * 0.65)] : undefined;

  const sampleIsos = [
    peakIso,
    pickMiddle(midDays),
    pickMiddle(lightDays),
    pickMiddle(highDays),
  ].filter((x, idx, all): x is string => Boolean(x) && all.indexOf(x) === idx);

  const rangeLabel = `${SHORT_MONTHS[start.getMonth()]} ${start.getFullYear()} – ${SHORT_MONTHS[end.getMonth()]} ${end.getFullYear()}`;

  return {
    values,
    total,
    activeDays,
    longestStreak,
    peakIso,
    peakValue,
    sampleIsos,
    rangeLabel,
  };
}

function formatIsoShort(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${SHORT_MONTHS[(m ?? 1) - 1]} ${d}`;
}

export default function Demo() {
  const [dataset, setDataset] = useState<DatasetKey>("engineering");
  const [year, setYear] = useState<(typeof YEARS)[number]>(2026);
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);
  const [previewNonce, setPreviewNonce] = useState(0);

  const endDate = useMemo(() => getEndDate(year), [year]);
  const summary = useMemo(() => buildDataset(dataset, year), [dataset, year]);

  const previewIso =
    previewIdx !== null
      ? (summary.sampleIsos[previewIdx % summary.sampleIsos.length] ?? null)
      : null;

  const handleCycleLoupe = () => {
    setPreviewIdx((cur) =>
      cur === null ? 0 : (cur + 1) % Math.max(1, summary.sampleIsos.length),
    );
    setPreviewNonce((n) => n + 1);
  };

  const handleInspectPeak = () => {
    setPreviewIdx(0);
    setPreviewNonce((n) => n + 1);
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-3.5">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-medium tracking-tight text-foreground">
            Stipple Year
          </span>
          <VariantTabs
            items={VARIANTS}
            value={dataset}
            onChange={(v) => {
              setDataset(v);
              setPreviewIdx(null);
            }}
            ariaLabel="Activity distribution dataset"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5">
            {YEARS.map((y) => (
              <Button
                key={y}
                variant={year === y ? "default" : "ghost"}
                size="sm"
                className="h-7 px-2.5 font-mono text-xs tabular-nums"
                onClick={() => {
                  setYear(y);
                  setPreviewIdx(null);
                }}
              >
                {y}
              </Button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="h-7 gap-1.5 font-mono text-xs"
            onClick={handleCycleLoupe}
          >
            <Search className="size-3.5" />
            {previewIso ? "Next day loupe" : "Preview loupe"}
          </Button>
        </div>
      </div>

      {/* Main editorial stage */}
      <div className="flex flex-1 flex-col items-center justify-center overflow-hidden p-6">
        <div className="w-full max-w-[1340px] rounded-xl border bg-card px-7 py-6 shadow-xs">
          {/* Summary header */}
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-base font-semibold tracking-tight text-foreground tabular-nums">
                {summary.total.toLocaleString()} contributions
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {summary.rangeLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-muted-foreground tabular-nums">
              <span>
                Active{" "}
                <strong className="font-medium text-foreground">
                  {summary.activeDays}d
                </strong>
              </span>
              <span>
                Longest streak{" "}
                <strong className="font-medium text-foreground">
                  {summary.longestStreak}d
                </strong>
              </span>
              <button
                type="button"
                onClick={handleInspectPeak}
                className="cursor-pointer rounded border border-border px-2 py-0.5 text-foreground transition-colors hover:bg-muted"
              >
                Peak: {summary.peakValue} on {formatIsoShort(summary.peakIso)}
              </button>
            </div>
          </div>

          {/* Core StippleYear SVG + reserved 4x loupe slot */}
          <div className="overflow-x-auto pb-1">
            <StippleYear
              values={summary.values}
              endDate={endDate}
              previewIso={previewIso}
              previewNonce={previewNonce}
              onUserInteract={() => setPreviewIdx(null)}
            />
          </div>

          {/* Monochrome stipple legend & interaction hint */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3.5 font-mono text-[11px] text-muted-foreground">
            <span>
              Hover any day or focus + Arrow keys to magnify in 4× loupe · Ink
              density replaces color scale
            </span>

            <div
              className="flex items-center gap-1.5"
              aria-label="Stipple density legend from 0 to 8 dots"
            >
              <span>Less</span>
              <div className="flex items-center gap-1">
                {LEGEND_DOT_COUNTS.map((dots) => {
                  const units = stippleUnits(`legend-dots-${dots}`, dots);
                  return (
                    <svg
                      key={dots}
                      width={CELL}
                      height={CELL}
                      viewBox={`0 0 ${CELL} ${CELL}`}
                      aria-hidden="true"
                    >
                      <rect
                        x={0.5}
                        y={0.5}
                        width={CELL - 1}
                        height={CELL - 1}
                        rx={2}
                        fill="transparent"
                        stroke="var(--border)"
                        strokeWidth={0.9}
                        strokeOpacity={0.75}
                      />
                      {units.map((u, idx) => (
                        <circle
                          key={idx}
                          cx={MARGIN + u.x * (CELL - 2 * MARGIN)}
                          cy={MARGIN + u.y * (CELL - 2 * MARGIN)}
                          r={DOT_R}
                          fill="var(--foreground)"
                        />
                      ))}
                    </svg>
                  );
                })}
              </div>
              <span>More</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
