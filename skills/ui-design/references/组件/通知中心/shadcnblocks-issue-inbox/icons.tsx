import { cn } from "@/lib/utils";
import type { ActorId, IssueStatus } from "./data";

/**
 * Linear-style compact issue status ring icons:
 * - review: circular ring with a filled pie sector (in-review/progress)
 * - todo: clean hollow circle outline
 * - backlog: dotted/dashed circle outline
 * - done: circle outline with checkmark inside
 */
export function StatusIcon({
  status,
  className,
}: {
  status: IssueStatus;
  className?: string;
}) {
  const base = cn("size-3.5 shrink-0", className);

  if (status === "review") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className={cn(base, "text-foreground/85")}
      >
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M8 3.6A4.4 4.4 0 1 1 3.6 8H8V3.6Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (status === "todo") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className={cn(base, "text-muted-foreground")}
      >
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }

  if (status === "backlog") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className={cn(base, "text-muted-foreground/85")}
      >
        <circle
          cx="8"
          cy="8"
          r="6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="1.6 2.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn(base, "text-foreground/80")}
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M5.5 8.2L7.2 9.9L10.7 6.3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Self-contained illustrated portrait medallions (zero external image URLs)
 * mirroring the colorful studio-backdrop avatars in the inbox list.
 */
export function ActorAvatar({
  actorId,
  name,
  className,
}: {
  actorId: ActorId;
  name: string;
  className?: string;
}) {
  const palette: Record<
    ActorId,
    {
      bg: string;
      skin: string;
      hair: string;
      shirt: string;
      accent?: string;
      style: "glasses" | "bob" | "beanie" | "long" | "beard" | "wave";
    }
  > = {
    jack: {
      bg: "#7aa6b8",
      skin: "#e8be9e",
      hair: "#2b2522",
      shirt: "#2d4c54",
      accent: "#1f2937",
      style: "glasses",
    },
    ilze: {
      bg: "#e24a1b",
      skin: "#ecc2a4",
      hair: "#3c2319",
      shirt: "#304f49",
      style: "bob",
    },
    vernon: {
      bg: "#d97724",
      skin: "#a8704c",
      hair: "#1d262b",
      shirt: "#20333c",
      accent: "#1f3038",
      style: "beanie",
    },
    lin: {
      bg: "#92bd3b",
      skin: "#efcbb0",
      hair: "#1a191b",
      shirt: "#24272c",
      style: "long",
    },
    rajesh: {
      bg: "#d63b22",
      skin: "#bd835c",
      hair: "#1d1a19",
      shirt: "#232a32",
      style: "beard",
    },
    elena: {
      bg: "#dfd7cc",
      skin: "#eed0b7",
      hair: "#4f3728",
      shirt: "#2d2a28",
      style: "wave",
    },
  };

  const p = palette[actorId];

  return (
    <span
      title={name}
      aria-label={name}
      className={cn(
        "relative inline-flex size-8 shrink-0 overflow-hidden rounded-full ring-1 ring-black/6 dark:ring-white/10",
        className,
      )}
    >
      <svg viewBox="0 0 36 36" className="size-full" aria-hidden="true">
        <rect width="36" height="36" fill={p.bg} />
        {/* Subtle studio vignette */}
        <circle cx="18" cy="14" r="16" fill="white" fillOpacity="0.1" />

        {/* Back hair for long/wave/bob styles */}
        {p.style === "long" && (
          <path d="M9 17c0-6.5 4-10.5 9-10.5s9 4 9 10.5v15H9V17Z" fill={p.hair} />
        )}
        {p.style === "wave" && (
          <path d="M9.5 16.5c0-6 3.8-9.5 8.5-9.5s8.5 3.5 8.5 9.5l1 13H8.5l1-13Z" fill={p.hair} />
        )}
        {p.style === "bob" && (
          <path d="M10 16.5c0-5.8 3.6-9.5 8-9.5s8 3.7 8 9.5v9H10v-9Z" fill={p.hair} />
        )}

        {/* Shoulders / shirt */}
        <path
          d="M5 36c1.2-6.5 6.4-9.8 13-9.8S29.8 29.5 31 36H5Z"
          fill={p.shirt}
        />

        {/* Neck */}
        <rect x="15.2" y="21.5" width="5.6" height="6" rx="2.2" fill={p.skin} />

        {/* Head */}
        <ellipse cx="18" cy="16.4" rx="5.7" ry="6.7" fill={p.skin} />

        {/* Top hair / headwear */}
        {p.style === "beanie" ? (
          <>
            <path d="M12 14.5c.3-4.3 2.8-6.8 6-6.8s5.7 2.5 6 6.8H12Z" fill={p.accent} />
            <rect x="11.6" y="12.8" width="12.8" height="2.4" rx="1.2" fill="#2c434d" />
            <path d="M13.3 18.6c.7 2.8 2.4 4.4 4.7 4.4s4-1.6 4.7-4.4c-1 1.3-2.6 2-4.7 2s-3.7-.7-4.7-2Z" fill={p.hair} />
          </>
        ) : p.style === "beard" ? (
          <>
            <path d="M12.2 14.8c.2-3.7 2.5-6.1 5.8-6.1s5.6 2.4 5.8 6.1c-1.5-1.5-3.4-2.2-5.8-2.2s-4.3.7-5.8 2.2Z" fill={p.hair} />
            <path d="M13 18.2c.6 3.2 2.4 5 5 5s4.4-1.8 5-5c-1.2 1.4-2.8 2.1-5 2.1s-3.8-.7-5-2.1Z" fill={p.hair} />
          </>
        ) : p.style === "glasses" ? (
          <>
            <path d="M12.2 14.5c.3-3.6 2.6-5.8 5.8-5.8s5.5 2.2 5.8 5.8c-1.6-1.4-3.6-2-5.8-2s-4.2.6-5.8 2Z" fill={p.hair} />
            <rect x="13.5" y="15.3" width="3.8" height="2.5" rx="0.9" fill="none" stroke={p.accent} strokeWidth="0.9" />
            <rect x="18.7" y="15.3" width="3.8" height="2.5" rx="0.9" fill="none" stroke={p.accent} strokeWidth="0.9" />
            <line x1="17.3" y1="16.5" x2="18.7" y2="16.5" stroke={p.accent} strokeWidth="0.9" />
          </>
        ) : (
          <path d="M12.1 15.2c.4-3.7 2.7-6 5.9-6s5.5 2.3 5.9 6c-1.8-1.8-3.8-2.4-5.9-2.4s-4.1.6-5.9 2.4Z" fill={p.hair} />
        )}

        {/* Eyes & subtle smile */}
        <circle cx="15.8" cy="16.5" r="0.65" fill="#1f1f1f" />
        <circle cx="20.2" cy="16.5" r="0.65" fill="#1f1f1f" />
        <path
          d="M16.5 19.3c.9.6 2.1.6 3 0"
          fill="none"
          stroke="#6b4431"
          strokeWidth="0.75"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
