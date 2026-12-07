// Source: https://ui.minidev.pro/blocks/testimonials | License: MIT (amankaushik481/minidev-ui)
// Port notes: Scoped MiniDev tokens (--minidev-spw-*) and prefixed keyframes (minidev-spw-marquee / minidev-spw-wall-up) in style.css; uses @/ui/button and @container grid breakpoints so all three speed-staggered columns render cleanly inside the candidate stage.

import * as React from "react";
import { PauseIcon, PlayIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import "./style.css";

export type Quote = {
  quote: string;
  name: string;
  role: string;
  initials?: string;
  metric?: string;
};

export type SocialProofWallProps = {
  eyebrow?: string;
  title?: React.ReactNode;
  logos?: string[];
  quotes?: Quote[];
  className?: string;
};

const LOGOS = [
  "Northwind",
  "Halcyon",
  "Oakridge",
  "Parallel",
  "Vantage",
  "Kestrel",
  "Umbra",
  "Meridian",
  "Foxglove",
  "Tessellate",
];

const QUOTES: Quote[] = [
  {
    quote:
      "We closed the books four days faster in the first month. The anomaly alerts alone paid for the year.",
    name: "Priya Raman",
    role: "VP Finance, Halcyon",
    metric: "4 days faster close",
  },
  {
    quote:
      "I stopped building dashboards nobody opened. Now the CEO asks Lumen, and so do I.",
    name: "Marcus Webb",
    role: "Head of Data, Parallel",
  },
  {
    quote:
      "Setup took an afternoon. Stripe, HubSpot and our warehouse, all talking to each other.",
    name: "Elena Sorrentino",
    role: "COO, Kestrel",
    metric: "1 afternoon to set up",
  },
  {
    quote:
      "It flagged a refund spike on a Sunday before anyone on the team noticed. That was a $40k save.",
    name: "Daniel Okafor",
    role: "Founder, Umbra",
  },
  {
    quote:
      "The answers come with the reason. That is the difference between a chart and a decision.",
    name: "Hana Ito",
    role: "CFO, Meridian",
  },
  {
    quote: "Our board pack builds itself now. I review it, I don't assemble it.",
    name: "Tom Lindqvist",
    role: "Finance Lead, Foxglove",
    metric: "12 hours saved a month",
  },
  {
    quote: "Security review took one call. SSO, audit log, EU residency: all there.",
    name: "Aisha Karim",
    role: "IT Director, Oakridge",
  },
  {
    quote:
      "The Slack digest is the first thing our whole leadership team reads on Monday.",
    name: "Leo Brandt",
    role: "CEO, Vantage",
  },
  {
    quote: "We replaced three tools and a spreadsheet nobody trusted.",
    name: "Sofia Marín",
    role: "RevOps, Tessellate",
  },
];

function Wordmark({ name, i }: { name: string; i: number }) {
  const style = i % 3;
  return (
    <span className="flex h-9 shrink-0 items-center gap-2 px-6 text-(--minidev-spw-fg-subtle) transition-colors duration-200 hover:text-(--minidev-spw-fg) motion-reduce:transition-none">
      <span
        aria-hidden
        className={cn(
          "size-4 border-2 border-current",
          style === 0 && "rounded-full",
          style === 1 && "rotate-45 rounded-[3px]",
          style === 2 && "rounded-md border-dashed"
        )}
      />
      <span
        className={cn(
          "text-base tracking-[-0.02em]",
          style === 1 ? "font-semibold" : "font-medium",
          style === 2 && "font-mono text-sm tracking-normal"
        )}
      >
        {name}
      </span>
    </span>
  );
}

function QuoteCard({ q }: { q: Quote }) {
  const initials =
    q.initials ??
    q.name
      .split(" ")
      .map((w) => w[0])
      .join("");
  return (
    <figure className="rounded-2xl border border-border bg-(--minidev-spw-surface) p-3.5 shadow-(--minidev-spw-shadow-raised) @2xl:p-5">
      {q.metric ? (
        <p className="mb-2.5 inline-flex rounded-full bg-(--minidev-spw-accent-soft) px-2.5 py-0.5 text-[11px] font-medium text-(--minidev-spw-accent-fg)">
          {q.metric}
        </p>
      ) : null}
      <blockquote className="text-[12.5px] leading-[1.55] text-(--minidev-spw-fg) @2xl:text-[14px]">
        &ldquo;{q.quote}&rdquo;
      </blockquote>
      <figcaption className="mt-3 flex items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-(--minidev-spw-sunken) text-[10.5px] font-medium text-(--minidev-spw-fg-muted)">
          {initials}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[12px] font-medium text-(--minidev-spw-fg)">
            {q.name}
          </span>
          <span className="block truncate text-[11px] text-(--minidev-spw-fg-muted)">
            {q.role}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

export function SocialProofWall({
  eyebrow = "Customers",
  title = "Finance teams that stopped waiting for Monday.",
  logos = LOGOS,
  quotes = QUOTES,
  className,
}: SocialProofWallProps) {
  const cols = [0, 1, 2].map((c) => quotes.filter((_, i) => i % 3 === c));
  const [paused, setPaused] = React.useState(false);
  const titleId = React.useId();

  return (
    <section
      data-slot="social-proof-wall"
      aria-labelledby={titleId}
      className={cn("minidev-spw-scope @container w-full py-4", className)}
    >
      <div className="minidev-spw-marquee-wrap relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
        <ul
          aria-label="Customers"
          data-paused={paused}
          className="minidev-spw-marquee-track flex w-max"
        >
          {logos.map((l, i) => (
            <li key={`a${i}`}>
              <Wordmark name={l} i={i} />
            </li>
          ))}
          {logos.map((l, i) => (
            <li key={`b${i}`} aria-hidden>
              <Wordmark name={l} i={i + logos.length} />
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto mt-7 max-w-7xl px-1 @xl:mt-12 @xl:px-4">
        <div className="mx-auto max-w-2xl text-center">
          {eyebrow ? (
            <p className="font-mono text-[11px] tracking-[0.08em] text-(--minidev-spw-accent-fg) uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h2
            id={titleId}
            className="mt-2 text-2xl leading-[1.08] font-medium tracking-[-0.04em] text-balance text-(--minidev-spw-fg) @xl:text-4xl"
          >
            {title}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            className="mt-3 cursor-pointer motion-reduce:hidden"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
            {paused ? "Play motion" : "Pause motion"}
          </Button>
        </div>

        <div className="relative mt-6 h-[440px] overflow-hidden [mask-image:linear-gradient(transparent,black_12%,black_85%,transparent)] @2xl:h-[520px]">
          <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2 @lg:grid-cols-3 @2xl:gap-4">
            {cols.map((col, c) => (
              <div
                key={c}
                className={cn(
                  "space-y-4",
                  c === 1 && "hidden @sm:block",
                  c === 2 && "hidden @lg:block"
                )}
              >
                <div
                  data-paused={paused}
                  className="minidev-spw-col-track space-y-4"
                  style={{ "--minidev-spw-wall-d": `${38 + c * 9}s` } as React.CSSProperties}
                >
                  {col.map((q, i) => (
                    <QuoteCard key={i} q={q} />
                  ))}
                  <div aria-hidden className="space-y-4">
                    {col.map((q, i) => (
                      <QuoteCard key={i} q={q} />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function SocialProofWallDemo() {
  return <SocialProofWall />;
}
