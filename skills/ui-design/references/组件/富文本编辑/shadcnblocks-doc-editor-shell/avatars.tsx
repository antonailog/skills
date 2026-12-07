import * as React from "react";
import { cn } from "@/lib/utils";

/** 离线内联 SVG 头像，还原原站彩色协作者与个人头像风格，零外部请求依赖 */
export function CollaboratorAvatarMaya({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn("size-full", className)}
      aria-hidden="true"
    >
      <rect width="40" height="40" fill="#ea580c" />
      <circle cx="20" cy="19" r="11" fill="#1c1917" />
      <path d="M9 19c0-7 5-12 11-12s11 5 11 12v10H9V19z" fill="#18181b" />
      <circle cx="20" cy="18.5" r="7.2" fill="#fed7aa" />
      <path
        d="M12.5 17c1.2-4.8 4.4-7 7.8-7 3.8 0 6.5 2.4 7.3 6.8-2.2-1.5-4.7-2.2-7.5-2.2-2.7 0-5.4.8-7.6 2.4z"
        fill="#18181b"
      />
      <circle cx="17.5" cy="18.5" r="0.9" fill="#18181b" />
      <circle cx="22.5" cy="18.5" r="0.9" fill="#18181b" />
      <path
        d="M18 21.8c1.1.9 2.9.9 4 0"
        stroke="#9a3412"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M10 40c1.4-6.2 5.3-9.5 10-9.5s8.6 3.3 10 9.5H10z" fill="#0f766e" />
    </svg>
  );
}

export function CollaboratorAvatarNoah({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn("size-full", className)}
      aria-hidden="true"
    >
      <rect width="40" height="40" fill="#fef3c7" />
      <path d="M8 40c1.8-6.8 6.2-10 12-10s10.2 3.2 12 10H8z" fill="#1e293b" />
      <circle cx="20" cy="20" r="7.5" fill="#92400e" />
      <path d="M13 15.5c.8-4.8 3.6-7.5 7.2-7.5 3.6 0 6.2 2.7 6.8 7.5H13z" fill="#ea580c" />
      <rect x="12" y="14.5" width="16" height="2.4" rx="1.2" fill="#c2410c" />
      <path
        d="M13.5 21.5c.4 4 3 6.3 6.5 6.3s6.1-2.3 6.5-6.3c-1.8 1.4-4 2-6.5 2s-4.7-.6-6.5-2z"
        fill="#1c1917"
      />
      <circle cx="17.5" cy="19.5" r="0.9" fill="#18181b" />
      <circle cx="22.5" cy="19.5" r="0.9" fill="#18181b" />
    </svg>
  );
}

export function OwnerAvatarAlex({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn("size-full", className)}
      aria-hidden="true"
    >
      <rect width="40" height="40" fill="#cbd5e1" />
      <path d="M7 40c2-7.2 6.8-10.5 13-10.5S31 32.8 33 40H7z" fill="#0f172a" />
      <path d="M16 29.5h8l-4 5.5-4-5.5z" fill="#f8fafc" />
      <circle cx="20" cy="18.5" r="7.4" fill="#f5cfa0" />
      <path
        d="M12.6 17.5c.4-5.2 3.5-8.2 7.6-8.2 4.3 0 7.1 2.9 7.3 8.1-2-1.9-4.5-2.8-7.4-2.8-2.8 0-5.4 1-7.5 2.9z"
        fill="#1e293b"
      />
      <circle cx="17.5" cy="19" r="0.9" fill="#0f172a" />
      <circle cx="22.5" cy="19" r="0.9" fill="#0f172a" />
      <path
        d="M18.2 22.3c1 .7 2.6.7 3.6 0"
        stroke="#7c2d12"
        strokeWidth="1.15"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function CloudCheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-3.5", className)}
      aria-hidden="true"
    >
      <path d="M5.25 13.5h8.25a3 3 0 0 0 .52-5.95A4.5 4.5 0 0 0 5.38 6.4 3.38 3.38 0 0 0 5.25 13.5Z" />
      <path d="m7.2 9.9 1.35 1.35 2.65-2.65" />
    </svg>
  );
}
