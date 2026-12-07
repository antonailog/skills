import { type ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";
import "./marquee.css";

interface MarqueeProps extends ComponentPropsWithoutRef<"div"> {
  className?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
  children: React.ReactNode;
  vertical?: boolean;
  repeat?: number;
}

export function Marquee({
  className,
  reverse = false,
  pauseOnHover = false,
  children,
  vertical = false,
  repeat = 4,
  ...props
}: MarqueeProps) {
  return (
    <div
      {...props}
      className={cn(
        "group flex gap-(--gap) overflow-hidden p-2 [--duration:40s] [--gap:1rem]",
        {
          "flex-row": !vertical,
          "flex-col": vertical,
          "magicui-marquee-3d-pause": pauseOnHover,
        },
        className,
      )}
    >
      {Array(repeat)
        .fill(0)
        .map((_, i) => (
          <div
            key={i}
            className={cn("flex shrink-0 justify-around gap-(--gap)", {
              "magicui-marquee-3d-track-x flex-row": !vertical,
              "magicui-marquee-3d-track-y flex-col": vertical,
              "magicui-marquee-3d-reverse": reverse,
            })}
          >
            {children}
          </div>
        ))}
    </div>
  );
}
