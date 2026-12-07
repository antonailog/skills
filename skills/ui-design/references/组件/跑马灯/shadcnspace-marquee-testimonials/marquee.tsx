import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import "./styles.css";

interface MarqueeProps extends ComponentPropsWithoutRef<"div"> {
  className?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
  children: ReactNode;
  vertical?: boolean;
  repeat?: number;
  duration?: string;
}

export function Marquee({
  className,
  reverse = false,
  pauseOnHover = false,
  children,
  vertical = false,
  repeat = 4,
  duration = "20s",
  style,
  ...props
}: MarqueeProps) {
  return (
    <div
      {...props}
      style={
        {
          "--shadcnspace-marquee-testimonials-duration": duration,
          ...style,
        } as CSSProperties
      }
      className={cn(
        "shadcnspace-marquee-testimonials-root group flex overflow-hidden p-2",
        {
          "flex-row": !vertical,
          "flex-col": vertical,
          "shadcnspace-marquee-testimonials-pause-on-hover": pauseOnHover,
        },
        className,
      )}
    >
      {Array(repeat)
        .fill(0)
        .map((_, i) => (
          <div
            key={i}
            aria-hidden={i > 0 || undefined}
            className={cn(
              "shadcnspace-marquee-testimonials-track flex shrink-0 justify-around",
              {
                "shadcnspace-marquee-testimonials-animate flex-row": !vertical,
                "shadcnspace-marquee-testimonials-animate-vertical flex-col":
                  vertical,
                "shadcnspace-marquee-testimonials-reverse": reverse,
              },
            )}
          >
            {children}
          </div>
        ))}
    </div>
  );
}
