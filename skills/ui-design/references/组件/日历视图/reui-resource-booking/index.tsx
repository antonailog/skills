// Source: https://reui.io/docs/event-calendar#room-bookings (c-event-calendar-2) | License: MIT (keenthemes/reui)
// Ported into 560px mini-app frame; replaced @date-fns/tz with local TZDate shim (local timezone); adapted Radix TooltipTrigger/Button and lucide-react icons; added fallback hex colors for Tailwind v4 color-mix; enabled slot drag-select booking and click-to-inspect/delete bar.

import { useMemo, useRef, useState } from "react";
import { addMinutes, format, setHours, startOfDay } from "date-fns";
import { PlusIcon, Trash2Icon, XIcon } from "lucide-react";

import { Button } from "@/ui/button";
import {
  EventCalendar,
  type EventCalendarApi,
} from "./event-calendar";
import { EventCalendarContent } from "./event-calendar-content";
import {
  EventCalendarNav,
  EventCalendarToolbar,
} from "./event-calendar-nav";
import type {
  CalendarEvent,
  EventCalendarOccurrence,
  EventCalendarResource,
  EventCalendarSlotDraft,
} from "./event-calendar-types";

const ROOMS: EventCalendarResource[] = [
  { id: "r101", title: "101 · King", color: "var(--color-blue-500, #3b82f6)" },
  {
    id: "r102",
    title: "102 · Queen",
    color: "var(--color-emerald-500, #10b981)",
  },
  {
    id: "r204",
    title: "204 · Twin",
    color: "var(--color-violet-500, #8b5cf6)",
  },
  {
    id: "r301",
    title: "Suite 301",
    color: "var(--color-amber-500, #f59e0b)",
  },
];

type BookingStatus = "occupied" | "checkout" | "housekeeping" | "checkin";

const STATUS: Record<BookingStatus, { label: string; color: string }> = {
  occupied: { label: "Occupied", color: "var(--color-emerald-500, #10b981)" },
  checkout: { label: "Check-out", color: "var(--color-rose-500, #f43f5e)" },
  housekeeping: {
    label: "Housekeeping",
    color: "var(--color-cyan-500, #06b6d4)",
  },
  checkin: { label: "Check-in", color: "var(--color-blue-500, #3b82f6)" },
};

const STATUS_KEYS: BookingStatus[] = [
  "occupied",
  "checkout",
  "housekeeping",
  "checkin",
];

interface BookingData {
  status: BookingStatus;
}

function buildBookings(anchor: Date): CalendarEvent<BookingData>[] {
  const base = startOfDay(anchor);
  const at = (hour: number) => addMinutes(base, Math.round(hour * 60));

  const booking = (
    id: string,
    title: string,
    startHour: number,
    endHour: number,
    resourceId: string,
    status: BookingStatus,
  ): CalendarEvent<BookingData> => ({
    id,
    title,
    start: at(startHour),
    end: at(endHour),
    resourceId,
    color: STATUS[status].color,
    data: { status },
  });

  return [
    booking("stay-reed", "Occupied · Reed", 8, 10, "r101", "occupied"),
    booking("checkout-reed", "Check-out · Reed", 10, 10.5, "r101", "checkout"),
    booking("clean-101", "Housekeeping", 10.5, 12, "r101", "housekeeping"),
    booking("checkin-alvarez", "Check-in · Alvarez", 14, 15, "r101", "checkin"),
    booking("stay-chen", "Occupied · Chen", 8, 16, "r102", "occupied"),
    booking("checkout-chen", "Check-out · Chen", 16, 16.5, "r102", "checkout"),
    booking("clean-102", "Housekeeping", 16.5, 18, "r102", "housekeeping"),
    booking("checkout-novak", "Check-out · Novak", 11, 11.5, "r204", "checkout"),
    booking("clean-204", "Deep clean", 11.5, 13, "r204", "housekeeping"),
    booking("checkin-ford", "Check-in · Ford", 15, 16, "r204", "checkin"),
    booking("stay-ford", "Occupied · Ford", 16, 20, "r204", "occupied"),
    booking("clean-301", "Housekeeping", 8, 9.5, "r301", "housekeeping"),
    booking("checkin-osei", "Check-in · Osei", 10, 11, "r301", "checkin"),
    booking("stay-osei", "Occupied · Osei", 11, 20, "r301", "occupied"),
  ];
}

