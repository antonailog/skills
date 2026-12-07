import * as React from "react";
import NumberFlow from "@number-flow/react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type BillingCycle = "monthly" | "yearly";

interface UsageMetricConfig {
  id: "runs" | "seats" | "logs";
  label: string;
  unit: string;
  stops: readonly number[];
  defaultIndex: number;
  included: number;
  unitRate: number;
}

const PLATFORM_BASE = 29;
const YEARLY_DISCOUNT = 0.18;

const METRICS: readonly UsageMetricConfig[] = [
  {
    id: "runs",
    label: "Workflow runs",
    unit: "runs / month",
    stops: [10_000, 50_000, 100_000, 250_000, 500_000, 1_000_000, 2_500_000],
    defaultIndex: 2,
    included: 25_000,
    unitRate: 0.0004,
  },
  {
    id: "seats",
    label: "Team members",
    unit: "seats",
    stops: [1, 3, 5, 10, 25, 50, 100],
    defaultIndex: 3,
    included: 3,
    unitRate: 9,
  },
  {
    id: "logs",
    label: "Log retention",
    unit: "GB stored",
    stops: [10, 50, 100, 250, 500, 1_000, 2_500],
    defaultIndex: 2,
    included: 50,
    unitRate: 0.12,
  },
] as const;

interface VolumeTier {
  name: "Standard" | "Volume" | "Enterprise";
  discount: number;
  display: string;
}

function getVolumeTier(subtotal: number): VolumeTier {
  if (subtotal >= 1500) {
    return { name: "Enterprise", discount: 0.2, display: "20% off" };
  }
  if (subtotal >= 500) {
    return { name: "Volume", discount: 0.1, display: "10% off" };
  }
  return { name: "Standard", discount: 0, display: "—" };
}

function formatMoney(amount: number): string {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatUnitRate(rate: number): string {
  if (rate < 0.01) {
    return `$${rate.toFixed(4)}`;
  }
  return `$${rate.toFixed(2)}`;
}

function DiscreteSlider({
  id,
  label,
  valueIndex,
  maxIndex,
  onChange,
}: {
  id: string;
  label: string;
  valueIndex: number;
  maxIndex: number;
  onChange: (nextIndex: number) => void;
}) {
  const pct = maxIndex > 0 ? (valueIndex / maxIndex) * 100 : 0;

  return (
    <div className="relative flex h-5 w-full items-center select-none">
      {/* Custom track */}
      <div className="pointer-events-none relative h-[3px] w-full rounded-full bg-neutral-200 dark:bg-neutral-800">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-neutral-900 transition-[width] duration-150 ease-out dark:bg-neutral-100"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Native range input for smooth drag, track click, and keyboard a11y */}
      <input
        id={id}
        type="range"
        aria-label={label}
        min={0}
        max={maxIndex}
        step={1}
        value={valueIndex}
        onChange={(e) => onChange(Number(e.target.value))}
        className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
      />

      {/* Custom circular thumb */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-neutral-400/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.14)] transition-[left,transform,box-shadow] duration-150 ease-out",
          "dark:border-neutral-500 dark:bg-neutral-950",
          "peer-hover:scale-110 peer-active:scale-115 peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50",
        )}
        style={{ left: `${pct}%` }}
      />
    </div>
  );
}

