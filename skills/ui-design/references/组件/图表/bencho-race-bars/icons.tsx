import * as React from "react";

export function EntityBadge({ id }: { id: string }) {
  switch (id) {
    case "apple":
      return (
        <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-black text-white">
          <svg width="15" height="17" viewBox="0 0 18 22" fill="currentColor">
            <path d="M14.7 11.6c0-2.4 2-3.6 2.1-3.6-1.1-1.7-2.9-1.9-3.5-2-1.5-.2-2.9.9-3.7.9-.8 0-2-.9-3.2-.8-1.6 0-3.2 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3.1 2.4 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.7-1-2.7-3.9zM12.2 4.3c.7-.8 1.1-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.5 2.9-1.4z" />
          </svg>
        </span>
      );
    case "nvidia":
      return (
        <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[#76B900] text-white">
          <svg width="17" height="13" viewBox="0 0 24 18" fill="none">
            <path
              d="M2.5 9.2C5.2 4.6 9.7 2.8 14.3 3.4C18.2 3.9 20.8 6.4 21.8 9.2C19.6 13.4 15.2 15.2 10.6 14.6C6.7 14.1 3.8 11.9 2.5 9.2Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M7.2 9.1C8.8 6.7 11.8 5.8 14.6 6.7C16.1 7.2 17.2 8.2 17.8 9.2C16.2 11.4 13.2 12.2 10.5 11.4C8.9 10.9 7.8 10 7.2 9.1Z"
              fill="currentColor"
            />
          </svg>
        </span>
      );
    case "microsoft":
      return (
        <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full border border-neutral-200/80 bg-white dark:border-neutral-700">
          <svg width="14" height="14" viewBox="0 0 16 16">
            <rect x="1" y="1" width="6.5" height="6.5" fill="#F25022" />
            <rect x="8.5" y="1" width="6.5" height="6.5" fill="#7FBA00" />
            <rect x="1" y="8.5" width="6.5" height="6.5" fill="#00A4EF" />
            <rect x="8.5" y="8.5" width="6.5" height="6.5" fill="#FFB900" />
          </svg>
        </span>
      );
    case "google":
      return (
        <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full border border-neutral-200/80 bg-white dark:border-neutral-700">
          <svg width="15" height="15" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.2 14.2c-.2-.7-.4-1.5-.4-2.2s.1-1.5.4-2.2V6.7H1.2C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l4-3.1z"
            />
            <path
              fill="#EA4335"
              d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C18 1.1 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l4 3.1c1-2.9 3.7-5 6.8-5z"
            />
          </svg>
        </span>
      );
    case "xai":
      return (
        <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-black text-white">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 19L10.8 11.4L4.7 4H8.3L12.7 9.5L17.6 4H20.4L14.1 11.1L20.8 19H17.1L12.3 13.1L7 19H4Z" />
          </svg>
        </span>
      );
    case "meta":
      return (
        <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[#0866FF] text-white">
          <svg width="17" height="12" viewBox="0 0 26 16" fill="none">
            <path
              d="M7.1 2.2C4.2 2.2 2.2 5.3 2.2 8.7C2.2 11.5 3.7 13.6 5.9 13.6C8.3 13.6 10.2 11.1 13 6.8C15.8 11.1 17.7 13.6 20.1 13.6C22.3 13.6 23.8 11.5 23.8 8.7C23.8 5.3 21.8 2.2 18.9 2.2C16.5 2.2 14.9 4.2 13 7.2C11.1 4.2 9.5 2.2 7.1 2.2Z"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );
    case "tesla":
      return (
        <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[#CC0000] text-white">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 5.2c2.9 0 5.6.5 7.9 1.5l1.1-2.1C18.3 3.5 15.2 3 12 3S5.7 3.5 3 4.6l1.1 2.1C6.4 5.7 9.1 5.2 12 5.2zm0 2.3c-1.8 0-3.5.3-5.1.8l1.7 1.8c.9-.2 1.7-.3 2.3-.3L12 21l1.1-11.2c.6 0 1.4.1 2.3.3l1.7-1.8c-1.6-.5-3.3-.8-5.1-.8z" />
          </svg>
        </span>
      );
    case "broadcom":
      return (
        <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[#CC092F] text-white">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="8.5" fill="white" />
            <path
              d="M4.5 14.5H8.5L10.3 8.5L12.2 15.2L14 10.6L15.6 14.5H19.5"
              stroke="#CC092F"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );
    default: {
      // Country code badge for Population dataset
      const flagBg: Record<string, { bg: string; fg: string; code: string }> = {
        in: { bg: "#FF9933", fg: "#FFFFFF", code: "IN" },
        cn: { bg: "#DE2910", fg: "#FFDE00", code: "CN" },
        us: { bg: "#1D4ED8", fg: "#FFFFFF", code: "US" },
        id: { bg: "#E11D48", fg: "#FFFFFF", code: "ID" },
        pk: { bg: "#047857", fg: "#FFFFFF", code: "PK" },
        ng: { bg: "#059669", fg: "#FFFFFF", code: "NG" },
        br: { bg: "#16A34A", fg: "#FEF08A", code: "BR" },
        bd: { bg: "#0F766E", fg: "#FCA5A5", code: "BD" },
      };
      const meta = flagBg[id] ?? { bg: "#52525B", fg: "#FFFFFF", code: id.toUpperCase() };
      return (
        <span
          className="flex size-[30px] shrink-0 items-center justify-center rounded-full text-[11px] font-bold tracking-tight"
          style={{ backgroundColor: meta.bg, color: meta.fg }}
        >
          {meta.code}
        </span>
      );
    }
  }
}
