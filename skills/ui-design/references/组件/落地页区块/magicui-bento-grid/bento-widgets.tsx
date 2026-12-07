"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  IconBrandGoogleDrive,
  IconBrandMessenger,
  IconBrandNotion,
  IconBrandOpenai,
  IconBrandSlack,
  IconBrandWhatsapp,
} from "@tabler/icons-react";
import { ChevronLeft, ChevronRight, User } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * 1. AnimatedListDemo — live notification stream (Magic UI classic)
 * ------------------------------------------------------------------------ */

interface NotificationItem {
  name: string;
  description: string;
  icon: string;
  color: string;
  time: string;
}

const BASE_NOTIFICATIONS: NotificationItem[] = [
  {
    name: "Payment received",
    description: "Magic UI",
    time: "15m ago",
    icon: "💸",
    color: "#00C9A7",
  },
  {
    name: "User signed up",
    description: "Magic UI",
    time: "10m ago",
    icon: "👤",
    color: "#FFB800",
  },
  {
    name: "New message",
    description: "Magic UI",
    time: "5m ago",
    icon: "💬",
    color: "#FF3D71",
  },
  {
    name: "New event",
    description: "Magic UI",
    time: "2m ago",
    icon: "🗞️",
    color: "#1E86FF",
  },
];

export function AnimatedListDemo({ className }: { className?: string }) {
  const [tick, setTick] = React.useState(3);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 1800);
    return () => window.clearInterval(id);
  }, []);

  const visible = React.useMemo(() => {
    const list: (NotificationItem & { key: number })[] = [];
    for (let i = 0; i < 4; i++) {
      const idx = (tick - i + BASE_NOTIFICATIONS.length * 100) % BASE_NOTIFICATIONS.length;
      list.push({ ...BASE_NOTIFICATIONS[idx]!, key: tick - i });
    }
    return list;
  }, [tick]);

  return (
    <div className={cn("relative flex w-full flex-col overflow-hidden p-4", className)}>
      <div className="flex flex-col gap-3">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((item) => (
            <motion.figure
              key={item.key}
              layout
              initial={{ scale: 0.7, opacity: 0, y: -16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: "spring", stiffness: 350, damping: 32 }}
              className={cn(
                "relative mx-auto w-full max-w-[380px] overflow-hidden rounded-2xl p-3.5",
                "bg-white [box-shadow:0_0_0_1px_rgba(0,0,0,.04),0_2px_4px_rgba(0,0,0,.05),0_12px_24px_rgba(0,0,0,.05)]",
                "dark:bg-neutral-900/80 dark:[border:1px_solid_rgba(255,255,255,.1)]"
              )}
            >
              <div className="flex flex-row items-center gap-3">
                <div
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl text-base"
                  style={{ backgroundColor: item.color }}
                >
                  <span>{item.icon}</span>
                </div>
                <div className="flex flex-col overflow-hidden">
                  <figcaption className="flex flex-row items-center text-sm font-medium whitespace-pre dark:text-white">
                    <span>{item.name}</span>
                    <span className="mx-1">·</span>
                    <span className="text-xs text-neutral-500">{item.time}</span>
                  </figcaption>
                  <p className="text-xs text-neutral-500 dark:text-white/60">
                    {item.description}
                  </p>
                </div>
              </div>
            </motion.figure>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * 2. AnimatedBeamMultipleOutputDemo — multi-output animated SVG beams
 * ------------------------------------------------------------------------ */

const BEAM_PATHS = [
  "M 52 120 C 125 120, 145 120, 210 120",
  "M 210 120 C 280 120, 300 28, 378 28",
  "M 210 120 C 280 120, 300 74, 378 74",
  "M 210 120 C 280 120, 300 120, 378 120",
  "M 210 120 C 280 120, 300 166, 378 166",
  "M 210 120 C 280 120, 300 212, 378 212",
];

const INTEGRATIONS = [
  { name: "Google Drive", Icon: IconBrandGoogleDrive, color: "text-emerald-600 dark:text-emerald-400" },
  { name: "Notion", Icon: IconBrandNotion, color: "text-neutral-800 dark:text-neutral-100" },
  { name: "Slack", Icon: IconBrandSlack, color: "text-amber-600 dark:text-amber-400" },
  { name: "WhatsApp", Icon: IconBrandWhatsapp, color: "text-green-600 dark:text-green-400" },
  { name: "Messenger", Icon: IconBrandMessenger, color: "text-sky-600 dark:text-sky-400" },
];

export function AnimatedBeamMultipleOutputDemo({ className }: { className?: string }) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");

  return (
    <div
      className={cn(
        "relative flex h-[220px] w-full items-center justify-center overflow-hidden px-6 py-4",
        className
      )}
    >
      <div className="relative flex h-[210px] w-full max-w-[430px] items-center justify-between">
        {/* Animated SVG connection beams */}
        <svg
          aria-hidden="true"
          viewBox="0 0 430 240"
          fill="none"
          className="pointer-events-none absolute inset-0 size-full"
        >
          <defs>
            {BEAM_PATHS.map((_, i) => (
              <motion.linearGradient
                key={i}
                id={`${uid}-grad-${i}`}
                gradientUnits="userSpaceOnUse"
                initial={{ x1: "0%", x2: "0%", y1: "0%", y2: "0%" }}
                animate={{
                  x1: ["-20%", "110%"],
                  x2: ["10%", "140%"],
                  y1: ["0%", "0%"],
                  y2: ["0%", "0%"],
                }}
                transition={{
                  duration: 2.6,
                  delay: i * 0.25,
                  repeat: Infinity,
                  repeatDelay: 0.6,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <stop stopColor="#ffaa40" stopOpacity="0" />
                <stop stopColor="#ffaa40" />
                <stop offset="32.5%" stopColor="#9c40ff" />
                <stop offset="100%" stopColor="#9c40ff" stopOpacity="0" />
              </motion.linearGradient>
            ))}
          </defs>
          {BEAM_PATHS.map((d, i) => (
            <g key={i}>
              <path
                d={d}
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="2"
                strokeLinecap="round"
                className="text-neutral-400 dark:text-neutral-600"
              />
              <path
                d={d}
                stroke={`url(#${uid}-grad-${i})`}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>

        {/* Left user node */}
        <div className="relative z-10 flex size-11 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
          <User className="size-5 text-neutral-700 dark:text-neutral-200" />
        </div>

        {/* Center AI hub node */}
        <div className="relative z-10 flex size-13 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-md dark:border-neutral-700 dark:bg-neutral-900">
          <IconBrandOpenai className="size-6 text-neutral-900 dark:text-white" />
        </div>

        {/* Right 5 integration nodes */}
        <div className="relative z-10 flex flex-col justify-between gap-1.5">
          {INTEGRATIONS.map(({ name, Icon, color }) => (
            <div
              key={name}
              title={name}
              className="flex size-9 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-xs dark:border-neutral-700 dark:bg-neutral-900"
            >
              <Icon className={cn("size-4.5", color)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * 3. MiniCalendar — interactive date picker matching shadcn Calendar
 * ------------------------------------------------------------------------ */

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function MiniCalendar({ className }: { className?: string }) {
  const [year, setYear] = React.useState(2022);
  const [month, setMonth] = React.useState(4); // May (0-indexed)
  const [selectedDay, setSelectedDay] = React.useState(11);

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const stepMonth = (delta: number) => {
    const next = new Date(year, month + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
    setSelectedDay(Math.min(selectedDay, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()));
  };

  return (
    <div
      className={cn(
        "w-[252px] rounded-md border bg-background p-3 text-xs shadow-xs select-none",
        className
      )}
    >
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => stepMonth(-1)}
          aria-label="Previous month"
          className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <ChevronLeft className="size-3.5" />
        </button>
        <span className="font-medium text-foreground">
          {MONTHS[month]} {year}
        </span>
        <button
          type="button"
          onClick={() => stepMonth(1)}
          aria-label="Next month"
          className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <ChevronRight className="size-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-medium text-muted-foreground">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5 text-center">
        {cells.map((day, i) =>
          day == null ? (
            <div key={i} className="size-7" />
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => setSelectedDay(day)}
              aria-pressed={day === selectedDay}
              className={cn(
                "flex size-7 cursor-pointer items-center justify-center rounded-md text-xs transition-colors",
                day === selectedDay
                  ? "bg-primary font-medium text-primary-foreground"
                  : "text-foreground hover:bg-accent"
              )}
            >
              {day}
            </button>
          )
        )}
      </div>
    </div>
  );
}
