import { useState } from "react";
import { Star } from "lucide-react";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Separator } from "@/ui/separator";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "./card";
import { Progress } from "./progress";

export interface RatingDistributionRow {
  stars: number;
  count: number;
}

export interface ReviewSnippet {
  author: string;
  stars: number;
  text: string;
}

export interface RatingsStarSummaryProps {
  score?: number;
  total?: number;
  distribution?: RatingDistributionRow[];
  sampleReviews?: ReviewSnippet[];
}

const DEFAULT_DISTRIBUTION: RatingDistributionRow[] = [
  { stars: 5, count: 1587 },
  { stars: 4, count: 381 },
  { stars: 3, count: 97 },
  { stars: 2, count: 31 },
  { stars: 1, count: 21 },
];

const DEFAULT_REVIEWS: ReviewSnippet[] = [
  {
    author: "Maya K.",
    stars: 5,
    text: "Setup took five minutes and the team adopted it the same afternoon.",
  },
  {
    author: "Devon R.",
    stars: 4,
    text: "Solid reliability overall; would love a bit more export flexibility.",
  },
  {
    author: "Chris T.",
    stars: 3,
    text: "Works well for small projects, though batch actions still feel manual.",
  },
  {
    author: "Samira L.",
    stars: 2,
    text: "Migration docs missed an edge case around custom webhook retries.",
  },
  {
    author: "Owen P.",
    stars: 1,
    text: "Billing seat proration was confusing when we downgraded mid-cycle.",
  },
  {
    author: "Hannah B.",
    stars: 1,
    text: "SSO configuration error messages were too vague to debug without support.",
  },
];

const STAR_SLOTS = [1, 2, 3, 4, 5];

/** Fill percentage for one slot, so 4.7 draws a real partial star. */
function fillFor(score: number, slot: number) {
  return `${Math.min(Math.max(score - (slot - 1), 0), 1) * 100}%`;
}

export function RatingsStarSummary({
  score = 4.7,
  total = 2117,
  distribution = DEFAULT_DISTRIBUTION,
  sampleReviews = DEFAULT_REVIEWS,
}: RatingsStarSummaryProps) {
  const [selectedStar, setSelectedStar] = useState<number | null>(null);

  const filteredReviews =
    selectedStar !== null
      ? sampleReviews.filter((r) => r.stars === selectedStar)
      : [];

  return (
    <section
      data-slot="ratings-star-summary"
      className="w-full rounded-xl border border-border bg-background"
    >
      <div className="mx-auto max-w-4xl px-6 py-7">
        <Badge variant="secondary">Reviews</Badge>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
          What {total.toLocaleString()} people say
        </h2>

        <Card className="mt-6">
          <CardContent className="grid gap-6 p-5 sm:grid-cols-[auto_auto_1fr] sm:items-center sm:gap-8 sm:p-7">
            <div className="text-center sm:text-left">
              <p className="text-5xl font-bold tracking-tight tabular-nums">
                {score.toFixed(1)}
              </p>
              <div
                className="mt-2 flex items-center justify-center gap-0.5 sm:justify-start"
                role="img"
                aria-label={`${score} out of 5`}
              >
                {STAR_SLOTS.map((slot) => (
                  <span key={slot} className="relative inline-flex">
                    <Star
                      className="size-4 text-muted-foreground/30"
                      aria-hidden="true"
                    />
                    <span
                      className="absolute inset-y-0 left-0 overflow-hidden"
                      style={{ width: fillFor(score, slot) }}
                      aria-hidden="true"
                    >
                      <Star className="size-4 fill-primary text-primary" />
                    </span>
                  </span>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {total.toLocaleString()} verified reviews
              </p>
            </div>

            <Separator
              orientation="vertical"
              className="hidden h-auto self-stretch sm:block"
            />

            <dl className="space-y-2">
              {distribution.map((row) => {
                const active = selectedStar === row.stars;
                return (
                  <button
                    key={row.stars}
                    type="button"
                    onClick={() =>
                      setSelectedStar((prev) =>
                        prev === row.stars ? null : row.stars,
                      )
                    }
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-3 rounded-md px-1.5 py-0.5 text-left transition-colors hover:bg-muted/60",
                      active && "bg-muted",
                    )}
                  >
                    <dt className="w-12 shrink-0 font-mono text-xs text-muted-foreground">
                      {row.stars} star
                    </dt>
                    <dd className="flex min-w-0 grow items-center gap-3">
                      <Progress
                        value={Math.round((row.count / total) * 100)}
                        className="h-1.5"
                        aria-label={`${row.stars} star reviews`}
                      />
                      <span className="w-12 shrink-0 text-right font-mono text-xs text-muted-foreground tabular-nums">
                        {row.count.toLocaleString()}
                      </span>
                    </dd>
                  </button>
                );
              })}
            </dl>
          </CardContent>
        </Card>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button
            variant={selectedStar === 1 ? "default" : "outline"}
            onClick={() =>
              setSelectedStar((prev) => (prev === 1 ? null : 1))
            }
          >
            {selectedStar === 1
              ? "Hide one-star reviews"
              : "Read the one-star reviews"}
          </Button>
          <p className="text-sm text-muted-foreground">
            They are the useful ones, and we have not hidden them.
          </p>
        </div>

        {selectedStar !== null && (
          <div className="mt-4 rounded-lg border border-border bg-muted/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-foreground">
                Showing {selectedStar}-star sample reviews
              </span>
              <button
                type="button"
                onClick={() => setSelectedStar(null)}
                className="cursor-pointer text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
              >
                Clear filter
              </button>
            </div>
            <ul className="mt-2.5 space-y-2">
              {filteredReviews.map((review) => (
                <li
                  key={`${review.author}-${review.stars}`}
                  className="rounded-md border border-border/70 bg-background px-3 py-2 text-xs"
                >
                  <span className="font-medium text-foreground">
                    {review.author}
                  </span>
                  <span className="mx-1.5 text-muted-foreground">·</span>
                  <span className="text-muted-foreground">{review.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
