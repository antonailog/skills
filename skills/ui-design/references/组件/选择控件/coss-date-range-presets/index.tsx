// 来源：https://coss.com/ui/r/calendar.json、p-date-picker-9.json、p-calendar-21.json（演示页 https://coss.com/ui/docs/components/date-picker）| 许可证：MIT（cosscom/ui）
// 移植说明：完整保留 Coss UI Calendar 与两份官方配方（快捷预设侧栏 p-calendar-21 与双月范围弹窗 p-date-picker-9），通过 VariantTabs 切换，Popover 设为非模态并 portal 进 Demo 容器。

"use client";

import type { DateRange } from "@daypicker/react";
import {
  endOfMonth,
  endOfYear,
  format,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
  subYears,
} from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import { Calendar } from "./calendar";
import { Popover, PopoverPopup, PopoverTrigger } from "./popover";

const VARIANTS = [
  { key: "presets", label: "快捷预设侧栏（p-calendar-21）" },
  { key: "dual", label: "双月范围弹窗（p-date-picker-9）" },
] as const;

type VariantKey = (typeof VARIANTS)[number]["key"];

function PresetsRangeCalendar() {
  const {
    today,
    yesterday,
    last7Days,
    last30Days,
    monthToDate,
    lastMonth,
    yearToDate,
    lastYear,
  } = useMemo(() => {
    const now = new Date();
    return {
      today: now,
      yesterday: { from: subDays(now, 1), to: subDays(now, 1) },
      last7Days: { from: subDays(now, 6), to: now },
      last30Days: { from: subDays(now, 29), to: now },
      monthToDate: { from: startOfMonth(now), to: now },
      lastMonth: {
        from: startOfMonth(subMonths(now, 1)),
        to: endOfMonth(subMonths(now, 1)),
      },
      yearToDate: { from: startOfYear(now), to: now },
      lastYear: {
        from: startOfYear(subYears(now, 1)),
        to: endOfYear(subYears(now, 1)),
      },
    };
  }, []);

  const [month, setMonth] = useState(today);
  const [date, setDate] = useState<DateRange | undefined>(last7Days);

  return (
    <div className="rounded-xl border bg-card p-3 shadow-xs">
      <div className="flex max-sm:flex-col">
        <div className="relative py-1 ps-1 max-sm:order-1 max-sm:border-t">
          <div className="flex h-full flex-col sm:border-e sm:pe-3">
            <Button
              className="w-full justify-start"
              onClick={() => {
                setDate({ from: today, to: today });
                setMonth(today);
              }}
              size="sm"
              variant="ghost"
            >
              Today
            </Button>
            <Button
              className="w-full justify-start"
              onClick={() => {
                setDate(yesterday);
                setMonth(yesterday.to);
              }}
              size="sm"
              variant="ghost"
            >
              Yesterday
            </Button>
            <Button
              className="w-full justify-start"
              onClick={() => {
                setDate(last7Days);
                setMonth(last7Days.to);
              }}
              size="sm"
              variant="ghost"
            >
              Last 7 days
            </Button>
            <Button
              className="w-full justify-start"
              onClick={() => {
                setDate(last30Days);
                setMonth(last30Days.to);
              }}
              size="sm"
              variant="ghost"
            >
              Last 30 days
            </Button>
            <Button
              className="w-full justify-start"
              onClick={() => {
                setDate(monthToDate);
                setMonth(monthToDate.to);
              }}
              size="sm"
              variant="ghost"
            >
              Month to date
            </Button>
            <Button
              className="w-full justify-start"
              onClick={() => {
                setDate(lastMonth);
                setMonth(lastMonth.to);
              }}
              size="sm"
              variant="ghost"
            >
              Last month
            </Button>
            <Button
              className="w-full justify-start"
              onClick={() => {
                setDate(yearToDate);
                setMonth(yearToDate.to);
              }}
              size="sm"
              variant="ghost"
            >
              Year to date
            </Button>
            <Button
              className="w-full justify-start"
              onClick={() => {
                setDate(lastYear);
                setMonth(lastYear.to);
              }}
              size="sm"
              variant="ghost"
            >
              Last year
            </Button>
          </div>
        </div>
        <Calendar
          className="max-sm:pb-3 sm:ps-5"
          disabled={[{ after: today }]}
          mode="range"
          month={month}
          onMonthChange={setMonth}
          onSelect={(newDate) => {
            if (newDate) {
              setDate(newDate);
            }
          }}
          selected={date}
        />
      </div>
    </div>
  );
}

function DualMonthRangePopover() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [date, setDate] = useState<DateRange | undefined>(() => {
    const now = new Date();
    return { from: subDays(now, 4), to: now };
  });

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-[380px] w-full flex-col items-center justify-start pt-2"
    >
      <div className="w-full max-w-xs">
        <Popover>
          <PopoverTrigger
            render={<Button className="w-full justify-start" variant="outline" />}
          >
            <CalendarIcon aria-hidden="true" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y")} - {format(date.to, "LLL dd, y")}
                </>
              ) : (
                format(date.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date range</span>
            )}
          </PopoverTrigger>
          <PopoverPopup container={containerRef} align="center">
            <Calendar
              className="[--cell-size:--spacing(8)]"
              defaultMonth={date?.from}
              mode="range"
              numberOfMonths={2}
              onSelect={setDate}
              selected={date}
            />
          </PopoverPopup>
        </Popover>
      </div>
    </div>
  );
}

export default function CossDateRangePresetsDemo() {
  const [variant, setVariant] = useState<VariantKey>("presets");

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      {variant === "presets" ? <PresetsRangeCalendar /> : <DualMonthRangePopover />}
    </div>
  );
}
