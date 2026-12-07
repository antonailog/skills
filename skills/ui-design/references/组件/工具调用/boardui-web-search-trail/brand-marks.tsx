import { RiGlobalLine } from "@remixicon/react";
import { cn } from "@/lib/utils";

export type BrandKey =
  | "reddit"
  | "linkedin"
  | "github"
  | "figma"
  | "notion"
  | "x"
  | "youtube"
  | "vercel"
  | "stripe"
  | "hackernews"
  | "stackoverflow"
  | "medium";

interface BrandMarkProps {
  brand?: BrandKey;
  className?: string;
}

/**
 * 真实站点品牌标记：
 * 彩色品牌保持品牌主色，纯黑品牌（X、GitHub、Notion、Vercel、Medium）随浅/深色主题自动反转。
 */
export function BrandMark({ brand, className }: BrandMarkProps) {
  const base = cn("size-3.5 shrink-0", className);

  switch (brand) {
    case "reddit":
      return (
        <svg viewBox="0 0 24 24" className={base} aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#FF4500" />
          <path
            fill="#FFFFFF"
            d="M18.6 12.1a1.45 1.45 0 0 0-2.45-1.03 7.2 7.2 0 0 0-3.78-1.18l.65-3.04 2.11.45a1.05 1.05 0 1 0 .14-.68l-2.38-.5a.35.35 0 0 0-.42.27l-.72 3.43a7.25 7.25 0 0 0-3.85 1.2 1.45 1.45 0 1 0-1.57 2.38 2.8 2.8 0 0 0-.04.45c0 2.3 2.68 4.17 5.99 4.17s5.99-1.87 5.99-4.17c0-.16-.02-.31-.04-.46a1.45 1.45 0 0 0 .37-1.29ZM9.6 13.15a1.02 1.02 0 1 1 2.04 0 1.02 1.02 0 0 1-2.04 0Zm5.55 2.75a3.7 3.7 0 0 1-2.95.92 3.7 3.7 0 0 1-2.95-.92.34.34 0 0 1 .48-.48 3.05 3.05 0 0 0 2.47.71 3.05 3.05 0 0 0 2.47-.71.34.34 0 1 1 .48.48Zm-.18-1.73a1.02 1.02 0 1 1 0-2.04 1.02 1.02 0 0 1 0 2.04Z"
          />
        </svg>
      );

    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className={base} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="3.5" fill="#0A66C2" />
          <path
            fill="#FFFFFF"
            d="M7.6 9.8h2.25v7.2H7.6V9.8Zm1.12-3.6a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6Zm2.98 3.6h2.15v.98h.03c.3-.57 1.03-1.17 2.13-1.17 2.28 0 2.7 1.5 2.7 3.45V17h-2.25v-3.48c0-.83-.02-1.9-1.16-1.9-1.16 0-1.34.9-1.34 1.84V17H11.7V9.8Z"
          />
        </svg>
      );

    case "github":
      return (
        <svg
          viewBox="0 0 24 24"
          className={cn(base, "text-neutral-900 dark:text-neutral-100")}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2C6.48 2 2 6.58 2 12.24c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.88-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.49-1.11-1.49-.91-.63.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.35 9.35 0 0 1 5 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.24C22 6.58 17.52 2 12 2Z" />
        </svg>
      );

    case "figma":
      return (
        <svg viewBox="0 0 24 24" className={base} fill="none" aria-hidden="true">
          <path
            d="M9 12a3 3 0 1 1 3-3v6a3 3 0 1 1-3-3Zm0 0a3 3 0 1 0 3 3m-3-9a3 3 0 1 0 3 3V3H9a3 3 0 0 0 0 3Zm3-3h3a3 3 0 1 1 0 6h-3V3Zm3 6a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z"
            stroke="#F24E1E"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "notion":
      return (
        <svg
          viewBox="0 0 24 24"
          className={cn(base, "text-neutral-900 dark:text-neutral-100")}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4.5 5.4 15.8 4.2l3.7 2.5v12.1l-12.1 1-2.9-2.4V5.4Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M9.6 16.2V9.3l4.6 6.6V9.2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "x":
      return (
        <svg
          viewBox="0 0 24 24"
          className={cn(base, "text-neutral-900 dark:text-neutral-100")}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4.2 4.2h3.6l12 15.6h-3.6L4.2 4.2Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M19.2 4.2 13.4 10.9M10.5 14.1 4.6 19.8"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
        </svg>
      );

    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className={base} aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" rx="4" fill="#FF0000" />
          <path d="M10 9.2 15.6 12 10 14.8V9.2Z" fill="#FFFFFF" />
        </svg>
      );

    case "vercel":
      return (
        <svg
          viewBox="0 0 24 24"
          className={cn(base, "text-neutral-900 dark:text-neutral-100")}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 4.2 21 19.5H3L12 4.2Z" />
        </svg>
      );

    case "stripe":
      return (
        <svg viewBox="0 0 24 24" className={base} aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="4.5" fill="#635BFF" />
          <path
            d="M11.6 9.3c0-.7.6-1 1.5-1 1.2 0 2.5.4 3.5 1V6.6c-1-.4-2.2-.7-3.5-.7-2.7 0-4.6 1.4-4.6 3.7 0 3.6 4.9 3 4.9 4.6 0 .8-.7 1.1-1.7 1.1-1.4 0-2.9-.5-4-1.2v2.8c1.2.6 2.6.9 4 .9 2.8 0 4.8-1.3 4.8-3.7 0-3.8-4.9-3.2-4.9-4.8Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "hackernews":
      return (
        <svg viewBox="0 0 24 24" className={base} aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="#FF6600" />
          <path
            d="M7.5 6.8h2.1l2.4 4.8 2.4-4.8h2.1l-3.6 6.8v3.7h-1.8v-3.7L7.5 6.8Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "stackoverflow":
      return (
        <svg viewBox="0 0 24 24" className={base} fill="none" aria-hidden="true">
          <path
            d="M5.5 14.5V19h13v-4.5"
            stroke="#8A8F98"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 16h7M8.8 12.8l6.8 1.4M9.7 9.5l6.2 2.9M11.6 6.6l5.2 4.3"
            stroke="#F48024"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case "medium":
      return (
        <svg
          viewBox="0 0 24 24"
          className={cn(base, "text-neutral-900 dark:text-neutral-100")}
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="7.4" cy="12" r="4.6" />
          <ellipse cx="15.1" cy="12" rx="2.3" ry="4.3" />
          <ellipse cx="19.6" cy="12" rx="1" ry="3.8" />
        </svg>
      );

    default:
      return <RiGlobalLine className={cn(base, "text-neutral-500 dark:text-neutral-400")} />;
  }
}
