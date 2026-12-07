// 自建仿制：参考 https://www.shadcnblocks.com/block/calendar25，不是原作代码
// 布局类迷你应用框（560px）：顶部 14 天双周日期带（含活动色条与待回复胶囊）+ 左下当日议程流（含红线 Now 标记与头像堆叠）+ 右下倒计时 / Join call / Yes-Maybe-No RSVP 详情栏

import { useMemo, useState } from "react";
import {
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  HelpCircle,
  MapPin,
  Repeat,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ACCENT_STYLES,
  ANCHOR_DATE,
  INITIAL_EVENTS,
  NOW_MINUTES,
  type AgendaEvent,
  type AgendaGuest,
  type RsvpStatus,
} from "./data";

function addDays(base: Date, offset: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + offset);
  return d;
}

const fullDateFmt = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

const shortWeekdayFmt = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
});

function formatDayHeading(offset: number, date: Date): string {
  const formatted = fullDateFmt.format(date);
  if (offset === 0) return `Today · ${formatted}`;
  if (offset === 1) return `Tomorrow · ${formatted}`;
  if (offset === -1) return `Yesterday · ${formatted}`;
  return formatted;
}

function formatDetailTimeLine(event: AgendaEvent, date: Date): string {
  const dayPrefix =
    event.dayOffset === 0
      ? "Today"
      : event.dayOffset === 1
        ? "Tomorrow"
        : fullDateFmt.format(date);
  if (event.allDay) return dayPrefix;
  return `${dayPrefix} · ${event.startLabel}${event.endLabel ? ` – ${event.endLabel}` : ""}`;
}

function formatCountdown(event: AgendaEvent): string {
  if (event.allDay) {
    if (event.dayOffset === 0) return "All day today";
    if (event.dayOffset === 1) return "All day tomorrow";
    if (event.dayOffset > 1) return `All day · in ${event.dayOffset} days`;
    return "Past all-day event";
  }

  const diffMins = event.dayOffset * 24 * 60 + event.startMinutes - NOW_MINUTES;
  if (diffMins < 0) {
    const endDiff = diffMins + event.durationMinutes;
    if (endDiff > 0) return `In progress · ${endDiff}m left`;
    const ago = Math.abs(endDiff);
    if (ago < 60) return `Ended ${ago}m ago`;
    const hrs = Math.floor(ago / 60);
    return `Ended ${hrs}h ago`;
  }
  if (diffMins === 0) return "Starting now";
  if (diffMins < 60) return `Starts in ${diffMins}m`;
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  if (hrs < 48) {
    return mins > 0 ? `Starts in ${hrs}h ${mins}m` : `Starts in ${hrs}h`;
  }
  const days = Math.round(diffMins / (24 * 60));
  return `Starts in ${days} days`;
}

function GuestAvatar({
  guest,
  size = "sm",
  showStatusDot = false,
}: {
  guest: AgendaGuest;
  size?: "xs" | "sm";
  showStatusDot?: boolean;
}) {
  const dotColor =
    guest.status === "organizer" || guest.status === "going"
      ? "bg-emerald-500"
      : guest.status === "declined"
        ? "bg-red-500"
        : "bg-amber-400";

  return (
    <span className="relative inline-flex shrink-0">
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-full font-semibold ring-2 ring-background select-none",
          size === "xs" ? "size-5 text-[9px]" : "size-8 text-[11px]",
        )}
        style={{ backgroundColor: guest.avatarBg, color: guest.avatarFg }}
        title={guest.name}
      >
        {guest.initials}
      </span>
      {showStatusDot && (
        <span
          className={cn(
            "absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-background",
            dotColor,
          )}
        />
      )}
    </span>
  );
}

function guestStatusLabel(status: AgendaGuest["status"]): string {
  switch (status) {
    case "organizer":
      return "Organizer";
    case "going":
      return "Going";
    case "maybe":
      return "Maybe";
    case "declined":
      return "Declined";
    case "pending":
      return "Invited";
  }
}