export default function Demo() {
  const initialEvents = useMemo(() => buildBookings(new Date()), []);
  const apiRef = useRef<EventCalendarApi<BookingData> | null>(null);
  const bookingCount = useRef(0);
  const [selectedEvent, setSelectedEvent] =
    useState<EventCalendarOccurrence<BookingData> | null>(null);

  const addBooking = () => {
    const api = apiRef.current;
    if (!api) return;
    const start = setHours(startOfDay(new Date()), 12);
    const end = addMinutes(start, 60);
    const nextIdx = ++bookingCount.current;
    api.addEvent({
      id: `booking-${nextIdx}`,
      title: `New booking #${nextIdx}`,
      start,
      end,
      resourceId: "r101",
      color: STATUS.checkin.color,
      data: { status: "checkin" },
    });
    api.goTo(start);
  };

  const handleSelectSlot = (slot: EventCalendarSlotDraft) => {
    const api = apiRef.current;
    if (!api || !slot.resourceId) return;
    const nextIdx = ++bookingCount.current;
    api.addEvent({
      id: `slot-booking-${nextIdx}`,
      title: `Walk-in #${nextIdx}`,
      start: slot.start,
      end: slot.end,
      allDay: slot.allDay,
      resourceId: slot.resourceId,
      color: STATUS.checkin.color,
      data: { status: "checkin" },
    });
  };

  const cycleSelectedStatus = () => {
    const api = apiRef.current;
    if (!api || !selectedEvent) return;
    const cur = selectedEvent.event.data?.status ?? "checkin";
    const next = STATUS_KEYS[(STATUS_KEYS.indexOf(cur) + 1) % STATUS_KEYS.length];
    api.updateEvent(selectedEvent.eventId, {
      color: STATUS[next].color,
      data: { status: next },
    });
    setSelectedEvent((prev) =>
      prev
        ? {
            ...prev,
            event: {
              ...prev.event,
              color: STATUS[next].color,
              data: { status: next },
            },
          }
        : null,
    );
  };

  const removeSelected = () => {
    const api = apiRef.current;
    if (!api || !selectedEvent) return;
    api.removeEvent(selectedEvent.eventId);
    setSelectedEvent(null);
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background">
      <EventCalendar<BookingData>
        defaultEvents={initialEvents}
        defaultView="resource"
        resources={ROOMS}
        dayStartHour={8}
        dayEndHour={20}
        interval={60}
        interactions={{ drag: true, resize: true, selectSlot: true }}
        onSelectSlot={handleSelectSlot}
        onEventClick={(occ) => setSelectedEvent(occ)}
        onEventUpdate={(update) => {
          setSelectedEvent((prev) =>
            prev && prev.eventId === update.event.id
              ? {
                  ...prev,
                  start: update.start,
                  end: update.end,
                  event: {
                    ...prev.event,
                    start: update.start,
                    end: update.end,
                    resourceId: update.resourceId ?? prev.event.resourceId,
                  },
                }
              : prev,
          );
        }}
        apiRef={apiRef}
        className="min-h-0 flex-1 w-full"
      >
        <div className="flex flex-wrap items-center gap-2 pe-2">
          <EventCalendarNav
            className="min-w-0 flex-1"
            showViewSwitcher={false}
          />
          <EventCalendarToolbar>
            <Button size="sm" onClick={addBooking}>
              <PlusIcon className="size-4" aria-hidden="true" />
              New booking
            </Button>
          </EventCalendarToolbar>
        </div>
        <EventCalendarContent />
      </EventCalendar>

      {/* Status legend + selected booking quick action strip */}
      <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {Object.values(STATUS).map((status) => (
            <span key={status.label} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2 rounded-full"
                style={{ backgroundColor: status.color }}
              />
              {status.label}
            </span>
          ))}
        </div>

        {selectedEvent ? (
          <div className="flex items-center gap-2">
            <span className="text-foreground font-medium">
              {selectedEvent.event.title}
            </span>
            <span className="tabular-nums">
              {format(selectedEvent.start, "h:mm a")} –{" "}
              {format(selectedEvent.end, "h:mm a")}
            </span>
            <Button
              variant="outline"
              size="xs"
              onClick={cycleSelectedStatus}
            >
              Cycle status
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Delete booking"
              onClick={removeSelected}
              className="text-destructive hover:text-destructive"
            >
              <Trash2Icon className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Dismiss selection"
              onClick={() => setSelectedEvent(null)}
            >
              <XIcon className="size-3.5" />
            </Button>
          </div>
        ) : (
          <span className="hidden sm:inline">
            Drag across rooms · Resize edges · Drag empty slot to book
          </span>
        )}
      </div>
    </div>
  );
}
