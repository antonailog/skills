// Source: https://www.kibo-ui.com/components/contribution-graph | License: MIT (shadcnblocks/kibo)
// Ported into 560px mini-app frame with VariantTabs (Default monochrome, GitHub Green, Rounded Dots), deterministic annual activity generator, year selector, Tooltip hover, and click-to-inspect readout.

import { useMemo, useState } from "react";
import { eachDayOfInterval, endOfYear, format, formatISO, parseISO, startOfYear } from "date-fns";
import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";
import {
  type Activity,
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
  ContributionGraphFooter,
  ContributionGraphLegend,
  ContributionGraphTotalCount,
} from "./contribution-graph";

type ThemeVariant = "default" | "github" | "dots";

const VARIANTS = [
  { key: "default", label: "Default" },
  { key: "github", label: "GitHub Green" },
  { key: "dots", label: "Rounded Dots" },
] as const;

const YEARS = [2026, 2025, 2024] as const;

function seeded(n: number): number {
  let t = (n * 2654435761) >>> 0;
  t ^= t >>> 15;
  t = Math.imul(t, 2246822519) >>> 0;
  t ^= t >>> 13;
  t = Math.imul(t, 3266489917) >>> 0;
  t ^= t >>> 16;
  return (t >>> 0) / 4294967296;
}

function generateYearData(year: number): Activity[] {
  const days = eachDayOfInterval({
    start: startOfYear(new Date(year, 0, 1)),
    end: endOfYear(new Date(year, 0, 1)),
  });

  return days.map((date, idx) => {
    const r = seeded(year * 1000 + idx + 17);
    const wave = Math.sin(idx / 19) * 0.22 + 0.5;
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const score = r * 0.72 + wave * 0.28 - (isWeekend ? 0.18 : 0);

    let count = 0;
    let level = 0;
    if (score > 0.78) {
      count = 11 + Math.floor(seeded(idx * 31 + year) * 9);
      level = 4;
    } else if (score > 0.62) {
      count = 7 + Math.floor(seeded(idx * 19 + year) * 4);
      level = 3;
    } else if (score > 0.46) {
      count = 3 + Math.floor(seeded(idx * 13 + year) * 4);
      level = 2;
    } else if (score > 0.3) {
      count = 1 + Math.floor(seeded(idx * 7 + year) * 2);
      level = 1;
    }

    return {
      date: formatISO(date, { representation: "date" }),
      count,
      level,
    };
  });
}

const GITHUB_LEVEL_CLASSES = cn(
  'data-[level="0"]:fill-[#ebedf0] dark:data-[level="0"]:fill-[#161b22]',
  'data-[level="1"]:fill-[#9be9a8] dark:data-[level="1"]:fill-[#0e4429]',
  'data-[level="2"]:fill-[#40c463] dark:data-[level="2"]:fill-[#006d32]',
  'data-[level="3"]:fill-[#30a14e] dark:data-[level="3"]:fill-[#26a641]',
  'data-[level="4"]:fill-[#216e39] dark:data-[level="4"]:fill-[#39d353]',
);

const DOTS_LEVEL_CLASSES = cn(
  'data-[level="0"]:fill-muted',
  'data-[level="1"]:fill-violet-500/25',
  'data-[level="2"]:fill-violet-500/50',
  'data-[level="3"]:fill-violet-500/75',
  'data-[level="4"]:fill-violet-500',
);