export default function ShadcnblocksAgendaRsvpDemo() {
  const [events, setEvents] = useState<AgendaEvent[]>(INITIAL_EVENTS);
  const [windowStartOffset, setWindowStartOffset] = useState(0);
  const [selectedDayOffset, setSelectedDayOffset] = useState(0);
  const [selectedEventId, setSelectedEventId] = useState<string>("evt-brand-review");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [joinedId, setJoinedId] = useState<string | null>(null);

  const visibleDays = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const offset = windowStartOffset + i;
        const date = addDays(ANCHOR_DATE, offset);
        const dayOfWeek = date.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        return { offset, date, isWeekend };
      }),
    [windowStartOffset],
  );

  const eventsByDay = useMemo(() => {
    const map = new Map<number, AgendaEvent[]>();
    for (const evt of events) {
      const arr = map.get(evt.dayOffset) ?? [];
      arr.push(evt);
      map.set(evt.dayOffset, arr);
    }
    for (const arr of map.values()) {
      arr.sort((a, b) => a.startMinutes - b.startMinutes);
    }
    return map;
  }, [events]);

  const pendingEvents = useMemo(
    () =>
      events
        .filter((e) => e.rsvp === "pending")
        .sort((a, b) =>
          a.dayOffset !== b.dayOffset
            ? a.dayOffset - b.dayOffset
            : a.startMinutes - b.startMinutes,
        ),
    [events],
  );

  const dayEvents = eventsByDay.get(selectedDayOffset) ?? [];
  const selectedEvent = useMemo(() => {
    const exact = dayEvents.find((e) => e.id === selectedEventId);
    return exact ?? dayEvents[0] ?? null;
  }, [dayEvents, selectedEventId]);

  const selectedDate = useMemo(
    () => addDays(ANCHOR_DATE, selectedDayOffset),
    [selectedDayOffset],
  );

  const handleSelectDay = (offset: number) => {
    setSelectedDayOffset(offset);
    const list = eventsByDay.get(offset) ?? [];
    if (list.length > 0) {
      // Prefer first pending or upcoming event on that day
      const upcoming =
        offset === 0
          ? list.find((e) => !e.allDay && e.startMinutes >= NOW_MINUTES) ?? list[0]
          : list[0];
      setSelectedEventId(upcoming.id);
    } else {
      setSelectedEventId("");
    }
  };

  const handleJumpToPending = () => {
    if (pendingEvents.length === 0) return;
    const currentIdx = pendingEvents.findIndex((e) => e.id === selectedEvent?.id);
    const next = pendingEvents[(currentIdx + 1) % pendingEvents.length];
    if (
      next.dayOffset < windowStartOffset ||
      next.dayOffset >= windowStartOffset + 14
    ) {
      setWindowStartOffset(Math.max(0, next.dayOffset));
    }
    setSelectedDayOffset(next.dayOffset);
    setSelectedEventId(next.id);
  };

  const handleRsvpChange = (eventId: string, nextRsvp: RsvpStatus) => {
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id !== eventId) return evt;
        const nextGuestStatus: AgendaGuest["status"] =
          nextRsvp === "yes"
            ? "going"
            : nextRsvp === "maybe"
              ? "maybe"
              : nextRsvp === "no"
                ? "declined"
                : "pending";
        const hasSelf = evt.guests.some((g) => g.isSelf);
        const updatedGuests = hasSelf
          ? evt.guests.map((g) =>
              g.isSelf ? { ...g, status: nextGuestStatus } : g,
            )
          : evt.guests;
        return { ...evt, rsvp: nextRsvp, guests: updatedGuests };
      }),
    );
  };

  const handleCopyLink = (event: AgendaEvent) => {
    if (event.meetingUrl && typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(event.meetingUrl).catch(() => {});
    }
    setCopiedId(event.id);
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === event.id ? null : curr));
    }, 1400);
  };

  const handleJoinCall = (event: AgendaEvent) => {
    setJoinedId(event.id);
    window.setTimeout(() => {
      setJoinedId((curr) => (curr === event.id ? null : curr));
    }, 1600);
  };

  // Compute Now divider insertion index on Today
  const nowInsertIndex = useMemo(() => {
    if (selectedDayOffset !== 0 || dayEvents.length === 0) return -1;
    const idx = dayEvents.findIndex(
      (e) => !e.allDay && e.startMinutes >= NOW_MINUTES,
    );
    return idx === -1 ? dayEvents.length : idx;
  }, [selectedDayOffset, dayEvents]);

  const detailGoingCount = useMemo(() => {
    if (!selectedEvent) return 0;
    return selectedEvent.guests.filter(
      (g) => g.status === "going" || g.status === "organizer",
    ).length;
  }, [selectedEvent]);

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      {/* Top Header & 14-day Strip */}
      <div className="shrink-0 border-b px-5 pt-3.5 pb-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-muted-foreground">
              {fullDateFmt.format(ANCHOR_DATE)}
            </p>
            <h2 className="text-lg font-bold tracking-tight leading-tight">
              Agenda
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {pendingEvents.length > 0 ? (
              <button
                type="button"
                onClick={handleJumpToPending}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-[#fef6e4] px-3 py-1 text-xs font-medium text-amber-950 transition-colors hover:bg-amber-100/90 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-200 dark:hover:bg-amber-950"
              >
                <Bell className="size-3.5 text-amber-700 dark:text-amber-300" />
                <span>
                  {pendingEvents.length}{" "}
                  {pendingEvents.length === 1 ? "invite needs" : "invites need"} a
                  reply
                </span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                <Check className="size-3.5" />
                All invites replied
              </span>
            )}

            {windowStartOffset !== 0 && (
              <button
                type="button"
                onClick={() => {
                  setWindowStartOffset(0);
                  handleSelectDay(0);
                }}
                className="rounded-md border px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                Today
              </button>
            )}

            <div className="flex items-center gap-0.5">
              <button
                type="button"
                aria-label="Previous week"
                onClick={() => setWindowStartOffset((w) => w - 7)}
                className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Next week"
                onClick={() => setWindowStartOffset((w) => w + 7)}
                className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 14-day horizontal strip */}
        <div className="mt-2.5 grid grid-cols-7 gap-1.5 sm:grid-cols-14">
          {visibleDays.map(({ offset, date, isWeekend }) => {
            const isToday = offset === 0;
            const isSelected = offset === selectedDayOffset;
            const list = eventsByDay.get(offset) ?? [];
            const hasAllDay = list.some((e) => e.allDay);

            return (
              <button
                key={offset}
                type="button"
                onClick={() => handleSelectDay(offset)}
                aria-pressed={isSelected}
                className={cn(
                  "flex h-[62px] flex-col justify-between rounded-xl border px-2 py-1.5 text-left transition-all",
                  isSelected
                    ? "border-foreground bg-foreground text-background shadow-xs"
                    : cn(
                        "bg-background text-foreground hover:bg-accent/50",
                        isWeekend
                          ? "border-dashed border-border/90"
                          : "border-border/80",
                      ),
                )}
              >
                <div>
                  <div
                    className={cn(
                      "text-[9px] font-semibold uppercase tracking-wider leading-none",
                      isSelected ? "text-background/75" : "text-muted-foreground",
                    )}
                  >
                    {isToday ? "TODAY" : shortWeekdayFmt.format(date).toUpperCase()}
                  </div>
                  <div className="mt-1 text-base font-bold leading-none tabular-nums">
                    {date.getDate()}
                  </div>
                </div>

                {/* Density / category color bars */}
                <div className="flex items-center gap-1 min-h-[4px]">
                  {hasAllDay ? (
                    <span
                      className={cn(
                        "h-[3.5px] w-full rounded-full",
                        ACCENT_STYLES[list[0].accent].strip,
                      )}
                    />
                  ) : (
                    list.slice(0, 3).map((evt) => (
                      <span
                        key={evt.id}
                        className={cn(
                          "h-[3.5px] rounded-full",
                          list.length === 1 ? "w-3" : "w-2.5",
                          ACCENT_STYLES[evt.accent].strip,
                        )}
                      />
                    ))
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Body */}
      <div className="grid min-h-0 flex-1 grid-cols-1 divide-y overflow-hidden md:grid-cols-[1fr_360px] md:divide-x md:divide-y-0">
        {/* Left: Day Event Stream */}
        <div className="overflow-y-auto px-5 py-3.5">
          <div className="mb-2.5 text-xs font-medium text-muted-foreground">
            {formatDayHeading(selectedDayOffset, selectedDate)}
          </div>

          {dayEvents.length === 0 ? (
            <div className="flex h-[260px] flex-col items-center justify-center rounded-xl border border-dashed text-center">
              <CalendarDays className="size-8 text-muted-foreground/40" />
              <p className="mt-2 text-sm font-medium text-foreground">
                No events scheduled
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Select another date in the strip above to view its agenda.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {dayEvents.map((event, idx) => {
                const isSelected = selectedEvent?.id === event.id;
                const isPast =
                  selectedDayOffset === 0 &&
                  !event.allDay &&
                  event.startMinutes + event.durationMinutes <= NOW_MINUTES;
                const accent = ACCENT_STYLES[event.accent];

                return (
                  <div key={event.id}>
                    {idx === nowInsertIndex && (
                      <div className="my-2 flex items-center gap-2">
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-red-500">
                          <span className="size-1.5 rounded-full bg-red-500" />
                          Now · 10:05am
                        </span>
                        <div className="h-px flex-1 bg-red-400/50" />
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setSelectedEventId(event.id)}
                      className={cn(
                        "flex w-full items-stretch gap-3 rounded-xl border bg-card px-3.5 py-2.5 text-left transition-all",
                        isSelected
                          ? "border-foreground/55 shadow-xs ring-1 ring-foreground/10"
                          : "border-border/80 hover:border-foreground/25 hover:bg-accent/25",
                        isPast && !isSelected && "opacity-60",
                      )}
                    >
                      {/* Time column */}
                      <div className="flex w-14 shrink-0 flex-col justify-center">
                        <span className="text-xs font-semibold tabular-nums leading-snug text-foreground">
                          {event.startLabel}
                        </span>
                        {event.endLabel && (
                          <span className="text-[11px] tabular-nums leading-snug text-muted-foreground">
                            {event.endLabel}
                          </span>
                        )}
                      </div>

                      {/* Vertical color accent bar */}
                      <div
                        className={cn(
                          "w-[3px] shrink-0 self-stretch rounded-full",
                          accent.bar,
                        )}
                      />

                      {/* Title & Location */}
                      <div className="min-w-0 flex-1 py-0.5">
                        <div className="truncate text-[13px] font-semibold text-foreground">
                          {event.title}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                          {event.isVideo && event.location === "Video call" ? (
                            <Video className="size-3 shrink-0" />
                          ) : (
                            <MapPin className="size-3 shrink-0" />
                          )}
                          <span className="truncate">{event.location}</span>
                        </div>
                      </div>

                      {/* Right: RSVP status + Avatar stack */}
                      <div className="ml-auto flex shrink-0 flex-col items-end justify-between gap-1.5">
                        {event.rsvp === "pending" ? (
                          <span className="rounded-md bg-[#fef2d6] px-2 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                            Reply
                          </span>
                        ) : (
                          <span
                            className={cn(
                              "text-[11px] font-medium",
                              event.rsvp === "no"
                                ? "text-red-500/80 line-through"
                                : "text-muted-foreground",
                            )}
                          >
                            {event.rsvp === "yes"
                              ? "Going"
                              : event.rsvp === "maybe"
                                ? "Maybe"
                                : "Declined"}
                          </span>
                        )}

                        {event.guests.length > 0 && !event.allDay && (
                          <div className="flex -space-x-1.5">
                            {event.guests.slice(0, 3).map((g) => (
                              <GuestAvatar key={g.id} guest={g} size="xs" />
                            ))}
                          </div>
                        )}
                      </div>
                    </button>
                  </div>
                );
              })}

              {nowInsertIndex === dayEvents.length && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-red-500">
                    <span className="size-1.5 rounded-full bg-red-500" />
                    Now · 10:05am
                  </span>
                  <div className="h-px flex-1 bg-red-400/50" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Event Detail & RSVP Panel */}
        <div className="flex min-h-0 flex-col overflow-y-auto bg-background">
          {selectedEvent ? (
            <>
              {/* Tinted Header */}
              <div
                className={cn(
                  "shrink-0 px-5 py-4 transition-colors",
                  ACCENT_STYLES[selectedEvent.accent].headerBg,
                )}
              >
                <p className="text-[11px] font-semibold text-foreground/80">
                  {formatCountdown(selectedEvent)}
                </p>
                <h3 className="mt-1 text-lg font-bold tracking-tight text-foreground">
                  {selectedEvent.title}
                </h3>
                <p className="mt-0.5 text-xs text-foreground/70">
                  {formatDetailTimeLine(selectedEvent, selectedDate)}
                </p>
                {selectedEvent.recurrence && (
                  <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-foreground/65">
                    <Repeat className="size-3" />
                    {selectedEvent.recurrence}
                  </p>
                )}
              </div>

              {/* Detail Body */}
              <div className="flex-1 space-y-4 px-5 py-4">
                {selectedEvent.isVideo && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleJoinCall(selectedEvent)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-foreground px-4 text-xs font-semibold text-background transition-opacity hover:opacity-90"
                    >
                      {joinedId === selectedEvent.id ? (
                        <>
                          <Check className="size-3.5" />
                          Joining call...
                        </>
                      ) : (
                        <>
                          <Video className="size-3.5" />
                          Join call
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label="Copy meeting link"
                      onClick={() => handleCopyLink(selectedEvent)}
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      {copiedId === selectedEvent.id ? (
                        <Check className="size-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </button>
                  </div>
                )}

                {/* RSVP Segmented Control */}
                <div>
                  <div className="mb-1.5 text-[11px] font-medium text-muted-foreground">
                    Going?
                  </div>
                  <div className="grid grid-cols-3 rounded-lg border bg-background p-0.5">
                    {(
                      [
                        { key: "yes", label: "Yes", icon: Check },
                        { key: "maybe", label: "Maybe", icon: HelpCircle },
                        { key: "no", label: "No", icon: X },
                      ] as const
                    ).map(({ key, label, icon: Icon }) => {
                      const active = selectedEvent.rsvp === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleRsvpChange(selectedEvent.id, key)}
                          aria-pressed={active}
                          className={cn(
                            "inline-flex h-7 items-center justify-center gap-1 rounded-md text-xs font-medium transition-all",
                            active
                              ? "bg-foreground text-background shadow-xs"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <Icon className="size-3" />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-center gap-2 text-xs font-medium text-foreground/90">
                  {selectedEvent.isVideo && selectedEvent.location === "Video call" ? (
                    <Video className="size-3.5 shrink-0 text-muted-foreground" />
                  ) : (
                    <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
                  )}
                  <span>{selectedEvent.location}</span>
                </div>

                {/* Description */}
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {selectedEvent.description}
                </p>

                {/* Guest List */}
                <div className="pt-1">
                  <div className="text-[11px] font-medium text-muted-foreground">
                    {selectedEvent.guests.length}{" "}
                    {selectedEvent.guests.length === 1 ? "person" : "people"} ·{" "}
                    {detailGoingCount} going
                  </div>

                  <div className="mt-2.5 space-y-2.5">
                    {selectedEvent.guests.map((guest) => (
                      <div
                        key={guest.id}
                        className="flex items-center gap-2.5"
                      >
                        <GuestAvatar guest={guest} size="sm" showStatusDot />
                        <div className="min-w-0 leading-tight">
                          <div className="truncate text-xs font-semibold text-foreground">
                            {guest.name}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {guestStatusLabel(guest.status)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-xs text-muted-foreground">
              Select an event to view details and RSVP.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
