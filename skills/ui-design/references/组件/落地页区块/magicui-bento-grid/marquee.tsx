import { type ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";
import "./bento-grid.css";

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
        },
        className
      )}
    >
      {Array(repeat)
        .fill(0)
        .map((_, i) => (
          <div
            key={i}
            className={cn("flex shrink-0 justify-around gap-(--gap)", {
              "magicui-bento-grid-marquee-x flex-row": !vertical,
              "magicui-bento-grid-marquee-y flex-col": vertical,
              "magicui-bento-grid-marquee-pause": pauseOnHover,
              "magicui-bento-grid-marquee-reverse": reverse,
            })}
          >
            {children}
          </div>
        ))}
    </div>
  );
}