export default function Demo() {
  const [variant, setVariant] = useState<ThemeVariant>("default");
  const [year, setYear] = useState<number>(2026);
  const [selected, setSelected] = useState<Activity | null>(null);

  const data = useMemo(() => generateYearData(year), [year]);

  const activeLevelClass =
    variant === "github"
      ? GITHUB_LEVEL_CLASSES
      : variant === "dots"
        ? DOTS_LEVEL_CLASSES
        : undefined;

  const blockRadius = variant === "dots" ? 6 : 2;
  const blockSize = 13;
  const blockMargin = 4;

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-3.5">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Contribution Activity</span>
          <VariantTabs
            items={VARIANTS}
            value={variant}
            onChange={(v) => setVariant(v)}
            ariaLabel="Contribution graph theme"
          />
        </div>
        <div className="flex items-center gap-1">
          {YEARS.map((y) => (
            <Button
              key={y}
              variant={year === y ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs tabular-nums"
              onClick={() => {
                setYear(y);
                setSelected(null);
              }}
            >
              {y}
            </Button>
          ))}
        </div>
      </div>

      {/* Main stage */}
      <div className="flex flex-1 flex-col items-center justify-center overflow-x-auto p-6">
        <div className="bg-card w-fit max-w-full rounded-xl border p-6 shadow-xs">
          <ContributionGraph
            data={data}
            blockSize={blockSize}
            blockMargin={blockMargin}
            blockRadius={blockRadius}
            fontSize={12}
          >
            <ContributionGraphCalendar>
              {({ activity, dayIndex, weekIndex }) => (
                <Tooltip key={activity.date}>
                  <TooltipTrigger asChild>
                    <ContributionGraphBlock
                      activity={activity}
                      dayIndex={dayIndex}
                      weekIndex={weekIndex}
                      onClick={() => setSelected(activity)}
                      className={cn(
                        "cursor-pointer transition-opacity hover:opacity-80",
                        selected?.date === activity.date &&
                          "stroke-foreground stroke-[1.5px]",
                        activeLevelClass,
                      )}
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-semibold">
                      {format(parseISO(activity.date), "MMM d, yyyy")}
                    </p>
                    <p className="opacity-80">
                      {activity.count}{" "}
                      {activity.count === 1 ? "contribution" : "contributions"}
                    </p>
                  </TooltipContent>
                </Tooltip>
              )}
            </ContributionGraphCalendar>

            <ContributionGraphFooter className="mt-2 items-center text-xs">
              <ContributionGraphTotalCount>
                {({ totalCount, year: activeYear }) => (
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">
                      {totalCount.toLocaleString()} contributions in{" "}
                      {activeYear}
                    </span>
                    <Badge variant="secondary" className="text-[11px]">
                      52 weeks
                    </Badge>
                  </div>
                )}
              </ContributionGraphTotalCount>

              <ContributionGraphLegend>
                {({ level }) => (
                  <svg height={blockSize} width={blockSize}>
                    <title>{`Level ${level}`}</title>
                    <rect
                      className={cn(
                        "stroke-border stroke-[1px]",
                        !activeLevelClass && 'data-[level="0"]:fill-muted',
                        !activeLevelClass &&
                          'data-[level="1"]:fill-muted-foreground/20',
                        !activeLevelClass &&
                          'data-[level="2"]:fill-muted-foreground/40',
                        !activeLevelClass &&
                          'data-[level="3"]:fill-muted-foreground/60',
                        !activeLevelClass &&
                          'data-[level="4"]:fill-muted-foreground/80',
                        activeLevelClass,
                      )}
                      data-level={level}
                      height={blockSize}
                      rx={blockRadius}
                      ry={blockRadius}
                      width={blockSize}
                    />
                  </svg>
                )}
              </ContributionGraphLegend>
            </ContributionGraphFooter>
          </ContributionGraph>

          {/* Selected day detail strip */}
          <div className="text-muted-foreground mt-4 flex items-center justify-between border-t pt-3 text-xs">
            {selected ? (
              <span>
                Selected:{" "}
                <strong className="text-foreground font-medium">
                  {format(parseISO(selected.date), "EEEE, MMMM d, yyyy")}
                </strong>{" "}
                — {selected.count}{" "}
                {selected.count === 1 ? "contribution" : "contributions"} (Level{" "}
                {selected.level})
              </span>
            ) : (
              <span>
                Hover any square for tooltip details · Click a day to pin its
                summary
              </span>
            )}
            {selected && (
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-foreground cursor-pointer underline-offset-2 hover:underline"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
