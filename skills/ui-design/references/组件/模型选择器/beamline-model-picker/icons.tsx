import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProviderId } from "./data";

export function ProviderGlyph({
  provider,
  className,
}: {
  provider: ProviderId;
  className?: string;
}) {
  if (provider === "finetune") {
    return <FlaskConical className={cn("size-4 shrink-0", className)} strokeWidth={1.6} />;
  }

  if (provider === "halcyon") {
    return (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("size-4 shrink-0", className)}
        aria-hidden="true"
      >
        <path d="M10 3v4.5M8 5l2-2 2 2" />
        <path d="M3.5 15.5h13" />
        <path d="M6.8 15.5a3.2 3.2 0 0 1 6.4 0" />
        <path d="M4.5 12.2l1.2.6M15.5 12.2l-1.2.6M6.3 9.7l.9 1M13.7 9.7l-.9 1" />
      </svg>
    );
  }

  if (provider === "orbital") {
    return (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("size-4 shrink-0", className)}
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="2.2" />
        <path d="M15.5 7.4a6.2 6.2 0 1 1-2.8-2.9" />
        <circle cx="15.2" cy="5.2" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // vela: sailboat mark
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4 shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M10 3.5v10.5" />
      <path d="M10 4.2 5.2 13h9.6L10 4.2Z" />
      <path d="M4.5 15.2c1.8 1 9.2 1 11 0" />
    </svg>
  );
}
