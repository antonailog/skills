// 自建仿制：参考 https://shadcnstore.com/blocks/application/calendar，不是原作代码
// 布局类迷你应用框（560px）：顶栏标题与 Jump to today + 7 日打卡/预约条 + 状态/场地组合胶囊筛选 + 按日期分组活动流 + 右侧 Up next / Last four weeks / What you train 统计栏

import { useMemo, useRef, useState } from "react";
import { Calendar, Check, MapPin, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  INITIAL_CLASSES,
  VENUES,
  WEEK_STRIP_DAYS,
  type ClassFormat,
  type ScheduleClass,
  type VenueName,
} from "./data";

type StatusTab = "upcoming" | "past" | "cancelled";

function statusBadgeLabel(status: ScheduleClass["status"]): string {
  switch (status) {
    case "booked":
      return "Booked";
    case "attended":
      return "Attended";
    case "missed":
      return "Missed";
    case "cancelled":
      return "Cancelled";
  }
}

export default function ShadcnstoreAgendaStreakDemo() {
  const [classes, setClasses] = useState<ScheduleClass[]>(INITIAL_CLASSES);
  const [tab, setTab] = useState<StatusTab>("upcoming");
  const [selectedVenues, setSelectedVenues] = useState<VenueName[]>([]);
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);
  const [flashMsg, setFlashMsg] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement | null>(null);
  const groupRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const showFlash = (msg: string) => {
    setFlashMsg(msg);
    window.setTimeout(() => {
      setFlashMsg((curr) => (curr === msg ? null : curr));
    }, 1800);
  };

  // Weekly strip summary
  const weekDayStatuses = useMemo(() => {
    const weekKeys = new Set(WEEK_STRIP_DAYS.map((d) => d.dateKey));
    let attended = 0;
    let booked = 0;
    let missed = 0;

    const byDay = new Map<
      string,
      { attended: number; booked: number; missed: number }
    >();

    for (const c of classes) {
      if (!weekKeys.has(c.dateKey)) continue;
      const entry = byDay.get(c.dateKey) ?? {
        attended: 0,
        booked: 0,
        missed: 0,
      };
      if (c.status === "attended") {
        entry.attended++;
        attended++;
      } else if (c.status === "booked") {
        entry.booked++;
        booked++;
      } else if (c.status === "missed") {
        entry.missed++;
        missed++;
      }
      byDay.set(c.dateKey, entry);
    }

    return { byDay, attended, booked, missed };
  }, [classes]);

  // Filtered list for left feed
  const filteredClasses = useMemo(() => {
    return classes.filter((c) => {
      if (tab === "upcoming" && c.status !== "booked") return false;
      if (tab === "past" && c.status !== "attended" && c.status !== "missed")
        return false;
      if (tab === "cancelled" && c.status !== "cancelled") return false;
      if (selectedVenues.length > 0 && !selectedVenues.includes(c.venue))
        return false;
      if (selectedDayKey && c.dateKey !== selectedDayKey) return false;
      return true;
    });
  }, [classes, tab, selectedVenues, selectedDayKey]);

  // Grouped by dateKey
  const grouped = useMemo(() => {
    const map = new Map<
      string,
      { dateKey: string; dayLabel: string; isToday: boolean; items: ScheduleClass[] }
    >();
    const sorted = [...filteredClasses].sort((a, b) => {
      if (a.dateKey !== b.dateKey) {
        return tab === "past"
          ? a.dateKey.localeCompare(b.dateKey)
          : a.dateKey.localeCompare(b.dateKey);
      }
      return a.startTime.localeCompare(b.startTime);
    });
    for (const item of sorted) {
      const existing = map.get(item.dateKey);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(item.dateKey, {
          dateKey: item.dateKey,
          dayLabel: item.dayLabel,
          isToday: Boolean(item.isToday),
          items: [item],
        });
      }
    }
    return Array.from(map.values());
  }, [filteredClasses, tab]);

  // Right sidebar stats
  const stats = useMemo(() => {
    const upcomingList = classes
      .filter((c) => c.status === "booked")
      .sort((a, b) =>
        a.dateKey !== b.dateKey
          ? a.dateKey.localeCompare(b.dateKey)
          : a.startTime.localeCompare(b.startTime),
      );
    const attendedList = classes.filter((c) => c.status === "attended");
    const missedCount = classes.filter((c) => c.status === "missed").length;
    const totalMinutes = attendedList.reduce((acc, c) => acc + c.durationMin, 0);
    const totalKcal = attendedList.reduce((acc, c) => acc + (c.kcal ?? 0), 0);

    const formatCounts = new Map<ClassFormat, number>();
    for (const c of attendedList) {
      formatCounts.set(c.title, (formatCounts.get(c.title) ?? 0) + 1);
    }
    const formatBars = Array.from(formatCounts.entries()).sort(
      (a, b) => b[1] - a[1],
    );
    const maxFormat = formatBars[0]?.[1] ?? 1;

    return {
      upNext: upcomingList[0] ?? null,
      attendedCount: attendedList.length,
      upcomingCount: upcomingList.length,
      missedCount,
      hoursTrained: (totalMinutes / 60).toFixed(1),
      totalKcal,
      formatBars,
      maxFormat,
    };
  }, [classes]);

  const toggleVenue = (venue: VenueName) => {
    setSelectedVenues((prev) =>
      prev.includes(venue) ? prev.filter((v) => v !== venue) : [...prev, venue],
    );
  };

  const handleDayCardClick = (dateKey: string) => {
    if (selectedDayKey === dateKey) {
      setSelectedDayKey(null);
      return;
    }
    // Switch to matching tab automatically if this day only has past or upcoming classes
    const dayStatus = weekDayStatuses.byDay.get(dateKey);
    if (dayStatus) {
      if (dayStatus.booked > 0) setTab("upcoming");
      else if (dayStatus.attended > 0 || dayStatus.missed > 0) setTab("past");
    }
    setSelectedDayKey(dateKey);
  };

  const handleJumpToToday = () => {
    setTab("upcoming");
    setSelectedVenues([]);
    setSelectedDayKey(null);
    window.requestAnimationFrame(() => {
      const todayEl = groupRefs.current["2026-11-24"];
      if (todayEl) {
        todayEl.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (listRef.current) {
        listRef.current.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  };

  const handleCancel = (id: string) => {
    const target = classes.find((c) => c.id === id);
    setClasses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "cancelled" } : c)),
    );
    if (target) {
      showFlash(`Cancelled ${target.title} (${target.dayLabel})`);
    }
  };

  const handleBookAgain = (item: ScheduleClass) => {
    if (item.status === "cancelled") {
      setClasses((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, status: "booked" } : c)),
      );
      showFlash(`Re-booked ${item.title}`);
    } else {
      const clone: ScheduleClass = {
        ...item,
        id: `c-rebook-${Date.now()}`,
        dateKey: "2026-11-26",
        dayLabel: "Thursday, Nov 26",
        isToday: false,
        status: "booked",
        kcal: undefined,
      };
      setClasses((prev) => [clone, ...prev]);
      showFlash(`Booked ${item.title} for Thursday, Nov 26`);
    }
  };

  const hasActiveFilters = selectedVenues.length > 0 || selectedDayKey !== null;

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      <div className="h-full overflow-y-auto px-6 py-4">
        <div className="mx-auto max-w-[1060px]">
          {/* Top Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                CADENCE STUDIOS
              </p>
              <h2 className="mt-0.5 text-xl font-bold tracking-tight leading-tight">
                Your schedule
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {classes.length} classes across the last four weeks and the next
                two.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {flashMsg && (
                <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
                  {flashMsg}
                </span>
              )}
              <button
                type="button"
                onClick={handleJumpToToday}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-background px-3 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-accent"
              >
                <Calendar className="size-3.5 text-muted-foreground" />
                <span>Jump to today</span>
              </button>
            </div>
          </div>

          {/* 7-Day Week Streak Strip */}
          <div className="mt-3.5 grid grid-cols-7 gap-2">
            {WEEK_STRIP_DAYS.map((day) => {
              const info = weekDayStatuses.byDay.get(day.dateKey);
              const isAttended = Boolean(info && info.attended > 0);
              const isBooked = Boolean(info && info.booked > 0);
              const isSelected = selectedDayKey === day.dateKey;

              return (
                <button
                  key={day.dateKey}
                  type="button"
                  onClick={() => handleDayCardClick(day.dateKey)}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex h-[62px] flex-col items-center justify-center rounded-xl border transition-all",
                    isAttended
                      ? "border-foreground bg-foreground text-background"
                      : isBooked
                        ? "border-[1.5px] border-foreground/85 bg-background text-foreground hover:bg-accent/40"
                        : "border-border bg-muted/20 text-muted-foreground hover:bg-accent/30",
                    isSelected && "ring-2 ring-foreground/35 ring-offset-2 ring-offset-background",
                  )}
                >
                  <span
                    className={cn(
                      "text-[10px] font-medium leading-none",
                      isAttended ? "text-background/75" : "text-muted-foreground",
                    )}
                  >
                    {day.weekdayLetter}
                  </span>
                  <span className="mt-1 text-sm font-bold leading-none tabular-nums">
                    {day.dayNum}
                  </span>
                  <span className="mt-1 flex h-2.5 items-center justify-center">
                    {isAttended ? (
                      <Check className="size-2.5 stroke-[2.5]" />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-2 text-xs text-muted-foreground">
            {weekDayStatuses.attended} attended, {weekDayStatuses.booked} booked,{" "}
            {weekDayStatuses.missed} missed this week.
          </p>

          <div className="my-3.5 border-t" />

          {/* Main 2-column area */}
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_285px]">
            {/* Left: Filters + Grouped Agenda Feed */}
            <div className="min-w-0">
              {/* Row 1: Status Tabs + Result Count */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex overflow-hidden rounded-lg border bg-background divide-x text-xs font-medium">
                  {(
                    [
                      { key: "upcoming", label: "Upcoming" },
                      { key: "past", label: "Past" },
                      { key: "cancelled", label: "Cancelled" },
                    ] as const
                  ).map((item) => {
                    const active = tab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          setTab(item.key);
                          setSelectedDayKey(null);
                        }}
                        className={cn(
                          "px-3 py-1.5 transition-colors",
                          active
                            ? "bg-muted font-semibold text-foreground"
                            : "bg-background text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <span className="text-xs text-muted-foreground tabular-nums">
                  {filteredClasses.length}{" "}
                  {filteredClasses.length === 1 ? "result" : "results"}
                </span>
              </div>

              {/* Row 2: Venue Filter Pills */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {VENUES.map((venue) => {
                  const active = selectedVenues.includes(venue);
                  return (
                    <button
                      key={venue}
                      type="button"
                      onClick={() => toggleVenue(venue)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                        active
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background text-foreground hover:bg-accent",
                      )}
                    >
                      {venue}
                    </button>
                  );
                })}
              </div>

              {/* Active removable filter chips */}
              {hasActiveFilters && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {selectedVenues.map((venue) => (
                    <button
                      key={venue}
                      type="button"
                      onClick={() => toggleVenue(venue)}
                      className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground hover:bg-muted/80"
                    >
                      <span>{venue}</span>
                      <X className="size-3 text-muted-foreground" />
                    </button>
                  ))}
                  {selectedDayKey && (
                    <button
                      type="button"
                      onClick={() => setSelectedDayKey(null)}
                      className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground hover:bg-muted/80"
                    >
                      <span>
                        {WEEK_STRIP_DAYS.find((d) => d.dateKey === selectedDayKey)
                          ?.label ?? selectedDayKey}
                      </span>
                      <X className="size-3 text-muted-foreground" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedVenues([]);
                      setSelectedDayKey(null);
                    }}
                    className="ml-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                  >
                    Clear all
                  </button>
                </div>
              )}

              {/* Grouped Feed Box */}
              <div
                ref={listRef}
                className="mt-3 max-h-[300px] overflow-y-auto rounded-xl border bg-background px-4 py-3.5"
              >
                {grouped.length === 0 ? (
                  <div className="flex h-[180px] flex-col items-center justify-center text-center">
                    <p className="text-sm font-medium text-foreground">
                      No classes match these filters
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Try clearing a venue pill or switching status tabs.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {grouped.map((group) => (
                      <div
                        key={group.dateKey}
                        ref={(el) => {
                          groupRefs.current[group.dateKey] = el;
                        }}
                      >
                        {/* Day Group Header */}
                        <div className="flex items-center justify-between border-b pb-1.5 text-xs">
                          <div>
                            {group.isToday ? (
                              <>
                                <span className="font-semibold text-foreground">
                                  Today
                                </span>
                                <span className="text-muted-foreground">
                                  {" "}
                                  · {group.dayLabel}
                                </span>
                              </>
                            ) : (
                              <span className="font-semibold text-foreground">
                                {group.dayLabel}
                              </span>
                            )}
                          </div>
                          <span className="text-muted-foreground tabular-nums">
                            {group.items.length}{" "}
                            {group.items.length === 1 ? "class" : "classes"}
                          </span>
                        </div>

                        {/* Day Cards with left vertical rail */}
                        <div className="mt-2 space-y-2 border-l-2 border-border/70 pl-2.5">
                          {group.items.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-3 rounded-xl border bg-card px-3.5 py-2.5 transition-colors hover:border-foreground/25"
                            >
                              <div className="flex min-w-0 items-center gap-3.5">
                                {/* Time */}
                                <div className="w-11 shrink-0 leading-tight">
                                  <div className="text-xs font-bold tabular-nums text-foreground">
                                    {item.startTime}
                                  </div>
                                  <div className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
                                    {item.endTime}
                                  </div>
                                </div>

                                {/* Class Details */}
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-xs font-semibold text-foreground">
                                      {item.title}
                                    </span>
                                    <span className="text-[11px] text-muted-foreground">
                                      {item.durationMin} min
                                    </span>
                                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-foreground/80">
                                      {statusBadgeLabel(item.status)}
                                    </span>
                                  </div>

                                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                                    <span className="inline-flex items-center gap-1.5">
                                      <span
                                        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full text-[8px] font-semibold text-white"
                                        style={{
                                          backgroundColor: item.instructor.bg,
                                        }}
                                      >
                                        {item.instructor.initials}
                                      </span>
                                      <span>{item.instructor.name}</span>
                                    </span>

                                    <span className="inline-flex items-center gap-1">
                                      <MapPin className="size-3 shrink-0" />
                                      <span>
                                        {item.venue} · {item.studio}
                                      </span>
                                    </span>

                                    {item.kcal !== undefined && (
                                      <span className="tabular-nums">
                                        {item.kcal} kcal
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Action Button */}
                              <div className="shrink-0">
                                {item.status === "booked" ? (
                                  <button
                                    type="button"
                                    onClick={() => handleCancel(item.id)}
                                    className="rounded-lg border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                                  >
                                    Cancel
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleBookAgain(item)}
                                    className="rounded-lg px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                                  >
                                    Book again
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar: Up next + Last four weeks + What you train */}
            <div className="space-y-3">
              {/* Up next */}
              <div className="rounded-xl border bg-card p-4">
                <h3 className="text-xs font-semibold text-foreground">Up next</h3>
                {stats.upNext ? (
                  <>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {stats.upNext.dayLabel}
                    </p>
                    <div className="mt-2.5 flex items-baseline gap-2">
                      <span className="text-xl font-bold tracking-tight tabular-nums text-foreground">
                        {stats.upNext.startTime}
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {stats.upNext.title}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center gap-2 text-xs text-muted-foreground">
                      <span
                        className="inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white"
                        style={{ backgroundColor: stats.upNext.instructor.bg }}
                      >
                        {stats.upNext.instructor.initials}
                      </span>
                      <span>{stats.upNext.instructor.name}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />
                      <span>
                        {stats.upNext.venue} · {stats.upNext.studio}
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="mt-2 text-xs text-muted-foreground">
                    No upcoming classes booked.
                  </p>
                )}
              </div>

              {/* Last four weeks */}
              <div className="rounded-xl border bg-card p-4">
                <h3 className="text-xs font-semibold text-foreground">
                  Last four weeks
                </h3>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Counted from the classes below.
                </p>

                <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
                  <div>
                    <div className="text-[11px] text-muted-foreground">
                      Attended
                    </div>
                    <div className="text-lg font-bold tabular-nums text-foreground">
                      {stats.attendedCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-muted-foreground">
                      Hours trained
                    </div>
                    <div className="text-lg font-bold tabular-nums text-foreground">
                      {stats.hoursTrained}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-muted-foreground">
                      Upcoming
                    </div>
                    <div className="text-lg font-bold tabular-nums text-foreground">
                      {stats.upcomingCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-muted-foreground">
                      Missed
                    </div>
                    <div className="text-lg font-bold tabular-nums text-foreground">
                      {stats.missedCount}
                    </div>
                  </div>
                </div>

                <div className="mt-3 border-t pt-2.5 text-[11px] text-muted-foreground tabular-nums">
                  {stats.totalKcal.toLocaleString()} kcal across finished classes.
                </div>
              </div>

              {/* What you train */}
              <div className="rounded-xl border bg-card p-4">
                <h3 className="text-xs font-semibold text-foreground">
                  What you train
                </h3>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Formats you actually turn up for.
                </p>

                <div className="mt-3 space-y-2">
                  {stats.formatBars.map(([format, count]) => (
                    <div key={format}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">
                          {format}
                        </span>
                        <span className="tabular-nums text-muted-foreground">
                          {count}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-foreground transition-all"
                          style={{
                            width: `${Math.round((count / stats.maxFormat) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
