"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Separator } from "@/ui/separator";

const steps = [
  {
    target: "catalog",
    title: "Start from the catalogue",
    body: "Every table we mirrored, with its freshness. Pick what the metric reads from.",
  },
  {
    target: "definition",
    title: "Write the definition",
    body: "The window, the owner, and the joins. This is the file that opens a pull request.",
  },
  {
    target: "consumers",
    title: "See who it affects",
    body: "Before publishing, the consumer list shows every dashboard and export that resolves it.",
  },
  {
    target: "history",
    title: "Check the history",
    body: "Every prior version with its reviewer, and a one-click revert to any of them.",
  },
];

const panels = [
  {
    id: "catalog",
    label: "Catalogue",
    rows: ["warehouse.orders", "warehouse.refunds", "warehouse.fx_rates"],
  },
  {
    id: "definition",
    label: "revenue_net.yml",
    rows: ["window: trailing_28d", "owner: finance-analytics", "joins: refunds, fx"],
  },
  {
    id: "consumers",
    label: "Consumers",
    rows: ["Exec summary", "Finance close pack", "Partner API"],
  },
  {
    id: "history",
    label: "History",
    rows: [
      "v128 · 14 Feb · A. Reyes",
      "v127 · 02 Jan · A. Reyes",
      "v126 · 11 Dec · M. Ellery",
    ],
  },
];

function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div
      role="progressbar"
      aria-label="Tour progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      className={cn("relative h-1.5 w-full overflow-hidden rounded-full bg-primary/20", className)}
    >
      <div
        className="h-full bg-primary transition-all duration-300 ease-out"
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function DemoGuidedTour() {
  const [index, setIndex] = React.useState(0);
  const [skipped, setSkipped] = React.useState(false);
  const current = steps[index]!;
  const progress = ((index + 1) / steps.length) * 100;

  if (skipped) {
    return (
      <section
        data-slot="demo-guided-tour"
        className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border bg-background p-6 text-center"
      >
        <Badge variant="secondary">Docs mode</Badge>
        <h3 className="mt-3 text-lg font-semibold tracking-tight">
          Tour skipped — reading documentation directly
        </h3>
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
          You can reopen the interactive four-screen walkthrough at any time.
        </p>
        <Button
          size="sm"
          className="mt-4"
          onClick={() => {
            setSkipped(false);
            setIndex(0);
          }}
        >
          <RotateCcw className="mr-1.5 size-3.5" />
          Restart guided tour
        </Button>
      </section>
    );
  }

  return (
    <section
      data-slot="demo-guided-tour"
      className="rounded-xl border bg-background"
    >
      <div className="px-5 py-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-md">
            <Badge variant="secondary">Guided tour</Badge>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight">
              Four screens, ninety seconds
            </h2>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setSkipped(true)}>
            Skip and just read the docs
          </Button>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_1.25fr] sm:gap-6">
          <div className="flex flex-col justify-between">
            <div>
              <ProgressBar value={progress} className="h-1" />
              <p className="mt-3 font-mono text-xs text-muted-foreground">
                Step {index + 1} of {steps.length}
              </p>

              <div className="min-h-[6.5rem]">
                <h3 className="mt-3 text-lg font-semibold tracking-tight">
                  {current.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {current.body}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={index === 0}
                onClick={() => setIndex(index - 1)}
              >
                <ArrowLeft className="mr-1.5 size-3.5" aria-hidden="true" />
                Back
              </Button>
              <Button
                size="sm"
                onClick={() =>
                  setIndex(index === steps.length - 1 ? 0 : index + 1)
                }
              >
                {index === steps.length - 1 ? "Restart" : "Next"}
                <ArrowRight className="ml-1.5 size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="rounded-xl border bg-card text-card-foreground shadow-xs">
            <div className="space-y-2 p-3">
              {panels.map((panel, panelIdx) => {
                const isActive = panel.id === current.target;
                return (
                  <button
                    key={panel.id}
                    type="button"
                    onClick={() => setIndex(panelIdx)}
                    className={cn(
                      "block w-full cursor-pointer rounded-lg border p-2.5 text-left transition-all",
                      isActive
                        ? "border-primary bg-muted/40 opacity-100 shadow-xs"
                        : "border-border bg-background opacity-60 hover:opacity-85",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-xs font-medium">{panel.label}</p>
                      {isActive && <Badge variant="secondary">This step</Badge>}
                    </div>
                    <Separator className="my-1.5" />
                    <ul className="space-y-0.5">
                      {panel.rows.map((row) => (
                        <li
                          key={row}
                          className="truncate font-mono text-[11px] text-muted-foreground"
                        >
                          {row}
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
