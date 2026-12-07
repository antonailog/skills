// Source: https://ui.watermelon.sh/block/testimonials-4 | License: MIT (WatermelonCorp/watermelon-platform)
// Port notes: Uses project @/ui/avatar, local Embla-based Carousel and Card primitives (src/ui has no carousel/card), and @container breakpoints so the two-column layout fits both the 576px stage and wide screens cleanly.

import * as React from "react";
import Autoplay from "embla-carousel-autoplay";
import { Quote } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import {
  Card,
  CardContent,
  Carousel,
  CarouselContent,
  CarouselItem,
} from "./carousel";

const testimonials = [
  {
    name: "Guillermo Rauch",
    role: "CEO, Vercel",
    avatar: "https://avatars.githubusercontent.com/u/13041",
    content:
      "Shipping faster without sacrificing quality is what matters. Tools like this make that balance actually achievable.",
  },
  {
    name: "Evan You",
    role: "Creator of Vue.js",
    avatar: "https://avatars.githubusercontent.com/u/499550",
    content:
      "Developer experience is everything. When things just work, teams move significantly faster.",
  },
  {
    name: "Dan Abramov",
    role: "React Core Team",
    avatar: "https://avatars.githubusercontent.com/u/810438",
    content:
      "Good abstractions remove friction. This is the kind of tooling that helps teams focus on what actually matters.",
  },
  {
    name: "Kent C. Dodds",
    role: "Educator & OSS",
    avatar: "https://avatars.githubusercontent.com/u/1500684",
    content:
      "The simplicity here is what stands out. It solves real problems without getting in your way.",
  },
  {
    name: "Theo Browne",
    role: "T3 Stack Creator",
    avatar: "https://avatars.githubusercontent.com/u/11719236",
    content:
      "Speed, clarity, and solid defaults — that’s what good tools should deliver. This nails it.",
  },
  {
    name: "Lee Robinson",
    role: "VP, Vercel",
    avatar: "https://avatars.githubusercontent.com/u/9113740",
    content:
      "Performance and developer experience go hand in hand. This setup gets both right.",
  },
];

export default function WatermelonTestimonialsCarouselDemo() {
  const plugin = React.useMemo(
    () =>
      Autoplay({
        delay: 500,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
        playOnInit: true,
      }),
    []
  );

  const handleMouseEnter = React.useCallback(() => {
    try {
      plugin.stop();
    } catch {
      // ignore if embla is not ready yet
    }
  }, [plugin]);

  const handleMouseLeave = React.useCallback(() => {
    try {
      plugin.reset();
    } catch {
      // ignore if embla is not ready yet
    }
  }, [plugin]);

  return (
    <section className="@container flex h-full w-full items-center rounded-xl bg-background py-6 @2xl:py-12">
      <div className="mx-auto w-full max-w-6xl px-2 @lg:px-4">
        <div className="grid grid-cols-1 items-center gap-6 @lg:grid-cols-2 @lg:gap-6 @2xl:gap-10">
          <div className="flex flex-col items-start space-y-3 text-left">
            <h2 className="text-2xl leading-tight font-semibold tracking-tight text-foreground @xl:text-4xl">
              Trusted by teams who move money
            </h2>
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground @xl:text-sm">
              Reduce risk, gain visibility, and help your finance team stay
              focused — not buried in approvals.
            </p>
          </div>

          <div className="relative h-[380px] w-full rounded-lg @2xl:h-[460px]">
            <div className="pointer-events-none absolute top-0 right-0 left-0 z-10 h-16 bg-gradient-to-b from-background to-transparent" />

            <Carousel
              orientation="vertical"
              opts={{
                loop: true,
                align: "start",
              }}
              plugins={[plugin]}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              className="h-full w-full [&_[data-slot=carousel-content]]:h-[380px] @2xl:[&_[data-slot=carousel-content]]:h-[460px]"
            >
              <CarouselContent className="-mt-4">
                {testimonials.map((testimonial, index) => (
                  <CarouselItem key={index} className="basis-auto pt-4">
                    <Card className="rounded-3xl bg-muted/50 ring-0 transition-all duration-200">
                      <CardContent className="flex flex-col gap-3.5 p-4 @2xl:p-5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Avatar className="rounded-lg">
                              <AvatarImage
                                src={testimonial.avatar}
                                alt={testimonial.name}
                              />
                              <AvatarFallback className="rounded-lg text-xs">
                                {testimonial.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex min-w-0 flex-col">
                              <span className="truncate text-sm font-medium text-foreground">
                                {testimonial.name}
                              </span>
                              <span className="truncate text-xs text-muted-foreground">
                                {testimonial.role}
                              </span>
                            </div>
                          </div>
                          <Quote className="h-4 w-4 shrink-0 fill-sky-500 text-sky-500 @2xl:h-5 @2xl:w-5" />
                        </div>
                        <p className="text-xs leading-relaxed text-foreground @2xl:text-sm">
                          &ldquo;{testimonial.content}&rdquo;
                        </p>
                      </CardContent>
                    </Card>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>

            <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 h-16 bg-gradient-to-t from-background to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
}
