import type { VehicleType } from "./types";

/** Crisp miniature isometric van/truck SVG matching the ReUI fleet marker aesthetic */
export function VanIcon({
  type = "Cargo van",
  className = "h-4 w-5 shrink-0",
}: {
  type?: VehicleType;
  className?: string;
}) {
  if (type === "Box truck" || type === "Reefer truck") {
    return (
      <svg viewBox="0 0 28 20" fill="none" className={className} aria-hidden="true">
        <path
          d="M3 7.5L13.5 3L23.5 7.2V13.5L13 18L3 13.5V7.5Z"
          fill="#f4f4f5"
          stroke="#27272a"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M13.5 3L23.5 7.2L19 9.2L9 5L13.5 3Z"
          fill={type === "Reefer truck" ? "#e0f2fe" : "#e4e4e7"}
          stroke="#27272a"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M3 7.5L13 11.8V18L3 13.5V7.5Z"
          fill="#d4d4d8"
          stroke="#27272a"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path d="M16 11.2L21.5 8.8V12.2L16 14.6V11.2Z" fill="#3f3f46" />
        <ellipse cx="7.8" cy="15.8" rx="1.6" ry="1.9" fill="#18181b" />
        <ellipse cx="18.2" cy="15.8" rx="1.6" ry="1.9" fill="#18181b" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 28 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M3.5 8.5L12.5 4.5L22.5 8.4L24.5 11.2V14.2L14 18.2L3.5 13.8V8.5Z"
        fill="#f4f4f5"
        stroke="#27272a"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M3.5 8.5L14 12.8V18.2L3.5 13.8V8.5Z"
        fill="#e4e4e7"
        stroke="#27272a"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 10.6L22.2 8.4L23.8 10.8L18 13.1L16.5 10.6Z"
        fill="#3f3f46"
      />
      <ellipse cx="8.2" cy="16" rx="1.5" ry="1.8" fill="#18181b" />
      <ellipse cx="19" cy="16.1" rx="1.5" ry="1.8" fill="#18181b" />
    </svg>
  );
}

/** 4-segment Donut Ring for the "Today" KPI card */
export function TodayDonutChart({
  delivered,
  failed,
  atRisk,
  toGo,
}: {
  delivered: number;
  failed: number;
  atRisk: number;
  toGo: number;
}) {
  const total = Math.max(1, delivered + failed + atRisk + toGo);
  const pct = Math.round((delivered / total) * 100);

  const size = 96;
  const strokeWidth = 9;
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const gap = 3;

  const segments = [
    { value: delivered, color: "#10b981" }, // emerald
    { value: failed, color: "#ef4444" }, // red
    { value: atRisk, color: "#f59e0b" }, // amber
    { value: toGo, color: "#8b5cf6" }, // violet
  ].filter((s) => s.value > 0);

  let cumulative = 0;

  return (
    <div className="relative flex size-[96px] shrink-0 items-center justify-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90 size-full">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          className="stroke-muted"
          strokeWidth={strokeWidth}
        />
        {segments.map((seg, i) => {
          const rawLen = (seg.value / total) * circumference;
          const dashLen = Math.max(2, rawLen - gap);
          const dashOffset = -cumulative;
          cumulative += rawLen;
          return (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeLinecap="butt"
              strokeDasharray={`${dashLen} ${circumference - dashLen}`}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500"
            />
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[19px] font-bold leading-none tracking-tight text-foreground tabular-nums">
          {pct}%
        </span>
        <span className="mt-0.5 text-[10px] text-muted-foreground">
          delivered
        </span>
      </div>
    </div>
  );
}

/** Segmented tick-mark battery/fuel semi-circular gauge for Vehicle Detail */
export function BatteryTickGauge({ pct }: { pct: number }) {
  const ticks = 28;
  const filledCount = Math.round((pct / 100) * ticks);
  const cx = 50;
  const cy = 50;
  const rInner = 33;
  const rOuter = 43;

  return (
    <div className="relative flex h-[86px] w-[104px] shrink-0 flex-col items-center justify-center">
      <svg viewBox="0 0 100 88" className="size-full overflow-visible">
        {Array.from({ length: ticks }, (_, i) => {
          // Sweep from 140deg to 400deg (260deg arc)
          const angleDeg = 140 + (i / (ticks - 1)) * 260;
          const rad = (angleDeg * Math.PI) / 180;
          const x1 = cx + rInner * Math.cos(rad);
          const y1 = cy + rInner * Math.sin(rad);
          const x2 = cx + rOuter * Math.cos(rad);
          const y2 = cy + rOuter * Math.sin(rad);
          const isFilled = i < filledCount;
          const ratio = i / ticks;
          let color = "#e4e4e7";
          if (isFilled) {
            if (ratio < 0.2) color = "#ef4444";
            else if (ratio < 0.45) color = "#f59e0b";
            else color = "#10b981";
          }
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={color}
              strokeWidth="2.3"
              strokeLinecap="round"
              className={isFilled ? "" : "dark:stroke-zinc-700"}
            />
          );
        })}
        <text
          x="18"
          y="83"
          className="fill-muted-foreground text-[9px] tabular-nums"
          textAnchor="middle"
        >
          0
        </text>
        <text
          x="82"
          y="83"
          className="fill-muted-foreground text-[9px] tabular-nums"
          textAnchor="middle"
        >
          100
        </text>
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-1">
        <svg viewBox="0 0 16 16" className="size-3 text-muted-foreground mb-0.5" fill="none">
          <path
            d="M9 1.5L3.5 9H8L7 14.5L12.5 7H8L9 1.5Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
        <span className="text-[17px] font-bold leading-none text-foreground tabular-nums">
          {pct}%
        </span>
      </div>
    </div>
  );
}

/** Mini circular energy ring for Van List rows */
export function EnergyRing({ pct }: { pct: number }) {
  const size = 18;
  const sw = 2.4;
  const r = (size - sw) / 2;
  const c = 2 * Math.PI * r;
  const dash = (pct / 100) * c;
  const color = pct <= 15 ? "#ef4444" : pct <= 35 ? "#f59e0b" : "#10b981";

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90 size-4 shrink-0">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        className="stroke-muted"
        strokeWidth={sw}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={sw}
        strokeDasharray={`${dash} ${c - dash}`}
        strokeLinecap="round"
      />
    </svg>
  );
}
