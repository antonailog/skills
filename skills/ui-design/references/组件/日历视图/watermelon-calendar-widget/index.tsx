// Source: https://ui.watermelon.sh/components/calendar-widget | License: MIT (WatermelonCorp/watermelon-platform)
// Ported into 560px mini-app frame; prefixed motion layoutId; normalized local date formatting; fixed empty-state icon radius typo; populated representative events across Sep-Nov 2024.

import { CalendarWidget, type EventsData } from "./calendar-widget";

const SAMPLE_EVENTS: EventsData = {
  "2024-09-01": [
    { title: "Design Systems Sync", time: "9:30 AM – 10:15 AM" },
    { title: "Product Review", time: "11:00 AM – 12:00 PM" },
    { title: "Lunch with Alex", time: "12:30 PM – 1:30 PM" },
    { title: "Motion Spec Walkthrough", time: "3:00 PM – 4:00 PM" },
  ],
  "2024-09-02": [
    { title: "Sprint Planning", time: "10:00 AM – 11:30 AM" },
    { title: "Frontend Architecture", time: "2:00 PM – 3:00 PM" },
  ],
  "2024-09-04": [
    { title: "Design Critique", time: "9:00 AM – 10:00 AM" },
    { title: "Customer Interview", time: "11:30 AM – 12:15 PM" },
    { title: "Component QA", time: "2:30 PM – 3:30 PM" },
    { title: "Team Demo", time: "4:30 PM – 5:15 PM" },
  ],
  "2024-09-05": [
    { title: "Weekly All-Hands", time: "11:00 AM – 11:45 AM" },
  ],
  "2024-09-07": [
    { title: "Coffee with Sam", time: "10:00 AM – 11:00 AM" },
    { title: "Weekend Hackathon Kickoff", time: "1:00 PM – 5:00 PM" },
  ],
  "2024-09-10": [
    { title: "AI Product Meetup", time: "6:00 PM – 8:00 PM" },
  ],
  "2024-09-14": [
    { title: "Release Readiness Check", time: "10:30 AM – 11:30 AM" },
    { title: "Docs Polish", time: "3:00 PM – 4:00 PM" },
  ],
  "2024-10-01": [
    { title: "Q4 Planning Kickoff", time: "9:30 AM – 11:00 AM" },
    { title: "Design Hiring Sync", time: "2:00 PM – 2:45 PM" },
  ],
  "2024-10-03": [
    { title: "Quarterly Roadmap Review", time: "1:00 PM – 2:30 PM" },
  ],
};

export default function Demo() {
  return (
    <div className="relative flex h-[560px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border bg-neutral-50/70 p-6 dark:bg-zinc-950">
      <CalendarWidget
        events={SAMPLE_EVENTS}
        initialSelectedDate="2024-09-01"
        currentMonthYear="September 2024"
      />
      <p className="text-muted-foreground mt-4 text-xs">
        Drag horizontally on the date strip · Click any day (e.g. Sep 3 for empty state)
      </p>
    </div>
  );
}
