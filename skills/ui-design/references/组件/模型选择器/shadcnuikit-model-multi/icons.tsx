import { cn } from "@/lib/utils";

export type BrandProvider = "anthropic" | "gemini" | "openai" | "xai";

export function BrandLogo({
  provider,
  className,
}: {
  provider: BrandProvider;
  className?: string;
}) {
  if (provider === "anthropic") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={cn("size-4 shrink-0", className)} aria-hidden="true">
        <path d="M7.65 5h2.54l4.88 14h-2.48l-.96-2.96H6.89L5.93 19H3.45L7.65 5Zm.04 8.76h3.14L9.26 8.88l-1.57 4.88ZM14.65 5h2.48L22 19h-2.48L14.65 5Z" />
      </svg>
    );
  }

  if (provider === "gemini") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={cn("size-4 shrink-0", className)} aria-hidden="true">
        <path d="M12 2c.35 4.85 3.15 7.65 8 8-4.85.35-7.65 3.15-8 8-.35-4.85-3.15-7.65-8-8 4.85-.35 7.65-3.15 8-8Z" />
      </svg>
    );
  }

  if (provider === "xai") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={cn("size-4 shrink-0", className)} aria-hidden="true">
        <path d="M4.2 19 10.6 9.9 4.8 5h3.1l4.3 3.7L15.8 5h3L13.5 12l5.8 7h-3.1l-4.4-5.4L7.3 19H4.2Zm13.6-14h1.9v14h-1.9V5Z" />
      </svg>
    );
  }

  // OpenAI knot glyph
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4 shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M12 3.2a4.3 4.3 0 0 1 4.1 3 4.3 4.3 0 0 1 3.7 6.3 4.3 4.3 0 0 1-2.5 7.2 4.3 4.3 0 0 1-7.4 1.1 4.3 4.3 0 0 1-5.8-5.2 4.3 4.3 0 0 1 2.2-7.5A4.3 4.3 0 0 1 12 3.2Z" />
      <path d="M12 8.2 15.3 10v3.8L12 15.7l-3.3-1.9V10L12 8.2Z" />
      <path d="M12 8.2V3.4M15.3 10l4.1-2.3M15.3 13.8l4.1 2.4M12 15.7v4.8M8.7 13.8l-4.1 2.4M8.7 10 4.6 7.7" />
    </svg>
  );
}
