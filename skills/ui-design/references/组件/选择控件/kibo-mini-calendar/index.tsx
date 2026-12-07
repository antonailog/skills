// 来源：https://www.kibo-ui.com/components/mini-calendar（https://kibo-ui.com/r/mini-calendar.json）｜许可证：MIT（shadcnblocks/kibo）
// 移植说明：复用工程内 @/ui/button，以本地等价 useControllableState 替代未单独安装的 @radix-ui/react-use-controllable-state，补充默认 5 天与受控 7 天 + asChild 导航演示变体。

import { useState } from "react";
import { addDays, format, subDays } from "date-fns";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";
import {
  MiniCalendar,
  MiniCalendarDay,
  MiniCalendarDays,
  MiniCalendarNavigation,
} from "./mini-calendar";

const VARIANTS = [
  { key: "default", label: "默认 5 天" },
  { key: "controlled", label: "受控 7 天" },
  { key: "custom-nav", label: "asChild 导航" },
] as const;

type Variant = (typeof VARIANTS)[number]["key"];

export default function KiboMiniCalendarDemo() {
  const [variant, setVariant] = useState<Variant>("default");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(() =>
    addDays(new Date(), 1),
  );
  const [startDate, setStartDate] = useState<Date | undefined>(() =>
    subDays(new Date(), 1),
  );

  const handleJumpToday = () => {
    const today = new Date();
    setStartDate(subDays(today, 1));
    setSelectedDate(today);
  };

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      {variant === "default" && (
        <div className="flex flex-col items-center gap-3">
          <MiniCalendar>
            <MiniCalendarNavigation direction="prev" aria-label="Previous days" />
            <MiniCalendarDays>
              {(date) => (
                <MiniCalendarDay date={date} key={date.toISOString()} />
              )}
            </MiniCalendarDays>
            <MiniCalendarNavigation direction="next" aria-label="Next days" />
          </MiniCalendar>
          <p className="text-xs text-muted-foreground">
            今日默认浅底高亮，点选切换主色态，左右箭头按 5 天翻页
          </p>
        </div>
      )}

      {variant === "controlled" && (
        <div className="flex flex-col items-center gap-3">
          <MiniCalendar
            days={7}
            value={selectedDate}
            onValueChange={setSelectedDate}
            startDate={startDate}
            onStartDateChange={setStartDate}
          >
            <MiniCalendarNavigation direction="prev" aria-label="Previous week" />
            <MiniCalendarDays>
              {(date) => (
                <MiniCalendarDay date={date} key={date.toISOString()} />
              )}
            </MiniCalendarDays>
            <MiniCalendarNavigation direction="next" aria-label="Next week" />
          </MiniCalendar>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span>
              Selected:{" "}
              <span className="font-medium text-foreground">
                {selectedDate
                  ? format(selectedDate, "EEE, MMM d, yyyy")
                  : "None"}
              </span>
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={handleJumpToday}
            >
              Today
            </Button>
          </div>
        </div>
      )}

      {variant === "custom-nav" && (
        <div className="flex flex-col items-center gap-3">
          <MiniCalendar days={5} defaultValue={addDays(new Date(), 2)}>
            <MiniCalendarNavigation asChild direction="prev">
              <Button size="icon-sm" variant="outline" aria-label="Previous 5 days">
                <ArrowLeftIcon className="size-4" />
              </Button>
            </MiniCalendarNavigation>
            <MiniCalendarDays>
              {(date) => (
                <MiniCalendarDay date={date} key={date.toISOString()} />
              )}
            </MiniCalendarDays>
            <MiniCalendarNavigation asChild direction="next">
              <Button size="icon-sm" variant="outline" aria-label="Next 5 days">
                <ArrowRightIcon className="size-4" />
              </Button>
            </MiniCalendarNavigation>
          </MiniCalendar>
          <p className="text-xs text-muted-foreground">
            通过 asChild 注入自定义 outline 导航按钮
          </p>
        </div>
      )}
    </div>
  );
}
