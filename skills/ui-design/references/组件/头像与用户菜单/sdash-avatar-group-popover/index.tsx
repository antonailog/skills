// 来源：https://shadcndashboard.dev/components/avatar （shadcndashboard/shadcndashboard · avatar-11） · 许可证：MIT（shadcndashboard/shadcndashboard LICENSE）
// 移植：保留原作 87 行叠放头像组结构、悬停微抬与姓名 Tooltip、点击 +3 展开剩余成员与角色名录 Popover；将原作 Base UI render 属性适配为项目内置 Radix UI（asChild + 非模态 Popover portal 进 Demo 容器），外部头像替换为内置离线 SVG 肖像并保留 Kristin Watson 首字母回退。
"use client";

import { useState } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/ui/tooltip";

function memberSvg(bg1: string, bg2: string, skin: string, hair: string, shirt: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><path d="M18 96c4-19 16-28 30-28s26 9 30 28z" fill="${shirt}"/><rect x="41" y="54" width="14" height="16" rx="6" fill="${skin}"/><circle cx="48" cy="40" r="18" fill="${skin}"/><path d="M29 38c0-13 8-22 19-22s19 9 19 22c-4-6-10-9-19-9s-15 3-19 9z" fill="${hair}"/><circle cx="42" cy="41" r="2.1" fill="#18181b"/><circle cx="54" cy="41" r="2.1" fill="#18181b"/><path d="M43 49q5 4 10 0" fill="none" stroke="#18181b" stroke-width="2" stroke-linecap="round"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const members = [
  {
    name: "Albert Flores",
    initials: "AF",
    image: memberSvg("#dbeafe", "#60a5fa", "#f2cba9", "#1e293b", "#2563eb"),
    role: "Owner",
  },
  {
    name: "Jessica Hall",
    initials: "JH",
    image: memberSvg("#fce7f3", "#f472b6", "#f5d0b5", "#4c1d95", "#db2777"),
    role: "Admin",
  },
  {
    name: "Jenny Wilson",
    initials: "JW",
    image: memberSvg("#d1fae5", "#34d399", "#e8b896", "#3f2d24", "#059669"),
    role: "Editor",
  },
  {
    name: "Robert Fox",
    initials: "RF",
    image: memberSvg("#fef3c7", "#fbbf24", "#d49c74", "#27272a", "#d97706"),
    role: "Editor",
  },
  {
    name: "Darlene Robertson",
    initials: "DR",
    image: memberSvg("#ede9fe", "#a78bfa", "#f3cfb8", "#312e81", "#7c3aed"),
    role: "Viewer",
  },
  {
    name: "Cody Fisher",
    initials: "CF",
    image: memberSvg("#cffafe", "#22d3ee", "#c68b59", "#18181b", "#0891b2"),
    role: "Viewer",
  },
  { name: "Kristin Watson", initials: "KW", image: "", role: "Viewer" },
];

const VISIBLE = 4;

const AvatarDemo = () => {
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null);
  const visible = members.slice(0, VISIBLE);
  const hidden = members.slice(VISIBLE);

  return (
    <TooltipProvider delayDuration={150}>
      <div
        ref={setPortalContainer}
        className="relative mx-auto flex min-h-[270px] w-full max-w-md flex-col items-center justify-start rounded-2xl border border-border bg-card px-6 pt-12 pb-8 shadow-xs"
      >
        <div className="flex flex-col items-center gap-3">
          <AvatarGroup>
            {visible.map((member) => (
              <Tooltip key={member.name}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={member.name}
                    className="cursor-default rounded-full ring-2 ring-background outline-none transition-transform hover:z-10 hover:-translate-y-0.5 focus-visible:z-10 focus-visible:-translate-y-0.5 focus-visible:ring-ring motion-reduce:transition-none"
                  >
                    <Avatar size="lg">
                      <AvatarImage src={member.image} alt={member.name} />
                      <AvatarFallback>{member.initials}</AvatarFallback>
                    </Avatar>
                  </button>
                </TooltipTrigger>
                <TooltipContent>{member.name}</TooltipContent>
              </Tooltip>
            ))}
            {hidden.length > 0 && (
              <PopoverPrimitive.Root modal={false}>
                <PopoverPrimitive.Trigger asChild>
                  <button
                    type="button"
                    aria-label={`Show ${hidden.length} more members`}
                    className="cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <AvatarGroupCount className="size-10 transition-colors hover:bg-muted/70 hover:text-foreground">
                      +{hidden.length}
                    </AvatarGroupCount>
                  </button>
                </PopoverPrimitive.Trigger>
                <PopoverPrimitive.Portal container={portalContainer}>
                  <PopoverPrimitive.Content
                    align="start"
                    sideOffset={6}
                    className={cn(
                      "z-50 w-60 origin-(--radix-popover-content-transform-origin) gap-1 rounded-md border bg-popover p-1.5 text-popover-foreground shadow-md outline-hidden",
                      "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
                      "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
                      "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
                    )}
                  >
                    <p className="px-2 py-1 text-xs font-medium text-muted-foreground">
                      {members.length} members
                    </p>
                    <ul className="flex flex-col">
                      {hidden.map((member) => (
                        <li
                          key={member.name}
                          className="flex items-center gap-2.5 rounded-md px-2 py-1.5"
                        >
                          <Avatar size="sm">
                            {member.image && <AvatarImage src={member.image} alt="" />}
                            <AvatarFallback>{member.initials}</AvatarFallback>
                          </Avatar>
                          <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                            {member.name}
                          </span>
                          <span className="text-xs text-muted-foreground">{member.role}</span>
                        </li>
                      ))}
                    </ul>
                  </PopoverPrimitive.Content>
                </PopoverPrimitive.Portal>
              </PopoverPrimitive.Root>
            )}
          </AvatarGroup>
          <p className="text-xs text-muted-foreground">
            Hover a face to see who it is · click +{hidden.length} for the rest
          </p>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default AvatarDemo;