export function UsagePricingSection() {
  const [indices, setIndices] = React.useState<Record<UsageMetricConfig["id"], number>>({
    runs: METRICS[0].defaultIndex,
    seats: METRICS[1].defaultIndex,
    logs: METRICS[2].defaultIndex,
  });
  const [billing, setBilling] = React.useState<BillingCycle>("monthly");
  const [confirmed, setConfirmed] = React.useState(false);

  const runsVal = METRICS[0].stops[indices.runs];
  const seatsVal = METRICS[1].stops[indices.seats];
  const logsVal = METRICS[2].stops[indices.logs];

  const runsCost = Math.max(0, runsVal - METRICS[0].included) * METRICS[0].unitRate;
  const seatsCost = Math.max(0, seatsVal - METRICS[1].included) * METRICS[1].unitRate;
  const logsCost = Math.max(0, logsVal - METRICS[2].included) * METRICS[2].unitRate;

  const subtotal = PLATFORM_BASE + runsCost + seatsCost + logsCost;
  const tier = getVolumeTier(subtotal);
  const afterVolume = subtotal * (1 - tier.discount);
  const finalMonthly =
    billing === "yearly" ? afterVolume * (1 - YEARLY_DISCOUNT) : afterVolume;

  React.useEffect(() => {
    if (!confirmed) return;
    const timer = window.setTimeout(() => setConfirmed(false), 2200);
    return () => window.clearTimeout(timer);
  }, [confirmed]);

  const handleSliderChange = (id: UsageMetricConfig["id"], nextIndex: number) => {
    setIndices((prev) => ({ ...prev, [id]: nextIndex }));
  };

  return (
    <section className="mx-auto w-full max-w-[960px] px-5 py-4 sm:px-8 sm:py-5">
      {/* Header */}
      <div className="mx-auto max-w-[500px] text-center">
        <p className="text-[12px] font-semibold tracking-tight text-foreground">
          Usage-based pricing
        </p>
        <h2 className="mt-1 text-[26px] leading-[1.15] font-bold tracking-[-0.025em] text-foreground sm:text-[30px]">
          Pay for what you actually run
        </h2>
        <p className="mt-1.5 text-[13.5px] leading-[1.48] text-muted-foreground">
          Move the sliders to your real numbers. The price updates as you go,
          including the volume discount you would qualify for.
        </p>
      </div>

      {/* Main two-column calculator */}
      <div className="mt-5 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[1.52fr_1fr]">
        {/* Left card: three sliders */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border/80 bg-card p-5">
          {METRICS.map((metric) => {
            const idx = indices[metric.id];
            const val = metric.stops[idx];
            const overage = Math.max(0, val - metric.included);
            const minVal = metric.stops[0];
            const maxVal = metric.stops[metric.stops.length - 1];

            return (
              <div key={metric.id} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-3">
                  <label
                    htmlFor={`shadcnstore-usage-pricing-${metric.id}`}
                    className="text-[13.5px] font-semibold text-foreground"
                  >
                    {metric.label}
                  </label>
                  <div className="text-[13.5px] tabular-nums">
                    <span className="font-semibold text-foreground">
                      {val.toLocaleString("en-US")}
                    </span>{" "}
                    <span className="text-muted-foreground">{metric.unit}</span>
                  </div>
                </div>

                <DiscreteSlider
                  id={`shadcnstore-usage-pricing-${metric.id}`}
                  label={metric.label}
                  valueIndex={idx}
                  maxIndex={metric.stops.length - 1}
                  onChange={(next) => handleSliderChange(metric.id, next)}
                />

                <div className="flex items-center justify-between text-[11.5px] tabular-nums text-muted-foreground">
                  <span>{minVal.toLocaleString("en-US")}</span>
                  <span>{maxVal.toLocaleString("en-US")}</span>
                </div>

                <p className="text-[12px] text-muted-foreground tabular-nums">
                  {overage === 0
                    ? `Within the ${metric.included.toLocaleString("en-US")} included`
                    : `${overage.toLocaleString("en-US")} above the included ${metric.included.toLocaleString("en-US")}, at ${formatUnitRate(metric.unitRate)} each`}
                </p>
              </div>
            );
          })}
        </div>

        {/* Right card: billing toggle, rolling price, breakdown, CTA */}
        <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-5">
          <div>
            {/* Monthly / Yearly pill toggle */}
            <div className="flex justify-center">
              <div
                role="tablist"
                aria-label="Billing interval"
                className="relative inline-flex items-center rounded-full bg-muted p-1"
              >
                {(["monthly", "yearly"] as const).map((cycle) => {
                  const active = billing === cycle;
                  return (
                    <button
                      key={cycle}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setBilling(cycle)}
                      className={cn(
                        "relative z-10 cursor-pointer rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors",
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="shadcnstore-usage-pricing-billing-pill"
                          transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 36,
                          }}
                          className="absolute inset-0 -z-10 rounded-full bg-background shadow-xs"
                        />
                      )}
                      {cycle === "monthly" ? "Monthly" : "Yearly"}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rolling price display */}
            <div className="mt-3 mb-3 text-center">
              <div className="text-[34px] leading-none font-bold tracking-[-0.03em] text-foreground tabular-nums">
                <NumberFlow
                  locales="en-US"
                  value={finalMonthly}
                  format={{
                    style: "currency",
                    currency: "USD",
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }}
                />
              </div>
              <p className="mt-1 text-[12px] text-muted-foreground">
                {billing === "yearly" ? "per month, billed yearly" : "per month"}
              </p>
            </div>

            {/* Itemized breakdown */}
            <div className="divide-y divide-border/75 text-[12.5px]">
              <div className="flex items-center justify-between py-1.5">
                <span className="text-muted-foreground">Platform</span>
                <span className="font-medium tabular-nums text-foreground">
                  {formatMoney(PLATFORM_BASE)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-muted-foreground">Workflow runs</span>
                <span className="font-medium tabular-nums text-foreground">
                  {formatMoney(runsCost)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-muted-foreground">Team members</span>
                <span className="font-medium tabular-nums text-foreground">
                  {formatMoney(seatsCost)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-muted-foreground">Log retention</span>
                <span className="font-medium tabular-nums text-foreground">
                  {formatMoney(logsCost)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <span>Volume tier</span>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors",
                      tier.discount > 0
                        ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                        : "bg-muted text-foreground",
                    )}
                  >
                    {tier.name}
                  </span>
                </span>
                <span className="font-medium tabular-nums text-foreground">
                  {tier.display}
                </span>
              </div>

              <AnimatePresence initial={false}>
                {billing === "yearly" && (
                  <motion.div
                    key="yearly-discount-row"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center justify-between py-1.5">
                      <span className="text-muted-foreground">Yearly billing</span>
                      <span className="font-medium tabular-nums text-foreground">
                        18% off
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={() => setConfirmed(true)}
            className={cn(
              "mt-3.5 inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium transition-colors",
              "bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200",
            )}
          >
            {confirmed ? (
              <>
                <Check className="size-3.5" />
                <span>
                  Plan ready · {formatMoney(finalMonthly)}/mo
                </span>
              </>
            ) : (
              "Start with this plan"
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
